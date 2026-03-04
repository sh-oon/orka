import { Injectable, Logger } from '@nestjs/common';
import { LlmService } from '../../../llm/llm.service';
import type { ParsedBacklog } from '../types/sprint.types';
import { buildBacklogParserMessages } from './backlog-parser.prompt';

@Injectable()
export class BacklogParserService {
  private readonly logger = new Logger(BacklogParserService.name);

  constructor(private llm: LlmService) {}

  async parse(userMessage: string): Promise<ParsedBacklog> {
    const config = this.llm.resolveStepConfig('backlog-parser');
    const messages = buildBacklogParserMessages(userMessage);

    this.logger.log(`Parsing backlog with ${config.provider}/${config.model}`);

    const parsed = await this.llm.chatJson<ParsedBacklog>(messages, {
      provider: config.provider,
      model: config.model,
      temperature: 0.3,
      maxTokens: 4096,
    });

    this.logger.log(
      `Backlog parsed: "${parsed.projectName}" with ${parsed.items.length} items ` +
        `(velocity: ${parsed.teamConfig.teamVelocity}, team: ${parsed.teamConfig.teamSize})`
    );

    return parsed;
  }
}
