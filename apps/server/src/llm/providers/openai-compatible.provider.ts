import { Logger } from '@nestjs/common';
import OpenAI from 'openai';
import type {
  LlmChatOptions,
  LlmFinishReason,
  LlmMessage,
  LlmProviderName,
  LlmResult,
  LlmStreamCallback,
} from '../types';
import { BaseLlmProvider } from './base.provider';

export interface OpenAICompatibleConfig {
  providerName: LlmProviderName;
  apiKey: string;
  defaultModel: string;
  baseURL?: string;
  defaultHeaders?: Record<string, string>;
}

export abstract class OpenAICompatibleProvider extends BaseLlmProvider {
  readonly name: LlmProviderName;
  protected readonly defaultModel: string;
  protected readonly client: OpenAI;
  protected readonly logger: Logger;

  constructor(config: OpenAICompatibleConfig) {
    super();
    this.name = config.providerName;
    this.defaultModel = config.defaultModel;
    this.logger = new Logger(this.constructor.name);
    this.client = new OpenAI({
      apiKey: config.apiKey,
      ...(config.baseURL ? { baseURL: config.baseURL } : {}),
      ...(config.defaultHeaders ? { defaultHeaders: config.defaultHeaders } : {}),
    });
  }

  async chat(messages: LlmMessage[], options?: LlmChatOptions): Promise<LlmResult> {
    const model = this.resolveModel(options);
    this.logger.log(`Chat request with model: ${model}`);

    const response = await this.client.chat.completions.create({
      model,
      messages: messages.map((m) => ({ role: m.role, content: m.content })),
      temperature: options?.temperature ?? 0.7,
      max_tokens: options?.maxTokens,
    });

    const choice = response.choices[0];
    const finishReason: LlmFinishReason = (choice.finish_reason as LlmFinishReason) ?? 'unknown';
    return {
      content: choice.message.content ?? '',
      finishReason,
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
    const model = this.resolveModel(options);
    this.logger.log(`Stream request with model: ${model}`);

    const stream = await this.client.chat.completions.create({
      model,
      messages: messages.map((m) => ({ role: m.role, content: m.content })),
      temperature: options?.temperature ?? 0.7,
      max_tokens: options?.maxTokens,
      stream: true,
      stream_options: { include_usage: true },
    });

    let content = '';
    let finishReason: LlmFinishReason = 'unknown';
    let usage: LlmResult['usage'];
    for await (const chunk of stream) {
      const delta = chunk.choices[0]?.delta?.content ?? '';
      if (delta) {
        content += delta;
        onChunk(delta);
      }
      const chunkFinish = chunk.choices[0]?.finish_reason;
      if (chunkFinish) {
        finishReason = chunkFinish as LlmFinishReason;
      }
      if (chunk.usage) {
        usage = {
          promptTokens: chunk.usage.prompt_tokens,
          completionTokens: chunk.usage.completion_tokens,
          totalTokens: chunk.usage.total_tokens,
        };
      }
    }

    return { content, finishReason, usage };
  }
}
