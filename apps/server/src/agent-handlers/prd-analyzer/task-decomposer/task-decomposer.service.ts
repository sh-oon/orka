import { Injectable, Logger } from '@nestjs/common';
import { LlmService } from '../../../llm/llm.service';
import type { RequirementsList, TaskTree } from '../types/prd.types';
import {
  buildTaskDecomposerMessages,
  buildTaskDecomposerRefinementMessages,
} from './task-decomposer.prompt';

@Injectable()
export class TaskDecomposerService {
  private readonly logger = new Logger(TaskDecomposerService.name);

  constructor(private llm: LlmService) {}

  async decompose(requirements: RequirementsList): Promise<TaskTree> {
    const config = this.llm.resolveStepConfig('task-decomposer');
    const messages = buildTaskDecomposerMessages(requirements);

    this.logger.log(`Decomposing tasks with ${config.provider}/${config.model}`);

    const taskTree = await this.llm.chatJson<TaskTree>(messages, {
      provider: config.provider,
      model: config.model,
      temperature: 0.5,
      maxTokens: 8192,
    });

    this.logger.log(
      `Task tree created: ${taskTree.summary.epicCount} epics, ` +
        `${taskTree.summary.storyCount} stories, ${taskTree.summary.subTaskCount} sub-tasks`
    );

    return taskTree;
  }

  async refine(existingTree: TaskTree, feedback: string): Promise<TaskTree> {
    const config = this.llm.resolveStepConfig('task-decomposer');
    const messages = buildTaskDecomposerRefinementMessages(existingTree, feedback);

    this.logger.log('Refining task tree based on feedback');

    const refined = await this.llm.chatJson<TaskTree>(messages, {
      provider: config.provider,
      model: config.model,
      temperature: 0.5,
      maxTokens: 8192,
    });

    this.logger.log(
      `Task tree refined: ${refined.summary.epicCount} epics, ` +
        `${refined.summary.storyCount} stories, ${refined.summary.subTaskCount} sub-tasks`
    );

    return refined;
  }
}
