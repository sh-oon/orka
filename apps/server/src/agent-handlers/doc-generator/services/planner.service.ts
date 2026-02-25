import { Injectable, Logger } from '@nestjs/common';
import { LlmService } from '../../../llm/llm.service';
import { buildPlannerMessages } from '../prompts';
import type { DocumentOutline } from '../types/pipeline.types';

@Injectable()
export class PlannerService {
  private readonly logger = new Logger(PlannerService.name);

  constructor(private llm: LlmService) {}

  async plan(userRequest: string): Promise<DocumentOutline> {
    const config = this.llm.resolveStepConfig('planner');
    const messages = buildPlannerMessages(userRequest);

    this.logger.log(`Planning document with ${config.provider}/${config.model}`);

    const outline = await this.llm.chatJson<DocumentOutline>(messages, {
      provider: config.provider,
      model: config.model,
      temperature: 0.5,
      maxTokens: 2048,
    });

    this.logger.log(`Outline created: "${outline.title}" with ${outline.sections.length} sections`);

    return outline;
  }
}
