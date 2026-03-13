import { Injectable, Logger } from '@nestjs/common';
import type { Prisma } from '@orka/prisma';
import { TaskCommandService } from '../../../tasks/application/task-command.service';
import type {
  PipelineStep,
  PipelineStepContext,
  SharedState,
  StepMetadata,
} from '../../orchestrator/pipeline/pipeline.types';
import { getStepOutput } from '../../orchestrator/pipeline/pipeline.types';
import { TaskTreeSduiService } from '../task-decomposer/task-tree-sdui.service';
import type { TaskTree } from '../types/prd.types';
import { EstimatorService } from './estimator.service';

@Injectable()
export class EstimatorStep implements PipelineStep {
  readonly stepId = 'estimator';
  readonly metadata: StepMetadata = {
    description: '태스크 트리에 스토리 포인트, 우선순위, 소요 기간을 추정합니다',
    domain: 'prd-analyzer',
    requires: ['task-decomposer'],
    produces: '추정된 태스크 트리',
  };
  private readonly logger = new Logger(EstimatorStep.name);

  constructor(
    private tasksService: TaskCommandService,
    private estimatorService: EstimatorService,
    private sduiService: TaskTreeSduiService
  ) {}

  async execute(state: SharedState, context: PipelineStepContext): Promise<void> {
    const { taskId } = context;

    await this.tasksService.addMessage(
      taskId,
      'agent',
      [{ type: 'text', text: '태스크에 스토리 포인트와 우선순위를 추정하고 있습니다' }],
      { type: 'status', step: 'estimator', phase: 'start' }
    );

    const taskTree = getStepOutput<TaskTree>(state, 'task-decomposer');
    if (!taskTree) {
      this.logger.error('Missing task-decomposer output in shared state');
      return;
    }

    const estimated = await this.estimatorService.estimate(taskTree);
    const screen = this.sduiService.buildTaskTreeScreen(estimated);

    this.logger.log(
      `Estimation: ${estimated.summary.totalStoryPoints} SP, ` +
        `~${estimated.summary.estimatedTotalDays} days`
    );

    state.history.push({
      stepId: this.stepId,
      output: estimated,
      timestamp: new Date().toISOString(),
    });

    await this.tasksService.addArtifact(taskId, {
      name: `${estimated.projectName} — 추정 결과`,
      description: `${estimated.summary.totalStoryPoints} SP, ~${estimated.summary.estimatedTotalDays}일`,
      parts: [
        {
          type: 'data',
          data: {
            documentType: 'task-tree-preview',
            screen: screen as unknown as Record<string, unknown>,
            taskTree: estimated as unknown as Record<string, unknown>,
          },
        },
      ] as unknown as Prisma.InputJsonValue,
      index: 0,
      lastChunk: true,
    });

    await this.tasksService.addMessage(
      taskId,
      'agent',
      [
        {
          type: 'text',
          text: `추정 완료 — 총 ${estimated.summary.totalStoryPoints} SP, 예상 ${estimated.summary.estimatedTotalDays}일`,
        },
      ],
      { type: 'status', step: 'estimator', phase: 'end' }
    );

    this.logger.log('Estimator step finished');
  }
}
