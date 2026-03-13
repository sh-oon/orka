import { Injectable, Logger } from '@nestjs/common';
import { TaskState } from '@orka/prisma';
import type {
  AgentHandler,
  AgentHandlerContext,
} from '../../agent-executor/agent-handler.interface';
import { TaskCommandService } from '../../tasks/application/task-command.service';
import { SynthesizerService } from './services/synthesizer.service';
import { TavilySearchService } from './services/tavily-search.service';

@Injectable()
export class WebSearchHandler implements AgentHandler {
  readonly handlerId = 'web-search';
  readonly name = 'Web Search';
  readonly description = '웹 검색 기반 실시간 정보 조회 및 답변 생성';
  private readonly logger = new Logger(WebSearchHandler.name);

  constructor(
    private tasksService: TaskCommandService,
    private tavilySearch: TavilySearchService,
    private synthesizer: SynthesizerService
  ) {}

  async handle(context: AgentHandlerContext): Promise<void> {
    const { taskId, userMessage } = context;
    const shortQuery = userMessage.length > 40 ? `${userMessage.slice(0, 40)}…` : userMessage;

    this.logger.log(`Starting web-search for task ${taskId}`);

    // 1. Transition to WORKING
    await this.tasksService.transition(taskId, TaskState.WORKING);

    // 2. Search
    await this.tasksService.addMessage(
      taskId,
      'agent',
      [{ type: 'text', text: `"${shortQuery}"(으)로 웹을 검색합니다` }],
      { type: 'status', step: 'search', phase: 'start' }
    );

    const searchResult = await this.tavilySearch.search(userMessage);

    // 3. No results → complete early
    if (searchResult.results.length === 0) {
      await this.tasksService.addMessage(
        taskId,
        'agent',
        [{ type: 'text', text: '관련 검색 결과를 찾지 못했습니다' }],
        { type: 'status', step: 'search', phase: 'end' }
      );
      await this.tasksService.addMessage(taskId, 'agent', [
        { type: 'text', text: '검색 결과를 찾지 못했습니다.' },
      ]);
      await this.tasksService.transition(taskId, TaskState.COMPLETED);
      return;
    }

    const domains = searchResult.results
      .slice(0, 3)
      .map((r) => {
        try {
          return new URL(r.url).hostname.replace('www.', '');
        } catch {
          return '';
        }
      })
      .filter(Boolean);
    const domainText = domains.length > 0 ? ` (${domains.join(', ')})` : '';

    await this.tasksService.addMessage(
      taskId,
      'agent',
      [
        {
          type: 'text',
          text: `${searchResult.results.length}건의 웹 페이지를 찾았습니다${domainText}`,
        },
      ],
      { type: 'status', step: 'search', phase: 'end' }
    );

    // 4. Synthesize
    await this.tasksService.addMessage(
      taskId,
      'agent',
      [{ type: 'text', text: '검색 결과를 종합하여 답변을 작성합니다' }],
      { type: 'status', step: 'synthesize', phase: 'start' }
    );

    const synthesis = await this.synthesizer.synthesize(userMessage, searchResult.results);

    await this.tasksService.addMessage(
      taskId,
      'agent',
      [{ type: 'text', text: '답변 작성 완료' }],
      {
        type: 'status',
        step: 'synthesize',
        phase: 'end',
      }
    );

    // 5. Final answer
    await this.tasksService.addMessage(taskId, 'agent', [{ type: 'text', text: synthesis.answer }]);

    // 6. Complete
    await this.tasksService.transition(taskId, TaskState.COMPLETED);
    this.logger.log(`Task ${taskId} completed successfully`);
  }
}
