import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import type { Prisma } from '@orka/prisma';
import { TaskState } from '@orka/prisma';
import { DatabaseService } from '../database/database.service';
import { RedisService } from '../redis/redis.service';

function serializeState(state: string): string {
  return state.toLowerCase().replaceAll('_', '-');
}

function extractTextFromParts(parts: unknown): string {
  if (!Array.isArray(parts)) return '';
  const textPart = parts.find((p: Record<string, unknown>) => p.type === 'text');
  return ((textPart as Record<string, unknown>)?.text as string) ?? '';
}

const VALID_TRANSITIONS: Record<TaskState, TaskState[]> = {
  SUBMITTED: [TaskState.WORKING, TaskState.CANCELED, TaskState.FAILED],
  WORKING: [TaskState.COMPLETED, TaskState.FAILED, TaskState.CANCELED, TaskState.INPUT_REQUIRED],
  INPUT_REQUIRED: [TaskState.WORKING, TaskState.CANCELED, TaskState.FAILED],
  COMPLETED: [],
  FAILED: [],
  CANCELED: [],
  UNKNOWN: [TaskState.SUBMITTED],
};

export const TERMINAL_STATES: TaskState[] = [
  TaskState.COMPLETED,
  TaskState.FAILED,
  TaskState.CANCELED,
];

@Injectable()
export class TasksService {
  constructor(
    private db: DatabaseService,
    private redis: RedisService
  ) {}

  async create(
    agentId: string,
    data: {
      userId?: string;
      sessionId?: string;
      message?: { role: string; parts: Prisma.InputJsonValue; metadata?: Prisma.InputJsonValue };
      metadata?: Prisma.InputJsonValue;
    }
  ) {
    const task = await this.db.task.create({
      data: {
        agentId,
        userId: data.userId,
        sessionId: data.sessionId,
        metadata: data.metadata,
        statusHistory: {
          create: { state: TaskState.SUBMITTED },
        },
        messages: data.message
          ? {
              create: {
                role: data.message.role,
                parts: data.message.parts,
                metadata: data.message.metadata,
              },
            }
          : undefined,
      },
      include: {
        statusHistory: { orderBy: { timestamp: 'desc' }, take: 1 },
        messages: true,
        artifacts: true,
      },
    });

    await this.publishEvent(agentId, task.id, 'task:created', task);
    return task;
  }

  async findOne(id: string) {
    const task = await this.db.task.findUnique({
      where: { id },
      include: {
        statusHistory: { orderBy: { timestamp: 'desc' } },
        messages: { orderBy: { createdAt: 'asc' } },
        artifacts: { orderBy: { index: 'asc' } },
      },
    });
    if (!task) throw new NotFoundException('Task not found');
    return task;
  }

  async findByUser(userId: string, limit = 20, cursor?: string) {
    return this.db.task.findMany({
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
  }

  async findByAgent(agentId: string, limit = 50, offset = 0) {
    return this.db.task.findMany({
      where: { agentId },
      include: {
        statusHistory: { orderBy: { timestamp: 'desc' }, take: 1 },
        _count: { select: { messages: true, artifacts: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
      skip: offset,
    });
  }

  async transition(id: string, newState: TaskState, message?: Prisma.InputJsonValue) {
    const task = await this.db.task.findUnique({ where: { id } });
    if (!task) throw new NotFoundException('Task not found');

    const allowedNext = VALID_TRANSITIONS[task.state];
    if (!allowedNext.includes(newState)) {
      throw new BadRequestException(`Invalid state transition: ${task.state} → ${newState}`);
    }

    const updated = await this.db.task.update({
      where: { id },
      data: {
        state: newState,
        statusHistory: {
          create: {
            state: newState,
            message: message ?? undefined,
          },
        },
      },
      include: {
        statusHistory: { orderBy: { timestamp: 'desc' }, take: 1 },
        messages: { orderBy: { createdAt: 'asc' } },
        artifacts: { orderBy: { index: 'asc' } },
      },
    });

    await this.publishEvent(task.agentId, id, 'task:status', {
      type: 'status',
      id,
      status: {
        state: newState,
        timestamp: new Date().toISOString(),
        ...(message ? { message } : {}),
      },
      final: TERMINAL_STATES.includes(newState),
    });

    return updated;
  }

  async addMessage(
    id: string,
    role: string,
    parts: Prisma.InputJsonValue,
    metadata?: Prisma.InputJsonValue
  ) {
    const task = await this.db.task.findUnique({ where: { id } });
    if (!task) throw new NotFoundException('Task not found');

    const msg = await this.db.taskMessage.create({
      data: { taskId: id, role, parts, metadata },
    });

    await this.publishEvent(task.agentId, id, 'task:message', msg);
    return msg;
  }

  async addArtifact(
    id: string,
    data: {
      name?: string;
      description?: string;
      parts: Prisma.InputJsonValue;
      index: number;
      append?: boolean;
      lastChunk?: boolean;
      metadata?: Prisma.InputJsonValue;
    }
  ) {
    const task = await this.db.task.findUnique({ where: { id } });
    if (!task) throw new NotFoundException('Task not found');

    const artifact = await this.db.taskArtifact.create({
      data: { taskId: id, ...data },
    });

    await this.publishEvent(task.agentId, id, 'task:artifact', {
      type: 'artifact',
      id,
      artifact,
    });
    return artifact;
  }

  async updateSessionId(id: string, sessionId: string) {
    await this.db.task.update({ where: { id }, data: { sessionId } });
  }

  async cancel(id: string) {
    return this.transition(id, TaskState.CANCELED);
  }

  async delete(id: string, userId: string) {
    const task = await this.db.task.findUnique({ where: { id } });
    if (!task) throw new NotFoundException('Task not found');
    if (task.userId !== userId) throw new NotFoundException('Task not found');

    await this.db.task.delete({ where: { id } });
  }

  async deleteBatch(ids: string[], userId: string) {
    const { count } = await this.db.task.deleteMany({
      where: { id: { in: ids }, userId },
    });
    return count;
  }

  async deleteAllByUser(userId: string) {
    const { count } = await this.db.task.deleteMany({ where: { userId } });
    return count;
  }

  async findSessionsByUser(userId: string, limit = 20, cursor?: string) {
    const tasks = await this.db.task.findMany({
      where: { userId },
      include: {
        statusHistory: { orderBy: { timestamp: 'desc' }, take: 1 },
        messages: { orderBy: { createdAt: 'asc' }, take: 1 },
        _count: {
          select: {
            artifacts: true,
            messages: { where: { role: 'user' } },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    // Group by sessionId (fallback to task.id if null)
    const sessionMap = new Map<string, typeof tasks>();
    for (const task of tasks) {
      const key = task.sessionId ?? task.id;
      const group = sessionMap.get(key);
      if (group) {
        group.push(task);
      } else {
        sessionMap.set(key, [task]);
      }
    }

    // Convert to session summaries
    const sessions = [...sessionMap.entries()].map(([sessionId, group]) => {
      const latest = group[0]; // most recent task in session (already sorted by createdAt DESC)
      const oldest = group[group.length - 1]; // first task in session
      const totalArtifacts = group.reduce((sum, t) => sum + t._count.artifacts, 0);
      const usageCount = group.reduce((sum, t) => sum + t._count.messages, 0);
      const firstMessage = oldest.messages?.[0];

      return {
        sessionId,
        taskId: latest.id,
        preview: firstMessage ? extractTextFromParts(firstMessage.parts) : '',
        status: serializeState(latest.state),
        timestamp:
          latest.statusHistory?.[0]?.timestamp?.toISOString() ?? latest.updatedAt.toISOString(),
        createdAt: oldest.createdAt.toISOString(),
        taskCount: group.length,
        artifactCount: totalArtifacts,
        usageCount,
      };
    });

    // Apply cursor-based pagination on sessions
    let startIndex = 0;
    if (cursor) {
      const cursorIndex = sessions.findIndex((s) => s.sessionId === cursor);
      if (cursorIndex >= 0) startIndex = cursorIndex + 1;
    }

    const page = sessions.slice(startIndex, startIndex + limit + 1);
    const hasMore = page.length > limit;
    const items = hasMore ? page.slice(0, limit) : page;
    const nextCursor = hasMore ? items[items.length - 1].sessionId : null;

    return { data: items, nextCursor };
  }

  async findArtifactsByUser(userId: string, limit = 20, cursor?: string) {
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

    const hasMore = artifacts.length > limit;
    const items = hasMore ? artifacts.slice(0, limit) : artifacts;
    const nextCursor = hasMore ? items[items.length - 1].id : null;

    return {
      data: items.map((a) => ({
        id: a.id,
        name: a.name,
        description: a.description,
        parts: a.parts,
        index: a.index,
        taskId: a.task.id,
        sessionId: a.task.sessionId,
        createdAt: a.createdAt.toISOString(),
      })),
      nextCursor,
    };
  }

  private async publishEvent(agentId: string, taskId: string, event: string, data: unknown) {
    const channel = `orka:${agentId}:${taskId}`;
    await this.redis.publish(
      channel,
      JSON.stringify({ event, data, timestamp: new Date().toISOString() })
    );
  }
}
