import { Injectable, Logger } from '@nestjs/common';
import type { Prisma } from '@orka/prisma';
import { TaskState } from '@orka/prisma';
import type {
  AgentHandler,
  AgentHandlerContext,
} from '../../../agent-executor/agent-handler.interface';
import { TaskCommandService } from '../../../tasks/application/task-command.service';
import type { SprintAllocationPlan } from '../types/sprint.types';
import { RiskAssessorService } from './risk-assessor.service';

@Injectable()
export class RiskAssessorHandler implements AgentHandler {
  readonly handlerId = 'risk-assessor';
  readonly name = 'Risk Assessor';
  readonly description = '스프린트 배분 계획의 리스크를 평가합니다';
  private readonly logger = new Logger(RiskAssessorHandler.name);

  constructor(
    private tasksService: TaskCommandService,
    private assessorService: RiskAssessorService
  ) {}

  async handle(context: AgentHandlerContext): Promise<void> {
    const { taskId, userMessage } = context;

    this.logger.log(`Starting risk-assessor for task ${taskId}`);

    await this.tasksService.transition(taskId, TaskState.WORKING);

    await this.tasksService.addMessage(
      taskId,
      'agent',
      [{ type: 'text', text: '스프린트 계획의 리스크를 평가하고 있습니다' }],
      { type: 'status', step: 'risk-assessor', phase: 'start' }
    );

    const plan = JSON.parse(userMessage) as SprintAllocationPlan;
    const assessment = await this.assessorService.assess(plan);

    await this.tasksService.addMessage(
      taskId,
      'agent',
      [
        {
          type: 'text',
          text: `리스크 평가 완료 -- 전체: ${assessment.overallRiskLevel}, ${assessment.risks.length}개 리스크`,
        },
      ],
      { type: 'status', step: 'risk-assessor', phase: 'end' }
    );

    await this.tasksService.addArtifact(taskId, {
      name: `${plan.projectName} -- 리스크 평가`,
      description: assessment.summary,
      parts: [
        {
          type: 'data',
          data: {
            documentType: 'risk-assessment',
            ...(assessment as unknown as Record<string, unknown>),
          },
        },
      ] as unknown as Prisma.InputJsonValue,
      index: 0,
      lastChunk: true,
    });

    await this.tasksService.transition(taskId, TaskState.COMPLETED);
    this.logger.log(`Task ${taskId} completed successfully`);
  }
}
