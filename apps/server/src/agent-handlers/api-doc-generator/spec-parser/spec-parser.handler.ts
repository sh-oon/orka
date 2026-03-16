import { Injectable, Logger } from '@nestjs/common';
import type { Prisma } from '@orka/prisma';
import { TaskState } from '@orka/prisma';
import type {
  AgentHandler,
  AgentHandlerContext,
} from '../../../agent-executor/agent-handler.interface';
import { TaskCommandService } from '../../../tasks/application/task-command.service';
import { SpecParserService } from './spec-parser.service';

@Injectable()
export class SpecParserHandler implements AgentHandler {
  readonly handlerId = 'spec-parser';
  readonly name = 'Spec Parser';
  readonly description = 'API 스펙을 분석하여 정규화된 API 모델로 변환합니다';
  private readonly logger = new Logger(SpecParserHandler.name);

  constructor(
    private tasksService: TaskCommandService,
    private parserService: SpecParserService
  ) {}

  async handle(context: AgentHandlerContext): Promise<void> {
    const { taskId, userMessage } = context;

    this.logger.log(`Starting spec-parser for task ${taskId}`);

    await this.tasksService.transition(taskId, TaskState.WORKING);

    await this.tasksService.addMessage(
      taskId,
      'agent',
      [{ type: 'text', text: 'API 스펙을 분석하고 정규화하고 있습니다' }],
      { type: 'status', step: 'spec-parser', phase: 'start' }
    );

    const result = await this.parserService.parse(userMessage);

    await this.tasksService.addMessage(
      taskId,
      'agent',
      [
        {
          type: 'text',
          text: `"${result.title}" v${result.version} — ${result.endpoints.length}개 엔드포인트, ${result.models.length}개 모델 파싱 완료`,
        },
      ],
      { type: 'status', step: 'spec-parser', phase: 'end' }
    );

    await this.tasksService.addArtifact(taskId, {
      name: `${result.title} — API 스펙`,
      description: result.summary,
      parts: [
        {
          type: 'data',
          data: {
            documentType: 'normalized-api-spec',
            ...(result as unknown as Record<string, unknown>),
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
