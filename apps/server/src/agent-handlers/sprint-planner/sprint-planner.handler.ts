import { Injectable, Logger } from '@nestjs/common';
import { TaskState } from '@orka/prisma';
import type {
  AgentHandler,
  AgentHandlerContext,
} from '../../agent-executor/agent-handler.interface';
import { TaskCommandService } from '../../tasks/application/task-command.service';

@Injectable()
export class SprintPlannerHandler implements AgentHandler {
  readonly handlerId = 'sprint-planner';
  readonly name = 'Sprint Planner';
  readonly description = '백로그를 분석하여 스프린트 배분 계획을 생성합니다';
  private readonly logger = new Logger(SprintPlannerHandler.name);

  constructor(private tasksService: TaskCommandService) {}

  async handle(context: AgentHandlerContext): Promise<void> {
    const { taskId } = context;

    this.logger.log(`Sprint Planner virtual handler invoked for task ${taskId}`);

    await this.tasksService.transition(taskId, TaskState.WORKING);

    await this.tasksService.addMessage(taskId, 'agent', [
      {
        type: 'text',
        text: 'Sprint Planner는 파이프라인으로 실행됩니다. 오케스트레이터를 통해 호출해주세요.',
      },
    ]);

    await this.tasksService.transition(taskId, TaskState.COMPLETED);
  }
}
