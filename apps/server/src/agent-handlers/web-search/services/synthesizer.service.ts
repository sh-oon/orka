import { Injectable, Logger } from '@nestjs/common';
import { LlmService } from '../../../llm/llm.service';
import { buildSynthesizerMessages } from '../prompts/synthesizer.prompt';
import type { SynthesisResult, TavilySearchResult } from '../types';

@Injectable()
export class SynthesizerService {
  private readonly logger = new Logger(SynthesizerService.name);

  constructor(private llm: LlmService) {}

  async synthesize(query: string, searchResults: TavilySearchResult[]): Promise<SynthesisResult> {
    const config = this.llm.resolveStepConfig('web-search');
    const messages = buildSynthesizerMessages(query, searchResults);

    this.logger.log(`Synthesizing with ${config.provider}/${config.model}`);

    const result = await this.llm.chatJson<SynthesisResult>(messages, {
      provider: config.provider,
      model: config.model,
      temperature: 0.3,
      maxTokens: 4096,
    });

    this.logger.log(`Synthesis complete: ${result.sources.length} sources cited`);

    return result;
  }
}
