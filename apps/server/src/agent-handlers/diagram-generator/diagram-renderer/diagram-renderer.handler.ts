import { Injectable, Logger } from '@nestjs/common';
import type { Prisma } from '@orka/prisma';
import { TaskState } from '@orka/prisma';
import type {
  AgentHandler,
  AgentHandlerContext,
} from '../../../agent-executor/agent-handler.interface';
import { TaskCommandService } from '../../../tasks/application/task-command.service';
import type { DiagramIntent, DiagramReview, MermaidOutput } from '../types/diagram.types';
import { DiagramSduiService } from './diagram-sdui.service';

@Injectable()
export class DiagramRendererHandler implements AgentHandler {
  readonly handlerId = 'diagram-renderer';
  readonly name = 'Diagram Renderer';
  readonly description = '다이어그램을 SDUI 화면과 .mmd 파일로 렌더링합니다';
  private readonly logger = new Logger(DiagramRendererHandler.name);

  constructor(
    private tasksService: TaskCommandService,
    private sduiService: DiagramSduiService
  ) {}

  async handle(context: AgentHandlerContext): Promise<void> {
    const { taskId, userMessage } = context;

    this.logger.log(`Starting diagram-renderer for task ${taskId}`);

    await this.tasksService.transition(taskId, TaskState.WORKING);

    await this.tasksService.addMessage(
      taskId,
      'agent',
      [{ type: 'text', text: '다이어그램을 최종 렌더링하고 있습니다' }],
      { type: 'status', step: 'diagram-renderer', phase: 'start' }
    );

    const input = JSON.parse(userMessage) as {
      intent: DiagramIntent;
      mermaid: MermaidOutput;
      review: DiagramReview;
    };

    const screen = this.sduiService.buildDiagramScreen(input.intent, input.mermaid, input.review);
    const finalMermaidCode = input.review.refinedMermaidCode || input.mermaid.mermaidCode;

    // 1. SDUI screen artifact
    await this.tasksService.addArtifact(taskId, {
      name: `${input.intent.title} — 다이어그램`,
      description: `${input.intent.diagramType} 다이어그램 (품질: ${input.review.overallScore}/10)`,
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
      name: `${input.intent.title}.mmd`,
      description: 'Mermaid diagram file',
      parts: [
        {
          type: 'file',
          file: {
            name: `${input.intent.title}.mmd`,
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
          text: `"${input.intent.title}" 다이어그램 렌더링 완료`,
        },
      ],
      { type: 'status', step: 'diagram-renderer', phase: 'end' }
    );

    await this.tasksService.transition(taskId, TaskState.COMPLETED);
    this.logger.log(`Task ${taskId} completed successfully`);
  }
}
