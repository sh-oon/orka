import { Injectable, Logger } from '@nestjs/common';
import type { Prisma } from '@orka/prisma';
import { TaskState } from '@orka/prisma';
import type {
  AgentHandler,
  AgentHandlerContext,
} from '../../agent-executor/agent-handler.interface';
import { TaskCommandService } from '../../tasks/application/task-command.service';
import { CriticService } from './services/critic.service';
import { PlannerService } from './services/planner.service';
import { StylerService } from './services/styler.service';
import { WriterService } from './services/writer.service';
import type { PipelineState } from './types/pipeline.types';

const MAX_REVISIONS = 2;
const PASSING_SCORE = 7;

@Injectable()
export class DocGeneratorHandler implements AgentHandler {
  readonly handlerId = 'doc-generator';
  readonly name = 'Document Generator';
  readonly description = 'AI 기반 문서 자동 생성 (기획 → 작성 → 검토 → 스타일링)';
  private readonly logger = new Logger(DocGeneratorHandler.name);

  constructor(
    private tasksService: TaskCommandService,
    private planner: PlannerService,
    private writer: WriterService,
    private styler: StylerService,
    private critic: CriticService
  ) {}

  async handle(context: AgentHandlerContext): Promise<void> {
    const { taskId, userMessage } = context;
    const state: PipelineState = { userRequest: userMessage, revisionCount: 0 };

    this.logger.log(`Starting doc-generator pipeline for task ${taskId}`);

    // 1. Transition to WORKING
    await this.tasksService.transition(taskId, TaskState.WORKING);

    // 2. Planner
    await this.tasksService.addMessage(
      taskId,
      'agent',
      [{ type: 'text', text: '문서의 주제와 구조를 설계하고 있습니다' }],
      { type: 'status', step: 'plan', phase: 'start' }
    );

    state.outline = await this.planner.plan(state.userRequest);

    const sectionNames = state.outline.sections
      .slice(0, 3)
      .map((s) => s.title)
      .join(', ');
    const suffix =
      state.outline.sections.length > 3 ? ` 외 ${state.outline.sections.length - 3}개` : '';

    await this.tasksService.addMessage(
      taskId,
      'agent',
      [
        {
          type: 'text',
          text: `"${state.outline.title}" — ${sectionNames}${suffix}`,
        },
      ],
      { type: 'status', step: 'plan', phase: 'end' }
    );

    // 3. Writer + Critic loop
    let writerDone = false;
    while (!writerDone) {
      await this.tasksService.addMessage(
        taskId,
        'agent',
        [
          {
            type: 'text',
            text:
              state.revisionCount > 0
                ? `검토 피드백을 반영하여 본문을 수정합니다 (${state.revisionCount}차 수정)`
                : '기획안을 바탕으로 본문을 작성합니다',
          },
        ],
        { type: 'status', step: 'write', phase: 'start' }
      );

      state.writerOutput = await this.writer.write(
        state.userRequest,
        state.outline,
        state.criticFeedback
      );

      await this.tasksService.addMessage(
        taskId,
        'agent',
        [
          {
            type: 'text',
            text: `${state.writerOutput.sections.length}개 섹션, 총 ${state.writerOutput.totalWordCount}자 작성 완료`,
          },
        ],
        { type: 'status', step: 'write', phase: 'end' }
      );

      // 4. Critic
      await this.tasksService.addMessage(
        taskId,
        'agent',
        [{ type: 'text', text: '작성된 문서의 정확성과 완성도를 검토합니다' }],
        { type: 'status', step: 'review', phase: 'start' }
      );

      state.criticFeedback = await this.critic.review(
        state.userRequest,
        state.outline,
        state.writerOutput
      );

      if (
        state.criticFeedback.needsRevision &&
        state.criticFeedback.overallScore < PASSING_SCORE &&
        state.revisionCount < MAX_REVISIONS
      ) {
        state.revisionCount++;
        await this.tasksService.addMessage(
          taskId,
          'agent',
          [
            {
              type: 'text',
              text: `품질 ${state.criticFeedback.overallScore}/10점 — 개선이 필요하여 다시 작성합니다`,
            },
          ],
          { type: 'status', step: 'review', phase: 'end' }
        );
      } else {
        writerDone = true;
        await this.tasksService.addMessage(
          taskId,
          'agent',
          [
            {
              type: 'text',
              text: `품질 ${state.criticFeedback.overallScore}/10점으로 통과했습니다`,
            },
          ],
          { type: 'status', step: 'review', phase: 'end' }
        );
      }
    }

    // 5. Styler
    await this.tasksService.addMessage(
      taskId,
      'agent',
      [{ type: 'text', text: '완성된 문서에 레이아웃과 스타일을 적용합니다' }],
      { type: 'status', step: 'style', phase: 'start' }
    );

    state.styledDocument = await this.styler.style(state.outline, state.writerOutput!);

    await this.tasksService.addMessage(
      taskId,
      'agent',
      [{ type: 'text', text: '문서 레이아웃이 완성되었습니다' }],
      { type: 'status', step: 'style', phase: 'end' }
    );

    // 6. Artifact
    await this.tasksService.addArtifact(taskId, {
      name: state.outline.title,
      description: state.outline.description,
      parts: [
        {
          type: 'data',
          data: {
            documentType: 'sdui-screen',
            screen: state.styledDocument.screen as unknown as Record<string, unknown>,
            outline: state.outline as unknown as Record<string, unknown>,
            wordCount: state.writerOutput!.totalWordCount,
            reviewScore: state.criticFeedback!.overallScore,
          },
        },
      ] as unknown as Prisma.InputJsonValue,
      index: 0,
      lastChunk: true,
    });

    // 7. Complete
    await this.tasksService.transition(taskId, TaskState.COMPLETED);
    this.logger.log(`Task ${taskId} completed successfully`);
  }
}
