import { Injectable, Logger } from '@nestjs/common';
import type { Prisma } from '@orka/prisma';
import { TaskState } from '@orka/prisma';
import type {
  AgentHandler,
  AgentHandlerContext,
} from '../../../agent-executor/agent-handler.interface';
import { TaskCommandService } from '../../../tasks/application/task-command.service';
import type { ParsedTestRequirements, TestSuite } from '../types/test-case.types';
import { CoverageAnalyzerService } from './coverage-analyzer.service';

@Injectable()
export class CoverageAnalyzerHandler implements AgentHandler {
  readonly handlerId = 'coverage-analyzer';
  readonly name = 'Coverage Analyzer';
  readonly description = '테스트 요구사항과 테스트 케이스를 비교하여 커버리지를 분석합니다';
  private readonly logger = new Logger(CoverageAnalyzerHandler.name);

  constructor(
    private tasksService: TaskCommandService,
    private analyzerService: CoverageAnalyzerService
  ) {}

  async handle(context: AgentHandlerContext): Promise<void> {
    const { taskId, userMessage } = context;

    this.logger.log(`Starting coverage-analyzer for task ${taskId}`);

    await this.tasksService.transition(taskId, TaskState.WORKING);

    await this.tasksService.addMessage(
      taskId,
      'agent',
      [{ type: 'text', text: '테스트 커버리지를 분석하고 있습니다' }],
      { type: 'status', step: 'coverage-analyzer', phase: 'start' }
    );

    const input = JSON.parse(userMessage) as {
      requirements: ParsedTestRequirements;
      testSuite: TestSuite;
    };

    const report = await this.analyzerService.analyze(input.requirements, input.testSuite);

    await this.tasksService.addMessage(
      taskId,
      'agent',
      [
        {
          type: 'text',
          text: `커버리지 분석 완료 — 전체 ${report.overallCoverage}%, ${report.gaps.length}개 갭 발견`,
        },
      ],
      { type: 'status', step: 'coverage-analyzer', phase: 'end' }
    );

    await this.tasksService.addArtifact(taskId, {
      name: '커버리지 분석 리포트',
      description: report.summary,
      parts: [
        {
          type: 'data',
          data: {
            documentType: 'coverage-report',
            ...(report as unknown as Record<string, unknown>),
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
