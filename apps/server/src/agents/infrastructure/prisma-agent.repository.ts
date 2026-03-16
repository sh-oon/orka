import { Injectable } from '@nestjs/common';
import type { Prisma } from '@orka/prisma';
import { DatabaseService } from '../../database/database.service';
import type { AgentEntity } from '../domain/agent.entity';
import type { AgentFilter, AgentRepositoryPort } from '../domain/ports/agent.repository.port';

const AGENT_INCLUDE = {
  skills: true,
  _count: { select: { tasks: true } },
} as const;

const AGENT_ORDER_BY = { createdAt: 'desc' } as const;

@Injectable()
export class PrismaAgentRepository implements AgentRepositoryPort {
  constructor(private db: DatabaseService) {}

  async findAll(filter?: AgentFilter): Promise<AgentEntity[]> {
    const where = this.buildWhere(filter);
    return this.db.agent.findMany({
      where,
      include: AGENT_INCLUDE,
      orderBy: AGENT_ORDER_BY,
    });
  }

  async findAllPaginated(
    filter: AgentFilter & { cursor?: string; limit: number }
  ): Promise<{ items: AgentEntity[]; hasMore: boolean }> {
    const { cursor, limit, ...rest } = filter;
    const where = this.buildWhere(rest);

    const agents = await this.db.agent.findMany({
      where,
      include: AGENT_INCLUDE,
      orderBy: AGENT_ORDER_BY,
      take: limit + 1,
      ...(cursor ? { skip: 1, cursor: { id: cursor } } : {}),
    });

    const hasMore = agents.length > limit;
    const items = hasMore ? agents.slice(0, limit) : agents;

    return { items, hasMore };
  }

  async findOne(id: string): Promise<AgentEntity | null> {
    return this.db.agent.findFirst({
      where: { id },
      include: { skills: true },
    });
  }

  async updatePublic(id: string, isPublic: boolean): Promise<void> {
    await this.db.agent.update({ where: { id }, data: { isPublic } });
  }

  async updateSystemPrompt(id: string, systemPrompt: string | null): Promise<void> {
    await this.db.agent.update({ where: { id }, data: { systemPrompt } });
  }

  async findUserPlanAgentIds(userId: string): Promise<string[] | null> {
    const user = await this.db.user.findUnique({
      where: { id: userId },
      select: { planId: true },
    });

    if (!user?.planId) return null;

    const planAgents = await this.db.planAgent.findMany({
      where: { planId: user.planId },
      select: { agentId: true },
    });

    const ids = planAgents.map((pa) => pa.agentId);
    return ids.length > 0 ? ids : null;
  }

  async findAllActive(): Promise<AgentEntity[]> {
    return this.db.agent.findMany({
      where: { isActive: true },
      include: { skills: true },
      orderBy: AGENT_ORDER_BY,
    });
  }

  async findBySkillTag(tag: string): Promise<AgentEntity | null> {
    return this.db.agent.findFirst({
      where: { skills: { some: { tags: { has: tag } } } },
      include: { skills: true },
    });
  }

  async findManyBySkillTags(tags: string[]): Promise<AgentEntity[]> {
    return this.db.agent.findMany({
      where: { skills: { some: { tags: { hasSome: tags } } } },
      include: { skills: true },
    });
  }

  async syncHandler(data: { handlerId: string; name: string; description: string }): Promise<void> {
    const existing = await this.db.agent.findFirst({
      where: { skills: { some: { tags: { has: data.handlerId } } } },
      include: { skills: true },
    });

    if (existing) {
      await this.db.agent.update({
        where: { id: existing.id },
        data: { name: data.name, description: data.description, userId: null },
      });
    } else {
      await this.db.agent.create({
        data: {
          name: data.name,
          description: data.description,
          userId: null,
          skills: {
            create: [{ name: data.name, description: data.description, tags: [data.handlerId] }],
          },
        },
      });
    }
  }

  private buildWhere(filter?: AgentFilter): Prisma.AgentWhereInput {
    const where: Prisma.AgentWhereInput = {};

    if (!filter) return where;

    if (filter.onlyPublic) {
      where.isPublic = true;
    }

    if (filter.userId) {
      where.OR = [{ userId: filter.userId }, { userId: null }];
    }

    if (filter.agentIds) {
      where.id = { in: filter.agentIds };
    }

    if (filter.search) {
      where.OR = [
        { name: { contains: filter.search, mode: 'insensitive' } },
        { description: { contains: filter.search, mode: 'insensitive' } },
      ];
    }

    return where;
  }
}
