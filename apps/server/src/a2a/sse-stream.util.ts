import type { Logger } from '@nestjs/common';
import type { Response } from 'express';
import type { EventSubscriberPort } from '../shared/ports/event-subscriber.port';

const DEFAULT_TIMEOUT_MS = 5 * 60 * 1000; // 5 minutes
const DEFAULT_HEARTBEAT_MS = 30 * 1000; // 30 seconds

export interface SseStreamOptions {
  /** Express response object to write SSE events to. */
  res: Response;
  /** Redis pub/sub channel to subscribe to. */
  channel: string;
  /** Event subscriber for subscribe/unsubscribe. */
  eventSubscriber: EventSubscriberPort;
  /**
   * Callback invoked for each Redis message.
   * Return `true` if this is the final message and the stream should close.
   */
  onMessage: (data: unknown) => boolean;
  /** Optional timeout in milliseconds before auto-closing the stream. */
  timeoutMs?: number;
  /** Optional heartbeat interval in milliseconds. */
  heartbeatMs?: number;
  /** Optional logger for warnings/errors. */
  logger?: Logger;
}

/**
 * Set up an SSE stream with Redis subscription, heartbeat, timeout, and cleanup.
 *
 * Encapsulates the common pattern of:
 * 1. Writing SSE headers
 * 2. Subscribing to a Redis channel
 * 3. Sending heartbeat comments at regular intervals
 * 4. Auto-closing on timeout
 * 5. Cleaning up on client disconnect, final message, or timeout
 */
export function setupSseStream(options: SseStreamOptions): void {
  const {
    res,
    channel,
    eventSubscriber,
    onMessage,
    timeoutMs = DEFAULT_TIMEOUT_MS,
    heartbeatMs = DEFAULT_HEARTBEAT_MS,
    logger,
  } = options;

  // 1. SSE headers — status 200 overrides NestJS @Post() default 201
  res.status(200);
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  res.flushHeaders();

  let isClosed = false;

  const cleanup = async () => {
    if (isClosed) return;
    isClosed = true;
    clearTimeout(timeoutTimer);
    clearInterval(heartbeatTimer);
    await eventSubscriber.unsubscribe(channel, redisCallback);
    res.end();
  };

  const redisCallback = (message: string) => {
    if (isClosed) return;
    try {
      const parsed = JSON.parse(message);
      const isFinal = onMessage(parsed);
      if (isFinal) {
        cleanup();
      }
    } catch (err) {
      logger?.error('SSE parse error', err);
    }
  };

  const timeoutTimer = setTimeout(() => {
    logger?.warn(`SSE timeout for channel ${channel}`);
    cleanup();
  }, timeoutMs);

  const heartbeatTimer = setInterval(() => {
    if (isClosed) return;
    res.write(': keepalive\n\n');
  }, heartbeatMs);

  // Subscribe, then listen for client close
  eventSubscriber.subscribe(channel, redisCallback);

  res.on('close', () => {
    cleanup();
  });
}
