import { Injectable, Logger } from '@nestjs/common';
import { TaskState } from '@orka/prisma';
import type {
  AgentHandler,
  AgentHandlerContext,
} from '../../agent-executor/agent-handler.interface';
import { LlmService } from '../../llm/llm.service';
import { TaskCommandService } from '../../tasks/application/task-command.service';
import { TavilySearchService } from '../web-search/services/tavily-search.service';
import { buildChatMessages } from './prompts/chat.prompt';
import { buildClassifyMessages, type ClassifyResult } from './prompts/classify.prompt';

@Injectable()
export class GeneralChatHandler implements AgentHandler {
  readonly handlerId = 'general-chat';
  readonly name = 'General Chat';
  readonly description = '범용 대화 에이전트 — 질문, 계획, 조언 등 다양한 요청에 대화형으로 응답';
  private readonly logger = new Logger(GeneralChatHandler.name);

  constructor(
    private tasksService: TaskCommandService,
    private llm: LlmService,
    private tavilySearch: TavilySearchService
  ) {}

  async handle(context: AgentHandlerContext): Promise<void> {
    const { taskId, userMessage, systemPrompt } = context;

    this.logger.log(`Starting general-chat for task ${taskId}`);

    // 1. Transition to WORKING
    await this.tasksService.transition(taskId, TaskState.WORKING);

    // 2. Classify: does this message need web search?
    const config = this.llm.resolveStepConfig('general-chat');
    const needsSearch = await this.classifyNeedsSearch(userMessage, config);

    // 3. Early return — answer directly without web search
    if (!needsSearch) {
      this.logger.log(`Task ${taskId}: no search needed, answering directly`);

      await this.tasksService.addMessage(
        taskId,
        'agent',
        [{ type: 'text', text: '답변을 작성합니다' }],
        { type: 'status', step: 'generate', phase: 'start' }
      );

      const messages = buildChatMessages(userMessage, undefined, systemPrompt);
      const result = await this.llm.chat(messages, {
        provider: config.provider,
        model: config.model,
        temperature: 0.7,
        maxTokens: 4096,
      });

      await this.tasksService.addMessage(taskId, 'agent', [{ type: 'text', text: result.content }]);
      await this.tasksService.transition(taskId, TaskState.COMPLETED);
      this.logger.log(`Task ${taskId} completed (direct answer)`);
      return;
    }

    // 4. Web search path
    const shortQuery = userMessage.length > 40 ? `${userMessage.slice(0, 40)}…` : userMessage;

    await this.tasksService.addMessage(
      taskId,
      'agent',
      [{ type: 'text', text: `"${shortQuery}"에 대해 웹을 검색합니다` }],
      { type: 'status', step: 'search', phase: 'start' }
    );

    const searchResult = await this.tavilySearch.search(userMessage);
    const hasResults = searchResult.results.length > 0;

    await this.tasksService.addMessage(
      taskId,
      'agent',
      [
        {
          type: 'text',
          text: hasResults
            ? `${searchResult.results.length}건의 관련 자료를 찾았습니다`
            : '관련 검색 결과가 없어 기존 지식으로 답변합니다',
        },
      ],
      { type: 'status', step: 'search', phase: 'end' }
    );

    // 5. LLM chat with search context
    await this.tasksService.addMessage(
      taskId,
      'agent',
      [
        {
          type: 'text',
          text: hasResults ? '검색 결과를 참고하여 답변을 작성합니다' : '답변을 작성합니다',
        },
      ],
      { type: 'status', step: 'generate', phase: 'start' }
    );

    const messages = buildChatMessages(
      userMessage,
      hasResults ? searchResult.results : undefined,
      systemPrompt
    );

    const result = await this.llm.chat(messages, {
      provider: config.provider,
      model: config.model,
      temperature: 0.7,
      maxTokens: 4096,
    });

    // 6. Send response & complete
    await this.tasksService.addMessage(taskId, 'agent', [{ type: 'text', text: result.content }]);
    await this.tasksService.transition(taskId, TaskState.COMPLETED);
    this.logger.log(`Task ${taskId} completed (with search)`);
  }

  private async classifyNeedsSearch(
    userMessage: string,
    config: { provider: string; model: string }
  ): Promise<boolean> {
    try {
      const messages = buildClassifyMessages(userMessage);
      const classification = await this.llm.chatJson<ClassifyResult>(messages, {
        provider: config.provider as 'vllm',
        model: config.model,
        temperature: 0.2,
        maxTokens: 128,
      });

      this.logger.debug(
        `Classify result: needsSearch=${classification.needsSearch}, reason=${classification.reason}`
      );

      return classification.needsSearch;
    } catch (error) {
      this.logger.warn(`Classification failed, falling back to search: ${error}`);
      return true;
    }
  }
}
