import { Injectable } from '@nestjs/common';
import type { EventSubscriberPort } from '../shared/ports/event-subscriber.port';
import { RedisService } from './redis.service';

@Injectable()
export class RedisEventSubscriberAdapter implements EventSubscriberPort {
  constructor(private redis: RedisService) {}

  async subscribe(channel: string, callback: (message: string) => void): Promise<void> {
    return this.redis.subscribe(channel, callback);
  }

  async unsubscribe(channel: string, callback?: (message: string) => void): Promise<void> {
    return this.redis.unsubscribe(channel, callback);
  }
}
