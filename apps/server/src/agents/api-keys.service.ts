import { Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { createHash, randomBytes } from 'node:crypto';
import type { DatabaseService } from '../database/database.service';

@Injectable()
export class ApiKeysService {
  constructor(private db: DatabaseService) {}

  async create(userId: string, name: string) {
    const rawKey = `a2a_${randomBytes(32).toString('hex')}`;
    const keyHash = this.hashKey(rawKey);
    const keyPrefix = rawKey.slice(0, 12);

    await this.db.apiKey.create({
      data: { name, keyHash, keyPrefix, userId },
    });

    return { key: rawKey, prefix: keyPrefix, name };
  }

  async findAllByUser(userId: string) {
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

  async revoke(id: string, userId: string) {
    const key = await this.db.apiKey.findFirst({ where: { id, userId } });
    if (!key) throw new NotFoundException('API key not found');

    return this.db.apiKey.update({
      where: { id },
      data: { isActive: false },
    });
  }

  async validateKey(rawKey: string) {
    const keyHash = this.hashKey(rawKey);
    const apiKey = await this.db.apiKey.findUnique({
      where: { keyHash },
      include: { user: { select: { id: true, email: true } } },
    });

    if (!apiKey || !apiKey.isActive) {
      throw new UnauthorizedException('Invalid or inactive API key');
    }

    await this.db.apiKey.update({
      where: { id: apiKey.id },
      data: { lastUsedAt: new Date() },
    });

    return apiKey.user;
  }

  private hashKey(key: string): string {
    return createHash('sha256').update(key).digest('hex');
  }
}
