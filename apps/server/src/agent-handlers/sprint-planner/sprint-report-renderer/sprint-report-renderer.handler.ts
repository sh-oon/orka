import { Injectable, Logger } from '@nestjs/common';
import type { Prisma } from '@orka/prisma';
import { TaskState } from '@orka/prisma';
import type {
  AgentHandler,
  AgentHandlerContext,
} from '../../../agent-executor/agent-handler.interface';
import { TaskCommandService } from '../../../tasks/application/task-command.service';
import type { RiskAssessment, SprintAllocationPlan } from '../types/sprint.types';
import { SprintReportSduiService } from './sprint-report-sdui.service';

@Injectable()
export class SprintReportRendererHandler implements AgentHandler {
  readonly handlerId = 'sprint-report-renderer';
  readonly name = 'Sprint Report Renderer';
  readonly description = '스프린트 배분 계획과 리스크 평가를 SDUI 리포트로 렌더링합니다';
  private readonly logger = new Logger(SprintReportRendererHandler.name);

  constructor(
    private tasksService: TaskCommandService,
    private sduiService: SprintReportSduiService
  ) {}

  async handle(context: AgentHandlerContext): Promise<void> {
    const { taskId, userMessage } = context;

    this.logger.log(`Starting sprint-report-renderer for task ${taskId}`);

    await this.tasksService.transition(taskId, TaskState.WORKING);

    await this.tasksService.addMessage(
      taskId,
      'agent',
      [{ type: 'text', text: '스프린트 리포트를 생성하고 있습니다' }],
      { type: 'status', step: 'sprint-report-renderer', phase: 'start' }
    );

    const input = JSON.parse(userMessage) as {
      plan: SprintAllocationPlan;
      risk: RiskAssessment;
    };
    const screen = this.sduiService.buildScreen(input.plan, input.risk);

    await this.tasksService.addMessage(
      taskId,
      'agent',
      [
        {
          type: 'text',
          text: `스프린트 리포트 생성 완료 -- ${input.plan.sprints.length}개 스프린트`,
        },
      ],
      { type: 'status', step: 'sprint-report-renderer', phase: 'end' }
    );

    await this.tasksService.addArtifact(taskId, {
      name: `${input.plan.projectName} -- 스프린트 리포트`,
      description: input.plan.summary,
      parts: [
        {
          type: 'data',
          data: {
            documentType: 'sprint-report-preview',
            screen: screen as unknown as Record<string, unknown>,
            plan: input.plan as unknown as Record<string, unknown>,
            risk: input.risk as unknown as Record<string, unknown>,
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
