import { Injectable, Logger } from '@nestjs/common';
import type { Prisma } from '@orka/prisma';
import { TaskState } from '@orka/prisma';
import type {
  AgentHandler,
  AgentHandlerContext,
} from '../../../agent-executor/agent-handler.interface';
import { TaskCommandService } from '../../../tasks/application/task-command.service';
import type { DiagramIntent, MermaidOutput } from '../types/diagram.types';
import { DiagramReviewerService } from './diagram-reviewer.service';

@Injectable()
export class DiagramReviewerHandler implements AgentHandler {
  readonly handlerId = 'diagram-reviewer';
  readonly name = 'Diagram Reviewer';
  readonly description = 'Mermaid 다이어그램의 품질을 검토하고 개선합니다';
  private readonly logger = new Logger(DiagramReviewerHandler.name);

  constructor(
    private tasksService: TaskCommandService,
    private reviewerService: DiagramReviewerService
  ) {}

  async handle(context: AgentHandlerContext): Promise<void> {
    const { taskId, userMessage } = context;

    this.logger.log(`Starting diagram-reviewer for task ${taskId}`);

    await this.tasksService.transition(taskId, TaskState.WORKING);

    await this.tasksService.addMessage(
      taskId,
      'agent',
      [{ type: 'text', text: '생성된 다이어그램의 품질을 검토하고 있습니다' }],
      { type: 'status', step: 'diagram-reviewer', phase: 'start' }
    );

    const input = JSON.parse(userMessage) as {
      intent: DiagramIntent;
      mermaid: MermaidOutput;
    };
    const review = await this.reviewerService.review(input.intent, input.mermaid);

    await this.tasksService.addMessage(
      taskId,
      'agent',
      [
        {
          type: 'text',
          text:
            `리뷰 완료 — 품질 ${review.overallScore}/10점, ` +
            `${review.issues.length}개 이슈, ${review.improvements.length}개 개선`,
        },
      ],
      { type: 'status', step: 'diagram-reviewer', phase: 'end' }
    );

    await this.tasksService.addArtifact(taskId, {
      name: '다이어그램 리뷰 결과',
      description: `품질 점수: ${review.overallScore}/10`,
      parts: [
        {
          type: 'data',
          data: {
            documentType: 'diagram-review',
            ...(review as unknown as Record<string, unknown>),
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
