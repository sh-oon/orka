import { Injectable, Logger } from '@nestjs/common';
import { TaskCommandService } from '../../../tasks/application/task-command.service';
import type {
  PipelineStep,
  PipelineStepContext,
  SharedState,
  StepMetadata,
} from '../../orchestrator/pipeline/pipeline.types';
import { getStepOutput } from '../../orchestrator/pipeline/pipeline.types';
import type { SprintAllocationPlan } from '../types/sprint.types';
import { RiskAssessorService } from './risk-assessor.service';

@Injectable()
export class RiskAssessorStep implements PipelineStep {
  readonly stepId = 'risk-assessor';
  readonly metadata: StepMetadata = {
    description: '스프린트 배분 계획의 리스크를 평가하고 완화 전략을 제시합니다',
    domain: 'sprint-planner',
    requires: ['sprint-allocator'],
    produces: '리스크 평가',
  };
  private readonly logger = new Logger(RiskAssessorStep.name);

  constructor(
    private tasksService: TaskCommandService,
    private assessorService: RiskAssessorService
  ) {}

  async execute(state: SharedState, context: PipelineStepContext): Promise<void> {
    const { taskId } = context;

    await this.tasksService.addMessage(
      taskId,
      'agent',
      [{ type: 'text', text: '스프린트 계획의 리스크를 평가하고 있습니다' }],
      { type: 'status', step: 'risk-assessor', phase: 'start' }
    );

    const plan = getStepOutput<SprintAllocationPlan>(state, 'sprint-allocator');
    if (!plan) {
      this.logger.error('Missing sprint-allocator output in shared state');
      return;
    }

    const assessment = await this.assessorService.assess(plan);

    this.logger.log(
      `Risk assessment: overall ${assessment.overallRiskLevel}, ${assessment.risks.length} risks`
    );

    state.history.push({
      stepId: this.stepId,
      output: assessment,
      timestamp: new Date().toISOString(),
    });

    await this.tasksService.addMessage(
      taskId,
      'agent',
      [
        {
          type: 'text',
          text: `리스크 평가 완료 -- 전체 리스크: ${assessment.overallRiskLevel}, ${assessment.risks.length}개 리스크, ${assessment.recommendations.length}개 권고사항`,
        },
      ],
      { type: 'status', step: 'risk-assessor', phase: 'end' }
    );
  }
}
