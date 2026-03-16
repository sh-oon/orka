import { Injectable, Logger } from '@nestjs/common';
import type { Prisma } from '@orka/prisma';
import { TaskState } from '@orka/prisma';
import type {
  AgentHandler,
  AgentHandlerContext,
} from '../../../agent-executor/agent-handler.interface';
import { TaskCommandService } from '../../../tasks/application/task-command.service';
import { TaskTreeSduiService } from '../task-decomposer/task-tree-sdui.service';
import type { TaskTree } from '../types/prd.types';
import { EstimatorService } from './estimator.service';

@Injectable()
export class EstimatorHandler implements AgentHandler {
  readonly handlerId = 'estimator';
  readonly name = 'Estimator';
  readonly description = '태스크 트리에 스토리 포인트와 우선순위를 추정합니다';
  private readonly logger = new Logger(EstimatorHandler.name);

  constructor(
    private tasksService: TaskCommandService,
    private estimatorService: EstimatorService,
    private sduiService: TaskTreeSduiService
  ) {}

  async handle(context: AgentHandlerContext): Promise<void> {
    const { taskId, userMessage } = context;

    this.logger.log(`Starting estimator for task ${taskId}`);

    await this.tasksService.transition(taskId, TaskState.WORKING);

    await this.tasksService.addMessage(
      taskId,
      'agent',
      [{ type: 'text', text: '태스크에 스토리 포인트와 우선순위를 추정하고 있습니다' }],
      { type: 'status', step: 'estimator', phase: 'start' }
    );

    const taskTree = JSON.parse(userMessage) as TaskTree;
    const estimated = await this.estimatorService.estimate(taskTree);
    const screen = this.sduiService.buildTaskTreeScreen(estimated);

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

    await this.tasksService.transition(taskId, TaskState.COMPLETED);
    this.logger.log(`Task ${taskId} completed successfully`);
  }
}
