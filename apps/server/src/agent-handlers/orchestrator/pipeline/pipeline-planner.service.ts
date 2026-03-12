import { Injectable, Logger } from '@nestjs/common';
import { LlmService } from '../../../llm/llm.service';
import type { PipelinePlanResult } from '../prompts/pipeline-planner.prompt';
import { buildPipelinePlannerMessages } from '../prompts/pipeline-planner.prompt';
import type { PipelineDefinition, StepCatalogEntry } from './pipeline.types';
import { PipelineRegistryService } from './pipeline-registry.service';

@Injectable()
export class PipelinePlannerService {
  private readonly logger = new Logger(PipelinePlannerService.name);

  constructor(
    private llm: LlmService,
    private registry: PipelineRegistryService
  ) {}

  async plan(
    userMessage: string,
    handlerId: string,
    outputFormat?: string | null
  ): Promise<PipelineDefinition | null> {
    const catalog = this.registry.getStepCatalog(handlerId);

    if (catalog.length === 0) {
      this.logger.warn(`No step catalog found for domain "${handlerId}"`);
      return null;
    }

    const messages = buildPipelinePlannerMessages(catalog, userMessage, outputFormat);
    const config = this.llm.resolveStepConfig('orchestrator');

    this.logger.log(`Planning pipeline for "${handlerId}" with ${catalog.length} available steps`);

    const result = await this.llm.chatJson<PipelinePlanResult>(messages, {
      provider: config.provider,
      model: config.model,
      temperature: 0.3,
      maxTokens: 512,
    });

    this.logger.log(`LLM plan: [${result.steps.join(', ')}] — ${result.reasoning}`);

    const validatedSteps = this.validate(result.steps, catalog);

    if (!validatedSteps) {
      this.logger.warn('Pipeline plan validation failed, returning null for fallback');
      return null;
    }

    return {
      handlerId,
      name: result.name,
      steps: validatedSteps,
    };
  }

  private validate(steps: string[], catalog: StepCatalogEntry[]): string[] | null {
    if (steps.length === 0) {
      this.logger.warn('Validation failed: empty step list');
      return null;
    }

    const catalogMap = new Map(catalog.map((entry) => [entry.stepId, entry]));

    // All stepIds must exist in the catalog
    for (const stepId of steps) {
      if (!catalogMap.has(stepId)) {
        this.logger.warn(`Validation failed: unknown step "${stepId}"`);
        return null;
      }
    }

    // Check no duplicates
    if (new Set(steps).size !== steps.length) {
      this.logger.warn('Validation failed: duplicate steps');
      return null;
    }

    // Check dependency order: required steps must be present and appear earlier
    for (let i = 0; i < steps.length; i++) {
      const entry = catalogMap.get(steps[i])!;

      for (const req of entry.requires) {
        const reqIndex = steps.indexOf(req);
        if (reqIndex < 0) {
          this.logger.warn(
            `Validation failed: step "${steps[i]}" requires "${req}" which is not in the plan`
          );
          return null;
        }
        if (reqIndex >= i) {
          this.logger.warn(
            `Validation failed: step "${steps[i]}" requires "${req}" which appears later in the plan`
          );
          return null;
        }
      }
    }

    return steps;
  }
}
