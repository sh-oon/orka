import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { TASK_REPOSITORY, type TaskRepositoryPort } from '../domain/ports/task.repository.port';
import type { TaskEntity } from '../domain/task.entity';
import { serializeTaskDetail } from '../domain/task.serializer';

@Injectable()
export class TaskQueryService {
  constructor(@Inject(TASK_REPOSITORY) private taskRepository: TaskRepositoryPort) {}

  async findOne(id: string): Promise<TaskEntity> {
    const task = await this.taskRepository.findOne(id);
    if (!task) throw new NotFoundException('Task not found');
    return task;
  }

  async findOneDetail(id: string) {
    const task = await this.findOne(id);
    return serializeTaskDetail(task);
  }

  async findByUser(userId: string, limit = 20, cursor?: string) {
    return this.taskRepository.findByUser(userId, limit, cursor);
  }

  async findByAgent(agentId: string, limit = 50, offset = 0) {
    return this.taskRepository.findByAgent(agentId, limit, offset);
  }

  async findArtifactsByUser(userId: string, limit = 20, cursor?: string) {
    const artifacts = await this.taskRepository.findArtifactsByUser(userId, limit, cursor);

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
}
