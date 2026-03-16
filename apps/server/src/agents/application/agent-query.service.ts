import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import type { AgentCard } from '@orka/types';
import type { AgentEntity } from '../domain/agent.entity';
import { serializeAgent } from '../domain/agent.serializer';
import { buildAgentCard } from '../domain/agent-card.builder';
import { AGENT_REPOSITORY, type AgentRepositoryPort } from '../domain/ports/agent.repository.port';

export interface PaginatedResult<T> {
  items: T[];
  nextCursor: string | null;
}

@Injectable()
export class AgentQueryService {
  constructor(@Inject(AGENT_REPOSITORY) private agentRepository: AgentRepositoryPort) {}

  async findAll(onlyPublic?: boolean) {
    const agents = await this.agentRepository.findAll({ onlyPublic });
    return agents.map(serializeAgent);
  }

  async findAllPaginated(params: {
    cursor?: string;
    limit: number;
    search?: string;
    onlyPublic?: boolean;
  }): Promise<PaginatedResult<ReturnType<typeof serializeAgent>>> {
    const { cursor, limit, search, onlyPublic } = params;

    const { items, hasMore } = await this.agentRepository.findAllPaginated({
      cursor,
      limit,
      search,
      onlyPublic,
    });

    const nextCursor = hasMore ? items[items.length - 1].id : null;
    return { items: items.map(serializeAgent), nextCursor };
  }

  async findAllByUser(userId: string, onlyPublic?: boolean) {
    const agents = await this.agentRepository.findAll({ userId, onlyPublic });
    return agents.map(serializeAgent);
  }

  async findAllByUserWithPlan(userId: string, onlyPublic?: boolean) {
    const planAgentIds = await this.agentRepository.findUserPlanAgentIds(userId);

    if (!planAgentIds) {
      return this.findAllByUser(userId, onlyPublic);
    }

    const agents = await this.agentRepository.findAll({ agentIds: planAgentIds, onlyPublic });
    return agents.map(serializeAgent);
  }

  async findOne(id: string) {
    const agent = await this.agentRepository.findOne(id);
    if (!agent) throw new NotFoundException('Agent not found');
    return serializeAgent(agent);
  }

  async findOneEntity(id: string): Promise<AgentEntity> {
    const agent = await this.agentRepository.findOne(id);
    if (!agent) throw new NotFoundException('Agent not found');
    return agent;
  }

  async findOneOrNull(id: string): Promise<AgentEntity | null> {
    return this.agentRepository.findOne(id);
  }

  async findAllActive(): Promise<AgentEntity[]> {
    return this.agentRepository.findAllActive();
  }

  async findBySkillTag(tag: string): Promise<AgentEntity | null> {
    return this.agentRepository.findBySkillTag(tag);
  }

  getAgentCard(agent: AgentEntity, baseUrl: string): AgentCard {
    return buildAgentCard(agent, baseUrl);
  }
}
