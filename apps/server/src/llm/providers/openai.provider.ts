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
export class OpenAIProvider extends BaseLlmProvider {
  readonly name: LlmProviderName = 'openai';
  protected readonly defaultModel: string;
  private readonly client: OpenAI;

  constructor(private configService: ConfigService) {
    super();
    this.defaultModel = this.configService.get('OPENAI_MODEL', 'gpt-4o');
    this.client = new OpenAI({
      apiKey: this.configService.get('OPENAI_API_KEY'),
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
