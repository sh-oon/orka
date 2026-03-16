import { Injectable, Logger } from '@nestjs/common';
import type { Prisma } from '@orka/prisma';
import { TaskState } from '@orka/prisma';
import type {
  AgentHandler,
  AgentHandlerContext,
} from '../../../agent-executor/agent-handler.interface';
import { TaskCommandService } from '../../../tasks/application/task-command.service';
import { BacklogParserService } from '../backlog-parser/backlog-parser.service';
import { DependencyAnalyzerService } from '../dependency-analyzer/dependency-analyzer.service';
import { SprintAllocatorService } from './sprint-allocator.service';

@Injectable()
export class SprintAllocatorHandler implements AgentHandler {
  readonly handlerId = 'sprint-allocator';
  readonly name = 'Sprint Allocator';
  readonly description = '백로그 항목을 스프린트에 배분합니다';
  private readonly logger = new Logger(SprintAllocatorHandler.name);

  constructor(
    private tasksService: TaskCommandService,
    private allocatorService: SprintAllocatorService,
    private parserService: BacklogParserService,
    private analyzerService: DependencyAnalyzerService
  ) {}

  async handle(context: AgentHandlerContext): Promise<void> {
    const { taskId, userMessage } = context;

    this.logger.log(`Starting sprint-allocator for task ${taskId}`);

    await this.tasksService.transition(taskId, TaskState.WORKING);

    await this.tasksService.addMessage(
      taskId,
      'agent',
      [{ type: 'text', text: '백로그를 파싱하고 있습니다' }],
      { type: 'status', step: 'backlog-parser', phase: 'start' }
    );

    const backlog = await this.parserService.parse(userMessage);

    await this.tasksService.addMessage(
      taskId,
      'agent',
      [{ type: 'text', text: `"${backlog.projectName}" 파싱 완료` }],
      { type: 'status', step: 'backlog-parser', phase: 'end' }
    );

    await this.tasksService.addMessage(
      taskId,
      'agent',
      [{ type: 'text', text: '의존성을 분석하고 있습니다' }],
      { type: 'status', step: 'dependency-analyzer', phase: 'start' }
    );

    const graph = await this.analyzerService.analyze(backlog);

    await this.tasksService.addMessage(
      taskId,
      'agent',
      [{ type: 'text', text: `의존성 분석 완료 -- ${graph.edges.length}개 관계` }],
      { type: 'status', step: 'dependency-analyzer', phase: 'end' }
    );

    await this.tasksService.addMessage(
      taskId,
      'agent',
      [{ type: 'text', text: '스프린트 배분 계획을 생성하고 있습니다' }],
      { type: 'status', step: 'sprint-allocator', phase: 'start' }
    );

    const plan = await this.allocatorService.allocate(backlog, graph);

    const totalItems = plan.sprints.reduce((sum, s) => sum + s.items.length, 0);

    await this.tasksService.addMessage(
      taskId,
      'agent',
      [
        {
          type: 'text',
          text: `스프린트 배분 완료 -- ${plan.sprints.length}개 스프린트, ${totalItems}개 항목`,
        },
      ],
      { type: 'status', step: 'sprint-allocator', phase: 'end' }
    );

    await this.tasksService.addArtifact(taskId, {
      name: `${plan.projectName} -- 스프린트 배분 계획`,
      description: plan.summary,
      parts: [
        {
          type: 'data',
          data: {
            documentType: 'sprint-allocation-plan',
            ...(plan as unknown as Record<string, unknown>),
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
