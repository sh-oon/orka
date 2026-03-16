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
import type { RequirementsList } from '../types/prd.types';
import { TaskDecomposerService } from './task-decomposer.service';
import { TaskTreeSduiService } from './task-tree-sdui.service';

@Injectable()
export class TaskDecomposerStep implements PipelineStep {
  readonly stepId = 'task-decomposer';
  readonly metadata: StepMetadata = {
    description: '요구사항을 Epic/Story/Sub-task 계층의 태스크 트리로 분해합니다',
    domain: 'prd-analyzer',
    requires: ['requirement-extractor'],
    produces: '태스크 트리',
  };
  private readonly logger = new Logger(TaskDecomposerStep.name);

  constructor(
    private tasksService: TaskCommandService,
    private decomposerService: TaskDecomposerService,
    private sduiService: TaskTreeSduiService
  ) {}

  async execute(state: SharedState, context: PipelineStepContext): Promise<void> {
    const { taskId } = context;

    await this.tasksService.addMessage(
      taskId,
      'agent',
      [{ type: 'text', text: '요구사항을 태스크 계층으로 분해하고 있습니다' }],
      { type: 'status', step: 'task-decomposer', phase: 'start' }
    );

    const requirements = getStepOutput<RequirementsList>(state, 'requirement-extractor');
    if (!requirements) {
      this.logger.error('Missing requirement-extractor output in shared state');
      return;
    }

    const taskTree = await this.decomposerService.decompose(requirements);
    const screen = this.sduiService.buildTaskTreeScreen(taskTree);

    this.logger.log(
      `Task tree: ${taskTree.summary.epicCount} epics, ` +
        `${taskTree.summary.storyCount} stories, ${taskTree.summary.subTaskCount} sub-tasks`
    );

    state.history.push({
      stepId: this.stepId,
      output: taskTree,
      timestamp: new Date().toISOString(),
    });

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
  }
}
