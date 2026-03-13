import { Inject, Injectable, Logger, type OnModuleInit, Optional } from '@nestjs/common';
import type { Agent, Prisma } from '@orka/prisma';
import { TaskState } from '@orka/prisma';
import { DatabaseService } from '../database/database.service';
import { OutputAgentService } from '../output-agent/output-agent.service';
import { TaskCommandService } from '../tasks/application/task-command.service';
import { AGENT_HANDLERS, type AgentHandler } from './agent-handler.interface';

interface ResolvedAgent {
  handler: AgentHandler;
  agent: Agent;
}

@Injectable()
export class AgentExecutorService implements OnModuleInit {
  private readonly logger = new Logger(AgentExecutorService.name);
  private readonly handlerMap = new Map<string, AgentHandler>();

  constructor(
    private tasksService: TaskCommandService,
    private db: DatabaseService,
    private outputAgent: OutputAgentService,
    @Optional() @Inject(AGENT_HANDLERS) handlers: AgentHandler[] = []
  ) {
    for (const handler of handlers) {
      this.handlerMap.set(handler.handlerId, handler);
      this.logger.log(`Registered agent handler: ${handler.handlerId}`);
    }
  }

  async onModuleInit() {
    await this.syncHandlersToAgents();
  }

  private async syncHandlersToAgents(): Promise<void> {
    const handlers = Array.from(this.handlerMap.values());
    const handlerIds = handlers.map((h) => h.handlerId);

    // Fetch all agents matching any handler tag in a single query
    const existingAgents = await this.db.agent.findMany({
      where: {
        skills: { some: { tags: { hasSome: handlerIds } } },
      },
      include: { skills: true },
    });

    // Build a lookup: handlerId → existing agent
    const agentByHandlerId = new Map<string, (typeof existingAgents)[number]>();
    for (const agent of existingAgents) {
      for (const skill of agent.skills) {
        for (const tag of skill.tags) {
          if (this.handlerMap.has(tag)) {
            agentByHandlerId.set(tag, agent);
          }
        }
      }
    }

    // Upsert all handlers in parallel
    await Promise.all(
      handlers.map(async (handler) => {
        const { handlerId } = handler;
        const name = handler.name ?? handlerId;
        const description = handler.description ?? '';
        const existing = agentByHandlerId.get(handlerId);

        if (existing) {
          await this.db.agent.update({
            where: { id: existing.id },
            data: { name, description, userId: null },
          });
          this.logger.log(`Synced agent: ${name} (updated)`);
        } else {
          await this.db.agent.create({
            data: {
              name,
              description,
              userId: null,
              skills: {
                create: [{ name, description, tags: [handlerId] }],
              },
            },
          });
          this.logger.log(`Synced agent: ${name} (created)`);
        }
      })
    );
  }

  getHandler(handlerId: string): AgentHandler | undefined {
    return this.handlerMap.get(handlerId);
  }

  getHandlers(): Array<{ handlerId: string; name: string; description: string }> {
    return Array.from(this.handlerMap.values()).map((h) => ({
      handlerId: h.handlerId,
      name: h.name ?? h.handlerId,
      description: h.description ?? '',
    }));
  }

  executeAsync(
    agentId: string,
    taskId: string,
    userMessage: string,
    messageParts: Prisma.InputJsonValue
  ): void {
    setImmediate(() => {
      this.processTask(agentId, taskId, userMessage, messageParts).catch((err) => {
        this.logger.error(`Task ${taskId} processing failed: ${err.message}`, err.stack);
      });
    });
  }

  private async processTask(
    agentId: string,
    taskId: string,
    userMessage: string,
    messageParts: Prisma.InputJsonValue
  ): Promise<void> {
    const resolved = await this.resolveHandler(agentId);
    if (!resolved) {
      this.logger.warn(`No handler found for agent ${agentId}, task ${taskId} stays SUBMITTED`);
      return;
    }

    const { handler, agent } = resolved;

    try {
      const result = await handler.handle({
        agentId,
        taskId,
        userMessage,
        messageParts,
        systemPrompt: agent.systemPrompt,
      });

      if (result) {
        await this.outputAgent.process(taskId, result);
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : String(err);
      this.logger.error(
        `Handler "${handler.handlerId}" failed for task ${taskId}: ${errorMessage}`,
        err instanceof Error ? err.stack : undefined
      );
      try {
        await this.tasksService.addMessage(taskId, 'agent', [
          { type: 'text', text: `오류가 발생했습니다: ${errorMessage}` },
        ]);
        await this.tasksService.transition(taskId, TaskState.FAILED, {
          error: errorMessage,
        });
      } catch (transitionErr) {
        this.logger.error(`Failed to transition task ${taskId} to FAILED`, transitionErr);
      }
    }
  }

  private async resolveHandler(agentId: string): Promise<ResolvedAgent | undefined> {
    const agent = await this.db.agent.findUnique({
      where: { id: agentId },
      include: { skills: true },
    });
    if (!agent) return undefined;

    for (const skill of agent.skills) {
      for (const tag of skill.tags) {
        const handler = this.handlerMap.get(tag);
        if (handler) {
          return { handler, agent };
        }
      }
    }
    return undefined;
  }
}
