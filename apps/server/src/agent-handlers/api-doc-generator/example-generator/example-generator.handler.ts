import type { Prisma } from '@a2a/prisma';
import { TaskState } from '@a2a/prisma';
import { Injectable, Logger } from '@nestjs/common';
import type {
  AgentHandler,
  AgentHandlerContext,
} from '../../../agent-executor/agent-handler.interface';
import { EndpointDocumenterService } from '../endpoint-documenter/endpoint-documenter.service';
import { SpecParserService } from '../spec-parser/spec-parser.service';
import { ExampleGeneratorService } from './example-generator.service';

@Injectable()
export class ExampleGeneratorHandler implements AgentHandler {
  readonly handlerId = 'example-generator';
  readonly name = 'Example Generator';
  readonly description = 'API 엔드포인트별 다국어 코드 예제를 생성합니다';
  private readonly logger = new Logger(ExampleGeneratorHandler.name);

  constructor(
    private generatorService: ExampleGeneratorService,
    private parserService: SpecParserService,
    private documenterService: EndpointDocumenterService
  ) {}

  async handle(context: AgentHandlerContext): Promise<void> {
    const { taskId, userMessage, tasksService } = context;

    this.logger.log(`Starting example-generator for task ${taskId}`);

    await tasksService.transition(taskId, TaskState.WORKING);

    await tasksService.addMessage(
      taskId,
      'agent',
      [{ type: 'text', text: 'API 스펙을 파싱하고 있습니다' }],
      { type: 'status', step: 'spec-parser', phase: 'start' }
    );

    const spec = await this.parserService.parse(userMessage);

    await tasksService.addMessage(
      taskId,
      'agent',
      [{ type: 'text', text: `"${spec.title}" 파싱 완료` }],
      { type: 'status', step: 'spec-parser', phase: 'end' }
    );

    await tasksService.addMessage(
      taskId,
      'agent',
      [{ type: 'text', text: '엔드포인트 문서를 생성하고 있습니다' }],
      { type: 'status', step: 'endpoint-documenter', phase: 'start' }
    );

    const docs = await this.documenterService.document(spec);

    await tasksService.addMessage(
      taskId,
      'agent',
      [{ type: 'text', text: `${docs.endpointDocs.length}개 엔드포인트 문서 생성 완료` }],
      { type: 'status', step: 'endpoint-documenter', phase: 'end' }
    );

    await tasksService.addMessage(
      taskId,
      'agent',
      [{ type: 'text', text: '코드 예제를 생성하고 있습니다' }],
      { type: 'status', step: 'example-generator', phase: 'start' }
    );

    const examples = await this.generatorService.generate(spec, docs);

    await tasksService.addMessage(
      taskId,
      'agent',
      [
        {
          type: 'text',
          text: `${examples.examples.length}개 엔드포인트에 대한 코드 예제 생성 완료`,
        },
      ],
      { type: 'status', step: 'example-generator', phase: 'end' }
    );

    await tasksService.addArtifact(taskId, {
      name: `${spec.title} — 코드 예제`,
      description: examples.summary,
      parts: [
        {
          type: 'data',
          data: {
            documentType: 'api-examples',
            ...(examples as unknown as Record<string, unknown>),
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
