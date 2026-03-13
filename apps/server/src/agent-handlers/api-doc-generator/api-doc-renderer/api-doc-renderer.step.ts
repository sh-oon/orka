import { Injectable, Logger } from '@nestjs/common';
import type { Prisma } from '@orka/prisma';
import { TaskCommandService } from '../../../tasks/application/task-command.service';
import type {
  PipelineStep,
  PipelineStepContext,
  SharedState,
  StepMetadata,
} from '../../orchestrator/pipeline/pipeline.types';
import { getStepOutput } from '../../orchestrator/pipeline/pipeline.types';
import type { ApiDocumentation, ApiExamples, NormalizedApiSpec } from '../types/api-doc.types';
import { ApiDocSduiService } from './api-doc-sdui.service';

@Injectable()
export class ApiDocRendererStep implements PipelineStep {
  readonly stepId = 'api-doc-renderer';
  readonly metadata: StepMetadata = {
    description: 'API 문서를 SDUI 화면으로 렌더링합니다',
    domain: 'api-doc-generator',
    requires: ['spec-parser', 'endpoint-documenter', 'example-generator'],
    produces: 'SDUI 아티팩트',
  };
  private readonly logger = new Logger(ApiDocRendererStep.name);

  constructor(
    private tasksService: TaskCommandService,
    private sduiService: ApiDocSduiService
  ) {}

  async execute(state: SharedState, context: PipelineStepContext): Promise<void> {
    const { taskId } = context;

    await this.tasksService.addMessage(
      taskId,
      'agent',
      [{ type: 'text', text: 'API 문서를 SDUI 화면으로 렌더링하고 있습니다' }],
      { type: 'status', step: 'api-doc-renderer', phase: 'start' }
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

    const examples = getStepOutput<ApiExamples>(state, 'example-generator');
    if (!examples) {
      this.logger.error('Missing example-generator output in shared state');
      return;
    }

    const screen = this.sduiService.buildApiDocScreen(spec, docs, examples);

    this.logger.log(`SDUI screen built: "${screen.title}" for ${spec.endpoints.length} endpoints`);

    state.history.push({
      stepId: this.stepId,
      output: screen,
      timestamp: new Date().toISOString(),
    });

    await this.tasksService.addArtifact(taskId, {
      name: `${spec.title} v${spec.version} — API 문서`,
      description: `${spec.endpoints.length}개 엔드포인트, ${spec.models.length}개 모델 문서`,
      parts: [
        {
          type: 'data',
          data: {
            documentType: 'api-doc-preview',
            screen: screen as unknown as Record<string, unknown>,
            spec: spec as unknown as Record<string, unknown>,
          },
        },
      ] as unknown as Prisma.InputJsonValue,
      index: 0,
      lastChunk: true,
    });

    await this.tasksService.addMessage(
      taskId,
      'agent',
      [
        {
          type: 'text',
          text: `API 문서 렌더링 완료 — ${spec.endpoints.length}개 엔드포인트, ${spec.models.length}개 모델`,
        },
      ],
      { type: 'status', step: 'api-doc-renderer', phase: 'end' }
    );

    state.isFinished = true;
    this.logger.log('API doc renderer step finished, pipeline complete');
  }
}
