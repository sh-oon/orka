import { Inject, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { createHash, randomBytes } from 'node:crypto';
import {
  API_KEY_REPOSITORY,
  type ApiKeyRepositoryPort,
} from '../domain/ports/api-key.repository.port';

@Injectable()
export class ApiKeyService {
  constructor(@Inject(API_KEY_REPOSITORY) private apiKeyRepository: ApiKeyRepositoryPort) {}

  async create(userId: string, name: string) {
    const rawKey = `orka_${randomBytes(32).toString('hex')}`;
    const keyHash = this.hashKey(rawKey);
    const keyPrefix = rawKey.slice(0, 12);

    await this.apiKeyRepository.create({ name, keyHash, keyPrefix, userId });

    return { key: rawKey, prefix: keyPrefix, name };
  }

  async findAllByUser(userId: string) {
    return this.apiKeyRepository.findAllByUser(userId);
  }

  async revoke(id: string, userId: string) {
    const revoked = await this.apiKeyRepository.revoke(id, userId);
    if (!revoked) throw new NotFoundException('API key not found');
    return { id, revoked: true };
  }

  async validateKey(rawKey: string) {
    const keyHash = this.hashKey(rawKey);
    const apiKey = await this.apiKeyRepository.findByKeyHash(keyHash);

    if (!apiKey || !apiKey.isActive) {
      throw new UnauthorizedException('Invalid or inactive API key');
    }

    await this.apiKeyRepository.updateLastUsed(apiKey.id);

    return apiKey.user;
  }

  private hashKey(key: string): string {
    return createHash('sha256').update(key).digest('hex');
  }
}
