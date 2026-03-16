import type { RenderTarget } from '@orka/types';
import type { HandlerResult } from '../types';

export interface OutputRenderer {
  readonly targetType: RenderTarget['type'];
  render(result: HandlerResult): Promise<HandlerResult>;
}

export const OUTPUT_RENDERERS = Symbol('OUTPUT_RENDERERS');
