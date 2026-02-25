import { Injectable, Logger } from '@nestjs/common';
import type {
  PipelineDefinition,
  PipelineStep,
  PipelineStepContext,
  SharedState,
} from './pipeline.types';

const MAX_TOTAL_STEPS = 20;

@Injectable()
export class PipelineExecutorService {
  private readonly logger = new Logger(PipelineExecutorService.name);

  async execute(
    pipeline: PipelineDefinition,
    stepMap: Map<string, PipelineStep>,
    state: SharedState,
    context: PipelineStepContext
  ): Promise<void> {
    const { steps } = pipeline;
    let stepIndex = 0;
    let totalExecuted = 0;

    this.logger.log(
      `Starting pipeline "${pipeline.name}" with ${steps.length} steps for task ${context.taskId}`
    );

    while (stepIndex < steps.length && !state.isFinished && totalExecuted < MAX_TOTAL_STEPS) {
      const stepId = steps[stepIndex];
      const step = stepMap.get(stepId);

      if (!step) {
        this.logger.error(`Step "${stepId}" not found in step map`);
        break;
      }

      this.logger.log(
        `Executing step "${stepId}" (${stepIndex + 1}/${steps.length}, total: ${totalExecuted + 1})`
      );

      await step.execute(state, context);
      totalExecuted++;

      if (state.nextStep) {
        const jumpIndex = steps.indexOf(state.nextStep);
        if (jumpIndex >= 0) {
          this.logger.log(`Jumping to step "${state.nextStep}" (index ${jumpIndex})`);
          stepIndex = jumpIndex;
          state.nextStep = null;
        } else {
          this.logger.warn(`nextStep "${state.nextStep}" not found, continuing sequentially`);
          state.nextStep = null;
          stepIndex++;
        }
      } else {
        stepIndex++;
      }
    }

    if (totalExecuted >= MAX_TOTAL_STEPS) {
      this.logger.warn(`Pipeline "${pipeline.name}" hit max total steps (${MAX_TOTAL_STEPS})`);
    }

    this.logger.log(`Pipeline "${pipeline.name}" finished after ${totalExecuted} step executions`);
  }
}
