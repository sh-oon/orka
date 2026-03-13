import { Injectable, Logger } from '@nestjs/common';
import { TaskCommandService } from '../../../tasks/application/task-command.service';
import type {
  PipelineStep,
  PipelineStepContext,
  SharedState,
  StepMetadata,
} from '../../orchestrator/pipeline/pipeline.types';
import { getStepOutput } from '../../orchestrator/pipeline/pipeline.types';
import type { ApiDocumentation, ApiExamples } from '../types/api-doc.types';
import { DocReviewerService } from './doc-reviewer.service';

const PASSING_SCORE = 6;

@Injectable()
export class DocReviewerStep implements PipelineStep {
  readonly stepId = 'doc-reviewer';
  readonly metadata: StepMetadata = {
    description: '생성된 API 문서와 코드 예제의 품질을 리뷰하고 피드백을 제공합니다',
    domain: 'api-doc-generator',
    requires: ['endpoint-documenter', 'example-generator'],
    produces: '리뷰 피드백',
  };
  private readonly logger = new Logger(DocReviewerStep.name);

  constructor(
    private tasksService: TaskCommandService,
    private reviewerService: DocReviewerService
  ) {}

  async execute(state: SharedState, context: PipelineStepContext): Promise<void> {
    const { taskId } = context;

    await this.tasksService.addMessage(
      taskId,
      'agent',
      [{ type: 'text', text: '생성된 문서와 예제의 품질을 리뷰하고 있습니다' }],
      { type: 'status', step: 'doc-reviewer', phase: 'start' }
    );

    const docs = getStepOutput<ApiDocumentation>(state, 'endpoint-documenter');
    if (!docs) {
      this.logger.error('Missing endpoint-documenter output in shared state');
      return;
    }

    const examples = getStepOutput<ApiExamples>(state, 'example-generator');
    if (!examples) {
      this.logger.error('Missing example-generator output in shared state');
      return;
    }

    const review = await this.reviewerService.review(docs, examples);

    state.history.push({
      stepId: this.stepId,
      output: review,
      timestamp: new Date().toISOString(),
    });

    if (review.overallScore < PASSING_SCORE && state.revisionCount < state.maxRevisions) {
      state.nextStep = 'endpoint-documenter';
      state.revisionCount++;

      this.logger.warn(
        `Doc review score ${review.overallScore} < ${PASSING_SCORE}, ` +
          `requesting revision (${state.revisionCount}/${state.maxRevisions})`
      );

      await this.tasksService.addMessage(
        taskId,
        'agent',
        [
          {
            type: 'text',
            text: `품질 ${review.overallScore}/10점 — 개선이 필요하여 문서를 다시 생성합니다 (${state.revisionCount}/${state.maxRevisions})`,
          },
        ],
        { type: 'status', step: 'doc-reviewer', phase: 'end' }
      );
    } else {
      state.nextStep = null;

      this.logger.log(`Doc review score ${review.overallScore}/10 — proceeding to renderer`);

      await this.tasksService.addMessage(
        taskId,
        'agent',
        [
          {
            type: 'text',
            text: `품질 ${review.overallScore}/10점으로 통과했습니다 (이슈 ${review.issues.length}건)`,
          },
        ],
        { type: 'status', step: 'doc-reviewer', phase: 'end' }
      );
    }
  }
}
