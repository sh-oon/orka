import { Injectable, Logger } from '@nestjs/common';
import { LlmService } from '../../../llm/llm.service';
import type { NormalizedApiSpec } from '../types/api-doc.types';
import { buildSpecParserMessages } from './spec-parser.prompt';

@Injectable()
export class SpecParserService {
  private readonly logger = new Logger(SpecParserService.name);

  constructor(private llm: LlmService) {}

  async parse(userMessage: string): Promise<NormalizedApiSpec> {
    const config = this.llm.resolveStepConfig('spec-parser');
    const messages = buildSpecParserMessages(userMessage);

    this.logger.log(`Parsing API spec with ${config.provider}/${config.model}`);

    const result = await this.llm.chatJson<NormalizedApiSpec>(messages, {
      provider: config.provider,
      model: config.model,
      temperature: 0.3,
      maxTokens: 4096,
    });

    this.logger.log(
      `API spec parsed: "${result.title}" v${result.version} — ` +
        `${result.endpoints.length} endpoints, ${result.models.length} models`
    );

    return result;
  }
}
