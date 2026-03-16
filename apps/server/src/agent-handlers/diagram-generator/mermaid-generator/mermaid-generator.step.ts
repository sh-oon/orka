import { Injectable, Logger } from '@nestjs/common';
import { TaskCommandService } from '../../../tasks/application/task-command.service';
import type {
  PipelineStep,
  PipelineStepContext,
  SharedState,
  StepMetadata,
} from '../../orchestrator/pipeline/pipeline.types';
import { getStepOutput } from '../../orchestrator/pipeline/pipeline.types';
import type { DiagramPlan } from '../types/diagram.types';
import { MermaidGeneratorService } from './mermaid-generator.service';

@Injectable()
export class MermaidGeneratorStep implements PipelineStep {
  readonly stepId = 'mermaid-generator';
  readonly metadata: StepMetadata = {
    description: '다이어그램 계획을 기반으로 Mermaid 코드를 생성합니다',
    domain: 'diagram-generator',
    requires: ['diagram-planner'],
    produces: 'Mermaid 코드',
  };
  private readonly logger = new Logger(MermaidGeneratorStep.name);

  constructor(
    private tasksService: TaskCommandService,
    private generatorService: MermaidGeneratorService
  ) {}

  async execute(state: SharedState, context: PipelineStepContext): Promise<void> {
    const { taskId } = context;

    await this.tasksService.addMessage(
      taskId,
      'agent',
      [{ type: 'text', text: 'Mermaid 다이어그램 코드를 생성하고 있습니다' }],
      { type: 'status', step: 'mermaid-generator', phase: 'start' }
    );

    const plan = getStepOutput<DiagramPlan>(state, 'diagram-planner');
    if (!plan) {
      this.logger.error('Missing diagram-planner output in shared state');
      return;
    }

    const mermaid = await this.generatorService.generate(plan);

    this.logger.log(`Mermaid generated: ${mermaid.mermaidCode.split('\n').length} lines`);

    state.history.push({
      stepId: this.stepId,
      output: mermaid,
      timestamp: new Date().toISOString(),
    });

    await this.tasksService.addMessage(
      taskId,
      'agent',
      [
        {
          type: 'text',
          text:
            `Mermaid 코드 생성 완료 — ${mermaid.diagramType} 다이어그램, ` +
            `${mermaid.mermaidCode.split('\n').length}줄`,
        },
      ],
      { type: 'status', step: 'mermaid-generator', phase: 'end' }
    );
  }
}
