import {
  Body,
  Controller,
  Get,
  HttpCode,
  Inject,
  Logger,
  Param,
  Post,
  Res,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';
import type { JSONRPCRequest } from '@orka/types';
import type { Response } from 'express';
import { ApiKeyGuard } from '../agents/presentation/guards/api-key.guard';
import { EVENT_SUBSCRIBER, type EventSubscriberPort } from '../shared/ports/event-subscriber.port';
import { A2AService } from './a2a.service';
import { setupSseStream } from './sse-stream.util';

@ApiTags('A2A Protocol')
@ApiBearerAuth('api-key')
@Controller('a2a')
export class A2AController {
  private readonly logger = new Logger(A2AController.name);

  constructor(
    private a2aService: A2AService,
    @Inject(EVENT_SUBSCRIBER) private eventSubscriber: EventSubscriberPort
  ) {}

  @Post(':agentId')
  @UseGuards(ApiKeyGuard)
  @HttpCode(200)
  @ApiOperation({ summary: 'Send a JSON-RPC request to an agent' })
  @ApiParam({ name: 'agentId', description: 'Target agent ID' })
  @ApiResponse({ status: 200, description: 'JSON-RPC response' })
  @ApiResponse({ status: 401, description: 'Invalid or missing API key' })
  async handleJsonRpc(@Param('agentId') agentId: string, @Body() request: JSONRPCRequest) {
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
  @ApiOperation({ summary: 'Subscribe to real-time task updates via SSE' })
  @ApiParam({ name: 'agentId', description: 'Agent ID' })
  @ApiParam({ name: 'taskId', description: 'Task ID to stream updates for' })
  @ApiResponse({ status: 200, description: 'SSE stream of task events' })
  @ApiResponse({ status: 401, description: 'Invalid or missing API key' })
  async streamTask(
    @Param('agentId') agentId: string,
    @Param('taskId') taskId: string,
    @Res() res: Response
  ) {
    setupSseStream({
      res,
      channel: `orka:${agentId}:${taskId}`,
      eventSubscriber: this.eventSubscriber,
      logger: this.logger,
      onMessage: (parsed: unknown) => {
        const event = parsed as { event: string; data: Record<string, unknown> };
        res.write(`event: ${event.event}\ndata: ${JSON.stringify(event.data)}\n\n`);

        if (event.data?.final) {
          res.write('event: close\ndata: {}\n\n');
          return true;
        }
        return false;
      },
    });
  }
}
