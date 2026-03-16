import { Injectable, Logger } from '@nestjs/common';
import type { Prisma } from '@orka/prisma';
import { TaskState } from '@orka/prisma';
import type {
  AgentHandler,
  AgentHandlerContext,
} from '../../../agent-executor/agent-handler.interface';
import { TaskCommandService } from '../../../tasks/application/task-command.service';
import { DocumentParserService } from '../document-parser/document-parser.service';
import type { ParsedDocument } from '../types/prd.types';
import { RequirementExtractorService } from './requirement-extractor.service';

@Injectable()
export class RequirementExtractorHandler implements AgentHandler {
  readonly handlerId = 'requirement-extractor';
  readonly name = 'Requirement Extractor';
  readonly description = 'PRD에서 요구사항을 추출하고 MoSCoW 분류합니다';
  private readonly logger = new Logger(RequirementExtractorHandler.name);

  constructor(
    private tasksService: TaskCommandService,
    private extractorService: RequirementExtractorService,
    private parserService: DocumentParserService
  ) {}

  async handle(context: AgentHandlerContext): Promise<void> {
    const { taskId, userMessage } = context;

    this.logger.log(`Starting requirement-extractor for task ${taskId}`);

    await this.tasksService.transition(taskId, TaskState.WORKING);

    let parsedDocument: ParsedDocument;

    try {
      parsedDocument = JSON.parse(userMessage) as ParsedDocument;
      this.logger.log('User message is JSON, using as ParsedDocument directly');
    } catch {
      this.logger.log('User message is plain text, parsing document first');

      await this.tasksService.addMessage(
        taskId,
        'agent',
        [{ type: 'text', text: '문서를 먼저 파싱하고 있습니다' }],
        { type: 'status', step: 'document-parser', phase: 'start' }
      );

      parsedDocument = await this.parserService.parse(userMessage);

      await this.tasksService.addMessage(
        taskId,
        'agent',
        [{ type: 'text', text: `"${parsedDocument.title}" 파싱 완료` }],
        { type: 'status', step: 'document-parser', phase: 'end' }
      );
    }

    await this.tasksService.addMessage(
      taskId,
      'agent',
      [{ type: 'text', text: '요구사항을 추출하고 분류하고 있습니다' }],
      { type: 'status', step: 'requirement-extractor', phase: 'start' }
    );

    const requirements = await this.extractorService.extract(parsedDocument);

    await this.tasksService.addMessage(
      taskId,
      'agent',
      [
        {
          type: 'text',
          text: `"${requirements.projectName}" — ${requirements.summary.total}개 요구사항 추출 (Must-have: ${requirements.summary.byPriority['must-have']})`,
        },
      ],
      { type: 'status', step: 'requirement-extractor', phase: 'end' }
    );

    await this.tasksService.addArtifact(taskId, {
      name: `${requirements.projectName} — 요구사항`,
      description: `${requirements.summary.total}개 요구사항 (MoSCoW 분류)`,
      parts: [
        {
          type: 'data',
          data: {
            documentType: 'requirements-list',
            requirements: requirements as unknown as Record<string, unknown>,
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
