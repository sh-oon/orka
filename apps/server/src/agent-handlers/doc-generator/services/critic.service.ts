import { Injectable, Logger } from '@nestjs/common';
import { LlmService } from '../../../llm/llm.service';
import { buildCriticMessages } from '../prompts';
import type { CriticFeedback, DocumentOutline, WriterOutput } from '../types/pipeline.types';

@Injectable()
export class CriticService {
  private readonly logger = new Logger(CriticService.name);

  constructor(private llm: LlmService) {}

  async review(
    userRequest: string,
    outline: DocumentOutline,
    writerOutput: WriterOutput
  ): Promise<CriticFeedback> {
    const config = this.llm.resolveStepConfig('critic');
    const messages = buildCriticMessages(userRequest, outline, writerOutput);

    this.logger.log(`Reviewing document with ${config.provider}/${config.model}`);

    const feedback = await this.llm.chatJson<CriticFeedback>(messages, {
      provider: config.provider,
      model: config.model,
      temperature: 0.3,
      maxTokens: 4096,
    });

    this.logger.log(
      `Review complete: ${feedback.overallScore}/10, needsRevision: ${feedback.needsRevision}`
    );

    return feedback;
  }
}
