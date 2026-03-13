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
import type { RiskAssessment, SprintAllocationPlan } from '../types/sprint.types';
import { SprintReportSduiService } from './sprint-report-sdui.service';

@Injectable()
export class SprintReportRendererStep implements PipelineStep {
  readonly stepId = 'sprint-report-renderer';
  readonly metadata: StepMetadata = {
    description: '스프린트 배분 계획과 리스크 평가를 SDUI 화면으로 렌더링합니다',
    domain: 'sprint-planner',
    requires: ['sprint-allocator', 'risk-assessor'],
    produces: 'SDUI 아티팩트',
  };
  private readonly logger = new Logger(SprintReportRendererStep.name);

  constructor(
    private tasksService: TaskCommandService,
    private sduiService: SprintReportSduiService
  ) {}

  async execute(state: SharedState, context: PipelineStepContext): Promise<void> {
    const { taskId } = context;

    await this.tasksService.addMessage(
      taskId,
      'agent',
      [{ type: 'text', text: '스프린트 리포트를 생성하고 있습니다' }],
      { type: 'status', step: 'sprint-report-renderer', phase: 'start' }
    );

    const plan = getStepOutput<SprintAllocationPlan>(state, 'sprint-allocator');
    if (!plan) {
      this.logger.error('Missing sprint-allocator output in shared state');
      return;
    }

    const risk = getStepOutput<RiskAssessment>(state, 'risk-assessor');
    if (!risk) {
      this.logger.error('Missing risk-assessor output in shared state');
      return;
    }

    const screen = this.sduiService.buildScreen(plan, risk);

    this.logger.log(`Sprint report rendered for "${plan.projectName}"`);

    state.history.push({
      stepId: this.stepId,
      output: screen,
      timestamp: new Date().toISOString(),
    });

    await this.tasksService.addArtifact(taskId, {
      name: `${plan.projectName} -- 스프린트 플랜`,
      description: plan.summary,
      parts: [
        {
          type: 'data',
          data: {
            documentType: 'sprint-report-preview',
            screen: screen as unknown as Record<string, unknown>,
            plan: plan as unknown as Record<string, unknown>,
            risk: risk as unknown as Record<string, unknown>,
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
          text: `스프린트 리포트 생성 완료 -- ${plan.sprints.length}개 스프린트, 리스크: ${risk.overallRiskLevel}`,
        },
      ],
      { type: 'status', step: 'sprint-report-renderer', phase: 'end' }
    );

    state.isFinished = true;
    this.logger.log('Sprint report renderer step finished, pipeline complete');
  }
}
