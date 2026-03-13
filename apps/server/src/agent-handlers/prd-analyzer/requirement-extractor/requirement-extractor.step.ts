import { Injectable, Logger } from '@nestjs/common';
import { TaskCommandService } from '../../../tasks/application/task-command.service';
import type {
  PipelineStep,
  PipelineStepContext,
  SharedState,
  StepMetadata,
} from '../../orchestrator/pipeline/pipeline.types';
import { getStepOutput } from '../../orchestrator/pipeline/pipeline.types';
import type { ParsedDocument } from '../types/prd.types';
import { RequirementExtractorService } from './requirement-extractor.service';

@Injectable()
export class RequirementExtractorStep implements PipelineStep {
  readonly stepId = 'requirement-extractor';
  readonly metadata: StepMetadata = {
    description: '파싱된 문서에서 요구사항을 추출하고 우선순위별로 분류합니다',
    domain: 'prd-analyzer',
    requires: ['document-parser'],
    produces: '요구사항 목록',
  };
  private readonly logger = new Logger(RequirementExtractorStep.name);

  constructor(
    private tasksService: TaskCommandService,
    private extractorService: RequirementExtractorService
  ) {}

  async execute(state: SharedState, context: PipelineStepContext): Promise<void> {
    const { taskId } = context;

    await this.tasksService.addMessage(
      taskId,
      'agent',
      [{ type: 'text', text: '요구사항을 추출하고 분류하고 있습니다' }],
      { type: 'status', step: 'requirement-extractor', phase: 'start' }
    );

    const parsedDocument = getStepOutput<ParsedDocument>(state, 'document-parser');
    if (!parsedDocument) {
      this.logger.error('Missing document-parser output in shared state');
      return;
    }

    const requirements = await this.extractorService.extract(parsedDocument);

    this.logger.log(
      `Extracted ${requirements.summary.total} requirements for "${requirements.projectName}"`
    );

    state.history.push({
      stepId: this.stepId,
      output: requirements,
      timestamp: new Date().toISOString(),
    });

    await this.tasksService.addMessage(
      taskId,
      'agent',
      [
        {
          type: 'text',
          text: `"${requirements.projectName}" — ${requirements.summary.total}개 요구사항 추출 (Must-have: ${requirements.summary.byPriority['must-have']})`,
        },
      ],
      { type: 'status', step: 'requirement-extractor', phase: 'end' }
    );
  }
}
