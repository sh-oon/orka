import { Injectable, Logger } from '@nestjs/common';
import { TaskCommandService } from '../../../tasks/application/task-command.service';
import type {
  PipelineStep,
  PipelineStepContext,
  SharedState,
  StepMetadata,
} from '../../orchestrator/pipeline/pipeline.types';
import { getStepOutput } from '../../orchestrator/pipeline/pipeline.types';
import type { DiagramIntent } from '../types/diagram.types';
import { DiagramPlannerService } from './diagram-planner.service';

@Injectable()
export class DiagramPlannerStep implements PipelineStep {
  readonly stepId = 'diagram-planner';
  readonly metadata: StepMetadata = {
    description: '분석된 의도를 기반으로 다이어그램의 노드/엣지 레이아웃을 계획합니다',
    domain: 'diagram-generator',
    requires: ['intent-analyzer'],
    produces: '다이어그램 노드/엣지 계획',
  };
  private readonly logger = new Logger(DiagramPlannerStep.name);

  constructor(
    private tasksService: TaskCommandService,
    private plannerService: DiagramPlannerService
  ) {}

  async execute(state: SharedState, context: PipelineStepContext): Promise<void> {
    const { taskId } = context;

    await this.tasksService.addMessage(
      taskId,
      'agent',
      [{ type: 'text', text: '다이어그램 노드와 엣지 레이아웃을 계획하고 있습니다' }],
      { type: 'status', step: 'diagram-planner', phase: 'start' }
    );

    const intent = getStepOutput<DiagramIntent>(state, 'intent-analyzer');
    if (!intent) {
      this.logger.error('Missing intent-analyzer output in shared state');
      return;
    }

    const plan = await this.plannerService.plan(intent);

    this.logger.log(`Diagram planned: ${plan.nodes.length} nodes, ${plan.edges.length} edges`);

    state.history.push({
      stepId: this.stepId,
      output: plan,
      timestamp: new Date().toISOString(),
    });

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
  }
}
