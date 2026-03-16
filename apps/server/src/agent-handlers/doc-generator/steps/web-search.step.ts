import { Injectable, Logger } from '@nestjs/common';
import { TaskCommandService } from '../../../tasks/application/task-command.service';
import type {
  PipelineStep,
  PipelineStepContext,
  SharedState,
  StepMetadata,
} from '../../orchestrator/pipeline/pipeline.types';
import { TavilySearchService } from '../../web-search/services/tavily-search.service';

@Injectable()
export class WebSearchStep implements PipelineStep {
  readonly stepId = 'web-search';
  readonly metadata: StepMetadata = {
    description: '사용자 요청과 관련된 최신 자료를 웹에서 검색합니다',
    domain: 'doc-generator',
    requires: [],
    produces: '웹 검색 결과',
  };
  private readonly logger = new Logger(WebSearchStep.name);

  constructor(
    private tasksService: TaskCommandService,
    private tavilySearch: TavilySearchService
  ) {}

  async execute(state: SharedState, context: PipelineStepContext): Promise<void> {
    const { taskId } = context;
    const query = state.context.userMessage;
    const shortQuery = query.length > 40 ? `${query.slice(0, 40)}…` : query;

    await this.tasksService.addMessage(
      taskId,
      'agent',
      [{ type: 'text', text: `"${shortQuery}" 관련 자료를 웹에서 검색합니다` }],
      { type: 'status', step: 'search', phase: 'start' }
    );

    const searchResult = await this.tavilySearch.search(query);

    this.logger.log(
      `Web search found ${searchResult.results.length} results in ${searchResult.responseTime}ms`
    );

    state.history.push({
      stepId: this.stepId,
      output: searchResult.results,
      timestamp: new Date().toISOString(),
    });

    await this.tasksService.addMessage(
      taskId,
      'agent',
      [
        {
          type: 'text',
          text:
            searchResult.results.length > 0
              ? `${searchResult.results.length}건의 참고 자료를 수집했습니다`
              : '관련 검색 결과가 없어 기존 지식을 활용합니다',
        },
      ],
      { type: 'status', step: 'search', phase: 'end' }
    );
  }
}
