import { Injectable } from '@nestjs/common';
import type { CompositeContent, HandlerResult } from '../../types';
import type { AggregationStrategy, AggregationStrategyType } from './strategy.interface';

@Injectable()
export class MergeStrategy implements AggregationStrategy {
  readonly type: AggregationStrategyType = 'merge';

  async aggregate(results: HandlerResult[]): Promise<HandlerResult> {
    if (results.length === 0) {
      return { type: 'text', content: { type: 'text', text: '결과가 없습니다.' } };
    }

    if (results.length === 1) return results[0];

    const items = results.map((r) => r.content) as CompositeContent['items'];

    return {
      type: 'composite',
      content: { type: 'composite', items },
      metadata: {
        tags: results.flatMap((r) => r.metadata?.tags ?? []),
      },
    };
  }
}
