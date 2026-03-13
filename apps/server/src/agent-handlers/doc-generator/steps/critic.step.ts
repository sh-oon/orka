import { Injectable, Logger } from '@nestjs/common';
import { TaskCommandService } from '../../../tasks/application/task-command.service';
import type {
  PipelineStep,
  PipelineStepContext,
  SharedState,
  StepMetadata,
} from '../../orchestrator/pipeline/pipeline.types';
import { getStepOutput } from '../../orchestrator/pipeline/pipeline.types';
import { CriticService } from '../services/critic.service';
import type { DocumentOutline, WriterOutput } from '../types/pipeline.types';

const PASSING_SCORE = 7;

@Injectable()
export class CriticStep implements PipelineStep {
  readonly stepId = 'critic';
  readonly metadata: StepMetadata = {
    description: '작성된 문서의 정확성과 완성도를 검토하고 피드백을 제공합니다',
    domain: 'doc-generator',
    requires: ['planner', 'writer'],
    produces: '리뷰 피드백',
  };
  private readonly logger = new Logger(CriticStep.name);

  constructor(
    private tasksService: TaskCommandService,
    private criticService: CriticService
  ) {}

  async execute(state: SharedState, context: PipelineStepContext): Promise<void> {
    const { taskId } = context;

    await this.tasksService.addMessage(
      taskId,
      'agent',
      [{ type: 'text', text: '작성된 문서의 정확성과 완성도를 검토합니다' }],
      { type: 'status', step: 'review', phase: 'start' }
    );

    const outline = getStepOutput<DocumentOutline>(state, 'planner');
    const writerOutput = getStepOutput<WriterOutput>(state, 'writer');

    if (!outline || !writerOutput) {
      this.logger.error('Missing outline or writer output in shared state');
      return;
    }

    const feedback = await this.criticService.review(
      state.context.userMessage,
      outline,
      writerOutput
    );

    state.history.push({
      stepId: this.stepId,
      output: feedback,
      timestamp: new Date().toISOString(),
    });

    if (
      feedback.needsRevision &&
      feedback.overallScore < PASSING_SCORE &&
      state.revisionCount < state.maxRevisions
    ) {
      state.revisionCount++;
      state.nextStep = 'writer';

      this.logger.log(
        `Critic score ${feedback.overallScore}/10 - sending back to writer (revision ${state.revisionCount})`
      );

      await this.tasksService.addMessage(
        taskId,
        'agent',
        [
          {
            type: 'text',
            text: `품질 ${feedback.overallScore}/10점 — 개선이 필요하여 다시 작성합니다`,
          },
        ],
        { type: 'status', step: 'review', phase: 'end' }
      );
    } else {
      state.nextStep = null;

      this.logger.log(`Critic score ${feedback.overallScore}/10 - proceeding to styler`);

      await this.tasksService.addMessage(
        taskId,
        'agent',
        [
          {
            type: 'text',
            text: `품질 ${feedback.overallScore}/10점으로 통과했습니다`,
          },
        ],
        { type: 'status', step: 'review', phase: 'end' }
      );
    }
  }
}
