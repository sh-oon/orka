import { Injectable } from '@nestjs/common';
import type { TaskState } from '@orka/prisma';
import { DatabaseService } from '../../database/database.service';
import type {
  ArtifactWithTask,
  CreateArtifactData,
  CreateTaskData,
  TaskRepositoryPort,
} from '../domain/ports/task.repository.port';
import type {
  TaskArtifactEntry,
  TaskEntity,
  TaskMessageEntry,
  TaskSummaryEntity,
} from '../domain/task.entity';

@Injectable()
export class PrismaTaskRepository implements TaskRepositoryPort {
  constructor(private db: DatabaseService) {}

  async create(data: CreateTaskData): Promise<TaskEntity> {
    return this.db.task.create({
      data: {
        agentId: data.agentId,
        userId: data.userId,
        sessionId: data.sessionId,
        metadata: data.metadata as never,
        statusHistory: {
          create: { state: 'SUBMITTED' },
        },
        messages: data.message
          ? {
              create: {
                role: data.message.role,
                parts: data.message.parts as never,
                metadata: data.message.metadata as never,
              },
            }
          : undefined,
      },
      include: {
        statusHistory: { orderBy: { timestamp: 'desc' }, take: 1 },
        messages: true,
        artifacts: true,
      },
    }) as unknown as TaskEntity;
  }

  async findOne(id: string): Promise<TaskEntity | null> {
    const task = await this.db.task.findUnique({
      where: { id },
      include: {
        statusHistory: { orderBy: { timestamp: 'desc' } },
        messages: { orderBy: { createdAt: 'asc' } },
        artifacts: { orderBy: { index: 'asc' } },
      },
    });
    return task as TaskEntity | null;
  }

  async findByUser(userId: string, limit: number, cursor?: string): Promise<TaskSummaryEntity[]> {
    const tasks = await this.db.task.findMany({
      where: { userId },
      include: {
        statusHistory: { orderBy: { timestamp: 'desc' }, take: 1 },
        messages: { orderBy: { createdAt: 'asc' }, take: 1 },
        _count: { select: { messages: true, artifacts: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: limit + 1,
      ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
    });
    return tasks as unknown as TaskSummaryEntity[];
  }

  async findByAgent(agentId: string, limit: number, offset: number): Promise<TaskSummaryEntity[]> {
    const tasks = await this.db.task.findMany({
      where: { agentId },
      include: {
        statusHistory: { orderBy: { timestamp: 'desc' }, take: 1 },
        _count: { select: { messages: true, artifacts: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
      skip: offset,
    });
    return tasks as unknown as TaskSummaryEntity[];
  }

  async findState(id: string) {
    return this.db.task.findUnique({
      where: { id },
      select: { state: true, agentId: true, sessionId: true, userId: true },
    });
  }

  async updateState(id: string, newState: TaskState, message?: unknown): Promise<TaskEntity> {
    const updated = await this.db.task.update({
      where: { id },
      data: {
        state: newState,
        statusHistory: {
          create: {
            state: newState,
            message: (message ?? undefined) as never,
          },
        },
      },
      include: {
        statusHistory: { orderBy: { timestamp: 'desc' }, take: 1 },
        messages: { orderBy: { createdAt: 'asc' } },
        artifacts: { orderBy: { index: 'asc' } },
      },
    });
    return updated as unknown as TaskEntity;
  }

  async createMessage(
    taskId: string,
    role: string,
    parts: unknown,
    metadata?: unknown
  ): Promise<TaskMessageEntry> {
    return this.db.taskMessage.create({
      data: { taskId, role, parts: parts as never, metadata: metadata as never },
    }) as unknown as TaskMessageEntry;
  }

  async createArtifact(taskId: string, data: CreateArtifactData): Promise<TaskArtifactEntry> {
    return this.db.taskArtifact.create({
      data: { taskId, ...data } as never,
    }) as unknown as TaskArtifactEntry;
  }

  async delete(id: string): Promise<void> {
    await this.db.task.delete({ where: { id } });
  }

  async deleteMany(ids: string[], userId: string): Promise<number> {
    const { count } = await this.db.task.deleteMany({
      where: { id: { in: ids }, userId },
    });
    return count;
  }

  async deleteAllByUser(userId: string): Promise<number> {
    const { count } = await this.db.task.deleteMany({ where: { userId } });
    return count;
  }

  async findArtifactsByUser(
    userId: string,
    limit: number,
    cursor?: string
  ): Promise<ArtifactWithTask[]> {
    const artifacts = await this.db.taskArtifact.findMany({
      where: { task: { userId } },
      include: {
        task: {
          select: { id: true, sessionId: true, createdAt: true },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: limit + 1,
      ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
    });
    return artifacts as unknown as ArtifactWithTask[];
  }

  async updateSessionLastActivity(sessionId: string): Promise<void> {
    await this.db.session
      .update({
        where: { id: sessionId },
        data: { lastActivityAt: new Date() },
      })
      .catch(() => {
        // Session may not exist during migration
      });
  }
}
