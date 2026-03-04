import { Injectable, Logger } from '@nestjs/common';
import { LlmService } from '../../../llm/llm.service';
import type { RiskAssessment, SprintAllocationPlan } from '../types/sprint.types';
import { buildRiskAssessorMessages } from './risk-assessor.prompt';

@Injectable()
export class RiskAssessorService {
  private readonly logger = new Logger(RiskAssessorService.name);

  constructor(private llm: LlmService) {}

  async assess(plan: SprintAllocationPlan): Promise<RiskAssessment> {
    const config = this.llm.resolveStepConfig('risk-assessor');
    const messages = buildRiskAssessorMessages(JSON.stringify(plan, null, 2));

    this.logger.log(`Assessing risks with ${config.provider}/${config.model}`);

    const assessment = await this.llm.chatJson<RiskAssessment>(messages, {
      provider: config.provider,
      model: config.model,
      temperature: 0.3,
      maxTokens: 4096,
    });

    this.logger.log(
      `Risk assessment complete: overall ${assessment.overallRiskLevel}, ` +
        `${assessment.risks.length} risks, ${assessment.overCommittedSprints.length} over-committed sprints`
    );

    return assessment;
  }
}
