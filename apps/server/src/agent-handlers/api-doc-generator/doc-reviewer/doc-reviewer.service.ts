import { Injectable, Logger } from '@nestjs/common';
import { LlmService } from '../../../llm/llm.service';
import type { ApiDocumentation, ApiExamples, DocReview } from '../types/api-doc.types';
import { buildDocReviewerMessages } from './doc-reviewer.prompt';

@Injectable()
export class DocReviewerService {
  private readonly logger = new Logger(DocReviewerService.name);

  constructor(private llm: LlmService) {}

  async review(docs: ApiDocumentation, examples: ApiExamples): Promise<DocReview> {
    const config = this.llm.resolveStepConfig('doc-reviewer');
    const messages = buildDocReviewerMessages(JSON.stringify({ documentation: docs, examples }));

    this.logger.log(`Reviewing documentation with ${config.provider}/${config.model}`);

    const result = await this.llm.chatJson<DocReview>(messages, {
      provider: config.provider,
      model: config.model,
      temperature: 0.3,
      maxTokens: 4096,
    });

    this.logger.log(
      `Doc review completed: score ${result.overallScore}/10, ` +
        `${result.issues.length} issues, ${result.strengths.length} strengths`
    );

    return result;
  }
}
