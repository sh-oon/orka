import { Injectable } from '@nestjs/common';
import type { CachePort } from '../shared/ports/cache.port';
import { RedisService } from './redis.service';

@Injectable()
export class RedisCacheAdapter implements CachePort {
  constructor(private redis: RedisService) {}

  async get(key: string): Promise<string | null> {
    return this.redis.getClient().get(key);
  }

  async set(key: string, value: string, ttlSeconds: number): Promise<void> {
    await this.redis.getClient().set(key, value, 'EX', ttlSeconds);
  }

  async del(key: string): Promise<void> {
    await this.redis.getClient().del(key);
  }
}
