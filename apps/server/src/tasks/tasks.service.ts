import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import type { Prisma } from '@orka/prisma';
import { TaskState } from '@orka/prisma';
import { DatabaseService } from '../database/database.service';
import { RedisService } from '../redis/redis.service';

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

  private async publishEvent(agentId: string, taskId: string, event: string, data: unknown) {
    const channel = `orka:${agentId}:${taskId}`;
    await this.redis.publish(
      channel,
      JSON.stringify({ event, data, timestamp: new Date().toISOString() })
    );
  }
}
