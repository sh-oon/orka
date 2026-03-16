import { Injectable, Logger } from '@nestjs/common';
import type { Prisma } from '@orka/prisma';
import { TaskState } from '@orka/prisma';
import type {
  AgentHandler,
  AgentHandlerContext,
} from '../../../agent-executor/agent-handler.interface';
import { TaskCommandService } from '../../../tasks/application/task-command.service';
import type { ApiDocumentation, ApiExamples } from '../types/api-doc.types';
import { DocReviewerService } from './doc-reviewer.service';

@Injectable()
export class DocReviewerHandler implements AgentHandler {
  readonly handlerId = 'doc-reviewer';
  readonly name = 'Doc Reviewer';
  readonly description = 'API 문서와 코드 예제의 품질을 리뷰하고 피드백을 제공합니다';
  private readonly logger = new Logger(DocReviewerHandler.name);

  constructor(
    private tasksService: TaskCommandService,
    private reviewerService: DocReviewerService
  ) {}

  async handle(context: AgentHandlerContext): Promise<void> {
    const { taskId, userMessage } = context;

    this.logger.log(`Starting doc-reviewer for task ${taskId}`);

    await this.tasksService.transition(taskId, TaskState.WORKING);

    await this.tasksService.addMessage(
      taskId,
      'agent',
      [{ type: 'text', text: '문서 품질을 리뷰하고 있습니다' }],
      { type: 'status', step: 'doc-reviewer', phase: 'start' }
    );

    const input = JSON.parse(userMessage) as {
      documentation: ApiDocumentation;
      examples: ApiExamples;
    };

    const review = await this.reviewerService.review(input.documentation, input.examples);

    await this.tasksService.addMessage(
      taskId,
      'agent',
      [
        {
          type: 'text',
          text: `품질 리뷰 완료 — ${review.overallScore}/10점, ${review.issues.length}건 이슈`,
        },
      ],
      { type: 'status', step: 'doc-reviewer', phase: 'end' }
    );

    await this.tasksService.addArtifact(taskId, {
      name: 'API 문서 리뷰 결과',
      description: review.summary,
      parts: [
        {
          type: 'data',
          data: {
            documentType: 'doc-review',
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
