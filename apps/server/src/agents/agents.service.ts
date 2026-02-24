import type { Agent, AgentSkill } from '@a2a/prisma';
import type { AgentCard } from '@a2a/types';
import { Injectable, NotFoundException } from '@nestjs/common';
import type { DatabaseService } from '../database/database.service';
import type { CreateAgentDto } from './dto/create-agent.dto';
import type { UpdateAgentDto } from './dto/update-agent.dto';

type AgentWithSkills = Agent & { skills: AgentSkill[] };

@Injectable()
export class AgentsService {
  constructor(private db: DatabaseService) {}

  async create(userId: string, dto: CreateAgentDto) {
    return this.db.agent.create({
      data: {
        ...dto,
        userId,
        skills: dto.skills
          ? {
              create: dto.skills.map((skill) => ({
                name: skill.name,
                description: skill.description ?? '',
                tags: skill.tags ?? [],
                examples: skill.examples ?? [],
              })),
            }
          : undefined,
      },
      include: { skills: true },
    });
  }

  async findAllByUser(userId: string) {
    return this.db.agent.findMany({
      where: { userId },
      include: { skills: true, _count: { select: { tasks: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string, userId?: string) {
    const where = userId ? { id, userId } : { id };
    const agent = await this.db.agent.findFirst({
      where,
      include: { skills: true },
    });
    if (!agent) throw new NotFoundException('Agent not found');
    return agent;
  }

  async update(id: string, userId: string, dto: UpdateAgentDto) {
    await this.findOne(id, userId);

    if (dto.skills) {
      await this.db.agentSkill.deleteMany({ where: { agentId: id } });
    }

    return this.db.agent.update({
      where: { id },
      data: {
        ...dto,
        skills: dto.skills
          ? {
              create: dto.skills.map((skill) => ({
                name: skill.name,
                description: skill.description ?? '',
                tags: skill.tags ?? [],
                examples: skill.examples ?? [],
              })),
            }
          : undefined,
      },
      include: { skills: true },
    });
  }

  async remove(id: string, userId: string) {
    await this.findOne(id, userId);
    return this.db.agent.delete({ where: { id } });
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
