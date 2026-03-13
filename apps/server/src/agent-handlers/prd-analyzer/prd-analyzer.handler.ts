import { Injectable, Logger } from '@nestjs/common';
import { TaskState } from '@orka/prisma';
import type {
  AgentHandler,
  AgentHandlerContext,
} from '../../agent-executor/agent-handler.interface';
import { TaskCommandService } from '../../tasks/application/task-command.service';

@Injectable()
export class PrdAnalyzerHandler implements AgentHandler {
  readonly handlerId = 'prd-analyzer';
  readonly name = 'PRD Analyzer';
  readonly description = 'PRD 문서를 분석하여 Jira 티켓 계층 구조로 변환합니다';
  private readonly logger = new Logger(PrdAnalyzerHandler.name);

  constructor(private tasksService: TaskCommandService) {}

  async handle(context: AgentHandlerContext): Promise<void> {
    const { taskId } = context;

    this.logger.log(`PRD Analyzer virtual handler invoked for task ${taskId}`);

    await this.tasksService.transition(taskId, TaskState.WORKING);

    await this.tasksService.addMessage(taskId, 'agent', [
      {
        type: 'text',
        text: 'PRD Analyzer는 파이프라인으로 실행됩니다. 오케스트레이터를 통해 호출해주세요.',
      },
    ]);

    await this.tasksService.transition(taskId, TaskState.COMPLETED);
  }
}
