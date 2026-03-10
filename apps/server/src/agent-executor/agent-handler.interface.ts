import type { Prisma } from '@orka/prisma';
import type { HandlerResult } from '../output-agent/types';

export interface AgentHandlerContext {
  agentId: string;
  taskId: string;
  userMessage: string;
  messageParts: Prisma.InputJsonValue;
  systemPrompt?: string | null;
}

export interface AgentHandler {
  readonly handlerId: string;
  readonly name?: string;
  readonly description?: string;
  /**
   * @returns HandlerResult | void
   *   - HandlerResult: OutputAgentService가 출력 처리
   *   - void: Handler가 직접 TasksService 호출 (레거시 호환)
   */
  // biome-ignore lint/suspicious/noConfusingVoidType: void needed for backward compatibility with existing handlers
  handle(context: AgentHandlerContext): Promise<HandlerResult | void>;
}

export const AGENT_HANDLERS = Symbol('AGENT_HANDLERS');
