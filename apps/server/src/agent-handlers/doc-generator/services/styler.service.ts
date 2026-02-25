import { Injectable, Logger } from '@nestjs/common';
import { LlmService } from '../../../llm/llm.service';
import { buildStylerMessages } from '../prompts';
import type { DocumentOutline, StyledDocument, WriterOutput } from '../types/pipeline.types';

@Injectable()
export class StylerService {
  private readonly logger = new Logger(StylerService.name);

  constructor(private llm: LlmService) {}

  async style(outline: DocumentOutline, writerOutput: WriterOutput): Promise<StyledDocument> {
    const config = this.llm.resolveStepConfig('styler');
    const messages = buildStylerMessages(outline, writerOutput);

    this.logger.log(`Styling document with ${config.provider}/${config.model}`);

    const styled = await this.llm.chatJson<StyledDocument>(messages, {
      provider: config.provider,
      model: config.model,
      temperature: 0.3,
      maxTokens: 8192,
    });

    this.logger.log(`Document styled: screen "${styled.screen.title}"`);

    return styled;
  }
}
