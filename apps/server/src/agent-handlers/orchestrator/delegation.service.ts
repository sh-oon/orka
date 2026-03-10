import { Injectable, Logger, type OnModuleInit } from '@nestjs/common';
import { ModuleRef } from '@nestjs/core';
import type { Prisma } from '@orka/prisma';
import { AgentExecutorService } from '../../agent-executor/agent-executor.service';
import { RedisService } from '../../redis/redis.service';
import { TasksService } from '../../tasks/tasks.service';
import type { DelegationResult } from './types';

const DELEGATION_TIMEOUT_MS = 5 * 60 * 1000; // 5 minutes
const EXTERNAL_POLL_INTERVAL_MS = 2000;
const EXTERNAL_MAX_POLLS = 150; // 5 min at 2s interval

@Injectable()
export class DelegationService implements OnModuleInit {
  private readonly logger = new Logger(DelegationService.name);
  private agentExecutor!: AgentExecutorService;

  constructor(
    private moduleRef: ModuleRef,
    private tasksService: TasksService,
    private redis: RedisService
  ) {}

  onModuleInit() {
    // Resolve via ModuleRef to avoid circular module dependency
    this.agentExecutor = this.moduleRef.get(AgentExecutorService, { strict: false });
  }

  async delegateInternal(
    parentTaskId: string,
    targetAgentId: string,
    userMessage: string,
    messageParts: Prisma.InputJsonValue
  ): Promise<DelegationResult> {
    const subTask = await this.tasksService.create(targetAgentId, {
      message: { role: 'user', parts: messageParts },
    });

    this.logger.log(
      `Created sub-task ${subTask.id} for agent ${targetAgentId} (parent: ${parentTaskId})`
    );

    const result: DelegationResult = { success: false, messages: [], artifacts: [] };
    const channel = `orka:${targetAgentId}:${subTask.id}`;

    return new Promise<DelegationResult>((resolve) => {
      const timeout = setTimeout(async () => {
        await this.redis.unsubscribe(channel);
        this.logger.warn(`Delegation timeout for sub-task ${subTask.id}`);
        resolve(result);
      }, DELEGATION_TIMEOUT_MS);

      // Sequential queue: ensures each message is fully processed before the next
      let processing = Promise.resolve();

      const onMessage = (message: string) => {
        processing = processing.then(async () => {
          try {
            const parsed = JSON.parse(message);

            // Relay agent messages to parent task
            if (parsed.event === 'task:message' && parsed.data?.role === 'agent') {
              await this.tasksService.addMessage(
                parentTaskId,
                'agent',
                parsed.data.parts,
                parsed.data.metadata ?? undefined
              );
              result.messages.push({ role: parsed.data.role, parts: parsed.data.parts });
            }

            // Relay artifacts to parent task
            if (parsed.event === 'task:artifact' && parsed.data?.artifact) {
              const artifact = parsed.data.artifact;
              await this.tasksService.addArtifact(parentTaskId, {
                name: artifact.name,
                description: artifact.description,
                parts: artifact.parts,
                index: artifact.index ?? 0,
                lastChunk: artifact.lastChunk ?? true,
              });
              result.artifacts.push(artifact);
            }

            // Sub-task reached terminal state
            if (parsed.data?.final) {
              clearTimeout(timeout);
              await this.redis.unsubscribe(channel);
              result.success = parsed.data.status?.state === 'COMPLETED';
              resolve(result);
            }
          } catch (err) {
            this.logger.error(`Error relaying event for sub-task ${subTask.id}: ${err}`);
          }
        });
      };

      // Subscribe BEFORE executing handler (no race condition)
      this.redis.subscribe(channel, onMessage).then(() => {
        this.agentExecutor.executeAsync(targetAgentId, subTask.id, userMessage, messageParts);
      });
    });
  }

  async delegateExternal(
    parentTaskId: string,
    agentUrl: string,
    agentId: string,
    userMessage: string
  ): Promise<DelegationResult> {
    const result: DelegationResult = { success: false, messages: [], artifacts: [] };

    try {
      const { A2AClient } = await import('@orka/client');
      const client = new A2AClient({
        baseUrl: agentUrl,
        agentId,
        apiKey: '',
      });

      const task = await client.sendMessage({
        id: `ext-${Date.now()}`,
        message: {
          role: 'user',
          parts: [{ type: 'text', text: userMessage }],
        },
      });

      this.logger.log(`Sent message to external agent ${agentId}, task: ${task.id}`);

      // Poll for completion
      for (let i = 0; i < EXTERNAL_MAX_POLLS; i++) {
        await new Promise((r) => setTimeout(r, EXTERNAL_POLL_INTERVAL_MS));

        const current = await client.getTask({ id: task.id });
        const state = current.status.state;

        if (state === 'completed' || state === 'failed' || state === 'canceled') {
          if (current.artifacts) {
            for (const artifact of current.artifacts) {
              await this.tasksService.addArtifact(parentTaskId, {
                name: artifact.name,
                parts: artifact.parts as unknown as Prisma.InputJsonValue,
                index: artifact.index ?? 0,
                lastChunk: artifact.lastChunk ?? true,
              });
              result.artifacts.push(artifact);
            }
          }

          result.success = state === 'completed';
          break;
        }
      }
    } catch (err) {
      this.logger.error(`External delegation to ${agentUrl} failed: ${err}`);
    }

    return result;
  }
}
