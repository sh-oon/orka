import { Injectable, Logger } from '@nestjs/common';
import { TaskCommandService } from '../../../tasks/application/task-command.service';
import type {
  PipelineStep,
  PipelineStepContext,
  SharedState,
  StepMetadata,
} from '../../orchestrator/pipeline/pipeline.types';
import { SpecParserService } from './spec-parser.service';

@Injectable()
export class SpecParserStep implements PipelineStep {
  readonly stepId = 'spec-parser';
  readonly metadata: StepMetadata = {
    description: 'API 스펙을 분석하여 정규화된 API 모델로 변환합니다',
    domain: 'api-doc-generator',
    requires: [],
    produces: '정규화된 API 모델',
  };
  private readonly logger = new Logger(SpecParserStep.name);

  constructor(
    private tasksService: TaskCommandService,
    private parserService: SpecParserService
  ) {}

  async execute(state: SharedState, context: PipelineStepContext): Promise<void> {
    const { taskId } = context;

    await this.tasksService.addMessage(
      taskId,
      'agent',
      [{ type: 'text', text: 'API 스펙을 분석하고 정규화하고 있습니다' }],
      { type: 'status', step: 'spec-parser', phase: 'start' }
    );

    const result = await this.parserService.parse(state.context.userMessage);

    this.logger.log(
      `API spec parsed: "${result.title}" v${result.version} — ` +
        `${result.endpoints.length} endpoints, ${result.models.length} models`
    );

    state.history.push({
      stepId: this.stepId,
      output: result,
      timestamp: new Date().toISOString(),
    });

    await this.tasksService.addMessage(
      taskId,
      'agent',
      [
        {
          type: 'text',
          text: `"${result.title}" v${result.version} — ${result.endpoints.length}개 엔드포인트, ${result.models.length}개 모델 파싱 완료`,
        },
      ],
      { type: 'status', step: 'spec-parser', phase: 'end' }
    );
  }
}
