import { Injectable, Logger } from '@nestjs/common';
import type { Prisma } from '@orka/prisma';
import { TaskState } from '@orka/prisma';
import type {
  AgentHandler,
  AgentHandlerContext,
} from '../../../agent-executor/agent-handler.interface';
import { TaskCommandService } from '../../../tasks/application/task-command.service';
import type { ApiDocumentation, ApiExamples, NormalizedApiSpec } from '../types/api-doc.types';
import { ApiDocSduiService } from './api-doc-sdui.service';

@Injectable()
export class ApiDocRendererHandler implements AgentHandler {
  readonly handlerId = 'api-doc-renderer';
  readonly name = 'API Doc Renderer';
  readonly description = 'API 문서를 SDUI 화면으로 렌더링합니다';
  private readonly logger = new Logger(ApiDocRendererHandler.name);

  constructor(
    private tasksService: TaskCommandService,
    private sduiService: ApiDocSduiService
  ) {}

  async handle(context: AgentHandlerContext): Promise<void> {
    const { taskId, userMessage } = context;

    this.logger.log(`Starting api-doc-renderer for task ${taskId}`);

    await this.tasksService.transition(taskId, TaskState.WORKING);

    await this.tasksService.addMessage(
      taskId,
      'agent',
      [{ type: 'text', text: 'API 문서를 SDUI 화면으로 렌더링하고 있습니다' }],
      { type: 'status', step: 'api-doc-renderer', phase: 'start' }
    );

    const input = JSON.parse(userMessage) as {
      spec: NormalizedApiSpec;
      documentation: ApiDocumentation;
      examples: ApiExamples;
    };

    const screen = this.sduiService.buildApiDocScreen(
      input.spec,
      input.documentation,
      input.examples
    );

    await this.tasksService.addMessage(
      taskId,
      'agent',
      [
        {
          type: 'text',
          text: `API 문서 렌더링 완료 — ${input.spec.endpoints.length}개 엔드포인트`,
        },
      ],
      { type: 'status', step: 'api-doc-renderer', phase: 'end' }
    );

    await this.tasksService.addArtifact(taskId, {
      name: `${input.spec.title} v${input.spec.version} — API 문서`,
      description: `${input.spec.endpoints.length}개 엔드포인트 SDUI 문서`,
      parts: [
        {
          type: 'data',
          data: {
            documentType: 'api-doc-preview',
            screen: screen as unknown as Record<string, unknown>,
            spec: input.spec as unknown as Record<string, unknown>,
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
