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
import type { CoverageReport, TestSuite } from '../types/test-case.types';
import { TestReportExporterService } from './test-report-exporter.service';
import { TestReportSduiService } from './test-report-sdui.service';

@Injectable()
export class TestReportExporterStep implements PipelineStep {
  readonly stepId = 'test-report-exporter';
  readonly metadata: StepMetadata = {
    description: '테스트 케이스와 커버리지 분석을 SDUI 화면과 CSV 파일로 내보냅니다',
    domain: 'test-case-generator',
    requires: ['test-case-writer', 'coverage-analyzer'],
    produces: 'SDUI + CSV',
  };
  private readonly logger = new Logger(TestReportExporterStep.name);

  constructor(
    private tasksService: TaskCommandService,
    private csvService: TestReportExporterService,
    private sduiService: TestReportSduiService
  ) {}

  async execute(state: SharedState, context: PipelineStepContext): Promise<void> {
    const { taskId } = context;

    await this.tasksService.addMessage(
      taskId,
      'agent',
      [{ type: 'text', text: '테스트 리포트를 생성하고 있습니다' }],
      { type: 'status', step: 'test-report-exporter', phase: 'start' }
    );

    const testSuite = getStepOutput<TestSuite>(state, 'test-case-writer');
    if (!testSuite) {
      this.logger.error('Missing test-case-writer output in shared state');
      return;
    }

    const coverageReport = getStepOutput<CoverageReport>(state, 'coverage-analyzer');
    if (!coverageReport) {
      this.logger.error('Missing coverage-analyzer output in shared state');
      return;
    }

    const csv = this.csvService.export(testSuite);
    const csvBase64 = Buffer.from(csv, 'utf-8').toString('base64');
    const screen = this.sduiService.buildReportScreen(testSuite, coverageReport);

    const totalTestCases = testSuite.suites.reduce((sum, suite) => sum + suite.testCases.length, 0);

    this.logger.log(`Report exported for project ${testSuite.projectName}`);

    state.history.push({
      stepId: this.stepId,
      output: { csv, screen, projectName: testSuite.projectName },
      timestamp: new Date().toISOString(),
    });

    // 1. SDUI screen artifact for interactive preview
    await this.tasksService.addArtifact(taskId, {
      name: `${testSuite.projectName} — 테스트 리포트`,
      description: `${totalTestCases}개 테스트 케이스, 커버리지 ${coverageReport.overallCoverage}%`,
      parts: [
        {
          type: 'data',
          data: {
            documentType: 'test-report-preview',
            screen: screen as unknown as Record<string, unknown>,
            testSuite: testSuite as unknown as Record<string, unknown>,
            coverageReport: coverageReport as unknown as Record<string, unknown>,
          },
        },
      ] as unknown as Prisma.InputJsonValue,
      index: 0,
      lastChunk: true,
    });

    // 2. CSV file artifact for download
    await this.tasksService.addArtifact(taskId, {
      name: `${testSuite.projectName}-test-cases.csv`,
      description: `테스트 케이스 CSV — ${totalTestCases} cases`,
      parts: [
        {
          type: 'file',
          file: {
            name: `${testSuite.projectName.toLowerCase().replace(/\s+/g, '-')}-test-cases.csv`,
            mimeType: 'text/csv',
            bytes: csvBase64,
          },
        },
      ] as unknown as Prisma.InputJsonValue,
      index: 1,
      lastChunk: true,
    });

    await this.tasksService.addMessage(
      taskId,
      'agent',
      [
        {
          type: 'text',
          text: `테스트 리포트 생성 완료 — ${totalTestCases}개 테스트 케이스, 커버리지 ${coverageReport.overallCoverage}%, ${coverageReport.gaps.length}개 갭`,
        },
      ],
      { type: 'status', step: 'test-report-exporter', phase: 'end' }
    );

    state.isFinished = true;
    this.logger.log('Test report exporter step finished, pipeline complete');
  }
}
