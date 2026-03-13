import { Injectable, Logger } from '@nestjs/common';
import { TaskState } from '@orka/prisma';
import type {
  AgentHandler,
  AgentHandlerContext,
} from '../../agent-executor/agent-handler.interface';
import { DatabaseService } from '../../database/database.service';
import { TaskCommandService } from '../../tasks/application/task-command.service';
import { AgentResolverService } from './agent-resolver.service';
import { DelegationService } from './delegation.service';
import type { PipelineDefinition, SharedState } from './pipeline/pipeline.types';
import { PipelineExecutorService } from './pipeline/pipeline-executor.service';
import { PipelinePlannerService } from './pipeline/pipeline-planner.service';
import { PipelineRegistryService } from './pipeline/pipeline-registry.service';

@Injectable()
export class OrchestratorHandler implements AgentHandler {
  readonly handlerId = 'orchestrator';
  readonly name = 'Orchestrator';
  readonly description = 'LLM 기반 에이전트 자동 라우팅 오케스트레이터';
  private readonly logger = new Logger(OrchestratorHandler.name);

  constructor(
    private resolver: AgentResolverService,
    private delegation: DelegationService,
    private db: DatabaseService,
    private tasksService: TaskCommandService,
    private pipelineExecutor: PipelineExecutorService,
    private pipelineRegistry: PipelineRegistryService,
    private pipelinePlanner: PipelinePlannerService
  ) {}

  async handle(context: AgentHandlerContext): Promise<void> {
    const { taskId, userMessage, messageParts } = context;
    const shortQuery = userMessage.length > 40 ? `${userMessage.slice(0, 40)}…` : userMessage;

    this.logger.log(`Starting orchestrator for task ${taskId}`);

    // 1. Transition to WORKING
    await this.tasksService.transition(taskId, TaskState.WORKING);
    await this.tasksService.addMessage(
      taskId,
      'agent',
      [{ type: 'text', text: `"${shortQuery}" 요청을 분석하여 적합한 에이전트를 찾고 있습니다` }],
      { type: 'status', step: 'routing', phase: 'start' }
    );

    // 2. Resolve target agent
    const decision = await this.resolver.resolve(userMessage);
    this.logger.log(`Route decision: ${JSON.stringify(decision)}`);

    // 3. No suitable agent found → fallback to general-chat
    if (!decision.agentId) {
      this.logger.log(`No specific agent matched, falling back to general-chat`);

      const fallbackAgent = await this.db.agent.findFirst({
        where: { skills: { some: { tags: { has: 'general-chat' } } } },
      });

      if (fallbackAgent) {
        await this.tasksService.addMessage(
          taskId,
          'agent',
          [{ type: 'text', text: `${fallbackAgent.name} 에이전트에게 전달합니다` }],
          { type: 'status', step: 'routing', phase: 'end' }
        );
        await this.delegation.delegateInternal(taskId, fallbackAgent.id, userMessage, messageParts);
        await this.tasksService.transition(taskId, TaskState.COMPLETED);
        return;
      }

      await this.tasksService.addMessage(taskId, 'agent', [
        { type: 'text', text: `적절한 에이전트를 찾지 못했습니다: ${decision.reason}` },
      ]);
      await this.tasksService.transition(taskId, TaskState.COMPLETED);
      return;
    }

    // 4. Look up target agent
    const targetAgent = await this.db.agent.findUnique({
      where: { id: decision.agentId },
      include: { skills: true },
    });

    if (!targetAgent) {
      await this.tasksService.addMessage(taskId, 'agent', [
        { type: 'text', text: '선택된 에이전트를 찾을 수 없습니다.' },
      ]);
      await this.tasksService.transition(taskId, TaskState.COMPLETED);
      return;
    }

    await this.tasksService.addMessage(
      taskId,
      'agent',
      [{ type: 'text', text: `${targetAgent.name} 에이전트가 적합하다고 판단했습니다` }],
      { type: 'status', step: 'routing', phase: 'end' }
    );

    await this.tasksService.addMessage(taskId, 'agent', [
      {
        type: 'text',
        text: `${targetAgent.name} 에이전트에게 위임합니다. (신뢰도: ${Math.round(decision.confidence * 100)}%)`,
      },
    ]);

    // 5. Check if target agent has a registered pipeline
    const handlerId = targetAgent.skills
      .flatMap((s) => (s.tags as string[]) ?? [])
      .find((tag) => this.pipelineRegistry.hasPipeline(tag));

    if (handlerId) {
      // Dynamic pipeline planning with fallback
      let pipeline: PipelineDefinition | null = null;

      try {
        pipeline = await this.pipelinePlanner.plan(userMessage, handlerId, decision.outputFormat);
      } catch (err) {
        this.logger.warn(`Dynamic planning failed: ${err}`);
      }

      // Fallback: use the static pipeline definition
      if (!pipeline) {
        pipeline = this.pipelineRegistry.getPipeline(handlerId)!;
        this.logger.log(`Using static pipeline "${pipeline.name}"`);
      } else {
        this.logger.log(
          `Using dynamic pipeline "${pipeline.name}" with steps [${pipeline.steps.join(', ')}]`
        );
      }

      const state: SharedState = {
        context: {
          topic: userMessage,
          userMessage,
          outputFormat: decision.outputFormat ?? null,
        },
        history: [],
        nextStep: null,
        isFinished: false,
        revisionCount: 0,
        maxRevisions: 2,
      };

      await this.pipelineExecutor.execute(pipeline, this.pipelineRegistry.getStepMap(), state, {
        taskId,
        agentId: context.agentId,
      });
    } else if (targetAgent.url) {
      // External agent (has URL)
      await this.delegation.delegateExternal(taskId, targetAgent.url, targetAgent.id, userMessage);
    } else {
      // Internal handler (no URL)
      await this.delegation.delegateInternal(taskId, targetAgent.id, userMessage, messageParts);
    }

    // 6. Complete
    await this.tasksService.transition(taskId, TaskState.COMPLETED);
    this.logger.log(`Orchestrator task ${taskId} completed`);
  }
}
