import { Injectable, Logger } from '@nestjs/common';
import type { Prisma } from '@orka/prisma';
import { TaskState } from '@orka/prisma';
import type {
  AgentHandler,
  AgentHandlerContext,
} from '../../../agent-executor/agent-handler.interface';
import { TaskCommandService } from '../../../tasks/application/task-command.service';
import { RequirementParserService } from '../requirement-parser/requirement-parser.service';
import type { ParsedTestRequirements } from '../types/test-case.types';
import { ScenarioDesignerService } from './scenario-designer.service';

@Injectable()
export class ScenarioDesignerHandler implements AgentHandler {
  readonly handlerId = 'scenario-designer';
  readonly name = 'Scenario Designer';
  readonly description = '테스트 요구사항으로부터 테스트 시나리오를 설계합니다';
  private readonly logger = new Logger(ScenarioDesignerHandler.name);

  constructor(
    private tasksService: TaskCommandService,
    private designerService: ScenarioDesignerService,
    private parserService: RequirementParserService
  ) {}

  async handle(context: AgentHandlerContext): Promise<void> {
    const { taskId, userMessage } = context;

    this.logger.log(`Starting scenario-designer for task ${taskId}`);

    await this.tasksService.transition(taskId, TaskState.WORKING);

    let requirements: ParsedTestRequirements;

    try {
      requirements = JSON.parse(userMessage) as ParsedTestRequirements;
      this.logger.log('User message is JSON, using as ParsedTestRequirements directly');
    } catch {
      this.logger.log('User message is plain text, parsing requirements first');

      await this.tasksService.addMessage(
        taskId,
        'agent',
        [{ type: 'text', text: '요구사항을 먼저 분석하고 있습니다' }],
        { type: 'status', step: 'requirement-parser', phase: 'start' }
      );

      requirements = await this.parserService.parse(userMessage);

      await this.tasksService.addMessage(
        taskId,
        'agent',
        [{ type: 'text', text: `"${requirements.projectName}" 요구사항 분석 완료` }],
        { type: 'status', step: 'requirement-parser', phase: 'end' }
      );
    }

    await this.tasksService.addMessage(
      taskId,
      'agent',
      [{ type: 'text', text: '테스트 시나리오를 설계하고 있습니다' }],
      { type: 'status', step: 'scenario-designer', phase: 'start' }
    );

    const scenarioTree = await this.designerService.design(requirements);

    const totalScenarios = scenarioTree.featureGroups.reduce(
      (sum, group) => sum + group.scenarios.length,
      0
    );

    await this.tasksService.addMessage(
      taskId,
      'agent',
      [
        {
          type: 'text',
          text: `${totalScenarios}개 테스트 시나리오 설계 완료 (${scenarioTree.featureGroups.length}개 기능 그룹)`,
        },
      ],
      { type: 'status', step: 'scenario-designer', phase: 'end' }
    );

    await this.tasksService.addArtifact(taskId, {
      name: `${scenarioTree.projectName} — 테스트 시나리오`,
      description: scenarioTree.summary,
      parts: [
        {
          type: 'data',
          data: {
            documentType: 'test-scenario-tree',
            ...(scenarioTree as unknown as Record<string, unknown>),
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
