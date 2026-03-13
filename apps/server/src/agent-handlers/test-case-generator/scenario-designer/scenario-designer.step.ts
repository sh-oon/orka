import { Injectable, Logger } from '@nestjs/common';
import { TaskCommandService } from '../../../tasks/application/task-command.service';
import type {
  PipelineStep,
  PipelineStepContext,
  SharedState,
  StepMetadata,
} from '../../orchestrator/pipeline/pipeline.types';
import { getStepOutput } from '../../orchestrator/pipeline/pipeline.types';
import type { ParsedTestRequirements } from '../types/test-case.types';
import { ScenarioDesignerService } from './scenario-designer.service';

@Injectable()
export class ScenarioDesignerStep implements PipelineStep {
  readonly stepId = 'scenario-designer';
  readonly metadata: StepMetadata = {
    description: '테스트 요구사항으로부터 테스트 시나리오 트리를 설계합니다',
    domain: 'test-case-generator',
    requires: ['requirement-parser'],
    produces: '테스트 시나리오 트리',
  };
  private readonly logger = new Logger(ScenarioDesignerStep.name);

  constructor(
    private tasksService: TaskCommandService,
    private designerService: ScenarioDesignerService
  ) {}

  async execute(state: SharedState, context: PipelineStepContext): Promise<void> {
    const { taskId } = context;

    await this.tasksService.addMessage(
      taskId,
      'agent',
      [{ type: 'text', text: '테스트 시나리오를 설계하고 있습니다' }],
      { type: 'status', step: 'scenario-designer', phase: 'start' }
    );

    const requirements = getStepOutput<ParsedTestRequirements>(state, 'requirement-parser');
    if (!requirements) {
      this.logger.error('Missing requirement-parser output in shared state');
      return;
    }

    const scenarioTree = await this.designerService.design(requirements);

    const totalScenarios = scenarioTree.featureGroups.reduce(
      (sum, group) => sum + group.scenarios.length,
      0
    );

    this.logger.log(
      `Scenarios designed: ${totalScenarios} scenarios across ${scenarioTree.featureGroups.length} groups`
    );

    state.history.push({
      stepId: this.stepId,
      output: scenarioTree,
      timestamp: new Date().toISOString(),
    });

    await this.tasksService.addMessage(
      taskId,
      'agent',
      [
        {
          type: 'text',
          text: `${totalScenarios}개 테스트 시나리오 설계 완료 (${scenarioTree.featureGroups.length}개 기능 그룹)`,
        },
      ],
      { type: 'status', step: 'scenario-designer', phase: 'end' }
    );
  }
}
