import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type {
  LlmChatOptions,
  LlmMessage,
  LlmProvider,
  LlmProviderName,
  LlmResult,
  LlmStreamCallback,
  StepLlmConfig,
} from './types';

@Injectable()
export class LlmService {
  private readonly logger = new Logger(LlmService.name);
  private readonly providers = new Map<LlmProviderName, LlmProvider>();
  private readonly defaultProvider: LlmProviderName;

  constructor(
    private configService: ConfigService,
    ...llmProviders: LlmProvider[]
  ) {
    for (const provider of llmProviders) {
      this.providers.set(provider.name, provider);
    }
    this.defaultProvider = this.configService.get<LlmProviderName>(
      'LLM_DEFAULT_PROVIDER',
      'gemini'
    );
    this.logger.log(`LLM default provider: ${this.defaultProvider}`);
  }

  resolveStepConfig(stepName: string): StepLlmConfig {
    const upperStep = stepName.toUpperCase();
    const provider =
      this.configService.get<LlmProviderName>(`LLM_${upperStep}_PROVIDER`) ?? this.defaultProvider;
    const model =
      this.configService.get<string>(`LLM_${upperStep}_MODEL`) ??
      this.getStepModel(provider, stepName) ??
      this.getDefaultModel(provider);
    return { provider, model };
  }

  async chat(messages: LlmMessage[], options?: LlmChatOptions): Promise<LlmResult> {
    const provider = this.getProvider(options?.provider);
    return provider.chat(messages, options);
  }

  async chatJson<T>(messages: LlmMessage[], options?: LlmChatOptions): Promise<T> {
    const result = await this.chat(messages, options);
    return this.parseJson<T>(result.content);
  }

  async chatStream(
    messages: LlmMessage[],
    onChunk: LlmStreamCallback,
    options?: LlmChatOptions
  ): Promise<LlmResult> {
    const provider = this.getProvider(options?.provider);
    return provider.chatStream(messages, onChunk, options);
  }

  private getProvider(name?: LlmProviderName): LlmProvider {
    const providerName = name ?? this.defaultProvider;
    const provider = this.providers.get(providerName);
    if (!provider) {
      throw new Error(`LLM provider "${providerName}" not registered`);
    }
    return provider;
  }

  private getStepModel(provider: LlmProviderName, step: string): string | undefined {
    if (provider !== 'openrouter') return undefined;
    const freeModels: Record<string, string> = {
      orchestrator: 'meta-llama/llama-3.3-70b-instruct:free',
      'general-chat': 'nousresearch/hermes-3-llama-3.1-405b:free',
      'web-search': 'meta-llama/llama-3.3-70b-instruct:free',
      planner: 'qwen/qwen3-235b-a22b-thinking-2507',
      writer: 'nousresearch/hermes-3-llama-3.1-405b:free',
      critic: 'meta-llama/llama-3.3-70b-instruct:free',
      styler: 'qwen/qwen3-coder:free',
    };
    return freeModels[step];
  }

  private getDefaultModel(provider: LlmProviderName): string {
    const modelKeys: Record<LlmProviderName, string> = {
      openai: 'OPENAI_MODEL',
      anthropic: 'ANTHROPIC_MODEL',
      gemini: 'GOOGLE_MODEL',
      openrouter: 'OPENROUTER_MODEL',
    };
    const defaults: Record<LlmProviderName, string> = {
      openai: 'gpt-4o',
      anthropic: 'claude-sonnet-4-20250514',
      gemini: 'gemini-2.5-flash-lite',
      openrouter: 'meta-llama/llama-3.3-70b-instruct:free',
    };
    return this.configService.get(modelKeys[provider], defaults[provider]);
  }

  private parseJson<T>(content: string): T {
    let cleaned = content.trim();
    const fenceMatch = cleaned.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (fenceMatch) {
      cleaned = fenceMatch[1].trim();
    }
    return JSON.parse(cleaned) as T;
  }
}
