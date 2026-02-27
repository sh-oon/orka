import { Injectable, Logger } from '@nestjs/common';
import { LlmService } from '../../../llm/llm.service';
import type { ParsedDocument, RequirementsList } from '../types/prd.types';
import { buildRequirementExtractorMessages } from './requirement-extractor.prompt';

@Injectable()
export class RequirementExtractorService {
  private readonly logger = new Logger(RequirementExtractorService.name);

  constructor(private llm: LlmService) {}

  async extract(parsedDocument: ParsedDocument): Promise<RequirementsList> {
    const config = this.llm.resolveStepConfig('requirement-extractor');
    const messages = buildRequirementExtractorMessages(parsedDocument);

    this.logger.log(`Extracting requirements with ${config.provider}/${config.model}`);

    const requirements = await this.llm.chatJson<RequirementsList>(messages, {
      provider: config.provider,
      model: config.model,
      temperature: 0.3,
      maxTokens: 8192,
    });

    this.logger.log(
      `Extracted ${requirements.summary.total} requirements for "${requirements.projectName}"`
    );

    return requirements;
  }
}
