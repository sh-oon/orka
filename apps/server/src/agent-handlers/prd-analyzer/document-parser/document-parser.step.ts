import { Injectable, Logger } from '@nestjs/common';
import { TaskCommandService } from '../../../tasks/application/task-command.service';
import type {
  PipelineStep,
  PipelineStepContext,
  SharedState,
  StepMetadata,
} from '../../orchestrator/pipeline/pipeline.types';
import { DocumentParserService } from './document-parser.service';

@Injectable()
export class DocumentParserStep implements PipelineStep {
  readonly stepId = 'document-parser';
  readonly metadata: StepMetadata = {
    description: '문서를 분석하여 제목, 섹션, 메타데이터 등의 구조로 파싱합니다',
    domain: 'prd-analyzer',
    requires: [],
    produces: '파싱된 문서 구조',
  };
  private readonly logger = new Logger(DocumentParserStep.name);

  constructor(
    private tasksService: TaskCommandService,
    private parserService: DocumentParserService
  ) {}

  async execute(state: SharedState, context: PipelineStepContext): Promise<void> {
    const { taskId } = context;

    await this.tasksService.addMessage(
      taskId,
      'agent',
      [{ type: 'text', text: '문서를 분석하고 구조를 파싱하고 있습니다' }],
      { type: 'status', step: 'document-parser', phase: 'start' }
    );

    const parsed = await this.parserService.parse(state.context.userMessage);

    this.logger.log(`Document parsed: "${parsed.title}" with ${parsed.sections.length} sections`);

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
          text: `"${parsed.title}" — ${parsed.sections.length}개 섹션 파싱 완료 (${parsed.metadata.documentType})`,
        },
      ],
      { type: 'status', step: 'document-parser', phase: 'end' }
    );
  }
}
