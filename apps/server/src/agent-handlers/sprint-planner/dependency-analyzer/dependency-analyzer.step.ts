import { Injectable, Logger } from '@nestjs/common';
import { TaskCommandService } from '../../../tasks/application/task-command.service';
import type {
  PipelineStep,
  PipelineStepContext,
  SharedState,
  StepMetadata,
} from '../../orchestrator/pipeline/pipeline.types';
import { getStepOutput } from '../../orchestrator/pipeline/pipeline.types';
import type { ParsedBacklog } from '../types/sprint.types';
import { DependencyAnalyzerService } from './dependency-analyzer.service';

@Injectable()
export class DependencyAnalyzerStep implements PipelineStep {
  readonly stepId = 'dependency-analyzer';
  readonly metadata: StepMetadata = {
    description: '백로그 항목 간의 의존성을 분석하고 크리티컬 패스를 도출합니다',
    domain: 'sprint-planner',
    requires: ['backlog-parser'],
    produces: '의존성 그래프',
  };
  private readonly logger = new Logger(DependencyAnalyzerStep.name);

  constructor(
    private tasksService: TaskCommandService,
    private analyzerService: DependencyAnalyzerService
  ) {}

  async execute(state: SharedState, context: PipelineStepContext): Promise<void> {
    const { taskId } = context;

    await this.tasksService.addMessage(
      taskId,
      'agent',
      [{ type: 'text', text: '백로그 항목 간 의존성을 분석하고 있습니다' }],
      { type: 'status', step: 'dependency-analyzer', phase: 'start' }
    );

    const backlog = getStepOutput<ParsedBacklog>(state, 'backlog-parser');
    if (!backlog) {
      this.logger.error('Missing backlog-parser output in shared state');
      return;
    }

    const graph = await this.analyzerService.analyze(backlog);

    this.logger.log(
      `Dependencies analyzed: ${graph.edges.length} edges, ${graph.clusters.length} clusters`
    );

    state.history.push({
      stepId: this.stepId,
      output: graph,
      timestamp: new Date().toISOString(),
    });

    await this.tasksService.addMessage(
      taskId,
      'agent',
      [
        {
          type: 'text',
          text: `의존성 분석 완료 -- ${graph.edges.length}개 관계, ${graph.clusters.length}개 클러스터, 크리티컬 패스: ${graph.criticalPath.length}개 항목`,
        },
      ],
      { type: 'status', step: 'dependency-analyzer', phase: 'end' }
    );
  }
}
