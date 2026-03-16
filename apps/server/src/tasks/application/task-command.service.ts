import { BadRequestException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import type { TaskState } from '@orka/prisma';
import { EVENT_PUBLISHER, type EventPublisherPort } from '../../shared/ports/event-publisher.port';
import {
  type CreateArtifactData,
  type CreateTaskData,
  TASK_REPOSITORY,
  type TaskRepositoryPort,
} from '../domain/ports/task.repository.port';
import { TERMINAL_STATES, VALID_TRANSITIONS } from '../domain/task-state';

@Injectable()
export class TaskCommandService {
  constructor(
    @Inject(TASK_REPOSITORY) private taskRepository: TaskRepositoryPort,
    @Inject(EVENT_PUBLISHER) private eventPublisher: EventPublisherPort
  ) {}

  async create(agentId: string, data: Omit<CreateTaskData, 'agentId'>) {
    const task = await this.taskRepository.create({ agentId, ...data });
    await this.publishEvent(agentId, task.id, 'task:created', task);
    return task;
  }

  async transition(id: string, newState: TaskState, message?: unknown) {
    const task = await this.taskRepository.findState(id);
    if (!task) throw new NotFoundException('Task not found');

    const allowedNext = VALID_TRANSITIONS[task.state];
    if (!allowedNext.includes(newState)) {
      throw new BadRequestException(`Invalid state transition: ${task.state} → ${newState}`);
    }

    const updated = await this.taskRepository.updateState(id, newState, message);

    await this.taskRepository.updateSessionLastActivity(task.sessionId);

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

  async addMessage(id: string, role: string, parts: unknown, metadata?: unknown) {
    const task = await this.taskRepository.findState(id);
    if (!task) throw new NotFoundException('Task not found');

    const msg = await this.taskRepository.createMessage(id, role, parts, metadata);

    await this.taskRepository.updateSessionLastActivity(task.sessionId);

    await this.publishEvent(task.agentId, id, 'task:message', msg);
    return msg;
  }

  async addArtifact(id: string, data: CreateArtifactData) {
    const task = await this.taskRepository.findState(id);
    if (!task) throw new NotFoundException('Task not found');

    const artifact = await this.taskRepository.createArtifact(id, data);

    await this.publishEvent(task.agentId, id, 'task:artifact', {
      type: 'artifact',
      id,
      artifact,
    });
    return artifact;
  }

  async cancel(id: string) {
    return this.transition(id, 'CANCELED' as TaskState);
  }

  async delete(id: string, userId: string) {
    const task = await this.taskRepository.findState(id);
    if (!task) throw new NotFoundException('Task not found');
    if (task.userId !== userId) throw new NotFoundException('Task not found');

    await this.taskRepository.delete(id);
  }

  async deleteBatch(ids: string[], userId: string) {
    return this.taskRepository.deleteMany(ids, userId);
  }

  async deleteAllByUser(userId: string) {
    return this.taskRepository.deleteAllByUser(userId);
  }

  private async publishEvent(agentId: string, taskId: string, event: string, data: unknown) {
    const channel = `orka:${agentId}:${taskId}`;
    await this.eventPublisher.publish(
      channel,
      JSON.stringify({ event, data, timestamp: new Date().toISOString() })
    );
  }
}
