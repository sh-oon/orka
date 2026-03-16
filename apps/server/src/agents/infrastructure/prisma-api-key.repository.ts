import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../../database/database.service';
import type {
  ApiKeyRepositoryPort,
  ApiKeySummary,
  ApiKeyWithUser,
} from '../domain/ports/api-key.repository.port';

@Injectable()
export class PrismaApiKeyRepository implements ApiKeyRepositoryPort {
  constructor(private db: DatabaseService) {}

  async create(data: {
    name: string;
    keyHash: string;
    keyPrefix: string;
    userId: string;
  }): Promise<void> {
    await this.db.apiKey.create({ data });
  }

  async findAllByUser(userId: string): Promise<ApiKeySummary[]> {
    return this.db.apiKey.findMany({
      where: { userId },
      select: {
        id: true,
        name: true,
        keyPrefix: true,
        createdAt: true,
        lastUsedAt: true,
        isActive: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findByKeyHash(keyHash: string): Promise<ApiKeyWithUser | null> {
    const apiKey = await this.db.apiKey.findUnique({
      where: { keyHash },
      include: { user: { select: { id: true, email: true } } },
    });

    if (!apiKey) return null;

    return {
      id: apiKey.id,
      isActive: apiKey.isActive,
      user: apiKey.user,
    };
  }

  async revoke(id: string, userId: string): Promise<boolean> {
    const key = await this.db.apiKey.findFirst({ where: { id, userId } });
    if (!key) return false;

    await this.db.apiKey.update({
      where: { id },
      data: { isActive: false },
    });
    return true;
  }

  async updateLastUsed(id: string): Promise<void> {
    await this.db.apiKey.update({
      where: { id },
      data: { lastUsedAt: new Date() },
    });
  }
}
