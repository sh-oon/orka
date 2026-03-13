import { Injectable, Logger } from '@nestjs/common';
import type { Prisma } from '@orka/prisma';
import { TaskState } from '@orka/prisma';
import type {
  AgentHandler,
  AgentHandlerContext,
} from '../../../agent-executor/agent-handler.interface';
import { TaskCommandService } from '../../../tasks/application/task-command.service';
import type { TaskTree } from '../types/prd.types';
import { TaskDecomposerService } from './task-decomposer.service';
import { TaskTreeSduiService } from './task-tree-sdui.service';

@Injectable()
export class TaskDecomposerHandler implements AgentHandler {
  readonly handlerId = 'task-decomposer';
  readonly name = 'Task Decomposer';
  readonly description = '요구사항을 Jira 스타일 태스크 계층으로 분해합니다';
  private readonly logger = new Logger(TaskDecomposerHandler.name);

  constructor(
    private tasksService: TaskCommandService,
    private decomposerService: TaskDecomposerService,
    private sduiService: TaskTreeSduiService
  ) {}

  async handle(context: AgentHandlerContext): Promise<void> {
    const { taskId, userMessage } = context;

    this.logger.log(`Starting task-decomposer for task ${taskId}`);

    await this.tasksService.transition(taskId, TaskState.WORKING);

    await this.tasksService.addMessage(
      taskId,
      'agent',
      [{ type: 'text', text: '요구사항을 태스크 계층으로 분해하고 있습니다' }],
      { type: 'status', step: 'task-decomposer', phase: 'start' }
    );

    let taskTree: TaskTree;

    try {
      const input = JSON.parse(userMessage);
      if (input.existingTree && input.feedback) {
        taskTree = await this.decomposerService.refine(
          input.existingTree as TaskTree,
          input.feedback as string
        );
      } else {
        taskTree = await this.decomposerService.decompose(input);
      }
    } catch {
      this.logger.warn('Could not parse user message as JSON, treating as feedback');
      taskTree = await this.decomposerService.decompose({
        projectName: 'Unknown',
        requirements: [],
        summary: {
          total: 0,
          byCategory: { functional: 0, 'non-functional': 0, constraint: 0, assumption: 0 },
          byPriority: { 'must-have': 0, 'should-have': 0, 'could-have': 0, 'wont-have': 0 },
        },
      });
    }

    const screen = this.sduiService.buildTaskTreeScreen(taskTree);

    await this.tasksService.addMessage(
      taskId,
      'agent',
      [
        {
          type: 'text',
          text: `${taskTree.summary.epicCount}개 Epic, ${taskTree.summary.storyCount}개 Story, ${taskTree.summary.subTaskCount}개 Sub-task 생성 완료`,
        },
      ],
      { type: 'status', step: 'task-decomposer', phase: 'end' }
    );

    await this.tasksService.addArtifact(taskId, {
      name: `${taskTree.projectName} — 작업 구조`,
      description: `${taskTree.summary.totalCount}개 태스크`,
      parts: [
        {
          type: 'data',
          data: {
            documentType: 'task-tree-preview',
            screen: screen as unknown as Record<string, unknown>,
            taskTree: taskTree as unknown as Record<string, unknown>,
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
