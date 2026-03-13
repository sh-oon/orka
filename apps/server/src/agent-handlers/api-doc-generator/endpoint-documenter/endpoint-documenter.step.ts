import { Injectable, Logger } from '@nestjs/common';
import { TaskCommandService } from '../../../tasks/application/task-command.service';
import type {
  PipelineStep,
  PipelineStepContext,
  SharedState,
  StepMetadata,
} from '../../orchestrator/pipeline/pipeline.types';
import { getStepOutput } from '../../orchestrator/pipeline/pipeline.types';
import type { NormalizedApiSpec } from '../types/api-doc.types';
import { EndpointDocumenterService } from './endpoint-documenter.service';

@Injectable()
export class EndpointDocumenterStep implements PipelineStep {
  readonly stepId = 'endpoint-documenter';
  readonly metadata: StepMetadata = {
    description: '정규화된 API 스펙을 기반으로 엔드포인트별 상세 문서를 생성합니다',
    domain: 'api-doc-generator',
    requires: ['spec-parser'],
    produces: '엔드포인트 문서',
  };
  private readonly logger = new Logger(EndpointDocumenterStep.name);

  constructor(
    private tasksService: TaskCommandService,
    private documenterService: EndpointDocumenterService
  ) {}

  async execute(state: SharedState, context: PipelineStepContext): Promise<void> {
    const { taskId } = context;

    await this.tasksService.addMessage(
      taskId,
      'agent',
      [{ type: 'text', text: '엔드포인트별 상세 문서를 생성하고 있습니다' }],
      { type: 'status', step: 'endpoint-documenter', phase: 'start' }
    );

    const spec = getStepOutput<NormalizedApiSpec>(state, 'spec-parser');
    if (!spec) {
      this.logger.error('Missing spec-parser output in shared state');
      return;
    }

    const docs = await this.documenterService.document(spec);

    this.logger.log(
      `Endpoint documentation generated: ${docs.endpointDocs.length} endpoints for "${docs.title}"`
    );

    state.history.push({
      stepId: this.stepId,
      output: docs,
      timestamp: new Date().toISOString(),
    });

    await this.tasksService.addMessage(
      taskId,
      'agent',
      [
        {
          type: 'text',
          text: `"${docs.title}" — ${docs.endpointDocs.length}개 엔드포인트 문서 생성 완료`,
        },
      ],
      { type: 'status', step: 'endpoint-documenter', phase: 'end' }
    );
  }
}
