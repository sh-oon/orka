import { Injectable, Logger } from '@nestjs/common';
import type { Prisma } from '@orka/prisma';
import { TaskCommandService } from '../../../tasks/application/task-command.service';
import type {
  PipelineStep,
  PipelineStepContext,
  SharedState,
  StepMetadata,
} from '../../orchestrator/pipeline/pipeline.types';
import { getStepOutput } from '../../orchestrator/pipeline/pipeline.types';
import type { EstimatedTaskTree } from '../types/prd.types';
import { CsvExporterService } from './csv-exporter.service';

@Injectable()
export class CsvExporterStep implements PipelineStep {
  readonly stepId = 'csv-exporter';
  readonly metadata: StepMetadata = {
    description: '추정된 태스크 트리를 Jira 가져오기용 CSV 파일로 변환합니다',
    domain: 'prd-analyzer',
    requires: ['estimator'],
    produces: 'Jira CSV 파일',
  };
  private readonly logger = new Logger(CsvExporterStep.name);

  constructor(
    private tasksService: TaskCommandService,
    private csvService: CsvExporterService
  ) {}

  async execute(state: SharedState, context: PipelineStepContext): Promise<void> {
    const { taskId } = context;

    await this.tasksService.addMessage(
      taskId,
      'agent',
      [{ type: 'text', text: 'Jira 티켓용 CSV를 생성하고 있습니다' }],
      { type: 'status', step: 'csv-exporter', phase: 'start' }
    );

    const estimated = getStepOutput<EstimatedTaskTree>(state, 'estimator');
    if (!estimated) {
      this.logger.error('Missing estimator output in shared state');
      return;
    }

    const csv = this.csvService.export(estimated);
    const csvBase64 = Buffer.from(csv, 'utf-8').toString('base64');
    const markdownTable = this.csvService.toMarkdownTable(estimated);

    this.logger.log(`CSV exported for project ${estimated.projectKey}`);

    state.history.push({
      stepId: this.stepId,
      output: { csv, projectKey: estimated.projectKey },
      timestamp: new Date().toISOString(),
    });

    // 1. CSV file artifact for download
    await this.tasksService.addArtifact(taskId, {
      name: `${estimated.projectKey}-jira-tickets.csv`,
      description: `Jira bulk import CSV — ${estimated.summary.totalCount} tickets`,
      parts: [
        {
          type: 'file',
          file: {
            name: `${estimated.projectKey}-jira-tickets.csv`,
            mimeType: 'text/csv',
            bytes: csvBase64,
          },
        },
      ] as unknown as Prisma.InputJsonValue,
      index: 1,
      lastChunk: true,
    });

    // 2. Markdown table message for inline preview
    await this.tasksService.addMessage(taskId, 'agent', [
      {
        type: 'text',
        text: `## ${estimated.projectName} — Jira 티켓 목록\n\n${markdownTable}`,
      },
    ]);

    await this.tasksService.addMessage(
      taskId,
      'agent',
      [
        {
          type: 'text',
          text: `Jira 가져오기용 CSV 생성 완료 — ${estimated.summary.totalCount}개 티켓 (${estimated.summary.totalStoryPoints} SP)`,
        },
      ],
      { type: 'status', step: 'csv-exporter', phase: 'end' }
    );

    state.isFinished = true;
    this.logger.log('CSV exporter step finished, pipeline complete');
  }
}
