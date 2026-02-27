export type LlmProviderName = 'openai' | 'anthropic' | 'gemini' | 'openrouter' | 'vllm';

export type LlmRole = 'system' | 'user' | 'assistant';

export interface LlmMessage {
  role: LlmRole;
  content: string;
}

export interface LlmChatOptions {
  model?: string;
  temperature?: number;
  maxTokens?: number;
  provider?: LlmProviderName;
}

export interface LlmResult {
  content: string;
  usage?: { promptTokens: number; completionTokens: number; totalTokens: number };
}

export type LlmStreamCallback = (chunk: string) => void;

export interface LlmProvider {
  readonly name: LlmProviderName;
  chat(messages: LlmMessage[], options?: LlmChatOptions): Promise<LlmResult>;
  chatStream(
    messages: LlmMessage[],
    onChunk: LlmStreamCallback,
    options?: LlmChatOptions
  ): Promise<LlmResult>;
}

export interface StepLlmConfig {
  provider: LlmProviderName;
  model: string;
}
