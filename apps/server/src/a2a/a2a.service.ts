import { Injectable, Logger } from '@nestjs/common';
import type { Prisma } from '@orka/prisma';
import { TaskState } from '@orka/prisma';
import {
  A2AErrorCodes,
  type JSONRPCRequest,
  type JSONRPCResponse,
  type TaskIdParams,
  type TaskQueryParams,
  type TaskSendParams,
} from '@orka/types';
import { AgentExecutorService } from '../agent-executor/agent-executor.service';
import { AgentQueryService } from '../agents/application/agent-query.service';
import { SessionsService } from '../sessions/application/sessions.service';
import { TaskCommandService } from '../tasks/application/task-command.service';
import { TaskQueryService } from '../tasks/application/task-query.service';
import type { TaskEntity } from '../tasks/domain/task.entity';
import { serializeTaskDetail } from '../tasks/domain/task.serializer';
import { TERMINAL_STATES } from '../tasks/domain/task-state';

@Injectable()
export class A2AService {
  private readonly logger = new Logger(A2AService.name);

  constructor(
    private taskQueryService: TaskQueryService,
    private taskCommandService: TaskCommandService,
    private sessionsService: SessionsService,
    private agentQueryService: AgentQueryService,
    private agentExecutor: AgentExecutorService
  ) {}

  async handleJsonRpc(agentId: string, request: JSONRPCRequest): Promise<JSONRPCResponse> {
    try {
      switch (request.method) {
        case 'message/send':
          return this.handleMessageSend(agentId, request);
        case 'tasks/get':
          return this.handleTasksGet(request);
        case 'tasks/cancel':
          return this.handleTasksCancel(request);
        default:
          return this.errorResponse(
            request.id,
            A2AErrorCodes.METHOD_NOT_FOUND,
            `Method not found: ${request.method}`
          );
      }
    } catch (error) {
      this.logger.error(`JSON-RPC error: ${error}`);
      return this.errorResponse(
        request.id,
        A2AErrorCodes.INTERNAL_ERROR,
        error instanceof Error ? error.message : 'Internal error'
      );
    }
  }

  private async handleMessageSend(
    agentId: string,
    request: JSONRPCRequest
  ): Promise<JSONRPCResponse> {
    const params = request.params as TaskSendParams;
    if (!params || !params.message) {
      return this.errorResponse(
        request.id,
        A2AErrorCodes.INVALID_PARAMS,
        'Missing message parameter'
      );
    }

    // Validate agent exists (findOneEntity throws NotFoundException if absent)
    const agent = await this.agentQueryService.findOneEntity(agentId);
    this.logger.debug(`Handling message/send for agent "${agent.name}" (${agentId})`);

    const userText = this.extractText(params.message.parts);
    const messageParts = params.message.parts as unknown as Prisma.InputJsonValue;

    let task: TaskEntity;
    if (params.id) {
      const existing = await this.taskQueryService.findOne(params.id);

      if (TERMINAL_STATES.includes(existing.state)) {
        // Terminal state → create a new task within the same session
        const sessionId = existing.sessionId;
        task = await this.taskCommandService.create(agentId, {
          sessionId,
          message: {
            role: params.message.role,
            parts: messageParts,
            metadata: params.message.metadata as unknown as Prisma.InputJsonValue | undefined,
          },
          metadata: params.metadata as unknown as Prisma.InputJsonValue | undefined,
        });
        this.agentExecutor.executeAsync(agentId, task.id, userText, messageParts);
      } else {
        await this.taskCommandService.addMessage(
          existing.id,
          params.message.role,
          messageParts,
          params.message.metadata as Prisma.InputJsonValue | undefined
        );

        if (existing.state === TaskState.INPUT_REQUIRED) {
          await this.taskCommandService.transition(existing.id, TaskState.WORKING);
          this.agentExecutor.executeAsync(agentId, existing.id, userText, messageParts);
        }
        task = await this.taskQueryService.findOne(existing.id);
      }
    } else {
      // Create a new session (or find existing one if sessionId provided)
      const session = params.sessionId
        ? await this.sessionsService.findOrCreate(params.sessionId, {
            userId: '',
            agentId,
          })
        : await this.sessionsService.create({ userId: '', agentId });

      task = await this.taskCommandService.create(agentId, {
        sessionId: session.id,
        message: params.message
          ? {
              role: params.message.role,
              parts: messageParts,
              metadata: params.message.metadata as unknown as Prisma.InputJsonValue | undefined,
            }
          : undefined,
        metadata: params.metadata as unknown as Prisma.InputJsonValue | undefined,
      });
      this.agentExecutor.executeAsync(agentId, task.id, userText, messageParts);
    }

    return this.successResponse(request.id, serializeTaskDetail(task));
  }

  private async handleTasksGet(request: JSONRPCRequest): Promise<JSONRPCResponse> {
    const params = request.params as TaskQueryParams;
    if (!params || !params.id) {
      return this.errorResponse(request.id, A2AErrorCodes.INVALID_PARAMS, 'Missing task id');
    }

    const task = await this.taskQueryService.findOne(params.id);
    return this.successResponse(request.id, serializeTaskDetail(task, params.historyLength));
  }

  private async handleTasksCancel(request: JSONRPCRequest): Promise<JSONRPCResponse> {
    const params = request.params as TaskIdParams;
    if (!params || !params.id) {
      return this.errorResponse(request.id, A2AErrorCodes.INVALID_PARAMS, 'Missing task id');
    }

    await this.taskCommandService.cancel(params.id);
    const task = await this.taskQueryService.findOne(params.id);
    return this.successResponse(request.id, serializeTaskDetail(task));
  }

  private extractText(parts: unknown): string {
    if (!Array.isArray(parts)) return '';
    return parts
      .filter((p: Record<string, unknown>) => p.type === 'text')
      .map((p: Record<string, unknown>) => p.text)
      .join('\n');
  }

  private successResponse(id: string | number, result: unknown): JSONRPCResponse {
    return { jsonrpc: '2.0', id, result };
  }

  private errorResponse(
    id: string | number,
    code: number,
    message: string,
    data?: unknown
  ): JSONRPCResponse {
    return { jsonrpc: '2.0', id, error: { code, message, data } };
  }
}
