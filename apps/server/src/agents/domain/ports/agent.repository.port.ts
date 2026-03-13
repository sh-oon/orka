import type { AgentEntity } from '../agent.entity';

export const AGENT_REPOSITORY = Symbol('AGENT_REPOSITORY');

export interface AgentFilter {
  onlyPublic?: boolean;
  userId?: string;
  agentIds?: string[];
  search?: string;
}

export interface AgentRepositoryPort {
  findAll(filter?: AgentFilter): Promise<AgentEntity[]>;
  findAllPaginated(
    filter: AgentFilter & { cursor?: string; limit: number }
  ): Promise<{ items: AgentEntity[]; hasMore: boolean }>;
  findOne(id: string): Promise<AgentEntity | null>;
  updatePublic(id: string, isPublic: boolean): Promise<void>;
  updateSystemPrompt(id: string, systemPrompt: string | null): Promise<void>;
  findUserPlanAgentIds(userId: string): Promise<string[] | null>;
}
