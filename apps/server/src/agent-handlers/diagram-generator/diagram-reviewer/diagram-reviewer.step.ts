import { Injectable, Logger } from '@nestjs/common';
import { TaskCommandService } from '../../../tasks/application/task-command.service';
import type {
  PipelineStep,
  PipelineStepContext,
  SharedState,
  StepMetadata,
} from '../../orchestrator/pipeline/pipeline.types';
import { getStepOutput } from '../../orchestrator/pipeline/pipeline.types';
import type { DiagramIntent, MermaidOutput } from '../types/diagram.types';
import { DiagramReviewerService } from './diagram-reviewer.service';

@Injectable()
export class DiagramReviewerStep implements PipelineStep {
  readonly stepId = 'diagram-reviewer';
  readonly metadata: StepMetadata = {
    description: '생성된 Mermaid 다이어그램의 품질을 검토하고 개선합니다',
    domain: 'diagram-generator',
    requires: ['intent-analyzer', 'mermaid-generator'],
    produces: '리뷰 + 수정 코드',
  };
  private readonly logger = new Logger(DiagramReviewerStep.name);

  constructor(
    private tasksService: TaskCommandService,
    private reviewerService: DiagramReviewerService
  ) {}

  async execute(state: SharedState, context: PipelineStepContext): Promise<void> {
    const { taskId } = context;

    await this.tasksService.addMessage(
      taskId,
      'agent',
      [{ type: 'text', text: '생성된 다이어그램의 품질을 검토하고 있습니다' }],
      { type: 'status', step: 'diagram-reviewer', phase: 'start' }
    );

    const intent = getStepOutput<DiagramIntent>(state, 'intent-analyzer');
    const mermaid = getStepOutput<MermaidOutput>(state, 'mermaid-generator');

    if (!intent || !mermaid) {
      this.logger.error('Missing intent-analyzer or mermaid-generator output in shared state');
      return;
    }

    const review = await this.reviewerService.review(intent, mermaid);

    state.history.push({
      stepId: this.stepId,
      output: review,
      timestamp: new Date().toISOString(),
    });

    if (review.overallScore < 6 && state.revisionCount < state.maxRevisions) {
      state.nextStep = 'mermaid-generator';
      state.revisionCount++;

      this.logger.warn(
        `Diagram review score ${review.overallScore} < 6, requesting revision ` +
          `(${state.revisionCount}/${state.maxRevisions})`
      );

      await this.tasksService.addMessage(
        taskId,
        'agent',
        [
          {
            type: 'text',
            text:
              `품질 ${review.overallScore}/10점 — 개선이 필요하여 다시 생성합니다 ` +
              `(${state.revisionCount}/${state.maxRevisions})`,
          },
        ],
        { type: 'status', step: 'diagram-reviewer', phase: 'end' }
      );
    } else {
      state.nextStep = null;

      this.logger.log(`Diagram review score ${review.overallScore}/10 — proceeding to renderer`);

      await this.tasksService.addMessage(
        taskId,
        'agent',
        [
          {
            type: 'text',
            text:
              `품질 ${review.overallScore}/10점으로 통과했습니다 ` +
              `(${review.issues.length}개 이슈, ${review.improvements.length}개 개선)`,
          },
        ],
        { type: 'status', step: 'diagram-reviewer', phase: 'end' }
      );
    }
  }
}
