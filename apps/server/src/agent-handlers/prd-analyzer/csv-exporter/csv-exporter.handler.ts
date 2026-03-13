import { Injectable, Logger } from '@nestjs/common';
import type { Prisma } from '@orka/prisma';
import { TaskState } from '@orka/prisma';
import type {
  AgentHandler,
  AgentHandlerContext,
} from '../../../agent-executor/agent-handler.interface';
import { TaskCommandService } from '../../../tasks/application/task-command.service';
import type { EstimatedTaskTree } from '../types/prd.types';
import { CsvExporterService } from './csv-exporter.service';

@Injectable()
export class CsvExporterHandler implements AgentHandler {
  readonly handlerId = 'csv-exporter';
  readonly name = 'CSV Exporter';
  readonly description = '추정된 태스크 트리를 Jira 가져오기용 CSV로 내보냅니다';
  private readonly logger = new Logger(CsvExporterHandler.name);

  constructor(
    private tasksService: TaskCommandService,
    private csvService: CsvExporterService
  ) {}

  async handle(context: AgentHandlerContext): Promise<void> {
    const { taskId, userMessage } = context;

    this.logger.log(`Starting csv-exporter for task ${taskId}`);

    await this.tasksService.transition(taskId, TaskState.WORKING);

    await this.tasksService.addMessage(
      taskId,
      'agent',
      [{ type: 'text', text: 'CSV 파일을 생성하고 있습니다' }],
      { type: 'status', step: 'csv-exporter', phase: 'start' }
    );

    let taskTree: EstimatedTaskTree;
    try {
      taskTree = JSON.parse(userMessage) as EstimatedTaskTree;
    } catch {
      this.logger.warn(
        `Invalid JSON input for task ${taskId}, message: "${userMessage.slice(0, 100)}"`
      );
      await this.tasksService.addMessage(taskId, 'agent', [
        {
          type: 'text',
          text: 'CSV 내보내기를 위해서는 먼저 PRD 분석이 필요합니다. PRD 문서를 입력해주세요.',
        },
      ]);
      await this.tasksService.transition(taskId, TaskState.COMPLETED);
      return;
    }

    if (!taskTree.projectName || !taskTree.projectKey || !taskTree.epics?.length) {
      this.logger.warn(`Incomplete task tree for task ${taskId}`);
      await this.tasksService.addMessage(taskId, 'agent', [
        { type: 'text', text: '태스크 트리 데이터가 불완전합니다. PRD 분석을 먼저 진행해주세요.' },
      ]);
      await this.tasksService.transition(taskId, TaskState.COMPLETED);
      return;
    }
    const csv = this.csvService.export(taskTree);
    const csvBase64 = Buffer.from(csv, 'utf-8').toString('base64');

    await this.tasksService.addMessage(
      taskId,
      'agent',
      [
        {
          type: 'text',
          text: `${taskTree.projectName} — Jira 가져오기용 CSV 생성 완료`,
        },
      ],
      { type: 'status', step: 'csv-exporter', phase: 'end' }
    );

    await this.tasksService.addArtifact(taskId, {
      name: `${taskTree.projectKey}-tasks.csv`,
      description: 'Jira bulk import CSV',
      parts: [
        {
          type: 'file',
          file: {
            name: `${taskTree.projectKey}-tasks.csv`,
            mimeType: 'text/csv',
            bytes: csvBase64,
          },
        },
      ] as unknown as Prisma.InputJsonValue,
      index: 0,
      lastChunk: true,
    });

    await this.tasksService.transition(taskId, TaskState.COMPLETED);
    this.logger.log(`Task ${taskId} completed successfully`);
  }
}
