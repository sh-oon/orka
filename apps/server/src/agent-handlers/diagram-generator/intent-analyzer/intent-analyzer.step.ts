import { Injectable, Logger } from '@nestjs/common';
import { TaskCommandService } from '../../../tasks/application/task-command.service';
import type {
  PipelineStep,
  PipelineStepContext,
  SharedState,
  StepMetadata,
} from '../../orchestrator/pipeline/pipeline.types';
import { IntentAnalyzerService } from './intent-analyzer.service';

@Injectable()
export class IntentAnalyzerStep implements PipelineStep {
  readonly stepId = 'intent-analyzer';
  readonly metadata: StepMetadata = {
    description: '사용자의 텍스트 설명에서 다이어그램 의도, 엔티티, 관계를 분석합니다',
    domain: 'diagram-generator',
    requires: [],
    produces: '다이어그램 의도 + 엔티티',
  };
  private readonly logger = new Logger(IntentAnalyzerStep.name);

  constructor(
    private tasksService: TaskCommandService,
    private analyzerService: IntentAnalyzerService
  ) {}

  async execute(state: SharedState, context: PipelineStepContext): Promise<void> {
    const { taskId } = context;

    await this.tasksService.addMessage(
      taskId,
      'agent',
      [{ type: 'text', text: '다이어그램 의도와 엔티티를 분석하고 있습니다' }],
      { type: 'status', step: 'intent-analyzer', phase: 'start' }
    );

    const intent = await this.analyzerService.analyze(state.context.userMessage);

    this.logger.log(
      `Intent analyzed: "${intent.title}" — ${intent.diagramType} with ` +
        `${intent.entities.length} entities`
    );

    state.history.push({
      stepId: this.stepId,
      output: intent,
      timestamp: new Date().toISOString(),
    });

    await this.tasksService.addMessage(
      taskId,
      'agent',
      [
        {
          type: 'text',
          text:
            `"${intent.title}" — ${intent.diagramType} 다이어그램, ` +
            `${intent.entities.length}개 엔티티, ${intent.relationships.length}개 관계 분석 완료`,
        },
      ],
      { type: 'status', step: 'intent-analyzer', phase: 'end' }
    );
  }
}
