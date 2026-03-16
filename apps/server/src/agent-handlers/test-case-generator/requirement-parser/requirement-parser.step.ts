import { Injectable, Logger } from '@nestjs/common';
import { TaskCommandService } from '../../../tasks/application/task-command.service';
import type {
  PipelineStep,
  PipelineStepContext,
  SharedState,
  StepMetadata,
} from '../../orchestrator/pipeline/pipeline.types';
import { RequirementParserService } from './requirement-parser.service';

@Injectable()
export class RequirementParserStep implements PipelineStep {
  readonly stepId = 'requirement-parser';
  readonly metadata: StepMetadata = {
    description: '입력 문서에서 테스트 요구사항을 추출하고 기능 영역별로 구조화합니다',
    domain: 'test-case-generator',
    requires: [],
    produces: '테스트 요구사항 구조',
  };
  private readonly logger = new Logger(RequirementParserStep.name);

  constructor(
    private tasksService: TaskCommandService,
    private parserService: RequirementParserService
  ) {}

  async execute(state: SharedState, context: PipelineStepContext): Promise<void> {
    const { taskId } = context;

    await this.tasksService.addMessage(
      taskId,
      'agent',
      [{ type: 'text', text: '테스트 요구사항을 분석하고 구조화하고 있습니다' }],
      { type: 'status', step: 'requirement-parser', phase: 'start' }
    );

    const parsed = await this.parserService.parse(state.context.userMessage);

    this.logger.log(
      `Requirements parsed: "${parsed.projectName}" with ${parsed.requirements.length} requirements`
    );

    state.history.push({
      stepId: this.stepId,
      output: parsed,
      timestamp: new Date().toISOString(),
    });

    await this.tasksService.addMessage(
      taskId,
      'agent',
      [
        {
          type: 'text',
          text: `"${parsed.projectName}" — ${parsed.requirements.length}개 테스트 요구사항 추출 (${parsed.featureAreas.length}개 기능 영역)`,
        },
      ],
      { type: 'status', step: 'requirement-parser', phase: 'end' }
    );
  }
}
