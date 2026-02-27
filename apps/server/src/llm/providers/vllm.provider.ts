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
export class VllmProvider extends BaseLlmProvider {
  readonly name: LlmProviderName = 'vllm';
  protected readonly defaultModel: string;
  private readonly client: OpenAI;

  constructor(private configService: ConfigService) {
    super();
    this.defaultModel = this.configService.get('VLLM_MODEL', 'gpt-oss-120b');
    this.client = new OpenAI({
      baseURL: this.configService.get('VLLM_BASE_URL', 'http://10.10.20.81:36651/v1'),
      apiKey: this.configService.get('VLLM_API_KEY', 'EMPTY'),
    });
  }

  async chat(messages: LlmMessage[], options?: LlmChatOptions): Promise<LlmResult> {
    const response = await this.client.chat.completions.create({
      model: this.resolveModel(options),
      messages: messages.map((m) => ({ role: m.role, content: m.content })),
      temperature: options?.temperature ?? 0.7,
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
