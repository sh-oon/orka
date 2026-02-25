import { Inject, Injectable, Logger } from '@nestjs/common';
import type { PipelineDefinition, PipelineStep } from './pipeline.types';

export const PIPELINE_DEFINITIONS = Symbol('PIPELINE_DEFINITIONS');
export const PIPELINE_STEPS = Symbol('PIPELINE_STEPS');

@Injectable()
export class PipelineRegistryService {
  private readonly logger = new Logger(PipelineRegistryService.name);
  private readonly pipelineMap = new Map<string, PipelineDefinition>();
  private readonly stepMap = new Map<string, PipelineStep>();

  constructor(
    @Inject(PIPELINE_DEFINITIONS) definitions: PipelineDefinition[],
    @Inject(PIPELINE_STEPS) steps: PipelineStep[]
  ) {
    for (const def of definitions) {
      this.pipelineMap.set(def.handlerId, def);
      this.logger.log(`Registered pipeline "${def.name}" for handler "${def.handlerId}"`);
    }

    for (const step of steps) {
      this.stepMap.set(step.stepId, step);
      this.logger.log(`Registered step "${step.stepId}"`);
    }
  }

  hasPipeline(handlerId: string): boolean {
    return this.pipelineMap.has(handlerId);
  }

  getPipeline(handlerId: string): PipelineDefinition | undefined {
    return this.pipelineMap.get(handlerId);
  }

  getStepMap(): Map<string, PipelineStep> {
    return this.stepMap;
  }
}
