import { Injectable, Logger } from '@nestjs/common';
import type { Prisma } from '@orka/prisma';
import { TaskState } from '@orka/prisma';
import type {
  AgentHandler,
  AgentHandlerContext,
} from '../../../agent-executor/agent-handler.interface';
import { TaskCommandService } from '../../../tasks/application/task-command.service';
import { RequirementParserService } from '../requirement-parser/requirement-parser.service';
import { ScenarioDesignerService } from '../scenario-designer/scenario-designer.service';
import type { TestScenarioTree } from '../types/test-case.types';
import { TestCaseWriterService } from './test-case-writer.service';

@Injectable()
export class TestCaseWriterHandler implements AgentHandler {
  readonly handlerId = 'test-case-writer';
  readonly name = 'Test Case Writer';
  readonly description = '테스트 시나리오를 기반으로 상세 테스트 케이스를 작성합니다';
  private readonly logger = new Logger(TestCaseWriterHandler.name);

  constructor(
    private tasksService: TaskCommandService,
    private writerService: TestCaseWriterService,
    private designerService: ScenarioDesignerService,
    private parserService: RequirementParserService
  ) {}

  async handle(context: AgentHandlerContext): Promise<void> {
    const { taskId, userMessage } = context;

    this.logger.log(`Starting test-case-writer for task ${taskId}`);

    await this.tasksService.transition(taskId, TaskState.WORKING);

    let scenarioTree: TestScenarioTree;

    try {
      scenarioTree = JSON.parse(userMessage) as TestScenarioTree;
      this.logger.log('User message is JSON, using as TestScenarioTree directly');
    } catch {
      this.logger.log(
        'User message is plain text, parsing requirements and designing scenarios first'
      );

      await this.tasksService.addMessage(
        taskId,
        'agent',
        [{ type: 'text', text: '요구사항을 먼저 분석하고 있습니다' }],
        { type: 'status', step: 'requirement-parser', phase: 'start' }
      );

      const requirements = await this.parserService.parse(userMessage);

      await this.tasksService.addMessage(
        taskId,
        'agent',
        [{ type: 'text', text: `"${requirements.projectName}" 요구사항 분석 완료` }],
        { type: 'status', step: 'requirement-parser', phase: 'end' }
      );

      await this.tasksService.addMessage(
        taskId,
        'agent',
        [{ type: 'text', text: '테스트 시나리오를 설계하고 있습니다' }],
        { type: 'status', step: 'scenario-designer', phase: 'start' }
      );

      scenarioTree = await this.designerService.design(requirements);

      await this.tasksService.addMessage(
        taskId,
        'agent',
        [{ type: 'text', text: '테스트 시나리오 설계 완료' }],
        { type: 'status', step: 'scenario-designer', phase: 'end' }
      );
    }

    await this.tasksService.addMessage(
      taskId,
      'agent',
      [{ type: 'text', text: '상세 테스트 케이스를 작성하고 있습니다' }],
      { type: 'status', step: 'test-case-writer', phase: 'start' }
    );

    const testSuite = await this.writerService.write(scenarioTree);

    const totalTestCases = testSuite.suites.reduce((sum, suite) => sum + suite.testCases.length, 0);

    await this.tasksService.addMessage(
      taskId,
      'agent',
      [
        {
          type: 'text',
          text: `${totalTestCases}개 테스트 케이스 작성 완료 (${testSuite.suites.length}개 스위트)`,
        },
      ],
      { type: 'status', step: 'test-case-writer', phase: 'end' }
    );

    await this.tasksService.addArtifact(taskId, {
      name: `${testSuite.projectName} — 테스트 케이스`,
      description: testSuite.summary,
      parts: [
        {
          type: 'data',
          data: {
            documentType: 'test-suite',
            ...(testSuite as unknown as Record<string, unknown>),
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
