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
import type { Prisma } from '@orka/prisma';
import { TaskState } from '@orka/prisma';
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
import { TasksService, TERMINAL_STATES } from '../tasks/tasks.service';
import { setupSseStream } from './sse-stream.util';

/** Maximum file upload size in bytes (20 MB). */
const MAX_FILE_SIZE = 20 * 1024 * 1024;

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
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: MAX_FILE_SIZE } }))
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

    const { userMessage, messageParts } = await this.buildMessageParts(body.message, file);
    const taskId = await this.resolveOrCreateTask(agentId, req.user.id, body.taskId, messageParts);

    // Record usage
    await this.usageService.recordUsage(req.user.id);

    // Set up SSE and send taskId as first event
    setupSseStream({
      res,
      channel: `orka:${agentId}:${taskId}`,
      redis: this.redis,
      logger: this.logger,
      onMessage: (parsed: unknown) => {
        const event = parsed as { event: string; data: Record<string, unknown> };
        res.write(`event: ${event.event}\ndata: ${JSON.stringify(event.data)}\n\n`);

        if (event.data?.final) {
          res.write('event: done\ndata: {}\n\n');
          return true;
        }
        return false;
      },
    });

    // Send taskId as first event after SSE setup
    res.write(`event: task:init\ndata: ${JSON.stringify({ id: taskId })}\n\n`);

    // Execute handler — all events will be captured since we subscribed first
    this.agentExecutor.executeAsync(agentId, taskId, userMessage, messageParts);
  }

  /**
   * Process an optional file upload and build the user message string
   * along with the structured message parts array.
   */
  private async buildMessageParts(
    text: string,
    file: Express.Multer.File | undefined
  ): Promise<{ userMessage: string; messageParts: Prisma.InputJsonValue }> {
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
      ? `${text}\n\n--- 첨부 파일: ${file!.originalname} ---\n${fileText}`
      : text;

    const messageParts: Prisma.InputJsonValue = [{ type: 'text', text: userMessage }];
    if (file) {
      (messageParts as Prisma.JsonArray).push({
        type: 'file',
        file: { name: file.originalname, mimeType: file.mimetype },
      });
    }

    return { userMessage, messageParts };
  }

  /**
   * Resume an existing task or create a new one, returning the resolved task ID.
   * When the existing task is in a terminal state, a new task is created with the same sessionId.
   */
  private async resolveOrCreateTask(
    agentId: string,
    userId: string,
    existingTaskId: string | undefined,
    messageParts: Prisma.InputJsonValue
  ): Promise<string> {
    if (existingTaskId) {
      const task = await this.tasksService.findOne(existingTaskId);
      const isTerminal = TERMINAL_STATES.includes(task.state);

      if (isTerminal) {
        const created = await this.tasksService.create(agentId, {
          userId,
          sessionId: task.sessionId ?? undefined,
          message: { role: 'user', parts: messageParts },
        });
        return created.id;
      }

      await this.tasksService.addMessage(task.id, 'user', messageParts);

      if (task.state === TaskState.INPUT_REQUIRED) {
        await this.tasksService.transition(task.id, TaskState.WORKING);
      }

      return task.id;
    }

    const created = await this.tasksService.create(agentId, {
      userId,
      message: { role: 'user', parts: messageParts },
    });
    return created.id;
  }
}
