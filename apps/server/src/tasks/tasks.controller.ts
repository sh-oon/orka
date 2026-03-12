import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  NotFoundException,
  Param,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import type { AuthenticatedRequest } from '../auth/types';
import { DeleteTasksDto } from './dto/delete-tasks.dto';
import { serializeTaskDetail, serializeTaskSummary } from './task-serializer';
import { TasksService } from './tasks.service';

@ApiTags('Tasks')
@ApiBearerAuth('jwt')
@Controller('tasks')
@UseGuards(JwtAuthGuard)
export class TasksController {
  constructor(private tasksService: TasksService) {}

  @Get()
  @ApiOperation({ summary: 'List all tasks for the current user (cursor-based pagination)' })
  @ApiQuery({
    name: 'limit',
    description: 'Number of tasks to return',
    required: false,
    example: 20,
  })
  @ApiQuery({
    name: 'cursor',
    description: 'Cursor (task ID) to paginate from',
    required: false,
  })
  @ApiResponse({ status: 200, description: 'Paginated list of tasks for the current user' })
  async findMyTasks(
    @Req() req: AuthenticatedRequest,
    @Query('limit') limit?: string,
    @Query('cursor') cursor?: string
  ) {
    const take = limit ? parseInt(limit, 10) : 20;
    const tasks = await this.tasksService.findByUser(req.user.id, take, cursor);
    const hasMore = tasks.length > take;
    const items = hasMore ? tasks.slice(0, take) : tasks;
    const nextCursor = hasMore ? items[items.length - 1].id : null;

    return {
      data: items.map((task) => serializeTaskSummary(task)),
      nextCursor,
    };
  }

  @Post('delete-batch')
  @HttpCode(204)
  @ApiOperation({ summary: 'Delete multiple tasks by IDs' })
  @ApiResponse({ status: 204, description: 'Selected tasks deleted' })
  async deleteBatch(@Body() dto: DeleteTasksDto, @Req() req: AuthenticatedRequest) {
    await this.tasksService.deleteBatch(dto.ids, req.user.id);
  }

  @Delete()
  @HttpCode(204)
  @ApiOperation({ summary: 'Delete all tasks for the current user' })
  @ApiResponse({ status: 204, description: 'All tasks deleted' })
  async deleteAll(@Req() req: AuthenticatedRequest) {
    await this.tasksService.deleteAllByUser(req.user.id);
  }

  @Get('sessions')
  @ApiOperation({ summary: 'List chat sessions for the current user' })
  @ApiQuery({ name: 'limit', required: false, example: 20 })
  @ApiQuery({ name: 'cursor', required: false })
  @ApiResponse({ status: 200, description: 'Paginated list of chat sessions' })
  async findSessions(
    @Req() req: AuthenticatedRequest,
    @Query('limit') limit?: string,
    @Query('cursor') cursor?: string
  ) {
    return this.tasksService.findSessionsByUser(
      req.user.id,
      limit ? parseInt(limit, 10) : 20,
      cursor ?? undefined
    );
  }

  @Get('artifacts')
  @ApiOperation({ summary: 'List all artifacts for the current user' })
  @ApiQuery({ name: 'limit', required: false, example: 20 })
  @ApiQuery({ name: 'cursor', required: false })
  @ApiResponse({ status: 200, description: 'Paginated list of artifacts' })
  async findArtifacts(
    @Req() req: AuthenticatedRequest,
    @Query('limit') limit?: string,
    @Query('cursor') cursor?: string
  ) {
    return this.tasksService.findArtifactsByUser(
      req.user.id,
      limit ? parseInt(limit, 10) : 20,
      cursor ?? undefined
    );
  }

  @Post(':id/cancel')
  @HttpCode(200)
  @ApiOperation({ summary: 'Cancel a running task' })
  @ApiParam({ name: 'id', description: 'Task ID' })
  @ApiResponse({ status: 200, description: 'Task canceled' })
  @ApiResponse({ status: 404, description: 'Task not found' })
  async cancel(@Param('id') id: string, @Req() req: AuthenticatedRequest) {
    const task = await this.tasksService.findOne(id);
    if (task.userId !== req.user.id) {
      throw new NotFoundException('Task not found');
    }
    return this.tasksService.cancel(id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a task by ID' })
  @ApiParam({ name: 'id', description: 'Task ID' })
  @ApiResponse({ status: 200, description: 'Task details with messages and artifacts' })
  @ApiResponse({ status: 404, description: 'Task not found' })
  async findOne(@Param('id') id: string) {
    const task = await this.tasksService.findOne(id);
    return serializeTaskDetail(task);
  }

  @Delete(':id')
  @HttpCode(204)
  @ApiOperation({ summary: 'Delete a task by ID' })
  @ApiParam({ name: 'id', description: 'Task ID' })
  @ApiResponse({ status: 204, description: 'Task deleted' })
  @ApiResponse({ status: 404, description: 'Task not found' })
  async delete(@Param('id') id: string, @Req() req: AuthenticatedRequest) {
    await this.tasksService.delete(id, req.user.id);
  }

  @Get('agent/:agentId')
  @ApiOperation({ summary: 'List tasks for an agent' })
  @ApiParam({ name: 'agentId', description: 'Agent ID' })
  @ApiQuery({
    name: 'limit',
    description: 'Number of tasks to return',
    required: false,
    example: 50,
  })
  @ApiQuery({ name: 'offset', description: 'Number of tasks to skip', required: false, example: 0 })
  @ApiResponse({ status: 200, description: 'List of tasks for the agent' })
  async findByAgent(
    @Param('agentId') agentId: string,
    @Query('limit') limit?: string,
    @Query('offset') offset?: string
  ) {
    const tasks = await this.tasksService.findByAgent(
      agentId,
      limit ? parseInt(limit, 10) : 50,
      offset ? parseInt(offset, 10) : 0
    );
    return tasks.map((task) => serializeTaskSummary(task));
  }
}
