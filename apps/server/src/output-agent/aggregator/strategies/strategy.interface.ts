import type { HandlerResult } from '../../types';

export type AggregationStrategyType = 'merge' | 'select' | 'summarize';

export interface AggregationStrategy {
  readonly type: AggregationStrategyType;
  aggregate(results: HandlerResult[]): Promise<HandlerResult>;
}
