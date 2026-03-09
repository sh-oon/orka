import { Injectable } from '@nestjs/common';
import type { HandlerResult } from '../../types';
import type { PostProcessStep } from './step.interface';

@Injectable()
export class EnrichStep implements PostProcessStep {
  readonly name = 'enrich';
  readonly order = 30;

  async run(result: HandlerResult): Promise<HandlerResult> {
    const metadata = {
      ...result.metadata,
      processedAt: new Date().toISOString(),
    };

    return { ...result, metadata };
  }
}
