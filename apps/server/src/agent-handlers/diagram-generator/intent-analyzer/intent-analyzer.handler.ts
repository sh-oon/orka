import { Injectable, Logger } from '@nestjs/common';
import type { Prisma } from '@orka/prisma';
import { TaskState } from '@orka/prisma';
import type {
  AgentHandler,
  AgentHandlerContext,
} from '../../../agent-executor/agent-handler.interface';
import { TaskCommandService } from '../../../tasks/application/task-command.service';
import { IntentAnalyzerService } from './intent-analyzer.service';

@Injectable()
export class IntentAnalyzerHandler implements AgentHandler {
  readonly handlerId = 'intent-analyzer';
  readonly name = 'Intent Analyzer';
  readonly description = '텍스트 설명에서 다이어그램 의도와 엔티티를 분석합니다';
  private readonly logger = new Logger(IntentAnalyzerHandler.name);

  constructor(
    private tasksService: TaskCommandService,
    private analyzerService: IntentAnalyzerService
  ) {}

  async handle(context: AgentHandlerContext): Promise<void> {
    const { taskId, userMessage } = context;

    this.logger.log(`Starting intent-analyzer for task ${taskId}`);

    await this.tasksService.transition(taskId, TaskState.WORKING);

    await this.tasksService.addMessage(
      taskId,
      'agent',
      [{ type: 'text', text: '다이어그램 의도와 엔티티를 분석하고 있습니다' }],
      { type: 'status', step: 'intent-analyzer', phase: 'start' }
    );

    const intent = await this.analyzerService.analyze(userMessage);

    await this.tasksService.addMessage(
      taskId,
      'agent',
      [
        {
          type: 'text',
          text:
            `"${intent.title}" — ${intent.diagramType} 다이어그램, ` +
            `${intent.entities.length}개 엔티티, ${intent.relationships.length}개 관계 분석 완료`,
        },
      ],
      { type: 'status', step: 'intent-analyzer', phase: 'end' }
    );

    await this.tasksService.addArtifact(taskId, {
      name: `${intent.title} — 의도 분석`,
      description: intent.summary,
      parts: [
        {
          type: 'data',
          data: {
            documentType: 'diagram-intent',
            ...(intent as unknown as Record<string, unknown>),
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
