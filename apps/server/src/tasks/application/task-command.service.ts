import { BadRequestException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { EventBus } from '@nestjs/cqrs';
import type { TaskState } from '@orka/prisma';
import { EVENT_PUBLISHER, type EventPublisherPort } from '../../shared/ports/event-publisher.port';
import { TaskCanceledEvent } from '../domain/events/task-canceled.event';
import { TaskCompletedEvent } from '../domain/events/task-completed.event';
import { TaskCreatedEvent } from '../domain/events/task-created.event';
import { TaskFailedEvent } from '../domain/events/task-failed.event';
import { TaskResumedEvent } from '../domain/events/task-resumed.event';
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
    @Inject(EVENT_PUBLISHER) private eventPublisher: EventPublisherPort,
    private eventBus: EventBus
  ) {}

  async create(agentId: string, data: Omit<CreateTaskData, 'agentId'>) {
    const task = await this.taskRepository.create({ agentId, ...data });
    await this.publishEvent(agentId, task.id, 'task:created', task);
    this.eventBus.publish(
      new TaskCreatedEvent(
        task.id,
        agentId,
        data.userId ?? null,
        task.sessionId,
        data.userMessage ?? '',
        data.messageParts ?? []
      )
    );
    return task;
  }

  async transition(
    id: string,
    newState: TaskState,
    message?: unknown,
    resumeContext?: { userMessage: string; messageParts: unknown }
  ) {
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

    if (newState === 'COMPLETED') {
      this.eventBus.publish(new TaskCompletedEvent(id, task.agentId, task.userId, task.sessionId));
    } else if (newState === 'CANCELED') {
      this.eventBus.publish(new TaskCanceledEvent(id, task.agentId, task.userId));
    } else if (newState === 'FAILED') {
      const errorMsg = typeof message === 'string' ? message : undefined;
      this.eventBus.publish(new TaskFailedEvent(id, task.agentId, task.userId, errorMsg));
    } else if (newState === 'WORKING' && task.state === 'INPUT_REQUIRED' && resumeContext) {
      this.eventBus.publish(
        new TaskResumedEvent(
          id,
          task.agentId,
          resumeContext.userMessage,
          resumeContext.messageParts
        )
      );
    }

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
