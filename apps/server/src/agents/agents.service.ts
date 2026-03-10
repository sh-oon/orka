import { Injectable, NotFoundException } from '@nestjs/common';
import type { Agent, AgentSkill, Prisma } from '@orka/prisma';
import type { AgentCard } from '@orka/types';
import { DatabaseService } from '../database/database.service';

type AgentWithSkills = Agent & { skills: AgentSkill[] };

export interface PaginatedResult<T> {
  items: T[];
  nextCursor: string | null;
}

interface QueryAgentsParams {
  where?: Prisma.AgentWhereInput;
  pagination?: { cursor?: string; limit: number };
}

const AGENT_INCLUDE = {
  skills: true,
  _count: { select: { tasks: true } },
} as const;

const AGENT_ORDER_BY = { createdAt: 'desc' } as const;

@Injectable()
export class AgentsService {
  constructor(private db: DatabaseService) {}

  async findAll(onlyPublic?: boolean) {
    const where: Prisma.AgentWhereInput = {};
    if (onlyPublic) {
      where.isPublic = true;
    }
    const agents = await this.queryAgents({ where });
    return agents.map((a) => this.serialize(a));
  }

  async findAllPaginated(params: {
    cursor?: string;
    limit: number;
    search?: string;
    onlyPublic?: boolean;
  }): Promise<PaginatedResult<ReturnType<AgentsService['serialize']>>> {
    const { cursor, limit, search, onlyPublic } = params;

    const where: Prisma.AgentWhereInput = {};
    if (onlyPublic) {
      where.isPublic = true;
    }
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    const agents = await this.queryAgents({ where, pagination: { cursor, limit } });

    const hasMore = agents.length > limit;
    const items = hasMore ? agents.slice(0, limit) : agents;
    const nextCursor = hasMore ? items[items.length - 1].id : null;

    return {
      items: items.map((a) => this.serialize(a)),
      nextCursor,
    };
  }

  async findAllByUser(userId: string, onlyPublic?: boolean) {
    const where: Prisma.AgentWhereInput = {
      OR: [{ userId }, { userId: null }],
    };
    if (onlyPublic) {
      where.isPublic = true;
    }
    const agents = await this.queryAgents({ where });
    return agents.map((a) => this.serialize(a));
  }

  async findAllByUserWithPlan(userId: string, onlyPublic?: boolean) {
    const user = await this.db.user.findUnique({
      where: { id: userId },
      select: { planId: true },
    });

    if (!user?.planId) {
      return this.findAllByUser(userId, onlyPublic);
    }

    const planAgents = await this.db.planAgent.findMany({
      where: { planId: user.planId },
      select: { agentId: true },
    });
    const planAgentIds = planAgents.map((pa) => pa.agentId);

    if (planAgentIds.length === 0) {
      return this.findAllByUser(userId, onlyPublic);
    }

    const where: Prisma.AgentWhereInput = {
      id: { in: planAgentIds },
    };
    if (onlyPublic) {
      where.isPublic = true;
    }

    const agents = await this.queryAgents({ where });
    return agents.map((a) => this.serialize(a));
  }

  async updatePublic(id: string, isPublic: boolean) {
    const agent = await this.db.agent.findFirst({ where: { id } });
    if (!agent) throw new NotFoundException('Agent not found');
    await this.db.agent.update({ where: { id }, data: { isPublic } });
    return { id, isPublic };
  }

  async updateSystemPrompt(id: string, systemPrompt: string | null) {
    const agent = await this.db.agent.findFirst({ where: { id } });
    if (!agent) throw new NotFoundException('Agent not found');
    await this.db.agent.update({ where: { id }, data: { systemPrompt } });
    return { id, systemPrompt };
  }

  async findOne(id: string) {
    const agent = await this.db.agent.findFirst({
      where: { id },
      include: { skills: true },
    });
    if (!agent) throw new NotFoundException('Agent not found');
    return agent;
  }

  serialize(agent: AgentWithSkills) {
    return {
      id: agent.id,
      name: agent.name,
      description: agent.description,
      url: agent.url,
      version: agent.version,
      capabilities: {
        streaming: agent.streaming,
        pushNotifications: agent.pushNotifications,
        stateTransitionHistory: agent.stateTransitionHistory,
      },
      authentication: {
        schemes: agent.authSchemes.length > 0 ? agent.authSchemes : ['apiKey'],
      },
      defaultInputModes: agent.defaultInputModes,
      defaultOutputModes: agent.defaultOutputModes,
      skills: agent.skills.map((s) => ({
        id: s.id,
        name: s.name,
        description: s.description,
        tags: s.tags,
        examples: s.examples,
      })),
      systemPrompt: agent.systemPrompt ?? null,
      isPublic: agent.isPublic,
      createdAt: agent.createdAt.toISOString(),
    };
  }

  buildAgentCard(agent: AgentWithSkills, baseUrl: string): AgentCard {
    return {
      name: agent.name,
      description: agent.description,
      url: `${baseUrl}/a2a/${agent.id}`,
      version: agent.version,
      documentationUrl: agent.documentationUrl ?? undefined,
      provider: agent.providerOrg
        ? { organization: agent.providerOrg, url: agent.providerUrl ?? undefined }
        : undefined,
      capabilities: {
        streaming: agent.streaming,
        pushNotifications: agent.pushNotifications,
        stateTransitionHistory: agent.stateTransitionHistory,
      },
      authentication: {
        schemes: agent.authSchemes.length > 0 ? agent.authSchemes : ['apiKey'],
      },
      defaultInputModes: agent.defaultInputModes,
      defaultOutputModes: agent.defaultOutputModes,
      skills: agent.skills.map((s: AgentSkill) => ({
        id: s.id,
        name: s.name,
        description: s.description,
        tags: s.tags,
        examples: s.examples,
      })),
    };
  }

  /**
   * Centralized agent query with shared include, orderBy, and optional pagination.
   */
  private async queryAgents(params: QueryAgentsParams) {
    const { where = {}, pagination } = params;

    return this.db.agent.findMany({
      where,
      include: AGENT_INCLUDE,
      orderBy: AGENT_ORDER_BY,
      ...(pagination
        ? {
            take: pagination.limit + 1,
            ...(pagination.cursor ? { skip: 1, cursor: { id: pagination.cursor } } : {}),
          }
        : {}),
    });
  }
}
