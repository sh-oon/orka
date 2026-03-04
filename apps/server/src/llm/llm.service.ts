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
      'openrouter'
    );
    this.logger.log(`LLM default provider: ${this.defaultProvider}`);
  }

  resolveStepConfig(stepName: string): StepLlmConfig {
    const provider: LlmProviderName = 'vllm';
    const model = this.getStepModel(provider, stepName) ?? this.getDefaultModel(provider);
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
    if (provider === 'vllm') {
      return 'gpt-oss-120b';
    }
    if (provider === 'gemini') {
      const geminiModels: Record<string, string> = {
        orchestrator: 'gemini-2.0-flash',
        'general-chat': 'gemini-2.0-flash',
        'web-search': 'gemini-2.0-flash',
        planner: 'gemini-2.0-flash',
        writer: 'gemini-2.0-flash',
        critic: 'gemini-2.0-flash',
        styler: 'gemini-2.0-flash',
        'document-parser': 'gemini-2.0-flash',
        'requirement-extractor': 'gemini-2.0-flash',
        'task-decomposer': 'gemini-2.0-flash',
        estimator: 'gemini-2.0-flash',
        // test-case-generator
        'requirement-parser': 'gemini-2.0-flash',
        'scenario-designer': 'gemini-2.0-flash',
        'test-case-writer': 'gemini-2.0-flash',
        'coverage-analyzer': 'gemini-2.0-flash',
        // sprint-planner
        'backlog-parser': 'gemini-2.0-flash',
        'dependency-analyzer': 'gemini-2.0-flash',
        'sprint-allocator': 'gemini-2.0-flash',
        'risk-assessor': 'gemini-2.0-flash',
        // api-doc-generator
        'spec-parser': 'gemini-2.0-flash',
        'endpoint-documenter': 'gemini-2.0-flash',
        'example-generator': 'gemini-2.0-flash',
        'doc-reviewer': 'gemini-2.0-flash',
        // diagram-generator
        'intent-analyzer': 'gemini-2.0-flash',
        'diagram-planner': 'gemini-2.0-flash',
        'mermaid-generator': 'gemini-2.0-flash',
        'diagram-reviewer': 'gemini-2.0-flash',
      };
      return geminiModels[step];
    }
    if (provider === 'openrouter') {
      const freeModels: Record<string, string> = {
        orchestrator: 'mistralai/mistral-small-3.1-24b-instruct:free',
        'general-chat': 'mistralai/mistral-small-3.1-24b-instruct:free',
        'web-search': 'mistralai/mistral-small-3.1-24b-instruct:free',
        planner: 'qwen/qwen3-coder:free',
        writer: 'mistralai/mistral-small-3.1-24b-instruct:free',
        critic: 'mistralai/mistral-small-3.1-24b-instruct:free',
        styler: 'qwen/qwen3-coder:free',
        'document-parser': 'mistralai/mistral-small-3.1-24b-instruct:free',
        'requirement-extractor': 'qwen/qwen3-coder:free',
        'task-decomposer': 'qwen/qwen3-coder:free',
        estimator: 'mistralai/mistral-small-3.1-24b-instruct:free',
        // test-case-generator
        'requirement-parser': 'mistralai/mistral-small-3.1-24b-instruct:free',
        'scenario-designer': 'qwen/qwen3-coder:free',
        'test-case-writer': 'qwen/qwen3-coder:free',
        'coverage-analyzer': 'mistralai/mistral-small-3.1-24b-instruct:free',
        // sprint-planner
        'backlog-parser': 'mistralai/mistral-small-3.1-24b-instruct:free',
        'dependency-analyzer': 'qwen/qwen3-coder:free',
        'sprint-allocator': 'qwen/qwen3-coder:free',
        'risk-assessor': 'mistralai/mistral-small-3.1-24b-instruct:free',
        // api-doc-generator
        'spec-parser': 'mistralai/mistral-small-3.1-24b-instruct:free',
        'endpoint-documenter': 'qwen/qwen3-coder:free',
        'example-generator': 'qwen/qwen3-coder:free',
        'doc-reviewer': 'mistralai/mistral-small-3.1-24b-instruct:free',
        // diagram-generator
        'intent-analyzer': 'mistralai/mistral-small-3.1-24b-instruct:free',
        'diagram-planner': 'qwen/qwen3-coder:free',
        'mermaid-generator': 'qwen/qwen3-coder:free',
        'diagram-reviewer': 'mistralai/mistral-small-3.1-24b-instruct:free',
      };
      return freeModels[step];
    }
    return undefined;
  }

  private getDefaultModel(provider: LlmProviderName): string {
    const modelKeys: Record<LlmProviderName, string> = {
      openai: 'OPENAI_MODEL',
      anthropic: 'ANTHROPIC_MODEL',
      gemini: 'GOOGLE_MODEL',
      openrouter: 'OPENROUTER_MODEL',
      vllm: 'VLLM_MODEL',
    };
    const defaults: Record<LlmProviderName, string> = {
      openai: 'gpt-4o',
      anthropic: 'claude-sonnet-4-20250514',
      gemini: 'gemini-2.5-flash-lite',
      openrouter: 'meta-llama/llama-3.3-70b-instruct:free',
      vllm: 'gpt-oss-120b',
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
