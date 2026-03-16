import { Global, Module } from '@nestjs/common';
import { CACHE_PORT } from '../shared/ports/cache.port';
import { EVENT_PUBLISHER } from '../shared/ports/event-publisher.port';
import { EVENT_SUBSCRIBER } from '../shared/ports/event-subscriber.port';
import { RedisService } from './redis.service';
import { RedisCacheAdapter } from './redis-cache.adapter';
import { RedisEventPublisherAdapter } from './redis-event-publisher.adapter';
import { RedisEventSubscriberAdapter } from './redis-event-subscriber.adapter';

@Global()
@Module({
  providers: [
    RedisService,
    RedisEventPublisherAdapter,
    RedisEventSubscriberAdapter,
    RedisCacheAdapter,
    { provide: EVENT_PUBLISHER, useExisting: RedisEventPublisherAdapter },
    { provide: EVENT_SUBSCRIBER, useExisting: RedisEventSubscriberAdapter },
    { provide: CACHE_PORT, useExisting: RedisCacheAdapter },
  ],
  exports: [RedisService, EVENT_PUBLISHER, EVENT_SUBSCRIBER, CACHE_PORT],
})
export class RedisModule {}
