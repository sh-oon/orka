import { Injectable, Logger } from '@nestjs/common';
import type { Prisma } from '@orka/prisma';
import { TaskState } from '@orka/prisma';
import type {
  AgentHandler,
  AgentHandlerContext,
} from '../../../agent-executor/agent-handler.interface';
import { TaskCommandService } from '../../../tasks/application/task-command.service';
import { BacklogParserService } from './backlog-parser.service';

@Injectable()
export class BacklogParserHandler implements AgentHandler {
  readonly handlerId = 'backlog-parser';
  readonly name = 'Backlog Parser';
  readonly description = '백로그를 구조화된 항목으로 파싱합니다';
  private readonly logger = new Logger(BacklogParserHandler.name);

  constructor(
    private tasksService: TaskCommandService,
    private parserService: BacklogParserService
  ) {}

  async handle(context: AgentHandlerContext): Promise<void> {
    const { taskId, userMessage } = context;

    this.logger.log(`Starting backlog-parser for task ${taskId}`);

    await this.tasksService.transition(taskId, TaskState.WORKING);

    await this.tasksService.addMessage(
      taskId,
      'agent',
      [{ type: 'text', text: '백로그를 분석하고 항목을 파싱하고 있습니다' }],
      { type: 'status', step: 'backlog-parser', phase: 'start' }
    );

    const parsed = await this.parserService.parse(userMessage);

    await this.tasksService.addMessage(
      taskId,
      'agent',
      [
        {
          type: 'text',
          text: `"${parsed.projectName}" -- ${parsed.items.length}개 백로그 항목 파싱 완료 (벨로시티: ${parsed.teamConfig.teamVelocity})`,
        },
      ],
      { type: 'status', step: 'backlog-parser', phase: 'end' }
    );

    await this.tasksService.addArtifact(taskId, {
      name: `${parsed.projectName} -- 백로그`,
      description: parsed.summary,
      parts: [
        {
          type: 'data',
          data: {
            documentType: 'parsed-backlog',
            ...(parsed as unknown as Record<string, unknown>),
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
