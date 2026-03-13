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
import type { DiagramIntent, DiagramReview, MermaidOutput } from '../types/diagram.types';
import { DiagramSduiService } from './diagram-sdui.service';

@Injectable()
export class DiagramRendererStep implements PipelineStep {
  readonly stepId = 'diagram-renderer';
  readonly metadata: StepMetadata = {
    description: '최종 다이어그램을 SDUI 화면과 .mmd 파일로 렌더링합니다',
    domain: 'diagram-generator',
    requires: ['intent-analyzer', 'mermaid-generator', 'diagram-reviewer'],
    produces: 'SDUI 아티팩트',
  };
  private readonly logger = new Logger(DiagramRendererStep.name);

  constructor(
    private tasksService: TaskCommandService,
    private sduiService: DiagramSduiService
  ) {}

  async execute(state: SharedState, context: PipelineStepContext): Promise<void> {
    const { taskId } = context;

    await this.tasksService.addMessage(
      taskId,
      'agent',
      [{ type: 'text', text: '다이어그램을 최종 렌더링하고 있습니다' }],
      { type: 'status', step: 'diagram-renderer', phase: 'start' }
    );

    const intent = getStepOutput<DiagramIntent>(state, 'intent-analyzer');
    const mermaid = getStepOutput<MermaidOutput>(state, 'mermaid-generator');
    const review = getStepOutput<DiagramReview>(state, 'diagram-reviewer');

    if (!intent || !mermaid || !review) {
      this.logger.error(
        'Missing intent-analyzer, mermaid-generator, or diagram-reviewer output in shared state'
      );
      return;
    }

    const screen = this.sduiService.buildDiagramScreen(intent, mermaid, review);
    const finalMermaidCode = review.refinedMermaidCode || mermaid.mermaidCode;

    this.logger.log(`Diagram rendered: "${intent.title}"`);

    state.history.push({
      stepId: this.stepId,
      output: { screen, title: intent.title },
      timestamp: new Date().toISOString(),
    });

    // 1. SDUI screen artifact
    await this.tasksService.addArtifact(taskId, {
      name: `${intent.title} — 다이어그램`,
      description: `${intent.diagramType} 다이어그램 (품질: ${review.overallScore}/10)`,
      parts: [
        {
          type: 'data',
          data: {
            documentType: 'diagram-preview',
            screen: screen as unknown as Record<string, unknown>,
            mermaidCode: finalMermaidCode,
          },
        },
      ] as unknown as Prisma.InputJsonValue,
      index: 0,
      lastChunk: true,
    });

    // 2. .mmd file artifact for download
    const mmdBase64 = Buffer.from(finalMermaidCode, 'utf-8').toString('base64');
    await this.tasksService.addArtifact(taskId, {
      name: `${intent.title}.mmd`,
      description: 'Mermaid diagram file',
      parts: [
        {
          type: 'file',
          file: {
            name: `${intent.title}.mmd`,
            mimeType: 'text/plain',
            bytes: mmdBase64,
          },
        },
      ] as unknown as Prisma.InputJsonValue,
      index: 1,
      lastChunk: true,
    });

    await this.tasksService.addMessage(
      taskId,
      'agent',
      [
        {
          type: 'text',
          text:
            `"${intent.title}" 다이어그램 렌더링 완료 — ` +
            `${intent.diagramType}, ${intent.entities.length}개 엔티티, ` +
            `품질 ${review.overallScore}/10`,
        },
      ],
      { type: 'status', step: 'diagram-renderer', phase: 'end' }
    );

    state.isFinished = true;
    this.logger.log('Diagram renderer step finished, pipeline complete');
  }
}
