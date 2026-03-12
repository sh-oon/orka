import { Injectable, Logger } from '@nestjs/common';
import { DatabaseService } from '../../database/database.service';
import { LlmService } from '../../llm/llm.service';
import { buildRoutingMessages } from './prompts/routing.prompt';
import type { RouteDecision } from './types';

@Injectable()
export class AgentResolverService {
  private readonly logger = new Logger(AgentResolverService.name);

  constructor(
    private db: DatabaseService,
    private llm: LlmService
  ) {}

  async resolve(userMessage: string, excludeHandlerId = 'orchestrator'): Promise<RouteDecision> {
    const agents = await this.db.agent.findMany({
      where: { isActive: true },
      include: { skills: true },
    });

    // Filter out the orchestrator itself
    const candidates = agents.filter(
      (a) => !a.skills.some((s) => s.tags.includes(excludeHandlerId))
    );

    if (candidates.length === 0) {
      return {
        agentId: null,
        agentName: '',
        reason: '사용 가능한 에이전트가 없습니다.',
        confidence: 0,
        outputFormat: null,
      };
    }

    const config = this.llm.resolveStepConfig('orchestrator');
    const messages = buildRoutingMessages(candidates, userMessage);

    this.logger.log(`Resolving agent with ${config.provider}/${config.model}`);

    const decision = await this.llm.chatJson<RouteDecision>(messages, {
      provider: config.provider,
      model: config.model,
      temperature: 0.3,
      maxTokens: 512,
    });

    this.logger.log(`Resolved: ${decision.agentName} (confidence: ${decision.confidence})`);

    return decision;
  }
}
