import { Injectable, type OnModuleDestroy, type OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';

@Injectable()
export class RedisService implements OnModuleInit, OnModuleDestroy {
  private readonly client: Redis;
  private readonly subscriber: Redis;
  private readonly callbacks = new Map<string, Set<(message: string) => void>>();

  constructor(private configService: ConfigService) {
    const redisUrl = this.configService.get('REDIS_URL', 'redis://localhost:6379');
    this.client = new Redis(redisUrl);
    this.subscriber = new Redis(redisUrl);
  }

  onModuleInit() {
    this.subscriber.on('message', (channel: string, message: string) => {
      const listeners = this.callbacks.get(channel);
      if (!listeners) return;

      for (const callback of listeners) {
        callback(message);
      }
    });
  }

  getClient(): Redis {
    return this.client;
  }

  getSubscriber(): Redis {
    return this.subscriber;
  }

  async publish(channel: string, message: string): Promise<number> {
    return this.client.publish(channel, message);
  }

  async subscribe(channel: string, callback: (message: string) => void): Promise<void> {
    const isNewChannel = !this.callbacks.has(channel);

    if (isNewChannel) {
      this.callbacks.set(channel, new Set());
    }

    this.callbacks.get(channel)!.add(callback);

    if (isNewChannel) {
      await this.subscriber.subscribe(channel);
    }
  }

  async unsubscribe(channel: string, callback?: (message: string) => void): Promise<void> {
    const listeners = this.callbacks.get(channel);
    if (!listeners) return;

    if (callback) {
      listeners.delete(callback);
    } else {
      listeners.clear();
    }

    if (listeners.size === 0) {
      this.callbacks.delete(channel);
      await this.subscriber.unsubscribe(channel);
    }
  }

  async onModuleDestroy() {
    await this.client.quit();
    await this.subscriber.quit();
  }
}
