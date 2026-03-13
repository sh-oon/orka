import { Injectable, Logger } from '@nestjs/common';
import type { Prisma } from '@orka/prisma';
import { TaskCommandService } from '../../../tasks/application/task-command.service';
import type {
  PipelineStep,
  PipelineStepContext,
  SharedState,
  StepMetadata,
} from '../../orchestrator/pipeline/pipeline.types';
import { getStepOutput } from '../../orchestrator/pipeline/pipeline.types';
import { StylerService } from '../services/styler.service';
import type { CriticFeedback, DocumentOutline, WriterOutput } from '../types/pipeline.types';

@Injectable()
export class StylerStep implements PipelineStep {
  readonly stepId = 'styler';
  readonly metadata: StepMetadata = {
    description: '완성된 문서에 레이아웃과 스타일을 적용하여 SDUI 아티팩트를 생성합니다',
    domain: 'doc-generator',
    requires: ['planner', 'writer'],
    produces: 'SDUI 아티팩트',
  };
  private readonly logger = new Logger(StylerStep.name);

  constructor(
    private tasksService: TaskCommandService,
    private stylerService: StylerService
  ) {}

  async execute(state: SharedState, context: PipelineStepContext): Promise<void> {
    const { taskId } = context;

    await this.tasksService.addMessage(
      taskId,
      'agent',
      [{ type: 'text', text: '완성된 문서에 레이아웃과 스타일을 적용합니다' }],
      { type: 'status', step: 'style', phase: 'start' }
    );

    const outline = getStepOutput<DocumentOutline>(state, 'planner');
    const writerOutput = getStepOutput<WriterOutput>(state, 'writer');
    const criticFeedback = getStepOutput<CriticFeedback>(state, 'critic');

    if (!outline || !writerOutput) {
      this.logger.error('Missing outline or writer output in shared state');
      return;
    }

    const styledDocument = await this.stylerService.style(outline, writerOutput);

    this.logger.log(`Document styled: screen "${styledDocument.screen.title}"`);

    await this.tasksService.addMessage(
      taskId,
      'agent',
      [{ type: 'text', text: '문서 레이아웃이 완성되었습니다' }],
      { type: 'status', step: 'style', phase: 'end' }
    );

    // Create artifact
    await this.tasksService.addArtifact(taskId, {
      name: outline.title,
      description: outline.description,
      parts: [
        {
          type: 'data',
          data: {
            documentType: 'sdui-screen',
            screen: styledDocument.screen as unknown as Record<string, unknown>,
            outline: outline as unknown as Record<string, unknown>,
            wordCount: writerOutput.totalWordCount,
            reviewScore: criticFeedback?.overallScore ?? 0,
          },
        },
      ] as unknown as Prisma.InputJsonValue,
      index: 0,
      lastChunk: true,
    });

    state.isFinished = true;
    this.logger.log('Styler step finished, pipeline complete');
  }
}
