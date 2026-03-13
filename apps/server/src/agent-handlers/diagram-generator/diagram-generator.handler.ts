import { Injectable, Logger } from '@nestjs/common';
import { TaskState } from '@orka/prisma';
import type {
  AgentHandler,
  AgentHandlerContext,
} from '../../agent-executor/agent-handler.interface';
import { TaskCommandService } from '../../tasks/application/task-command.service';

@Injectable()
export class DiagramGeneratorHandler implements AgentHandler {
  readonly handlerId = 'diagram-generator';
  readonly name = 'Diagram Generator';
  readonly description = '텍스트 설명으로부터 Mermaid 다이어그램을 생성합니다';
  private readonly logger = new Logger(DiagramGeneratorHandler.name);

  constructor(private tasksService: TaskCommandService) {}

  async handle(context: AgentHandlerContext): Promise<void> {
    const { taskId } = context;

    this.logger.log(`Diagram Generator virtual handler invoked for task ${taskId}`);

    await this.tasksService.transition(taskId, TaskState.WORKING);

    await this.tasksService.addMessage(taskId, 'agent', [
      {
        type: 'text',
        text: 'Diagram Generator는 파이프라인으로 실행됩니다. 오케스트레이터를 통해 호출해주세요.',
      },
    ]);

    await this.tasksService.transition(taskId, TaskState.COMPLETED);
  }
}
