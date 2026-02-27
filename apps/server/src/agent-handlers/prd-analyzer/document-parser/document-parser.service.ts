import { Injectable, Logger } from '@nestjs/common';
import { LlmService } from '../../../llm/llm.service';
import type { ParsedDocument } from '../types/prd.types';
import { buildDocumentParserMessages } from './document-parser.prompt';

@Injectable()
export class DocumentParserService {
  private readonly logger = new Logger(DocumentParserService.name);

  constructor(private llm: LlmService) {}

  async parse(userMessage: string): Promise<ParsedDocument> {
    const config = this.llm.resolveStepConfig('document-parser');
    const messages = buildDocumentParserMessages(userMessage);

    this.logger.log(`Parsing document with ${config.provider}/${config.model}`);

    const parsed = await this.llm.chatJson<ParsedDocument>(messages, {
      provider: config.provider,
      model: config.model,
      temperature: 0.3,
      maxTokens: 4096,
    });

    this.logger.log(
      `Document parsed: "${parsed.title}" with ${parsed.sections.length} sections ` +
        `(${parsed.metadata.documentType}, complexity: ${parsed.metadata.estimatedComplexity})`
    );

    return parsed;
  }
}
