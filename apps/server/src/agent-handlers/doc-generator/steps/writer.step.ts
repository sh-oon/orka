import { Injectable, Logger } from '@nestjs/common';
import { LlmService } from '../../../llm/llm.service';
import { TaskCommandService } from '../../../tasks/application/task-command.service';
import type {
  PipelineStep,
  PipelineStepContext,
  SharedState,
  StepMetadata,
} from '../../orchestrator/pipeline/pipeline.types';
import { getStepOutput } from '../../orchestrator/pipeline/pipeline.types';
import type { TavilySearchResult } from '../../web-search/types';
import { buildWriterMessagesWithSearch } from '../prompts';
import { buildPresentationWriterMessages } from '../prompts/writer-presentation.prompt';
import type { CriticFeedback, DocumentOutline, WriterOutput } from '../types/pipeline.types';

@Injectable()
export class WriterStep implements PipelineStep {
  readonly stepId = 'writer';
  readonly metadata: StepMetadata = {
    description: '아웃라인을 바탕으로 본문을 작성합니다',
    domain: 'doc-generator',
    requires: ['planner'],
    produces: '작성된 문서',
  };
  private readonly logger = new Logger(WriterStep.name);

  constructor(
    private tasksService: TaskCommandService,
    private llm: LlmService
  ) {}

  async execute(state: SharedState, context: PipelineStepContext): Promise<void> {
    const { taskId } = context;

    const isRevision = state.revisionCount > 0;

    await this.tasksService.addMessage(
      taskId,
      'agent',
      [
        {
          type: 'text',
          text: isRevision
            ? `검토 피드백을 반영하여 본문을 수정합니다 (${state.revisionCount}차 수정)`
            : '기획안을 바탕으로 본문을 작성합니다',
        },
      ],
      { type: 'status', step: 'write', phase: 'start' }
    );

    const outline = getStepOutput<DocumentOutline>(state, 'planner');
    const searchResults = getStepOutput<TavilySearchResult[]>(state, 'web-search');
    const criticFeedback = getStepOutput<CriticFeedback>(state, 'critic');

    if (!outline) {
      this.logger.error('No outline found in shared state');
      return;
    }

    const isPresentation = state.context.outputFormat === 'presentation';

    const messages = isPresentation
      ? buildPresentationWriterMessages(
          state.context.userMessage,
          outline,
          searchResults ?? undefined,
          criticFeedback ?? undefined
        )
      : buildWriterMessagesWithSearch(
          state.context.userMessage,
          outline,
          searchResults,
          criticFeedback
        );

    const config = this.llm.resolveStepConfig('writer');
    this.logger.log(
      `Writing document with ${config.provider}/${config.model}${isRevision ? ' (revision)' : ''}`
    );

    const writerOutput = await this.llm.chatJson<WriterOutput>(messages, {
      provider: config.provider,
      model: config.model,
      temperature: 0.7,
      maxTokens: 16384,
    });

    this.logger.log(
      `Document written: ${writerOutput.sections.length} sections, ${writerOutput.totalWordCount} words`
    );

    state.history.push({
      stepId: this.stepId,
      output: writerOutput,
      timestamp: new Date().toISOString(),
    });

    await this.tasksService.addMessage(
      taskId,
      'agent',
      [
        {
          type: 'text',
          text: `${writerOutput.sections.length}개 섹션, 총 ${writerOutput.totalWordCount}자 작성 완료`,
        },
      ],
      { type: 'status', step: 'write', phase: 'end' }
    );
  }
}
