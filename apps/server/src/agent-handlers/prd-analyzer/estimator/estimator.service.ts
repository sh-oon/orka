import { Injectable, Logger } from '@nestjs/common';
import { LlmService } from '../../../llm/llm.service';
import type { EstimatedTaskTree, TaskTree } from '../types/prd.types';
import { buildEstimatorMessages } from './estimator.prompt';

@Injectable()
export class EstimatorService {
  private readonly logger = new Logger(EstimatorService.name);

  constructor(private llm: LlmService) {}

  async estimate(taskTree: TaskTree): Promise<EstimatedTaskTree> {
    const config = this.llm.resolveStepConfig('estimator');
    const messages = buildEstimatorMessages(taskTree);

    this.logger.log(`Estimating tasks with ${config.provider}/${config.model}`);

    const estimated = await this.llm.chatJson<EstimatedTaskTree>(messages, {
      provider: config.provider,
      model: config.model,
      temperature: 0.3,
      maxTokens: 4096,
    });

    this.logger.log(
      `Estimation complete: ${estimated.summary.totalStoryPoints} SP, ` +
        `~${estimated.summary.estimatedTotalDays} days`
    );

    return estimated;
  }
}
