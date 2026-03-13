import { Injectable, Logger } from '@nestjs/common';
import type { Prisma } from '@orka/prisma';
import { TaskState } from '@orka/prisma';
import type {
  AgentHandler,
  AgentHandlerContext,
} from '../../../agent-executor/agent-handler.interface';
import { TaskCommandService } from '../../../tasks/application/task-command.service';
import type { CoverageReport, TestSuite } from '../types/test-case.types';
import { TestReportExporterService } from './test-report-exporter.service';
import { TestReportSduiService } from './test-report-sdui.service';

@Injectable()
export class TestReportExporterHandler implements AgentHandler {
  readonly handlerId = 'test-report-exporter';
  readonly name = 'Test Report Exporter';
  readonly description = '테스트 케이스와 커버리지를 SDUI 화면과 CSV로 내보냅니다';
  private readonly logger = new Logger(TestReportExporterHandler.name);

  constructor(
    private tasksService: TaskCommandService,
    private csvService: TestReportExporterService,
    private sduiService: TestReportSduiService
  ) {}

  async handle(context: AgentHandlerContext): Promise<void> {
    const { taskId, userMessage } = context;

    this.logger.log(`Starting test-report-exporter for task ${taskId}`);

    await this.tasksService.transition(taskId, TaskState.WORKING);

    await this.tasksService.addMessage(
      taskId,
      'agent',
      [{ type: 'text', text: '테스트 리포트를 생성하고 있습니다' }],
      { type: 'status', step: 'test-report-exporter', phase: 'start' }
    );

    const input = JSON.parse(userMessage) as {
      testSuite: TestSuite;
      coverageReport: CoverageReport;
    };

    const csv = this.csvService.export(input.testSuite);
    const csvBase64 = Buffer.from(csv, 'utf-8').toString('base64');
    const screen = this.sduiService.buildReportScreen(input.testSuite, input.coverageReport);

    const totalTestCases = input.testSuite.suites.reduce(
      (sum, suite) => sum + suite.testCases.length,
      0
    );

    await this.tasksService.addMessage(
      taskId,
      'agent',
      [
        {
          type: 'text',
          text: `테스트 리포트 생성 완료 — ${totalTestCases}개 테스트 케이스`,
        },
      ],
      { type: 'status', step: 'test-report-exporter', phase: 'end' }
    );

    // 1. SDUI screen artifact
    await this.tasksService.addArtifact(taskId, {
      name: `${input.testSuite.projectName} — 테스트 리포트`,
      description: `${totalTestCases}개 테스트 케이스, 커버리지 ${input.coverageReport.overallCoverage}%`,
      parts: [
        {
          type: 'data',
          data: {
            documentType: 'test-report-preview',
            screen: screen as unknown as Record<string, unknown>,
          },
        },
      ] as unknown as Prisma.InputJsonValue,
      index: 0,
      lastChunk: true,
    });

    // 2. CSV file artifact
    await this.tasksService.addArtifact(taskId, {
      name: `${input.testSuite.projectName}-test-cases.csv`,
      description: `테스트 케이스 CSV — ${totalTestCases} cases`,
      parts: [
        {
          type: 'file',
          file: {
            name: `${input.testSuite.projectName.toLowerCase().replace(/\s+/g, '-')}-test-cases.csv`,
            mimeType: 'text/csv',
            bytes: csvBase64,
          },
        },
      ] as unknown as Prisma.InputJsonValue,
      index: 1,
      lastChunk: true,
    });

    await this.tasksService.transition(taskId, TaskState.COMPLETED);
    this.logger.log(`Task ${taskId} completed successfully`);
  }
}
