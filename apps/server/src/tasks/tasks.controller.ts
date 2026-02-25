import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { TasksService } from './tasks.service';

@ApiTags('Tasks')
@ApiBearerAuth('jwt')
@Controller('tasks')
@UseGuards(JwtAuthGuard)
export class TasksController {
  constructor(private tasksService: TasksService) {}

  @Get(':id')
  @ApiOperation({ summary: 'Get a task by ID' })
  @ApiParam({ name: 'id', description: 'Task ID' })
  @ApiResponse({ status: 200, description: 'Task details with messages and artifacts' })
  @ApiResponse({ status: 404, description: 'Task not found' })
  async findOne(@Param('id') id: string) {
    const task = await this.tasksService.findOne(id);
    return this.serializeDetail(task);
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
    return tasks.map((task) => this.serializeSummary(task));
  }

  private serializeDetail(task: Awaited<ReturnType<TasksService['findOne']>>) {
    const latestStatus = task.statusHistory?.[0];
    return {
      id: task.id,
      sessionId: task.sessionId,
      status: {
        state: task.state.toLowerCase().replace('_', '-'),
        timestamp: latestStatus?.timestamp?.toISOString() ?? task.updatedAt.toISOString(),
      },
      history: (task.messages ?? []).map((m) => ({
        role: m.role,
        parts: m.parts,
        metadata: m.metadata,
      })),
      artifacts: (task.artifacts ?? []).map((a) => ({
        name: a.name,
        description: a.description,
        parts: a.parts,
        index: a.index,
        append: a.append,
        lastChunk: a.lastChunk,
        metadata: a.metadata,
      })),
      metadata: task.metadata,
    };
  }

  private serializeSummary(task: Awaited<ReturnType<TasksService['findByAgent']>>[number]) {
    const latestStatus = task.statusHistory?.[0];
    return {
      id: task.id,
      sessionId: task.sessionId,
      status: {
        state: task.state.toLowerCase().replace('_', '-'),
        timestamp: latestStatus?.timestamp?.toISOString() ?? task.updatedAt.toISOString(),
      },
      metadata: task.metadata,
    };
  }
}
