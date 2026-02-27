import { TaskState } from '@a2a/prisma';
import { Injectable, Logger } from '@nestjs/common';
import type {
  AgentHandler,
  AgentHandlerContext,
} from '../../agent-executor/agent-handler.interface';

@Injectable()
export class PrdAnalyzerHandler implements AgentHandler {
  readonly handlerId = 'prd-analyzer';
  readonly name = 'PRD Analyzer';
  readonly description = 'PRD 문서를 분석하여 Jira 티켓 계층 구조로 변환합니다';
  private readonly logger = new Logger(PrdAnalyzerHandler.name);

  async handle(context: AgentHandlerContext): Promise<void> {
    const { taskId, tasksService } = context;

    this.logger.log(`PRD Analyzer virtual handler invoked for task ${taskId}`);

    await tasksService.transition(taskId, TaskState.WORKING);

    await tasksService.addMessage(taskId, 'agent', [
      {
        type: 'text',
        text: 'PRD Analyzer는 파이프라인으로 실행됩니다. 오케스트레이터를 통해 호출해주세요.',
      },
    ]);

    await tasksService.transition(taskId, TaskState.COMPLETED);
  }
}
