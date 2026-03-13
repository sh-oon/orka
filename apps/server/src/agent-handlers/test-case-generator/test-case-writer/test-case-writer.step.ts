import { Injectable, Logger } from '@nestjs/common';
import { TaskCommandService } from '../../../tasks/application/task-command.service';
import type {
  PipelineStep,
  PipelineStepContext,
  SharedState,
  StepMetadata,
} from '../../orchestrator/pipeline/pipeline.types';
import { getStepOutput } from '../../orchestrator/pipeline/pipeline.types';
import type { TestScenarioTree } from '../types/test-case.types';
import { TestCaseWriterService } from './test-case-writer.service';

@Injectable()
export class TestCaseWriterStep implements PipelineStep {
  readonly stepId = 'test-case-writer';
  readonly metadata: StepMetadata = {
    description: '테스트 시나리오를 기반으로 상세 테스트 케이스를 작성합니다',
    domain: 'test-case-generator',
    requires: ['scenario-designer'],
    produces: '테스트 케이스 스위트',
  };
  private readonly logger = new Logger(TestCaseWriterStep.name);

  constructor(
    private tasksService: TaskCommandService,
    private writerService: TestCaseWriterService
  ) {}

  async execute(state: SharedState, context: PipelineStepContext): Promise<void> {
    const { taskId } = context;

    await this.tasksService.addMessage(
      taskId,
      'agent',
      [{ type: 'text', text: '상세 테스트 케이스를 작성하고 있습니다' }],
      { type: 'status', step: 'test-case-writer', phase: 'start' }
    );

    const scenarioTree = getStepOutput<TestScenarioTree>(state, 'scenario-designer');
    if (!scenarioTree) {
      this.logger.error('Missing scenario-designer output in shared state');
      return;
    }

    const testSuite = await this.writerService.write(scenarioTree);

    const totalTestCases = testSuite.suites.reduce((sum, suite) => sum + suite.testCases.length, 0);

    this.logger.log(`Test cases written: ${totalTestCases} cases`);

    state.history.push({
      stepId: this.stepId,
      output: testSuite,
      timestamp: new Date().toISOString(),
    });

    await this.tasksService.addMessage(
      taskId,
      'agent',
      [
        {
          type: 'text',
          text: `${totalTestCases}개 테스트 케이스 작성 완료 (${testSuite.suites.length}개 스위트)`,
        },
      ],
      { type: 'status', step: 'test-case-writer', phase: 'end' }
    );
  }
}
