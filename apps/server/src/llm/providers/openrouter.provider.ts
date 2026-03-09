import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { OpenAICompatibleProvider } from './openai-compatible.provider';

@Injectable()
export class OpenRouterProvider extends OpenAICompatibleProvider {
  constructor(configService: ConfigService) {
    super({
      providerName: 'openrouter',
      apiKey: configService.get('OPENROUTER_API_KEY', ''),
      defaultModel: configService.get(
        'OPENROUTER_MODEL',
        'mistralai/mistral-small-3.1-24b-instruct:free'
      ),
      baseURL: 'https://openrouter.ai/api/v1',
      defaultHeaders: {
        'HTTP-Referer': configService.get('OPENROUTER_REFERER', ''),
        'X-Title': configService.get('OPENROUTER_TITLE', 'A2A-SaaS'),
      },
    });
  }
}
