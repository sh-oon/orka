import type { Agent, AgentSkill } from '@a2a/prisma';
import type { AgentCard } from '@a2a/types';
import { Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';

type AgentWithSkills = Agent & { skills: AgentSkill[] };

@Injectable()
export class AgentsService {
  constructor(private db: DatabaseService) {}

  async findAll(onlyPublic?: boolean) {
    const where: Record<string, unknown> = {};
    if (onlyPublic) {
      where.isPublic = true;
    }
    const agents = await this.db.agent.findMany({
      where,
      include: { skills: true, _count: { select: { tasks: true } } },
      orderBy: { createdAt: 'desc' },
    });
    return agents.map((a) => this.serialize(a));
  }

  async findAllByUser(userId: string, onlyPublic?: boolean) {
    const where: Record<string, unknown> = {
      OR: [{ userId }, { userId: null }],
    };
    if (onlyPublic) {
      where.isPublic = true;
    }
    const agents = await this.db.agent.findMany({
      where,
      include: { skills: true, _count: { select: { tasks: true } } },
      orderBy: { createdAt: 'desc' },
    });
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

    const where: Record<string, unknown> = {
      id: { in: planAgentIds },
    };
    if (onlyPublic) {
      where.isPublic = true;
    }

    const agents = await this.db.agent.findMany({
      where,
      include: { skills: true, _count: { select: { tasks: true } } },
      orderBy: { createdAt: 'desc' },
    });
    return agents.map((a) => this.serialize(a));
  }

  async updatePublic(id: string, isPublic: boolean) {
    const agent = await this.db.agent.findFirst({ where: { id } });
    if (!agent) throw new NotFoundException('Agent not found');
    await this.db.agent.update({ where: { id }, data: { isPublic } });
    return { id, isPublic };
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
}
