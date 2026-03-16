import { Injectable, Logger } from '@nestjs/common';
import { LlmService } from '../../../llm/llm.service';
import { TaskCommandService } from '../../../tasks/application/task-command.service';
import type {
  PipelineStep,
  PipelineStepContext,
  SharedState,
  StepMetadata,
} from '../../orchestrator/pipeline/pipeline.types';
import { getStepOutput } from '../../orchestrator/pipeline/pipeline.types';
import type { TavilySearchResult } from '../../web-search/types';
import { buildPlannerMessagesWithSearch } from '../prompts';
import type { DocumentOutline } from '../types/pipeline.types';

@Injectable()
export class PlannerStep implements PipelineStep {
  readonly stepId = 'planner';
  readonly metadata: StepMetadata = {
    description: '문서의 주제와 구조(아웃라인)를 설계합니다',
    domain: 'doc-generator',
    requires: [],
    produces: '문서 아웃라인',
  };
  private readonly logger = new Logger(PlannerStep.name);

  constructor(
    private tasksService: TaskCommandService,
    private llm: LlmService
  ) {}

  async execute(state: SharedState, context: PipelineStepContext): Promise<void> {
    const { taskId } = context;

    await this.tasksService.addMessage(
      taskId,
      'agent',
      [{ type: 'text', text: '문서의 주제와 구조를 설계하고 있습니다' }],
      { type: 'status', step: 'plan', phase: 'start' }
    );

    const searchResults = getStepOutput<TavilySearchResult[]>(state, 'web-search');
    const messages = buildPlannerMessagesWithSearch(state.context.userMessage, searchResults);

    const config = this.llm.resolveStepConfig('planner');
    this.logger.log(`Planning document with ${config.provider}/${config.model}`);

    const outline = await this.llm.chatJson<DocumentOutline>(messages, {
      provider: config.provider,
      model: config.model,
      temperature: 0.5,
      maxTokens: 2048,
    });

    this.logger.log(`Outline created: "${outline.title}" with ${outline.sections.length} sections`);

    state.history.push({
      stepId: this.stepId,
      output: outline,
      timestamp: new Date().toISOString(),
    });

    const sectionNames = outline.sections
      .slice(0, 3)
      .map((s) => s.title)
      .join(', ');
    const suffix = outline.sections.length > 3 ? ` 외 ${outline.sections.length - 3}개` : '';

    await this.tasksService.addMessage(
      taskId,
      'agent',
      [
        {
          type: 'text',
          text: `"${outline.title}" — ${sectionNames}${suffix}`,
        },
      ],
      { type: 'status', step: 'plan', phase: 'end' }
    );
  }
}
