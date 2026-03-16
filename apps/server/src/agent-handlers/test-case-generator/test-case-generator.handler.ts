import { Injectable, Logger } from '@nestjs/common';
import { TaskState } from '@orka/prisma';
import type {
  AgentHandler,
  AgentHandlerContext,
} from '../../agent-executor/agent-handler.interface';
import { TaskCommandService } from '../../tasks/application/task-command.service';

@Injectable()
export class TestCaseGeneratorHandler implements AgentHandler {
  readonly handlerId = 'test-case-generator';
  readonly name = 'Test Case Generator';
  readonly description = '요구사항을 분석하여 테스트 케이스를 자동 생성하고 커버리지를 분석합니다';
  private readonly logger = new Logger(TestCaseGeneratorHandler.name);

  constructor(private tasksService: TaskCommandService) {}

  async handle(context: AgentHandlerContext): Promise<void> {
    const { taskId } = context;

    this.logger.log(`Test Case Generator virtual handler invoked for task ${taskId}`);

    await this.tasksService.transition(taskId, TaskState.WORKING);

    await this.tasksService.addMessage(taskId, 'agent', [
      {
        type: 'text',
        text: 'Test Case Generator는 파이프라인으로 실행됩니다. 오케스트레이터를 통해 호출해주세요.',
      },
    ]);

    await this.tasksService.transition(taskId, TaskState.COMPLETED);
  }
}
