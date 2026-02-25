import type { Prisma } from '@a2a/prisma';
import { TaskState } from '@a2a/prisma';
import { Inject, Injectable, Logger, type OnModuleInit, Optional } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { TasksService } from '../tasks/tasks.service';
import { AGENT_HANDLERS, type AgentHandler } from './agent-handler.interface';

@Injectable()
export class AgentExecutorService implements OnModuleInit {
  private readonly logger = new Logger(AgentExecutorService.name);
  private readonly handlerMap = new Map<string, AgentHandler>();

  constructor(
    private tasksService: TasksService,
    private db: DatabaseService,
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
    for (const handler of this.handlerMap.values()) {
      const { handlerId } = handler;
      const name = handler.name ?? handlerId;
      const description = handler.description ?? '';

      // Find agent that has this handlerId in any skill's tags (regardless of userId)
      const existingAgent = await this.db.agent.findFirst({
        where: {
          skills: { some: { tags: { has: handlerId } } },
        },
        include: { skills: true },
      });

      if (existingAgent) {
        // Ensure it's a public (system) agent and update name/description
        await this.db.agent.update({
          where: { id: existingAgent.id },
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
    }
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
    const handler = await this.resolveHandler(agentId);
    if (!handler) {
      this.logger.warn(`No handler found for agent ${agentId}, task ${taskId} stays SUBMITTED`);
      return;
    }

    try {
      await handler.handle({
        agentId,
        taskId,
        userMessage,
        messageParts,
        tasksService: this.tasksService,
      });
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

  private async resolveHandler(agentId: string): Promise<AgentHandler | undefined> {
    const agent = await this.db.agent.findUnique({
      where: { id: agentId },
      include: { skills: true },
    });
    if (!agent) return undefined;

    for (const skill of agent.skills) {
      for (const tag of skill.tags) {
        if (this.handlerMap.has(tag)) {
          return this.handlerMap.get(tag);
        }
      }
    }
    return undefined;
  }
}
