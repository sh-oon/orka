import { Injectable, Logger } from '@nestjs/common';
import { TaskCommandService } from '../../../tasks/application/task-command.service';
import type {
  PipelineStep,
  PipelineStepContext,
  SharedState,
  StepMetadata,
} from '../../orchestrator/pipeline/pipeline.types';
import { getStepOutput } from '../../orchestrator/pipeline/pipeline.types';
import type { ApiDocumentation, NormalizedApiSpec } from '../types/api-doc.types';
import { ExampleGeneratorService } from './example-generator.service';

@Injectable()
export class ExampleGeneratorStep implements PipelineStep {
  readonly stepId = 'example-generator';
  readonly metadata: StepMetadata = {
    description: 'API 엔드포인트별 다국어 코드 예제를 생성합니다',
    domain: 'api-doc-generator',
    requires: ['spec-parser', 'endpoint-documenter'],
    produces: '코드 예제',
  };
  private readonly logger = new Logger(ExampleGeneratorStep.name);

  constructor(
    private tasksService: TaskCommandService,
    private generatorService: ExampleGeneratorService
  ) {}

  async execute(state: SharedState, context: PipelineStepContext): Promise<void> {
    const { taskId } = context;

    await this.tasksService.addMessage(
      taskId,
      'agent',
      [{ type: 'text', text: '엔드포인트별 코드 예제를 생성하고 있습니다' }],
      { type: 'status', step: 'example-generator', phase: 'start' }
    );

    const spec = getStepOutput<NormalizedApiSpec>(state, 'spec-parser');
    if (!spec) {
      this.logger.error('Missing spec-parser output in shared state');
      return;
    }

    const docs = getStepOutput<ApiDocumentation>(state, 'endpoint-documenter');
    if (!docs) {
      this.logger.error('Missing endpoint-documenter output in shared state');
      return;
    }

    const examples = await this.generatorService.generate(spec, docs);

    this.logger.log(`Code examples generated: ${examples.examples.length} endpoints with examples`);

    state.history.push({
      stepId: this.stepId,
      output: examples,
      timestamp: new Date().toISOString(),
    });

    await this.tasksService.addMessage(
      taskId,
      'agent',
      [
        {
          type: 'text',
          text: `${examples.examples.length}개 엔드포인트에 대한 코드 예제 생성 완료`,
        },
      ],
      { type: 'status', step: 'example-generator', phase: 'end' }
    );
  }
}
