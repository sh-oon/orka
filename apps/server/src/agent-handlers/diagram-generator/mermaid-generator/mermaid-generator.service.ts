import { Injectable, Logger } from '@nestjs/common';
import { LlmService } from '../../../llm/llm.service';
import type { DiagramPlan, MermaidOutput } from '../types/diagram.types';
import { buildMermaidGeneratorMessages } from './mermaid-generator.prompt';

@Injectable()
export class MermaidGeneratorService {
  private readonly logger = new Logger(MermaidGeneratorService.name);

  constructor(private llm: LlmService) {}

  async generate(plan: DiagramPlan): Promise<MermaidOutput> {
    const config = this.llm.resolveStepConfig('mermaid-generator');
    const messages = buildMermaidGeneratorMessages(JSON.stringify(plan));

    this.logger.log(`Generating Mermaid code with ${config.provider}/${config.model}`);

    const output = await this.llm.chatJson<MermaidOutput>(messages, {
      provider: config.provider,
      model: config.model,
      temperature: 0.3,
      maxTokens: 4096,
    });

    this.logger.log(
      `Mermaid code generated: "${output.title}" — ` +
        `${output.diagramType}, ${output.mermaidCode.split('\n').length} lines`
    );

    return output;
  }
}
