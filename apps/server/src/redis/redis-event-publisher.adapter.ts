import { Injectable } from '@nestjs/common';
import type { EventPublisherPort } from '../shared/ports/event-publisher.port';
import { RedisService } from './redis.service';

@Injectable()
export class RedisEventPublisherAdapter implements EventPublisherPort {
  constructor(private redis: RedisService) {}

  async publish(channel: string, message: string): Promise<number> {
    return this.redis.publish(channel, message);
  }
}
