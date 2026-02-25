import { GoogleGenerativeAI } from '@google/generative-ai';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type {
  LlmChatOptions,
  LlmMessage,
  LlmProviderName,
  LlmResult,
  LlmStreamCallback,
} from '../types';
import { BaseLlmProvider } from './base.provider';

@Injectable()
export class GeminiProvider extends BaseLlmProvider {
  readonly name: LlmProviderName = 'gemini';
  protected readonly defaultModel: string;
  private readonly genAI: GoogleGenerativeAI;

  constructor(private configService: ConfigService) {
    super();
    this.defaultModel = this.configService.get('GOOGLE_MODEL', 'gemini-2.5-flash-lite');
    this.genAI = new GoogleGenerativeAI(this.configService.get('GOOGLE_API_KEY', ''));
  }

  async chat(messages: LlmMessage[], options?: LlmChatOptions): Promise<LlmResult> {
    const model = this.resolveModel(options);
    const systemMessage = messages.find((m) => m.role === 'system');
    const chatMessages = messages
      .filter((m) => m.role !== 'system')
      .map((m) => ({
        role: m.role === 'assistant' ? ('model' as const) : ('user' as const),
        parts: [{ text: m.content }],
      }));

    const genModel = this.genAI.getGenerativeModel({
      model,
      systemInstruction: systemMessage?.content,
      generationConfig: {
        temperature: options?.temperature ?? 0.7,
        maxOutputTokens: options?.maxTokens,
      },
    });

    const lastMessage = chatMessages.pop();
    if (!lastMessage) {
      return { content: '' };
    }

    const chat = genModel.startChat({
      history: chatMessages,
    });

    const result = await chat.sendMessage(lastMessage.parts);
    const response = result.response;

    return {
      content: response.text(),
      usage: response.usageMetadata
        ? {
            promptTokens: response.usageMetadata.promptTokenCount ?? 0,
            completionTokens: response.usageMetadata.candidatesTokenCount ?? 0,
            totalTokens: response.usageMetadata.totalTokenCount ?? 0,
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
    const systemMessage = messages.find((m) => m.role === 'system');
    const chatMessages = messages
      .filter((m) => m.role !== 'system')
      .map((m) => ({
        role: m.role === 'assistant' ? ('model' as const) : ('user' as const),
        parts: [{ text: m.content }],
      }));

    const genModel = this.genAI.getGenerativeModel({
      model,
      systemInstruction: systemMessage?.content,
      generationConfig: {
        temperature: options?.temperature ?? 0.7,
        maxOutputTokens: options?.maxTokens,
      },
    });

    const lastMessage = chatMessages.pop();
    if (!lastMessage) {
      return { content: '' };
    }

    const chat = genModel.startChat({
      history: chatMessages,
    });

    const result = await chat.sendMessageStream(lastMessage.parts);
    let content = '';
    for await (const chunk of result.stream) {
      const text = chunk.text();
      if (text) {
        content += text;
        onChunk(text);
      }
    }

    return { content };
  }
}
