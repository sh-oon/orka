import { Injectable, Logger } from '@nestjs/common';
import type { Prisma } from '@orka/prisma';
import { TaskState } from '@orka/prisma';
import type {
  AgentHandler,
  AgentHandlerContext,
} from '../../../agent-executor/agent-handler.interface';
import { TaskCommandService } from '../../../tasks/application/task-command.service';
import { BacklogParserService } from '../backlog-parser/backlog-parser.service';
import type { ParsedBacklog } from '../types/sprint.types';
import { DependencyAnalyzerService } from './dependency-analyzer.service';

@Injectable()
export class DependencyAnalyzerHandler implements AgentHandler {
  readonly handlerId = 'dependency-analyzer';
  readonly name = 'Dependency Analyzer';
  readonly description = '백로그 항목 간의 의존성을 분석합니다';
  private readonly logger = new Logger(DependencyAnalyzerHandler.name);

  constructor(
    private tasksService: TaskCommandService,
    private analyzerService: DependencyAnalyzerService,
    private parserService: BacklogParserService
  ) {}

  async handle(context: AgentHandlerContext): Promise<void> {
    const { taskId, userMessage } = context;

    this.logger.log(`Starting dependency-analyzer for task ${taskId}`);

    await this.tasksService.transition(taskId, TaskState.WORKING);

    let backlog: ParsedBacklog;

    try {
      backlog = JSON.parse(userMessage) as ParsedBacklog;
      this.logger.log('User message is JSON, using as ParsedBacklog directly');
    } catch {
      this.logger.log('User message is plain text, parsing backlog first');

      await this.tasksService.addMessage(
        taskId,
        'agent',
        [{ type: 'text', text: '백로그를 먼저 파싱하고 있습니다' }],
        { type: 'status', step: 'backlog-parser', phase: 'start' }
      );

      backlog = await this.parserService.parse(userMessage);

      await this.tasksService.addMessage(
        taskId,
        'agent',
        [{ type: 'text', text: `"${backlog.projectName}" 파싱 완료` }],
        { type: 'status', step: 'backlog-parser', phase: 'end' }
      );
    }

    await this.tasksService.addMessage(
      taskId,
      'agent',
      [{ type: 'text', text: '백로그 항목 간 의존성을 분석하고 있습니다' }],
      { type: 'status', step: 'dependency-analyzer', phase: 'start' }
    );

    const graph = await this.analyzerService.analyze(backlog);

    await this.tasksService.addMessage(
      taskId,
      'agent',
      [
        {
          type: 'text',
          text: `의존성 분석 완료 -- ${graph.edges.length}개 관계, ${graph.clusters.length}개 클러스터`,
        },
      ],
      { type: 'status', step: 'dependency-analyzer', phase: 'end' }
    );

    await this.tasksService.addArtifact(taskId, {
      name: `${backlog.projectName} -- 의존성 그래프`,
      description: `${graph.edges.length}개 의존성 관계, 크리티컬 패스: ${graph.criticalPath.length}개 항목`,
      parts: [
        {
          type: 'data',
          data: {
            documentType: 'dependency-graph',
            ...(graph as unknown as Record<string, unknown>),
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
