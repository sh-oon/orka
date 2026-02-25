import type {
  LlmChatOptions,
  LlmMessage,
  LlmProvider,
  LlmProviderName,
  LlmResult,
  LlmStreamCallback,
} from '../types';

export abstract class BaseLlmProvider implements LlmProvider {
  abstract readonly name: LlmProviderName;
  protected abstract readonly defaultModel: string;

  abstract chat(messages: LlmMessage[], options?: LlmChatOptions): Promise<LlmResult>;
  abstract chatStream(
    messages: LlmMessage[],
    onChunk: LlmStreamCallback,
    options?: LlmChatOptions
  ): Promise<LlmResult>;

  protected resolveModel(options?: LlmChatOptions): string {
    return options?.model ?? this.defaultModel;
  }
}
