import { Injectable } from '@nestjs/common';
import type { HandlerResult } from '../types';
import { MergeStrategy } from './strategies/merge.strategy';
import { SelectStrategy } from './strategies/select.strategy';
import type { AggregationStrategy, AggregationStrategyType } from './strategies/strategy.interface';

@Injectable()
export class AggregatorService {
  private readonly strategies: Map<AggregationStrategyType, AggregationStrategy>;

  constructor(mergeStrategy: MergeStrategy, selectStrategy: SelectStrategy) {
    this.strategies = new Map<AggregationStrategyType, AggregationStrategy>([
      ['merge', mergeStrategy],
      ['select', selectStrategy],
    ]);
  }

  async aggregate(
    results: HandlerResult[],
    strategyType: AggregationStrategyType
  ): Promise<HandlerResult> {
    const strategy = this.strategies.get(strategyType);
    if (!strategy) {
      return this.strategies.get('merge')!.aggregate(results);
    }
    return strategy.aggregate(results);
  }
}
