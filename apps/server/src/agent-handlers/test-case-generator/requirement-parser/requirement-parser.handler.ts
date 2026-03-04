import type { Prisma } from '@a2a/prisma';
import { TaskState } from '@a2a/prisma';
import { Injectable, Logger } from '@nestjs/common';
import type {
  AgentHandler,
  AgentHandlerContext,
} from '../../../agent-executor/agent-handler.interface';
import { RequirementParserService } from './requirement-parser.service';

@Injectable()
export class RequirementParserHandler implements AgentHandler {
  readonly handlerId = 'requirement-parser';
  readonly name = 'Requirement Parser';
  readonly description = '입력 문서에서 테스트 요구사항을 추출하고 구조화합니다';
  private readonly logger = new Logger(RequirementParserHandler.name);

  constructor(private parserService: RequirementParserService) {}

  async handle(context: AgentHandlerContext): Promise<void> {
    const { taskId, userMessage, tasksService } = context;

    this.logger.log(`Starting requirement-parser for task ${taskId}`);

    await tasksService.transition(taskId, TaskState.WORKING);

    await tasksService.addMessage(
      taskId,
      'agent',
      [{ type: 'text', text: '테스트 요구사항을 분석하고 구조화하고 있습니다' }],
      { type: 'status', step: 'requirement-parser', phase: 'start' }
    );

    const parsed = await this.parserService.parse(userMessage);

    await tasksService.addMessage(
      taskId,
      'agent',
      [
        {
          type: 'text',
          text: `"${parsed.projectName}" — ${parsed.requirements.length}개 테스트 요구사항 추출 (${parsed.featureAreas.length}개 기능 영역)`,
        },
      ],
      { type: 'status', step: 'requirement-parser', phase: 'end' }
    );

    await tasksService.addArtifact(taskId, {
      name: `${parsed.projectName} — 테스트 요구사항`,
      description: parsed.summary,
      parts: [
        {
          type: 'data',
          data: {
            documentType: 'parsed-test-requirements',
            ...(parsed as unknown as Record<string, unknown>),
          },
        },
      ] as unknown as Prisma.InputJsonValue,
      index: 0,
      lastChunk: true,
    });

    await tasksService.transition(taskId, TaskState.COMPLETED);
    this.logger.log(`Task ${taskId} completed successfully`);
  }
}
