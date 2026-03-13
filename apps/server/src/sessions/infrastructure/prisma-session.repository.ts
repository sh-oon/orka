import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../../database/database.service';
import type {
  SessionCreateData,
  SessionCreateWithIdData,
  SessionEntity,
  SessionRepositoryPort,
  SessionSummaryEntity,
  SessionWithTasksEntity,
} from '../domain/ports/session.repository.port';

@Injectable()
export class PrismaSessionRepository implements SessionRepositoryPort {
  constructor(private db: DatabaseService) {}

  async create(data: SessionCreateData): Promise<SessionEntity> {
    return this.db.session.create({
      data: {
        userId: data.userId,
        agentId: data.agentId,
        title: data.title,
      },
    });
  }

  async findOneWithTasks(id: string): Promise<SessionWithTasksEntity | null> {
    return this.db.session.findUnique({
      where: { id },
      include: {
        tasks: {
          orderBy: { createdAt: 'desc' },
          include: {
            statusHistory: { orderBy: { timestamp: 'desc' }, take: 1 },
            messages: { orderBy: { createdAt: 'asc' } },
            artifacts: { orderBy: { index: 'asc' } },
          },
        },
      },
    });
  }

  async findByUser(
    userId: string,
    limit: number,
    cursor?: string
  ): Promise<SessionSummaryEntity[]> {
    return this.db.session.findMany({
      where: { userId },
      include: {
        tasks: {
          orderBy: { createdAt: 'desc' },
          take: 1,
          include: {
            statusHistory: { orderBy: { timestamp: 'desc' }, take: 1 },
            messages: {
              where: { role: 'user' },
              orderBy: { createdAt: 'asc' },
              take: 1,
            },
          },
        },
        _count: { select: { tasks: true } },
      },
      orderBy: { lastActivityAt: 'desc' },
      take: limit + 1,
      ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
    });
  }

  async findById(id: string): Promise<SessionEntity | null> {
    return this.db.session.findUnique({ where: { id } });
  }

  async findOrCreate(id: string, data: SessionCreateWithIdData): Promise<SessionEntity> {
    const existing = await this.db.session.findUnique({ where: { id } });
    if (existing) return existing;

    return this.db.session.create({
      data: { id, userId: data.userId, agentId: data.agentId },
    });
  }

  async updateTitle(id: string, title: string): Promise<SessionEntity> {
    return this.db.session.update({
      where: { id },
      data: { title },
    });
  }

  async updateLastActivity(id: string): Promise<void> {
    await this.db.session
      .update({
        where: { id },
        data: { lastActivityAt: new Date() },
      })
      .catch(() => {
        // Session may not exist yet during creation flow
      });
  }

  async delete(id: string): Promise<void> {
    await this.db.session.delete({ where: { id } });
  }

  async deleteBatch(ids: string[], userId: string): Promise<number> {
    const { count } = await this.db.session.deleteMany({
      where: { id: { in: ids }, userId },
    });
    return count;
  }

  async deleteAllByUser(userId: string): Promise<number> {
    const { count } = await this.db.session.deleteMany({ where: { userId } });
    return count;
  }
}
