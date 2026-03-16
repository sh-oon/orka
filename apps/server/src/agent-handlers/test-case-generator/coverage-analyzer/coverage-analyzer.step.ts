import { Injectable, Logger } from '@nestjs/common';
import { TaskCommandService } from '../../../tasks/application/task-command.service';
import type {
  PipelineStep,
  PipelineStepContext,
  SharedState,
  StepMetadata,
} from '../../orchestrator/pipeline/pipeline.types';
import { getStepOutput } from '../../orchestrator/pipeline/pipeline.types';
import type { ParsedTestRequirements, TestSuite } from '../types/test-case.types';
import { CoverageAnalyzerService } from './coverage-analyzer.service';

@Injectable()
export class CoverageAnalyzerStep implements PipelineStep {
  readonly stepId = 'coverage-analyzer';
  readonly metadata: StepMetadata = {
    description: '테스트 요구사항과 테스트 케이스를 비교하여 커버리지를 분석합니다',
    domain: 'test-case-generator',
    requires: ['requirement-parser', 'test-case-writer'],
    produces: '커버리지 분석 리포트',
  };
  private readonly logger = new Logger(CoverageAnalyzerStep.name);

  constructor(
    private tasksService: TaskCommandService,
    private analyzerService: CoverageAnalyzerService
  ) {}

  async execute(state: SharedState, context: PipelineStepContext): Promise<void> {
    const { taskId } = context;

    await this.tasksService.addMessage(
      taskId,
      'agent',
      [{ type: 'text', text: '테스트 커버리지를 분석하고 있습니다' }],
      { type: 'status', step: 'coverage-analyzer', phase: 'start' }
    );

    const requirements = getStepOutput<ParsedTestRequirements>(state, 'requirement-parser');
    if (!requirements) {
      this.logger.error('Missing requirement-parser output in shared state');
      return;
    }

    const testSuite = getStepOutput<TestSuite>(state, 'test-case-writer');
    if (!testSuite) {
      this.logger.error('Missing test-case-writer output in shared state');
      return;
    }

    const report = await this.analyzerService.analyze(requirements, testSuite);

    this.logger.log(`Coverage: ${report.overallCoverage}% overall, ${report.gaps.length} gaps`);

    state.history.push({
      stepId: this.stepId,
      output: report,
      timestamp: new Date().toISOString(),
    });

    await this.tasksService.addMessage(
      taskId,
      'agent',
      [
        {
          type: 'text',
          text: `커버리지 분석 완료 — 전체 ${report.overallCoverage}%, ${report.gaps.length}개 갭 발견`,
        },
      ],
      { type: 'status', step: 'coverage-analyzer', phase: 'end' }
    );
  }
}
