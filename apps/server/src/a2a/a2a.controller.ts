import {
  Controller,
  Post,
  Get,
  Param,
  Body,
  Res,
  UseGuards,
  HttpCode,
  Logger,
} from '@nestjs/common';
import { Response } from 'express';
import { A2AService } from './a2a.service';
import { ApiKeyGuard } from '../agents/guards/api-key.guard';
import { RedisService } from '../redis/redis.service';
import type { JSONRPCRequest } from '@a2a/types';

@Controller('a2a')
export class A2AController {
  private readonly logger = new Logger(A2AController.name);

  constructor(
    private a2aService: A2AService,
    private redis: RedisService,
  ) {}

  @Post(':agentId')
  @UseGuards(ApiKeyGuard)
  @HttpCode(200)
  async handleJsonRpc(
    @Param('agentId') agentId: string,
    @Body() request: JSONRPCRequest,
  ) {
    if (request.jsonrpc !== '2.0' || !request.method) {
      return {
        jsonrpc: '2.0',
        id: request.id ?? null,
        error: { code: -32600, message: 'Invalid JSON-RPC request' },
      };
    }

    return this.a2aService.handleJsonRpc(agentId, request);
  }

  @Get(':agentId/stream/:taskId')
  @UseGuards(ApiKeyGuard)
  async streamTask(
    @Param('agentId') agentId: string,
    @Param('taskId') taskId: string,
    @Res() res: Response,
  ) {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');

    const channel = `a2a:${agentId}:${taskId}`;

    const onMessage = (message: string) => {
      try {
        const parsed = JSON.parse(message);
        res.write(`event: ${parsed.event}\ndata: ${JSON.stringify(parsed.data)}\n\n`);

        if (parsed.data?.final) {
          res.write('event: close\ndata: {}\n\n');
          res.end();
        }
      } catch (err) {
        this.logger.error('SSE parse error', err);
      }
    };

    await this.redis.subscribe(channel, onMessage);

    res.on('close', async () => {
      await this.redis.unsubscribe(channel);
      res.end();
    });
  }
}
