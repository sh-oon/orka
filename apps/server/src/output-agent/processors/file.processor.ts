import { Injectable } from '@nestjs/common';
import type { Prisma } from '@orka/prisma';
import { TaskState } from '@orka/prisma';
import { TaskCommandService } from '../../tasks/application/task-command.service';
import type { FileContent, HandlerResult, OutputType } from '../types';
import type { OutputProcessor } from './processor.interface';

@Injectable()
export class FileProcessor implements OutputProcessor {
  readonly type: OutputType = 'file';

  constructor(private readonly tasks: TaskCommandService) {}

  async process(taskId: string, result: HandlerResult): Promise<void> {
    const content = result.content as FileContent;

    if (content.previewText) {
      await this.tasks.addMessage(taskId, 'agent', [{ type: 'text', text: content.previewText }]);
    }

    await this.tasks.addArtifact(taskId, {
      name: content.name,
      parts: [
        {
          type: 'file',
          file: {
            name: content.name,
            mimeType: content.mimeType,
            bytes: content.data,
          },
        },
      ] as Prisma.InputJsonValue,
      index: 0,
      lastChunk: true,
      metadata: (result.metadata as Prisma.InputJsonValue) ?? undefined,
    });

    await this.tasks.transition(taskId, TaskState.COMPLETED);
  }
}
