import { Injectable, Logger } from '@nestjs/common';
import { LlmService } from '../../../llm/llm.service';
import type { DiagramIntent } from '../types/diagram.types';
import { buildIntentAnalyzerMessages } from './intent-analyzer.prompt';

@Injectable()
export class IntentAnalyzerService {
  private readonly logger = new Logger(IntentAnalyzerService.name);

  constructor(private llm: LlmService) {}

  async analyze(userMessage: string): Promise<DiagramIntent> {
    const config = this.llm.resolveStepConfig('intent-analyzer');
    const messages = buildIntentAnalyzerMessages(userMessage);

    this.logger.log(`Analyzing diagram intent with ${config.provider}/${config.model}`);

    const intent = await this.llm.chatJson<DiagramIntent>(messages, {
      provider: config.provider,
      model: config.model,
      temperature: 0.3,
      maxTokens: 4096,
    });

    this.logger.log(
      `Intent analyzed: "${intent.title}" — ${intent.diagramType} with ` +
        `${intent.entities.length} entities, ${intent.relationships.length} relationships`
    );

    return intent;
  }
}
