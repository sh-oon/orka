import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../../database/database.service';
import type {
  AgentWithTaskCount,
  SDUIDataPort,
  TaskWithAgentName,
} from '../domain/ports/sdui-data.port';

@Injectable()
export class PrismaSDUIDataRepository implements SDUIDataPort {
  constructor(private db: DatabaseService) {}

  async findAgentsByUserWithTaskCount(userId: string): Promise<AgentWithTaskCount[]> {
    const agents = await this.db.agent.findMany({
      where: { userId },
      include: { _count: { select: { tasks: true } } },
      orderBy: { createdAt: 'desc' },
    });
    return agents.map((a) => ({
      id: a.id,
      name: a.name,
      description: a.description,
      isActive: a.isActive,
      createdAt: a.createdAt,
      taskCount: a._count.tasks,
    }));
  }

  async findTasksByUserAgents(userId: string, limit: number): Promise<TaskWithAgentName[]> {
    const tasks = await this.db.task.findMany({
      where: { agent: { userId } },
      include: {
        agent: { select: { name: true } },
        statusHistory: { orderBy: { timestamp: 'desc' }, take: 1 },
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
    });
    return tasks.map((t) => ({
      id: t.id,
      state: t.state,
      createdAt: t.createdAt,
      agentName: t.agent.name,
    }));
  }
}
