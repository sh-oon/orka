import { Injectable } from '@nestjs/common';
import type { Prisma } from '@orka/prisma';
import { TaskState } from '@orka/prisma';
import { TaskCommandService } from '../../tasks/application/task-command.service';
import { SDUIConverterService } from '../sdui-converter/sdui-converter.service';
import type {
  CompositeContent,
  DataContent,
  DocumentContent,
  FileContent,
  HandlerResult,
  OutputType,
  TextContent,
} from '../types';
import type { OutputProcessor } from './processor.interface';

@Injectable()
export class CompositeProcessor implements OutputProcessor {
  readonly type: OutputType = 'composite';

  constructor(
    private readonly tasks: TaskCommandService,
    private readonly sduiConverter: SDUIConverterService
  ) {}

  async process(taskId: string, result: HandlerResult): Promise<void> {
    const content = result.content as CompositeContent;
    let artifactIndex = 0;

    for (const item of content.items) {
      switch (item.type) {
        case 'text':
          await this.processText(taskId, item);
          break;
        case 'file':
          await this.processFile(taskId, item, result, artifactIndex++);
          break;
        case 'document':
          await this.processDocument(taskId, item, result, artifactIndex++);
          break;
        case 'data':
          await this.processData(taskId, item, result, artifactIndex++);
          break;
      }
    }

    await this.tasks.transition(taskId, TaskState.COMPLETED);
  }

  private async processText(taskId: string, content: TextContent): Promise<void> {
    await this.tasks.addMessage(taskId, 'agent', [{ type: 'text', text: content.text }], {
      format: content.format ?? 'markdown',
    });
  }

  private async processFile(
    taskId: string,
    content: FileContent,
    result: HandlerResult,
    index: number
  ): Promise<void> {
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
      index,
      lastChunk: true,
      metadata: (result.metadata as Prisma.InputJsonValue) ?? undefined,
    });
  }

  private async processDocument(
    taskId: string,
    content: DocumentContent,
    result: HandlerResult,
    index: number
  ): Promise<void> {
    const screen = this.sduiConverter.convertDocument(content);

    await this.tasks.addArtifact(taskId, {
      name: content.title,
      parts: [
        {
          type: 'data',
          data: {
            documentType: 'sdui-screen',
            screen: JSON.parse(JSON.stringify(screen)),
          },
        },
      ] as Prisma.InputJsonValue,
      index,
      lastChunk: true,
      metadata: (result.metadata as Prisma.InputJsonValue) ?? undefined,
    });
  }

  private async processData(
    taskId: string,
    content: DataContent,
    result: HandlerResult,
    index: number
  ): Promise<void> {
    const screen = this.sduiConverter.convertData(content);

    await this.tasks.addArtifact(taskId, {
      name: content.schema,
      parts: [
        {
          type: 'data',
          data: {
            documentType: 'sdui-screen',
            screen: JSON.parse(JSON.stringify(screen)),
          },
        },
      ] as Prisma.InputJsonValue,
      index,
      lastChunk: true,
      metadata: (result.metadata as Prisma.InputJsonValue) ?? undefined,
    });
  }
}
