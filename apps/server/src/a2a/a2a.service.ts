import type { Prisma } from '@a2a/prisma';
import { TaskState } from '@a2a/prisma';
import {
  A2AErrorCodes,
  type JSONRPCRequest,
  type JSONRPCResponse,
  type TaskIdParams,
  type TaskQueryParams,
  type TaskSendParams,
} from '@a2a/types';
import { Injectable, Logger } from '@nestjs/common';
import { AgentExecutorService } from '../agent-executor/agent-executor.service';
import { AgentsService } from '../agents/agents.service';
import { TasksService } from '../tasks/tasks.service';

@Injectable()
export class A2AService {
  private readonly logger = new Logger(A2AService.name);

  constructor(
    private tasksService: TasksService,
    private agentsService: AgentsService,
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

    await this.agentsService.findOne(agentId);

    const userText = this.extractText(params.message.parts);
    const messageParts = params.message.parts as unknown as Prisma.InputJsonValue;

    let task: Awaited<ReturnType<TasksService['findOne']>>;
    if (params.id) {
      task = await this.tasksService.findOne(params.id);
      await this.tasksService.addMessage(
        task.id,
        params.message.role,
        messageParts,
        params.message.metadata as Prisma.InputJsonValue | undefined
      );

      if (task.state === TaskState.INPUT_REQUIRED) {
        await this.tasksService.transition(task.id, TaskState.WORKING);
        this.agentExecutor.executeAsync(agentId, task.id, userText, messageParts);
      }
      task = await this.tasksService.findOne(task.id);
    } else {
      task = await this.tasksService.findOne(
        (
          await this.tasksService.create(agentId, {
            sessionId: params.sessionId,
            message: params.message
              ? {
                  role: params.message.role,
                  parts: messageParts,
                  metadata: params.message.metadata as unknown as Prisma.InputJsonValue | undefined,
                }
              : undefined,
            metadata: params.metadata as unknown as Prisma.InputJsonValue | undefined,
          })
        ).id
      );
      this.agentExecutor.executeAsync(agentId, task.id, userText, messageParts);
    }

    return this.successResponse(request.id, this.formatTask(task));
  }

  private async handleTasksGet(request: JSONRPCRequest): Promise<JSONRPCResponse> {
    const params = request.params as TaskQueryParams;
    if (!params || !params.id) {
      return this.errorResponse(request.id, A2AErrorCodes.INVALID_PARAMS, 'Missing task id');
    }

    const task = await this.tasksService.findOne(params.id);
    return this.successResponse(request.id, this.formatTask(task, params.historyLength));
  }

  private async handleTasksCancel(request: JSONRPCRequest): Promise<JSONRPCResponse> {
    const params = request.params as TaskIdParams;
    if (!params || !params.id) {
      return this.errorResponse(request.id, A2AErrorCodes.INVALID_PARAMS, 'Missing task id');
    }

    await this.tasksService.cancel(params.id);
    const task = await this.tasksService.findOne(params.id);
    return this.successResponse(request.id, this.formatTask(task));
  }

  private formatTask(task: Awaited<ReturnType<TasksService['findOne']>>, historyLength?: number) {
    const latestStatus = task.statusHistory?.[0];
    const history = task.messages ?? [];
    const limitedHistory = historyLength != null ? history.slice(-historyLength) : history;

    return {
      id: task.id,
      sessionId: task.sessionId,
      status: {
        state: task.state.toLowerCase().replace('_', '-'),
        timestamp: latestStatus?.timestamp?.toISOString() ?? task.updatedAt.toISOString(),
      },
      history: limitedHistory.map((m) => ({
        role: m.role,
        parts: m.parts,
        metadata: m.metadata,
      })),
      artifacts: (task.artifacts ?? []).map((a) => ({
        name: a.name,
        description: a.description,
        parts: a.parts,
        index: a.index,
        append: a.append,
        lastChunk: a.lastChunk,
        metadata: a.metadata,
      })),
      metadata: task.metadata,
    };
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
