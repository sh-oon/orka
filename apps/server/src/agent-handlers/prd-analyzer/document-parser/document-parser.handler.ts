import { Injectable, Logger } from '@nestjs/common';
import type { Prisma } from '@orka/prisma';
import { TaskState } from '@orka/prisma';
import type {
  AgentHandler,
  AgentHandlerContext,
} from '../../../agent-executor/agent-handler.interface';
import { TaskCommandService } from '../../../tasks/application/task-command.service';
import { DocumentParserService } from './document-parser.service';

@Injectable()
export class DocumentParserHandler implements AgentHandler {
  readonly handlerId = 'document-parser';
  readonly name = 'Document Parser';
  readonly description = 'PRD/기획 문서를 구조화된 형태로 파싱합니다';
  private readonly logger = new Logger(DocumentParserHandler.name);

  constructor(
    private tasksService: TaskCommandService,
    private parserService: DocumentParserService
  ) {}

  async handle(context: AgentHandlerContext): Promise<void> {
    const { taskId, userMessage } = context;

    this.logger.log(`Starting document-parser for task ${taskId}`);

    await this.tasksService.transition(taskId, TaskState.WORKING);

    await this.tasksService.addMessage(
      taskId,
      'agent',
      [{ type: 'text', text: '문서를 분석하고 구조를 파싱하고 있습니다' }],
      { type: 'status', step: 'document-parser', phase: 'start' }
    );

    const parsed = await this.parserService.parse(userMessage);

    await this.tasksService.addMessage(
      taskId,
      'agent',
      [
        {
          type: 'text',
          text: `"${parsed.title}" — ${parsed.sections.length}개 섹션 파싱 완료 (${parsed.metadata.documentType}, 복잡도: ${parsed.metadata.estimatedComplexity})`,
        },
      ],
      { type: 'status', step: 'document-parser', phase: 'end' }
    );

    await this.tasksService.addArtifact(taskId, {
      name: parsed.title,
      description: parsed.summary,
      parts: [
        {
          type: 'data',
          data: {
            documentType: 'parsed-document',
            parsed: parsed as unknown as Record<string, unknown>,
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
