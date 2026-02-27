import { Global, Logger, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { LlmService } from './llm.service';
import { AnthropicProvider } from './providers/anthropic.provider';
import { GeminiProvider } from './providers/gemini.provider';
import { OpenAIProvider } from './providers/openai.provider';
import { OpenRouterProvider } from './providers/openrouter.provider';
import { VllmProvider } from './providers/vllm.provider';

@Global()
@Module({
  providers: [
    {
      provide: LlmService,
      useFactory: (configService: ConfigService) => {
        const logger = new Logger('LlmModule');
        const providers = [];

        if (configService.get('GOOGLE_API_KEY')) {
          providers.push(new GeminiProvider(configService));
          logger.log('Registered LLM provider: gemini');
        }
        if (configService.get('OPENAI_API_KEY')) {
          providers.push(new OpenAIProvider(configService));
          logger.log('Registered LLM provider: openai');
        }
        if (configService.get('ANTHROPIC_API_KEY')) {
          providers.push(new AnthropicProvider(configService));
          logger.log('Registered LLM provider: anthropic');
        }
        if (configService.get('OPENROUTER_API_KEY')) {
          providers.push(new OpenRouterProvider(configService));
          logger.log('Registered LLM provider: openrouter');
        }
        // vLLM: 내부망 서버 — 환경변수 없어도 기본값으로 등록
        providers.push(new VllmProvider(configService));
        logger.log('Registered LLM provider: vllm');

        if (providers.length === 0) {
          logger.warn('No LLM API keys configured. Set at least GOOGLE_API_KEY.');
        }

        return new LlmService(configService, ...providers);
      },
      inject: [ConfigService],
    },
  ],
  exports: [LlmService],
})
export class LlmModule {}
