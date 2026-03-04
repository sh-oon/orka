import { Injectable, Logger } from '@nestjs/common';
import { LlmService } from '../../../llm/llm.service';
import type { ParsedTestRequirements } from '../types/test-case.types';
import { buildRequirementParserMessages } from './requirement-parser.prompt';

@Injectable()
export class RequirementParserService {
  private readonly logger = new Logger(RequirementParserService.name);

  constructor(private llm: LlmService) {}

  async parse(userMessage: string): Promise<ParsedTestRequirements> {
    const config = this.llm.resolveStepConfig('requirement-parser');
    const messages = buildRequirementParserMessages(userMessage);

    this.logger.log(`Parsing test requirements with ${config.provider}/${config.model}`);

    const parsed = await this.llm.chatJson<ParsedTestRequirements>(messages, {
      provider: config.provider,
      model: config.model,
      temperature: 0.3,
      maxTokens: 4096,
    });

    this.logger.log(
      `Requirements parsed: "${parsed.projectName}" with ${parsed.requirements.length} requirements ` +
        `across ${parsed.featureAreas.length} feature areas`
    );

    return parsed;
  }
}
