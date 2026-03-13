import { Injectable, Logger } from '@nestjs/common';
import type { Prisma } from '@orka/prisma';
import { TaskState } from '@orka/prisma';
import type {
  AgentHandler,
  AgentHandlerContext,
} from '../../../agent-executor/agent-handler.interface';
import { TaskCommandService } from '../../../tasks/application/task-command.service';
import { DiagramPlannerService } from '../diagram-planner/diagram-planner.service';
import { IntentAnalyzerService } from '../intent-analyzer/intent-analyzer.service';
import type { DiagramPlan } from '../types/diagram.types';
import { MermaidGeneratorService } from './mermaid-generator.service';

@Injectable()
export class MermaidGeneratorHandler implements AgentHandler {
  readonly handlerId = 'mermaid-generator';
  readonly name = 'Mermaid Generator';
  readonly description = '다이어그램 계획으로부터 Mermaid 코드를 생성합니다';
  private readonly logger = new Logger(MermaidGeneratorHandler.name);

  constructor(
    private tasksService: TaskCommandService,
    private generatorService: MermaidGeneratorService,
    private plannerService: DiagramPlannerService,
    private analyzerService: IntentAnalyzerService
  ) {}

  async handle(context: AgentHandlerContext): Promise<void> {
    const { taskId, userMessage } = context;

    this.logger.log(`Starting mermaid-generator for task ${taskId}`);

    await this.tasksService.transition(taskId, TaskState.WORKING);

    let plan: DiagramPlan;

    try {
      plan = JSON.parse(userMessage) as DiagramPlan;
      this.logger.log('User message is JSON, using as DiagramPlan directly');
    } catch {
      this.logger.log('User message is plain text, running full pipeline');

      await this.tasksService.addMessage(
        taskId,
        'agent',
        [{ type: 'text', text: '다이어그램 의도를 먼저 분석하고 있습니다' }],
        { type: 'status', step: 'intent-analyzer', phase: 'start' }
      );

      const intent = await this.analyzerService.analyze(userMessage);

      await this.tasksService.addMessage(
        taskId,
        'agent',
        [{ type: 'text', text: `"${intent.title}" 의도 분석 완료` }],
        { type: 'status', step: 'intent-analyzer', phase: 'end' }
      );

      await this.tasksService.addMessage(
        taskId,
        'agent',
        [{ type: 'text', text: '다이어그램 레이아웃을 계획하고 있습니다' }],
        { type: 'status', step: 'diagram-planner', phase: 'start' }
      );

      plan = await this.plannerService.plan(intent);

      await this.tasksService.addMessage(
        taskId,
        'agent',
        [{ type: 'text', text: `${plan.nodes.length}개 노드 계획 완료` }],
        { type: 'status', step: 'diagram-planner', phase: 'end' }
      );
    }

    await this.tasksService.addMessage(
      taskId,
      'agent',
      [{ type: 'text', text: 'Mermaid 다이어그램 코드를 생성하고 있습니다' }],
      { type: 'status', step: 'mermaid-generator', phase: 'start' }
    );

    const mermaid = await this.generatorService.generate(plan);

    await this.tasksService.addMessage(
      taskId,
      'agent',
      [
        {
          type: 'text',
          text:
            `Mermaid 코드 생성 완료 — ${mermaid.diagramType} 다이어그램, ` +
            `${mermaid.mermaidCode.split('\n').length}줄`,
        },
      ],
      { type: 'status', step: 'mermaid-generator', phase: 'end' }
    );

    await this.tasksService.addArtifact(taskId, {
      name: `${mermaid.title} — Mermaid 코드`,
      description: mermaid.explanation,
      parts: [
        {
          type: 'data',
          data: {
            documentType: 'mermaid-output',
            ...(mermaid as unknown as Record<string, unknown>),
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
