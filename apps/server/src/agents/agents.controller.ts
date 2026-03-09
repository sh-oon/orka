import { Body, Controller, Get, Param, Patch, Query, Req, UseGuards } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { Public } from '../auth/decorators/public.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import type { OptionalAuthRequest } from '../auth/types';
import { AgentsService } from './agents.service';

@ApiTags('Agents')
@ApiBearerAuth('jwt')
@Controller('agents')
@UseGuards(JwtAuthGuard)
export class AgentsController {
  constructor(private agentsService: AgentsService) {}

  @Get()
  @Public()
  @ApiOperation({ summary: 'List agents (public without auth, user-scoped with auth)' })
  @ApiQuery({ name: 'public', required: false, description: 'Filter only public agents' })
  @ApiQuery({
    name: 'all',
    required: false,
    description: 'Return all agents without plan filtering',
  })
  @ApiQuery({ name: 'cursor', required: false, description: 'Cursor for pagination' })
  @ApiQuery({ name: 'limit', required: false, description: 'Number of items per page' })
  @ApiQuery({ name: 'search', required: false, description: 'Search by name or description' })
  @ApiResponse({ status: 200, description: 'List of agents' })
  findAll(
    @Req() req: OptionalAuthRequest,
    @Query('public') onlyPublic?: string,
    @Query('all') all?: string,
    @Query('cursor') cursor?: string,
    @Query('limit') limit?: string,
    @Query('search') search?: string
  ) {
    if (all === 'true') {
      return this.agentsService.findAllPaginated({
        cursor,
        limit: Math.min(Number(limit) || 20, 100),
        search,
        onlyPublic: onlyPublic === 'true',
      });
    }
    // Non-authenticated requests only get public agents
    if (!req.user) {
      return this.agentsService.findAll(true);
    }
    return this.agentsService.findAllByUserWithPlan(req.user.id, onlyPublic === 'true');
  }

  @Get(':id')
  @Public()
  @ApiOperation({ summary: 'Get a specific agent by ID' })
  @ApiParam({ name: 'id', description: 'Agent ID' })
  @ApiResponse({ status: 200, description: 'Agent details' })
  @ApiResponse({ status: 404, description: 'Agent not found' })
  async findOne(@Param('id') id: string) {
    const agent = await this.agentsService.findOne(id);
    return this.agentsService.serialize(agent);
  }

  @Patch(':id/public')
  @ApiOperation({ summary: 'Toggle agent public visibility' })
  @ApiParam({ name: 'id', description: 'Agent ID' })
  @ApiResponse({ status: 200, description: 'Updated' })
  @ApiResponse({ status: 404, description: 'Agent not found' })
  updatePublic(@Param('id') id: string, @Body('isPublic') isPublic: boolean) {
    return this.agentsService.updatePublic(id, isPublic);
  }

  @Patch(':id/system-prompt')
  @ApiOperation({ summary: 'Update agent system prompt' })
  @ApiParam({ name: 'id', description: 'Agent ID' })
  @ApiResponse({ status: 200, description: 'Updated' })
  @ApiResponse({ status: 404, description: 'Agent not found' })
  updateSystemPrompt(@Param('id') id: string, @Body('systemPrompt') systemPrompt: string | null) {
    return this.agentsService.updateSystemPrompt(id, systemPrompt);
  }
}
