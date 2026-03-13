import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import {
  SESSION_REPOSITORY,
  type SessionRepositoryPort,
} from '../domain/ports/session.repository.port';
import { extractTextFromParts, serializeState } from '../domain/session.serializer';

@Injectable()
export class SessionsService {
  constructor(@Inject(SESSION_REPOSITORY) private sessionRepository: SessionRepositoryPort) {}

  async create(data: { userId: string; agentId: string; title?: string }) {
    return this.sessionRepository.create(data);
  }

  async findOne(id: string) {
    const session = await this.sessionRepository.findOneWithTasks(id);
    if (!session) throw new NotFoundException('Session not found');
    return session;
  }

  async findByUser(userId: string, limit = 20, cursor?: string) {
    const sessions = await this.sessionRepository.findByUser(userId, limit, cursor);

    const hasMore = sessions.length > limit;
    const items = hasMore ? sessions.slice(0, limit) : sessions;
    const nextCursor = hasMore ? items[items.length - 1].id : null;

    return {
      data: items.map((session) => {
        const latestTask = session.tasks[0];
        const firstMessage = latestTask?.messages?.[0];

        return {
          id: session.id,
          title: session.title,
          taskId: latestTask?.id ?? session.id,
          preview: firstMessage ? extractTextFromParts(firstMessage.parts) : '',
          status: latestTask ? serializeState(latestTask.state) : 'completed',
          timestamp:
            latestTask?.statusHistory?.[0]?.timestamp?.toISOString() ??
            session.lastActivityAt.toISOString(),
          createdAt: session.createdAt.toISOString(),
          taskCount: session._count.tasks,
          artifactCount: 0,
          usageCount: 0,
        };
      }),
      nextCursor,
    };
  }

  async findOrCreate(id: string, data: { userId: string; agentId: string }) {
    return this.sessionRepository.findOrCreate(id, data);
  }

  async updateTitle(id: string, title: string) {
    const session = await this.sessionRepository.findById(id);
    if (!session) throw new NotFoundException('Session not found');

    return this.sessionRepository.updateTitle(id, title);
  }

  async updateLastActivity(id: string) {
    await this.sessionRepository.updateLastActivity(id);
  }

  async delete(id: string, userId: string) {
    const session = await this.sessionRepository.findById(id);
    if (!session) throw new NotFoundException('Session not found');
    if (session.userId !== userId) throw new NotFoundException('Session not found');

    await this.sessionRepository.delete(id);
  }

  async deleteBatch(ids: string[], userId: string) {
    return this.sessionRepository.deleteBatch(ids, userId);
  }

  async deleteAllByUser(userId: string) {
    return this.sessionRepository.deleteAllByUser(userId);
  }
}
