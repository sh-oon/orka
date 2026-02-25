import type { Prisma } from '@a2a/prisma';
import type { TasksService } from '../tasks/tasks.service';

export interface AgentHandlerContext {
  agentId: string;
  taskId: string;
  userMessage: string;
  messageParts: Prisma.InputJsonValue;
  tasksService: TasksService;
}

export interface AgentHandler {
  readonly handlerId: string;
  readonly name?: string;
  readonly description?: string;
  handle(context: AgentHandlerContext): Promise<void>;
}

export const AGENT_HANDLERS = Symbol('AGENT_HANDLERS');
