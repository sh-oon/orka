import { Injectable } from '@nestjs/common';
import type { HandlerResult } from '../../types';
import type { AggregationStrategy, AggregationStrategyType } from './strategy.interface';

@Injectable()
export class SelectStrategy implements AggregationStrategy {
  readonly type: AggregationStrategyType = 'select';

  async aggregate(results: HandlerResult[]): Promise<HandlerResult> {
    if (results.length === 0) {
      return { type: 'text', content: { type: 'text', text: '결과가 없습니다.' } };
    }

    // 품질 점수가 가장 높은 결과 선택, 없으면 첫 번째
    const sorted = [...results].sort(
      (a, b) => (b.metadata?.qualityScore ?? 0) - (a.metadata?.qualityScore ?? 0)
    );

    return sorted[0];
  }
}
