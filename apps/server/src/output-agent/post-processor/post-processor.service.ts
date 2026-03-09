import { Inject, Injectable } from '@nestjs/common';
import type { HandlerResult } from '../types';
import type { PostProcessStep } from './steps/step.interface';
import { POST_PROCESS_STEPS } from './steps/step.interface';

@Injectable()
export class PostProcessorService {
  private readonly sortedSteps: PostProcessStep[];

  constructor(
    @Inject(POST_PROCESS_STEPS)
    steps: PostProcessStep[]
  ) {
    this.sortedSteps = [...steps].sort((a, b) => a.order - b.order);
  }

  async run(result: HandlerResult): Promise<HandlerResult> {
    let current = result;
    for (const step of this.sortedSteps) {
      current = await step.run(current);
    }
    return current;
  }
}
