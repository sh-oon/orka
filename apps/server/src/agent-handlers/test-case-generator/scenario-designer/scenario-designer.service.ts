import { Injectable, Logger } from '@nestjs/common';
import { LlmService } from '../../../llm/llm.service';
import type { ParsedTestRequirements, TestScenarioTree } from '../types/test-case.types';
import { buildScenarioDesignerMessages } from './scenario-designer.prompt';

@Injectable()
export class ScenarioDesignerService {
  private readonly logger = new Logger(ScenarioDesignerService.name);

  constructor(private llm: LlmService) {}

  async design(requirements: ParsedTestRequirements): Promise<TestScenarioTree> {
    const config = this.llm.resolveStepConfig('scenario-designer');
    const messages = buildScenarioDesignerMessages(JSON.stringify(requirements, null, 2));

    this.logger.log(`Designing test scenarios with ${config.provider}/${config.model}`);

    const scenarioTree = await this.llm.chatJson<TestScenarioTree>(messages, {
      provider: config.provider,
      model: config.model,
      temperature: 0.3,
      maxTokens: 4096,
    });

    const totalScenarios = scenarioTree.featureGroups.reduce(
      (sum, group) => sum + group.scenarios.length,
      0
    );

    this.logger.log(
      `Scenarios designed: ${totalScenarios} scenarios across ${scenarioTree.featureGroups.length} feature groups`
    );

    return scenarioTree;
  }
}
