import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import OpenAI from 'openai';
import type {
  LlmChatOptions,
  LlmMessage,
  LlmProviderName,
  LlmResult,
  LlmStreamCallback,
} from '../types';
import { BaseLlmProvider } from './base.provider';

@Injectable()
export class OpenRouterProvider extends BaseLlmProvider {
  readonly name: LlmProviderName = 'openrouter';
  protected readonly defaultModel: string;
  private readonly client: OpenAI;

  constructor(private configService: ConfigService) {
    super();
    this.defaultModel = this.configService.get(
      'OPENROUTER_MODEL',
      'meta-llama/llama-3.3-70b-instruct:free'
    );
    this.client = new OpenAI({
      baseURL: 'https://openrouter.ai/api/v1',
      apiKey: this.configService.get('OPENROUTER_API_KEY'),
      defaultHeaders: {
        'HTTP-Referer': this.configService.get('OPENROUTER_REFERER', ''),
        'X-Title': this.configService.get('OPENROUTER_TITLE', 'A2A-SaaS'),
      },
    });
  }

  async chat(messages: LlmMessage[], options?: LlmChatOptions): Promise<LlmResult> {
    const response = await this.client.chat.completions.create({
      model: this.resolveModel(options),
      messages: messages.map((m) => ({ role: m.role, content: m.content })),
      temperature: options?.temperature ?? 0.7,
      max_tokens: options?.maxTokens,
    });

    const choice = response.choices[0];
    return {
      content: choice.message.content ?? '',
      usage: response.usage
        ? {
            promptTokens: response.usage.prompt_tokens,
            completionTokens: response.usage.completion_tokens,
            totalTokens: response.usage.total_tokens,
          }
        : undefined,
    };
  }

  async chatStream(
    messages: LlmMessage[],
    onChunk: LlmStreamCallback,
    options?: LlmChatOptions
  ): Promise<LlmResult> {
    const stream = await this.client.chat.completions.create({
      model: this.resolveModel(options),
      messages: messages.map((m) => ({ role: m.role, content: m.content })),
      temperature: options?.temperature ?? 0.7,
      max_tokens: options?.maxTokens,
      stream: true,
    });

    let content = '';
    for await (const chunk of stream) {
      const delta = chunk.choices[0]?.delta?.content ?? '';
      if (delta) {
        content += delta;
        onChunk(delta);
      }
    }

    return { content };
  }
}
