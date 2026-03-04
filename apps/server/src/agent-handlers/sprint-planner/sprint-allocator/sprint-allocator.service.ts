import { Injectable, Logger } from '@nestjs/common';
import { LlmService } from '../../../llm/llm.service';
import type { DependencyGraph, ParsedBacklog, SprintAllocationPlan } from '../types/sprint.types';
import { buildSprintAllocatorMessages } from './sprint-allocator.prompt';

@Injectable()
export class SprintAllocatorService {
  private readonly logger = new Logger(SprintAllocatorService.name);

  constructor(private llm: LlmService) {}

  async allocate(backlog: ParsedBacklog, graph: DependencyGraph): Promise<SprintAllocationPlan> {
    const config = this.llm.resolveStepConfig('sprint-allocator');
    const input = { backlog, dependencyGraph: graph };
    const messages = buildSprintAllocatorMessages(JSON.stringify(input, null, 2));

    this.logger.log(`Allocating sprints with ${config.provider}/${config.model}`);

    const plan = await this.llm.chatJson<SprintAllocationPlan>(messages, {
      provider: config.provider,
      model: config.model,
      temperature: 0.3,
      maxTokens: 4096,
    });

    const totalItems = plan.sprints.reduce((sum, s) => sum + s.items.length, 0);
    this.logger.log(
      `Sprint allocation complete: ${plan.sprints.length} sprints, ` +
        `${totalItems} items allocated, ${plan.unplanned.length} unplanned`
    );

    return plan;
  }
}
