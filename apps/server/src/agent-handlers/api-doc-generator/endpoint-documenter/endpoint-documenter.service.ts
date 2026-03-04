import { Injectable, Logger } from '@nestjs/common';
import { LlmService } from '../../../llm/llm.service';
import type { ApiDocumentation, NormalizedApiSpec } from '../types/api-doc.types';
import { buildEndpointDocumenterMessages } from './endpoint-documenter.prompt';

@Injectable()
export class EndpointDocumenterService {
  private readonly logger = new Logger(EndpointDocumenterService.name);

  constructor(private llm: LlmService) {}

  async document(spec: NormalizedApiSpec): Promise<ApiDocumentation> {
    const config = this.llm.resolveStepConfig('endpoint-documenter');
    const messages = buildEndpointDocumenterMessages(JSON.stringify(spec));

    this.logger.log(
      `Documenting ${spec.endpoints.length} endpoints with ${config.provider}/${config.model}`
    );

    const result = await this.llm.chatJson<ApiDocumentation>(messages, {
      provider: config.provider,
      model: config.model,
      temperature: 0.3,
      maxTokens: 4096,
    });

    this.logger.log(
      `Documentation generated: "${result.title}" — ${result.endpointDocs.length} endpoints documented`
    );

    return result;
  }
}
