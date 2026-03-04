import { Injectable, Logger } from '@nestjs/common';
import { LlmService } from '../../../llm/llm.service';
import type { ApiDocumentation, ApiExamples, NormalizedApiSpec } from '../types/api-doc.types';
import { buildExampleGeneratorMessages } from './example-generator.prompt';

@Injectable()
export class ExampleGeneratorService {
  private readonly logger = new Logger(ExampleGeneratorService.name);

  constructor(private llm: LlmService) {}

  async generate(spec: NormalizedApiSpec, docs: ApiDocumentation): Promise<ApiExamples> {
    const config = this.llm.resolveStepConfig('example-generator');
    const messages = buildExampleGeneratorMessages(JSON.stringify({ spec, documentation: docs }));

    this.logger.log(
      `Generating examples for ${spec.endpoints.length} endpoints with ${config.provider}/${config.model}`
    );

    const result = await this.llm.chatJson<ApiExamples>(messages, {
      provider: config.provider,
      model: config.model,
      temperature: 0.3,
      maxTokens: 4096,
    });

    this.logger.log(`Examples generated: ${result.examples.length} endpoints with code examples`);

    return result;
  }
}
