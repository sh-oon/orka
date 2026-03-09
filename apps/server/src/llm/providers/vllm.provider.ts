import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { OpenAICompatibleProvider } from './openai-compatible.provider';

@Injectable()
export class VllmProvider extends OpenAICompatibleProvider {
  constructor(configService: ConfigService) {
    super({
      providerName: 'vllm',
      apiKey: configService.get('VLLM_API_KEY', 'EMPTY'),
      defaultModel: configService.get('VLLM_MODEL', 'gpt-oss-120b'),
      baseURL: configService.get('VLLM_BASE_URL', 'http://10.10.20.81:36651/v1'),
    });
  }
}
