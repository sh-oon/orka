import { Injectable, Logger } from '@nestjs/common';
import { TaskCommandService } from '../../../tasks/application/task-command.service';
import type {
  PipelineStep,
  PipelineStepContext,
  SharedState,
  StepMetadata,
} from '../../orchestrator/pipeline/pipeline.types';
import { BacklogParserService } from './backlog-parser.service';

@Injectable()
export class BacklogParserStep implements PipelineStep {
  readonly stepId = 'backlog-parser';
  readonly metadata: StepMetadata = {
    description: '백로그를 분석하여 구조화된 항목과 팀 설정을 추출합니다',
    domain: 'sprint-planner',
    requires: [],
    produces: '파싱된 백로그',
  };
  private readonly logger = new Logger(BacklogParserStep.name);

  constructor(
    private tasksService: TaskCommandService,
    private parserService: BacklogParserService
  ) {}

  async execute(state: SharedState, context: PipelineStepContext): Promise<void> {
    const { taskId } = context;

    await this.tasksService.addMessage(
      taskId,
      'agent',
      [{ type: 'text', text: '백로그를 분석하고 항목을 파싱하고 있습니다' }],
      { type: 'status', step: 'backlog-parser', phase: 'start' }
    );

    const parsed = await this.parserService.parse(state.context.userMessage);

    this.logger.log(`Backlog parsed: "${parsed.projectName}" with ${parsed.items.length} items`);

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
          text: `"${parsed.projectName}" -- ${parsed.items.length}개 백로그 항목 파싱 완료 (벨로시티: ${parsed.teamConfig.teamVelocity})`,
        },
      ],
      { type: 'status', step: 'backlog-parser', phase: 'end' }
    );
  }
}
