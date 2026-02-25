import { TaskState } from '@a2a/prisma';
import { Injectable, Logger } from '@nestjs/common';
import type {
  AgentHandler,
  AgentHandlerContext,
} from '../../agent-executor/agent-handler.interface';
import { LlmService } from '../../llm/llm.service';
import { TavilySearchService } from '../web-search/services/tavily-search.service';
import { buildChatMessages } from './prompts/chat.prompt';

@Injectable()
export class GeneralChatHandler implements AgentHandler {
  readonly handlerId = 'general-chat';
  readonly name = 'General Chat';
  readonly description = '범용 대화 에이전트 — 질문, 계획, 조언 등 다양한 요청에 대화형으로 응답';
  private readonly logger = new Logger(GeneralChatHandler.name);

  constructor(
    private llm: LlmService,
    private tavilySearch: TavilySearchService
  ) {}

  async handle(context: AgentHandlerContext): Promise<void> {
    const { taskId, userMessage, tasksService } = context;
    const shortQuery = userMessage.length > 40 ? `${userMessage.slice(0, 40)}…` : userMessage;

    this.logger.log(`Starting general-chat for task ${taskId}`);

    // 1. Transition to WORKING
    await tasksService.transition(taskId, TaskState.WORKING);

    // 2. Web search (best-effort)
    await tasksService.addMessage(
      taskId,
      'agent',
      [{ type: 'text', text: `"${shortQuery}"에 대해 웹을 검색합니다` }],
      { type: 'status', step: 'search', phase: 'start' }
    );

    const searchResult = await this.tavilySearch.search(userMessage);
    const hasResults = searchResult.results.length > 0;

    await tasksService.addMessage(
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

    // 3. LLM chat
    await tasksService.addMessage(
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

    const config = this.llm.resolveStepConfig('general-chat');
    const messages = buildChatMessages(userMessage, hasResults ? searchResult.results : undefined);

    const result = await this.llm.chat(messages, {
      provider: config.provider,
      model: config.model,
      temperature: 0.7,
      maxTokens: 4096,
    });

    // 4. Send response as text message
    await tasksService.addMessage(taskId, 'agent', [{ type: 'text', text: result.content }]);

    // 5. Complete
    await tasksService.transition(taskId, TaskState.COMPLETED);
    this.logger.log(`Task ${taskId} completed successfully`);
  }
}
