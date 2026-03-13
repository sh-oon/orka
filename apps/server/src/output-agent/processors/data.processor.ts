import { Injectable } from '@nestjs/common';
import type { Prisma } from '@orka/prisma';
import { TaskState } from '@orka/prisma';
import { TaskCommandService } from '../../tasks/application/task-command.service';
import { SDUIConverterService } from '../sdui-converter/sdui-converter.service';
import type { DataContent, HandlerResult, OutputType } from '../types';
import type { OutputProcessor } from './processor.interface';

@Injectable()
export class DataProcessor implements OutputProcessor {
  readonly type: OutputType = 'data';

  constructor(
    private readonly tasks: TaskCommandService,
    private readonly sduiConverter: SDUIConverterService
  ) {}

  async process(taskId: string, result: HandlerResult): Promise<void> {
    const content = result.content as DataContent;
    const screen = this.sduiConverter.convertData(content);

    await this.tasks.addArtifact(taskId, {
      name: content.schema,
      parts: [
        {
          type: 'data',
          data: {
            documentType: 'sdui-screen',
            screen: JSON.parse(JSON.stringify(screen)),
            renderHint: result.metadata?.renderHint ?? null,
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
