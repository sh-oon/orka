import { Injectable, Logger } from '@nestjs/common';
import { LlmService } from '../../../llm/llm.service';
import type { DiagramIntent, DiagramReview, MermaidOutput } from '../types/diagram.types';
import { buildDiagramReviewerMessages } from './diagram-reviewer.prompt';

@Injectable()
export class DiagramReviewerService {
  private readonly logger = new Logger(DiagramReviewerService.name);

  constructor(private llm: LlmService) {}

  async review(intent: DiagramIntent, mermaid: MermaidOutput): Promise<DiagramReview> {
    const config = this.llm.resolveStepConfig('diagram-reviewer');
    const messages = buildDiagramReviewerMessages(JSON.stringify(intent), JSON.stringify(mermaid));

    this.logger.log(`Reviewing diagram with ${config.provider}/${config.model}`);

    const review = await this.llm.chatJson<DiagramReview>(messages, {
      provider: config.provider,
      model: config.model,
      temperature: 0.3,
      maxTokens: 4096,
    });

    this.logger.log(
      `Review complete: score ${review.overallScore}/10, ` +
        `${review.issues.length} issues, ${review.improvements.length} improvements`
    );

    return review;
  }
}
