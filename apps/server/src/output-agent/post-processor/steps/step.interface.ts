import type { HandlerResult } from '../../types';

export interface PostProcessStep {
  readonly name: string;
  readonly order: number;
  run(result: HandlerResult): Promise<HandlerResult>;
}

export const POST_PROCESS_STEPS = Symbol('POST_PROCESS_STEPS');
