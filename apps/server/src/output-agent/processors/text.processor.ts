import { Injectable } from '@nestjs/common';
import { TaskState } from '@orka/prisma';
import { TasksService } from '../../tasks/tasks.service';
import type { HandlerResult, OutputType, TextContent } from '../types';
import type { OutputProcessor } from './processor.interface';

@Injectable()
export class TextProcessor implements OutputProcessor {
  readonly type: OutputType = 'text';

  constructor(private readonly tasks: TasksService) {}

  async process(taskId: string, result: HandlerResult): Promise<void> {
    const content = result.content as TextContent;

    await this.tasks.addMessage(taskId, 'agent', [{ type: 'text', text: content.text }], {
      format: content.format ?? 'markdown',
      ...(result.metadata?.tags ? { tags: result.metadata.tags } : {}),
    });

    await this.tasks.transition(taskId, TaskState.COMPLETED);
  }
}
