import type { Prisma } from '@a2a/prisma';
import { TaskState } from '@a2a/prisma';
import {
  Body,
  Controller,
  Logger,
  Param,
  Post,
  Req,
  Res,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiBearerAuth,
  ApiConsumes,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import type { Response } from 'express';
import { AgentExecutorService } from '../agent-executor/agent-executor.service';
import { AgentsService } from '../agents/agents.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import type { AuthenticatedRequest } from '../auth/types';
import { FileParserService } from '../file-upload/file-parser.service';
import { MinioService } from '../file-upload/minio.service';
import { UsageLimitGuard } from '../plans/guards/usage-limit.guard';
import { UsageService } from '../plans/usage.service';
import { RedisService } from '../redis/redis.service';
import { TasksService } from '../tasks/tasks.service';

@ApiTags('Conversations')
@ApiBearerAuth('jwt')
@Controller('conversations')
@UseGuards(JwtAuthGuard)
export class ConversationController {
  private readonly logger = new Logger(ConversationController.name);

  constructor(
    private tasksService: TasksService,
    private agentsService: AgentsService,
    private agentExecutor: AgentExecutorService,
    private redis: RedisService,
    private minioService: MinioService,
    private fileParserService: FileParserService,
    private usageService: UsageService
  ) {}

  @Post(':agentId')
  @UseGuards(UsageLimitGuard)
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: 20 * 1024 * 1024 } }))
  @ApiOperation({ summary: 'Send a message and stream agent response via SSE' })
  @ApiConsumes('multipart/form-data', 'application/json')
  @ApiParam({ name: 'agentId', description: 'Target agent ID' })
  @ApiResponse({ status: 200, description: 'SSE stream of task events' })
  @ApiResponse({ status: 404, description: 'Agent or task not found' })
  async sendMessage(
    @Param('agentId') agentId: string,
    @Body() body: { message: string; taskId?: string },
    @UploadedFile() file: Express.Multer.File | undefined,
    @Req() req: AuthenticatedRequest,
    @Res() res: Response
  ) {
    await this.agentsService.findOne(agentId);

    // Handle file upload & text extraction
    let fileText = '';
    if (file) {
      try {
        await this.minioService.upload(file);
        fileText = await this.fileParserService.parse(file.buffer, file.mimetype);
        this.logger.log(`File parsed: ${file.originalname} (${fileText.length} chars)`);
      } catch (err) {
        this.logger.error(`File processing failed: ${err}`);
      }
    }

    const userMessage = fileText
      ? `${body.message}\n\n--- 첨부 파일: ${file!.originalname} ---\n${fileText}`
      : body.message;

    const messageParts: Prisma.InputJsonValue = [{ type: 'text', text: userMessage }];
    if (file) {
      (messageParts as Prisma.JsonArray).push({
        type: 'file',
        file: { name: file.originalname, mimeType: file.mimetype },
      });
    }

    // 1. Create or resume task
    let taskId: string;

    if (body.taskId) {
      const task = await this.tasksService.findOne(body.taskId);
      taskId = task.id;
      await this.tasksService.addMessage(task.id, 'user', messageParts);

      if (task.state === TaskState.INPUT_REQUIRED) {
        await this.tasksService.transition(task.id, TaskState.WORKING);
      }
    } else {
      const created = await this.tasksService.create(agentId, {
        message: { role: 'user', parts: messageParts },
      });
      taskId = created.id;
    }

    // Record usage
    await this.usageService.recordUsage(req.user.id);

    // 2. Set up SSE headers
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');

    // 3. Send taskId as first event
    res.write(`event: task:init\ndata: ${JSON.stringify({ id: taskId })}\n\n`);

    // 4. Subscribe to Redis BEFORE executing handler (no race condition)
    const channel = `a2a:${agentId}:${taskId}`;

    const onMessage = (message: string) => {
      try {
        const parsed = JSON.parse(message);
        res.write(`event: ${parsed.event}\ndata: ${JSON.stringify(parsed.data)}\n\n`);

        if (parsed.data?.final) {
          res.write('event: done\ndata: {}\n\n');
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

    // 5. Now execute handler — all events will be captured
    this.agentExecutor.executeAsync(agentId, taskId, userMessage, messageParts);
  }
}
