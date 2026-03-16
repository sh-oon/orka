import { Injectable, Logger } from '@nestjs/common';
import type { Prisma } from '@orka/prisma';
import { TaskState } from '@orka/prisma';
import type {
  AgentHandler,
  AgentHandlerContext,
} from '../../../agent-executor/agent-handler.interface';
import { TaskCommandService } from '../../../tasks/application/task-command.service';
import { SpecParserService } from '../spec-parser/spec-parser.service';
import type { NormalizedApiSpec } from '../types/api-doc.types';
import { EndpointDocumenterService } from './endpoint-documenter.service';

@Injectable()
export class EndpointDocumenterHandler implements AgentHandler {
  readonly handlerId = 'endpoint-documenter';
  readonly name = 'Endpoint Documenter';
  readonly description = 'API 엔드포인트별 상세 문서를 생성합니다';
  private readonly logger = new Logger(EndpointDocumenterHandler.name);

  constructor(
    private tasksService: TaskCommandService,
    private documenterService: EndpointDocumenterService,
    private parserService: SpecParserService
  ) {}

  async handle(context: AgentHandlerContext): Promise<void> {
    const { taskId, userMessage } = context;

    this.logger.log(`Starting endpoint-documenter for task ${taskId}`);

    await this.tasksService.transition(taskId, TaskState.WORKING);

    let spec: NormalizedApiSpec;

    try {
      spec = JSON.parse(userMessage) as NormalizedApiSpec;
      this.logger.log('User message is JSON, using as NormalizedApiSpec directly');
    } catch {
      this.logger.log('User message is plain text, parsing API spec first');

      await this.tasksService.addMessage(
        taskId,
        'agent',
        [{ type: 'text', text: 'API 스펙을 먼저 파싱하고 있습니다' }],
        { type: 'status', step: 'spec-parser', phase: 'start' }
      );

      spec = await this.parserService.parse(userMessage);

      await this.tasksService.addMessage(
        taskId,
        'agent',
        [{ type: 'text', text: `"${spec.title}" 파싱 완료` }],
        { type: 'status', step: 'spec-parser', phase: 'end' }
      );
    }

    await this.tasksService.addMessage(
      taskId,
      'agent',
      [{ type: 'text', text: '엔드포인트별 상세 문서를 생성하고 있습니다' }],
      { type: 'status', step: 'endpoint-documenter', phase: 'start' }
    );

    const docs = await this.documenterService.document(spec);

    await this.tasksService.addMessage(
      taskId,
      'agent',
      [
        {
          type: 'text',
          text: `"${docs.title}" — ${docs.endpointDocs.length}개 엔드포인트 문서 생성 완료`,
        },
      ],
      { type: 'status', step: 'endpoint-documenter', phase: 'end' }
    );

    await this.tasksService.addArtifact(taskId, {
      name: `${docs.title} — API 문서`,
      description: docs.summary,
      parts: [
        {
          type: 'data',
          data: {
            documentType: 'api-documentation',
            ...(docs as unknown as Record<string, unknown>),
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
