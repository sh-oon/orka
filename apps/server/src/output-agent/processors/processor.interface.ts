import type { HandlerResult, OutputType } from '../types';

export interface OutputProcessor {
  readonly type: OutputType;
  process(taskId: string, result: HandlerResult): Promise<void>;
}

export const OUTPUT_PROCESSORS = Symbol('OUTPUT_PROCESSORS');
