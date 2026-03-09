import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { OpenAICompatibleProvider } from './openai-compatible.provider';

@Injectable()
export class OpenAIProvider extends OpenAICompatibleProvider {
  constructor(configService: ConfigService) {
    super({
      providerName: 'openai',
      apiKey: configService.get('OPENAI_API_KEY', ''),
      defaultModel: configService.get('OPENAI_MODEL', 'gpt-4o'),
    });
  }
}
