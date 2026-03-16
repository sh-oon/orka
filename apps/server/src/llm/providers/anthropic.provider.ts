import Anthropic from '@anthropic-ai/sdk';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type {
  LlmChatOptions,
  LlmFinishReason,
  LlmMessage,
  LlmProviderName,
  LlmResult,
  LlmStreamCallback,
} from '../types';
import { BaseLlmProvider } from './base.provider';

@Injectable()
export class AnthropicProvider extends BaseLlmProvider {
  readonly name: LlmProviderName = 'anthropic';
  protected readonly defaultModel: string;
  private readonly client: Anthropic;

  constructor(private configService: ConfigService) {
    super();
    this.defaultModel = this.configService.get('ANTHROPIC_MODEL', 'claude-sonnet-4-20250514');
    this.client = new Anthropic({
      apiKey: this.configService.get('ANTHROPIC_API_KEY'),
    });
  }

  async chat(messages: LlmMessage[], options?: LlmChatOptions): Promise<LlmResult> {
    const systemMessage = messages.find((m) => m.role === 'system');
    const nonSystemMessages = messages
      .filter((m) => m.role !== 'system')
      .map((m) => ({
        role: m.role as 'user' | 'assistant',
        content: m.content,
      }));

    const response = await this.client.messages.create({
      model: this.resolveModel(options),
      system: systemMessage?.content,
      messages: nonSystemMessages,
      temperature: options?.temperature ?? 0.7,
      max_tokens: options?.maxTokens ?? 4096,
    });

    const textBlock = response.content.find((b) => b.type === 'text');
    const finishReason: LlmFinishReason = response.stop_reason === 'max_tokens' ? 'length' : 'stop';
    return {
      content: textBlock?.text ?? '',
      finishReason,
      usage: {
        promptTokens: response.usage.input_tokens,
        completionTokens: response.usage.output_tokens,
        totalTokens: response.usage.input_tokens + response.usage.output_tokens,
      },
    };
  }

  async chatStream(
    messages: LlmMessage[],
    onChunk: LlmStreamCallback,
    options?: LlmChatOptions
  ): Promise<LlmResult> {
    const systemMessage = messages.find((m) => m.role === 'system');
    const nonSystemMessages = messages
      .filter((m) => m.role !== 'system')
      .map((m) => ({
        role: m.role as 'user' | 'assistant',
        content: m.content,
      }));

    const stream = this.client.messages.stream({
      model: this.resolveModel(options),
      system: systemMessage?.content,
      messages: nonSystemMessages,
      temperature: options?.temperature ?? 0.7,
      max_tokens: options?.maxTokens ?? 4096,
    });

    let content = '';
    for await (const event of stream) {
      if (event.type === 'content_block_delta' && event.delta.type === 'text_delta') {
        content += event.delta.text;
        onChunk(event.delta.text);
      }
    }

    const finalMessage = await stream.finalMessage();
    const finishReason: LlmFinishReason =
      finalMessage.stop_reason === 'max_tokens' ? 'length' : 'stop';
    return {
      content,
      finishReason,
      usage: {
        promptTokens: finalMessage.usage.input_tokens,
        completionTokens: finalMessage.usage.output_tokens,
        totalTokens: finalMessage.usage.input_tokens + finalMessage.usage.output_tokens,
      },
    };
  }
}
