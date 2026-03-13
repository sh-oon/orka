import { Injectable, Logger } from '@nestjs/common';
import type { Prisma } from '@orka/prisma';
import type { RenderTarget } from '@orka/types';
import { OutputRendererService } from '../../../output-agent/output-renderer/output-renderer.service';
import type { HandlerResult } from '../../../output-agent/types/handler-result';
import { TaskCommandService } from '../../../tasks/application/task-command.service';
import type {
  PipelineStep,
  PipelineStepContext,
  SharedState,
  StepMetadata,
} from '../../orchestrator/pipeline/pipeline.types';
import { getStepOutput } from '../../orchestrator/pipeline/pipeline.types';
import type { DocumentOutline, WriterOutput } from '../types/pipeline.types';

type OutputFormat = 'presentation' | 'document' | 'spreadsheet';

const FORMAT_LABELS: Record<OutputFormat, string> = {
  presentation: '프레젠테이션(PPT)',
  document: '문서(DOCX)',
  spreadsheet: '스프레드시트(XLSX)',
};

const FORMAT_RENDER_TARGET: Record<OutputFormat, RenderTarget> = {
  presentation: { type: 'presentation' },
  document: { type: 'styled-document' },
  spreadsheet: { type: 'spreadsheet' },
};

@Injectable()
export class OutputFormatterStep implements PipelineStep {
  readonly stepId = 'output-formatter';
  readonly metadata: StepMetadata = {
    description:
      '작성된 문서를 사용자가 요청한 파일 형식(PPT, DOCX, XLSX)의 편집 가능한 아티팩트로 변환합니다',
    domain: 'doc-generator',
    requires: ['planner', 'writer'],
    produces: '편집 가능한 파일 아티팩트',
  };
  private readonly logger = new Logger(OutputFormatterStep.name);

  constructor(
    private tasksService: TaskCommandService,
    private outputRenderer: OutputRendererService
  ) {}

  async execute(state: SharedState, context: PipelineStepContext): Promise<void> {
    const { taskId } = context;
    const outputFormat = state.context.outputFormat as OutputFormat | null;

    if (!outputFormat || !(outputFormat in FORMAT_RENDER_TARGET)) {
      this.logger.warn(`No valid outputFormat in context: "${outputFormat}", skipping`);
      return;
    }

    const label = FORMAT_LABELS[outputFormat];

    await this.tasksService.addMessage(
      taskId,
      'agent',
      [{ type: 'text', text: `${label} 형식으로 변환합니다` }],
      { type: 'status', step: 'output-format', phase: 'start' }
    );

    const outline = getStepOutput<DocumentOutline>(state, 'planner');
    const writerOutput = getStepOutput<WriterOutput>(state, 'writer');

    if (!outline || !writerOutput) {
      this.logger.error('Missing outline or writer output in shared state');
      return;
    }

    // Pass slideHints via metadata so PresentationRenderer can use them
    const slideHintsMap = writerOutput.sections.reduce(
      (acc, s) => {
        if (s.slideHints) acc[s.sectionId] = s.slideHints;
        return acc;
      },
      {} as Record<string, unknown>
    );

    const handlerResult: HandlerResult = {
      type: 'document',
      content: {
        type: 'document',
        title: outline.title,
        sections: writerOutput.sections.map((s) => ({
          title: s.title,
          content: s.content,
        })),
      },
      metadata: {
        slideHints: Object.keys(slideHintsMap).length > 0 ? slideHintsMap : undefined,
        sectionIds: writerOutput.sections.map((s) => s.sectionId),
      },
      renderAs: FORMAT_RENDER_TARGET[outputFormat],
    };

    const rendered = await this.outputRenderer.render(handlerResult);

    this.logger.log(`Document converted to ${outputFormat} format`);

    await this.tasksService.addMessage(
      taskId,
      'agent',
      [{ type: 'text', text: `${label} 형식 변환이 완료되었습니다` }],
      { type: 'status', step: 'output-format', phase: 'end' }
    );

    await this.tasksService.addArtifact(taskId, {
      name: outline.title,
      description: outline.description,
      parts: [
        {
          type: 'data',
          data: {
            schema:
              rendered.content.type === 'data'
                ? (rendered.content as { schema?: string }).schema
                : `editable-${outputFormat}`,
            data:
              rendered.content.type === 'data'
                ? (rendered.content as { data?: unknown }).data
                : rendered.content,
          },
        },
      ] as unknown as Prisma.InputJsonValue,
      index: 0,
      lastChunk: true,
    });

    state.isFinished = true;
    this.logger.log('Output formatter step finished, pipeline complete');
  }
}
