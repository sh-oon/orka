import { Injectable, Logger } from '@nestjs/common';
import { LlmService } from '../../../llm/llm.service';
import { buildWriterMessages } from '../prompts';
import type { CriticFeedback, DocumentOutline, WriterOutput } from '../types/pipeline.types';

@Injectable()
export class WriterService {
  private readonly logger = new Logger(WriterService.name);

  constructor(private llm: LlmService) {}

  async write(
    userRequest: string,
    outline: DocumentOutline,
    criticFeedback?: CriticFeedback
  ): Promise<WriterOutput> {
    const config = this.llm.resolveStepConfig('writer');
    const messages = buildWriterMessages(userRequest, outline, criticFeedback);

    this.logger.log(
      `Writing document with ${config.provider}/${config.model}` +
        (criticFeedback ? ' (revision)' : '')
    );

    const output = await this.llm.chatJson<WriterOutput>(messages, {
      provider: config.provider,
      model: config.model,
      temperature: 0.7,
      maxTokens: 8192,
    });

    this.logger.log(
      `Document written: ${output.sections.length} sections, ${output.totalWordCount} words`
    );

    return output;
  }
}
