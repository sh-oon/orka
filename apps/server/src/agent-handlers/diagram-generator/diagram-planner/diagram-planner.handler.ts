import { Injectable, Logger } from '@nestjs/common';
import type { Prisma } from '@orka/prisma';
import { TaskState } from '@orka/prisma';
import type {
  AgentHandler,
  AgentHandlerContext,
} from '../../../agent-executor/agent-handler.interface';
import { TaskCommandService } from '../../../tasks/application/task-command.service';
import { IntentAnalyzerService } from '../intent-analyzer/intent-analyzer.service';
import type { DiagramIntent } from '../types/diagram.types';
import { DiagramPlannerService } from './diagram-planner.service';

@Injectable()
export class DiagramPlannerHandler implements AgentHandler {
  readonly handlerId = 'diagram-planner';
  readonly name = 'Diagram Planner';
  readonly description = '다이어그램 의도를 기반으로 노드/엣지 레이아웃을 계획합니다';
  private readonly logger = new Logger(DiagramPlannerHandler.name);

  constructor(
    private tasksService: TaskCommandService,
    private plannerService: DiagramPlannerService,
    private analyzerService: IntentAnalyzerService
  ) {}

  async handle(context: AgentHandlerContext): Promise<void> {
    const { taskId, userMessage } = context;

    this.logger.log(`Starting diagram-planner for task ${taskId}`);

    await this.tasksService.transition(taskId, TaskState.WORKING);

    let intent: DiagramIntent;

    try {
      intent = JSON.parse(userMessage) as DiagramIntent;
      this.logger.log('User message is JSON, using as DiagramIntent directly');
    } catch {
      this.logger.log('User message is plain text, analyzing intent first');

      await this.tasksService.addMessage(
        taskId,
        'agent',
        [{ type: 'text', text: '다이어그램 의도를 먼저 분석하고 있습니다' }],
        { type: 'status', step: 'intent-analyzer', phase: 'start' }
      );

      intent = await this.analyzerService.analyze(userMessage);

      await this.tasksService.addMessage(
        taskId,
        'agent',
        [{ type: 'text', text: `"${intent.title}" 의도 분석 완료` }],
        { type: 'status', step: 'intent-analyzer', phase: 'end' }
      );
    }

    await this.tasksService.addMessage(
      taskId,
      'agent',
      [{ type: 'text', text: '다이어그램 노드와 엣지 레이아웃을 계획하고 있습니다' }],
      { type: 'status', step: 'diagram-planner', phase: 'start' }
    );

    const plan = await this.plannerService.plan(intent);

    await this.tasksService.addMessage(
      taskId,
      'agent',
      [
        {
          type: 'text',
          text:
            `다이어그램 계획 완료 — ${plan.nodes.length}개 노드, ` +
            `${plan.edges.length}개 엣지, ${plan.groups.length}개 그룹`,
        },
      ],
      { type: 'status', step: 'diagram-planner', phase: 'end' }
    );

    await this.tasksService.addArtifact(taskId, {
      name: `${plan.title} — 다이어그램 계획`,
      description: plan.layoutNotes,
      parts: [
        {
          type: 'data',
          data: {
            documentType: 'diagram-plan',
            ...(plan as unknown as Record<string, unknown>),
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
