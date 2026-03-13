import { Injectable, Logger } from '@nestjs/common';
import { TaskCommandService } from '../../../tasks/application/task-command.service';
import type {
  PipelineStep,
  PipelineStepContext,
  SharedState,
  StepMetadata,
} from '../../orchestrator/pipeline/pipeline.types';
import { getStepOutput } from '../../orchestrator/pipeline/pipeline.types';
import type { DependencyGraph, ParsedBacklog } from '../types/sprint.types';
import { SprintAllocatorService } from './sprint-allocator.service';

@Injectable()
export class SprintAllocatorStep implements PipelineStep {
  readonly stepId = 'sprint-allocator';
  readonly metadata: StepMetadata = {
    description: '백로그와 의존성을 기반으로 스프린트 배분 계획을 생성합니다',
    domain: 'sprint-planner',
    requires: ['backlog-parser', 'dependency-analyzer'],
    produces: '스프린트 배분 계획',
  };
  private readonly logger = new Logger(SprintAllocatorStep.name);

  constructor(
    private tasksService: TaskCommandService,
    private allocatorService: SprintAllocatorService
  ) {}

  async execute(state: SharedState, context: PipelineStepContext): Promise<void> {
    const { taskId } = context;

    await this.tasksService.addMessage(
      taskId,
      'agent',
      [{ type: 'text', text: '스프린트 배분 계획을 생성하고 있습니다' }],
      { type: 'status', step: 'sprint-allocator', phase: 'start' }
    );

    const backlog = getStepOutput<ParsedBacklog>(state, 'backlog-parser');
    if (!backlog) {
      this.logger.error('Missing backlog-parser output in shared state');
      return;
    }

    const graph = getStepOutput<DependencyGraph>(state, 'dependency-analyzer');
    if (!graph) {
      this.logger.error('Missing dependency-analyzer output in shared state');
      return;
    }

    const plan = await this.allocatorService.allocate(backlog, graph);

    const totalItems = plan.sprints.reduce((sum, s) => sum + s.items.length, 0);
    this.logger.log(`Sprint allocation: ${plan.sprints.length} sprints, ${totalItems} items`);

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
          text: `스프린트 배분 완료 -- ${plan.sprints.length}개 스프린트, ${totalItems}개 항목 배치, ${plan.unplanned.length}개 미계획`,
        },
      ],
      { type: 'status', step: 'sprint-allocator', phase: 'end' }
    );
  }
}
