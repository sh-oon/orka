import { Injectable, Logger } from '@nestjs/common';
import { TaskState } from '@orka/prisma';
import type {
  AgentHandler,
  AgentHandlerContext,
} from '../../agent-executor/agent-handler.interface';
import { TaskCommandService } from '../../tasks/application/task-command.service';

@Injectable()
export class ApiDocGeneratorHandler implements AgentHandler {
  readonly handlerId = 'api-doc-generator';
  readonly name = 'API Doc Generator';
  readonly description = 'API 스펙을 분석하여 문서를 자동 생성합니다';
  private readonly logger = new Logger(ApiDocGeneratorHandler.name);

  constructor(private tasksService: TaskCommandService) {}

  async handle(context: AgentHandlerContext): Promise<void> {
    const { taskId } = context;

    this.logger.log(`API Doc Generator virtual handler invoked for task ${taskId}`);

    await this.tasksService.transition(taskId, TaskState.WORKING);

    await this.tasksService.addMessage(taskId, 'agent', [
      {
        type: 'text',
        text: 'API Doc Generator는 파이프라인으로 실행됩니다. 오케스트레이터를 통해 호출해주세요.',
      },
    ]);

    await this.tasksService.transition(taskId, TaskState.COMPLETED);
  }
}
