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
    this.defaultProvider = this.configService.get<LlmProviderName>('LLM_DEFAULT_PROVIDER', 'vllm');
    this.logger.log(`LLM default provider: ${this.defaultProvider}`);
  }

  resolveStepConfig(stepName: string): StepLlmConfig {
    const provider = this.defaultProvider;
    const model = this.getStepModel(provider, stepName) ?? this.getDefaultModel(provider);
    return { provider, model };
  }

  async chat(messages: LlmMessage[], options?: LlmChatOptions): Promise<LlmResult> {
    const provider = this.getProvider(options?.provider);
    return provider.chat(messages, options);
  }

  async chatJson<T>(messages: LlmMessage[], options?: LlmChatOptions): Promise<T> {
    const maxRetries = 2;
    let currentMaxTokens = options?.maxTokens;

    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      const attemptOptions = { ...options, maxTokens: currentMaxTokens };

      // Final attempt: use streaming to accumulate full response
      const result =
        attempt === maxRetries
          ? await this.chatStreamAccumulate(messages, attemptOptions)
          : await this.chat(messages, attemptOptions);

      // Detect token limit truncation
      const truncatedByLimit = result.finishReason === 'length';
      if (truncatedByLimit) {
        this.logger.warn(
          `Response truncated by token limit (finish_reason=length, ` +
            `maxTokens=${currentMaxTokens ?? 'default'}, ` +
            `completionTokens=${result.usage?.completionTokens ?? '?'})`
        );
      }

      try {
        return this.parseJson<T>(result.content);
      } catch (err) {
        const isLast = attempt === maxRetries;
        this.logger.warn(
          `JSON parse failed (attempt ${attempt + 1}/${maxRetries + 1}): ${
            err instanceof Error ? err.message : err
          }${isLast ? '' : ', retrying...'}`
        );

        if (isLast) {
          throw new Error(
            `LLM returned invalid JSON after ${maxRetries + 1} attempts. ` +
              `finishReason=${result.finishReason}, ` +
              `Raw response (first 500 chars): ${result.content.slice(0, 500)}`
          );
        }

        // Escalate maxTokens on retry when truncated
        if (truncatedByLimit && currentMaxTokens) {
          currentMaxTokens = Math.min(currentMaxTokens * 2, 32768);
          this.logger.log(`Escalating maxTokens to ${currentMaxTokens} for retry`);
        }
      }
    }

    // unreachable, but TypeScript needs it
    throw new Error('chatJson: unexpected state');
  }

  private async chatStreamAccumulate(
    messages: LlmMessage[],
    options?: LlmChatOptions
  ): Promise<LlmResult> {
    this.logger.log('Using streaming accumulation for JSON response');
    return this.chatStream(messages, () => {}, options);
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

    // Strip markdown code fences
    const fenceMatch = cleaned.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (fenceMatch) {
      cleaned = fenceMatch[1].trim();
    }

    // Strip leading text before first { or [
    const firstBrace = cleaned.search(/[[{]/);
    if (firstBrace > 0) {
      cleaned = cleaned.slice(firstBrace);
    }

    try {
      return JSON.parse(cleaned) as T;
    } catch {
      // Attempt to repair truncated JSON by closing open braces/brackets
      const repaired = this.repairTruncatedJson(cleaned);
      return JSON.parse(repaired) as T;
    }
  }

  private repairTruncatedJson(json: string): string {
    let repaired = json;
    const openBraces = (repaired.match(/{/g) || []).length;
    const closeBraces = (repaired.match(/}/g) || []).length;
    const openBrackets = (repaired.match(/\[/g) || []).length;
    const closeBrackets = (repaired.match(/]/g) || []).length;

    // Remove trailing comma if present
    repaired = repaired.replace(/,\s*$/, '');

    // Close unclosed strings (rough heuristic)
    const quotes = (repaired.match(/(?<!\\)"/g) || []).length;
    if (quotes % 2 !== 0) {
      repaired += '"';
    }

    // Close brackets and braces
    for (let i = 0; i < openBrackets - closeBrackets; i++) {
      repaired += ']';
    }
    for (let i = 0; i < openBraces - closeBraces; i++) {
      repaired += '}';
    }

    return repaired;
  }
}
