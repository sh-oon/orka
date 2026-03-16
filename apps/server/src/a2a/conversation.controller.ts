import {
  Body,
  Controller,
  Inject,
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
import { AgentQueryService } from '../agents/application/agent-query.service';
import type { AuthenticatedRequest } from '../auth/domain/auth.types';
import { JwtAuthGuard } from '../auth/presentation/guards/jwt-auth.guard';
import { FileParserService } from '../file-upload/file-parser.service';
import { MinioService } from '../file-upload/minio.service';
import { UsageService } from '../plans/application/usage.service';
import { UsageLimitGuard } from '../plans/presentation/guards/usage-limit.guard';
import { SessionsService } from '../sessions/application/sessions.service';
import { EVENT_SUBSCRIBER, type EventSubscriberPort } from '../shared/ports/event-subscriber.port';
import { TaskCommandService } from '../tasks/application/task-command.service';
import { TaskQueryService } from '../tasks/application/task-query.service';
import { TERMINAL_STATES } from '../tasks/domain/task-state';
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
    private taskQueryService: TaskQueryService,
    private taskCommandService: TaskCommandService,
    private sessionsService: SessionsService,
    private agentQueryService: AgentQueryService,
    private agentExecutor: AgentExecutorService,
    @Inject(EVENT_SUBSCRIBER) private eventSubscriber: EventSubscriberPort,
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
    @Body() body: { message: string; taskId?: string; sessionId?: string },
    @UploadedFile() file: Express.Multer.File | undefined,
    @Req() req: AuthenticatedRequest,
    @Res() res: Response
  ) {
    await this.agentQueryService.findOneEntity(agentId);

    const { userMessage, messageParts } = await this.buildMessageParts(body.message, file);
    const result = await this.resolveOrCreateTask(
      agentId,
      req.user.id,
      body.taskId,
      body.sessionId,
      messageParts
    );

    // Record usage
    await this.usageService.recordUsage(req.user.id);

    // Set up SSE and send taskId + sessionId as first event
    setupSseStream({
      res,
      channel: `orka:${agentId}:${result.taskId}`,
      eventSubscriber: this.eventSubscriber,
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

    // Send taskId + sessionId as first event after SSE setup
    res.write(
      `event: task:init\ndata: ${JSON.stringify({ id: result.taskId, sessionId: result.sessionId })}\n\n`
    );

    // Execute handler — all events will be captured since we subscribed first
    this.agentExecutor.executeAsync(agentId, result.taskId, userMessage, messageParts);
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
   * Resume an existing task or create a new one, returning the resolved task ID and sessionId.
   * When the existing task is in a terminal state, a new task is created within the same session.
   */
  private async resolveOrCreateTask(
    agentId: string,
    userId: string,
    existingTaskId: string | undefined,
    clientSessionId: string | undefined,
    messageParts: Prisma.InputJsonValue
  ): Promise<{ taskId: string; sessionId: string }> {
    if (existingTaskId) {
      const task = await this.taskQueryService.findOne(existingTaskId);
      const sessionId = task.sessionId;
      const isTerminal = TERMINAL_STATES.includes(task.state);

      if (isTerminal) {
        const created = await this.taskCommandService.create(agentId, {
          userId,
          sessionId,
          message: { role: 'user', parts: messageParts },
        });
        return { taskId: created.id, sessionId };
      }

      await this.taskCommandService.addMessage(task.id, 'user', messageParts);

      if (task.state === TaskState.INPUT_REQUIRED) {
        await this.taskCommandService.transition(task.id, TaskState.WORKING);
      }

      return { taskId: task.id, sessionId };
    }

    // Create a new session + task
    const session = clientSessionId
      ? await this.sessionsService.findOrCreate(clientSessionId, { userId, agentId })
      : await this.sessionsService.create({ userId, agentId });

    const created = await this.taskCommandService.create(agentId, {
      userId,
      sessionId: session.id,
      message: { role: 'user', parts: messageParts },
    });
    return { taskId: created.id, sessionId: session.id };
  }
}
