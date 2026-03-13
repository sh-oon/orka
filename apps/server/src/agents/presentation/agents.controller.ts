import { Body, Controller, Get, Param, Patch, Query, Req, UseGuards } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import type { OptionalAuthRequest } from '../../auth/domain/auth.types';
import { Public } from '../../auth/presentation/decorators/public.decorator';
import { JwtAuthGuard } from '../../auth/presentation/guards/jwt-auth.guard';
import { AgentCommandService } from '../application/agent-command.service';
import { AgentQueryService } from '../application/agent-query.service';

@ApiTags('Agents')
@ApiBearerAuth('jwt')
@Controller('agents')
@UseGuards(JwtAuthGuard)
export class AgentsController {
  constructor(
    private agentQueryService: AgentQueryService,
    private agentCommandService: AgentCommandService
  ) {}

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
      return this.agentQueryService.findAllPaginated({
        cursor,
        limit: Math.min(Number(limit) || 20, 100),
        search,
        onlyPublic: onlyPublic === 'true',
      });
    }
    // Non-authenticated requests only get public agents
    if (!req.user) {
      return this.agentQueryService.findAll(true);
    }
    return this.agentQueryService.findAllByUserWithPlan(req.user.id, onlyPublic === 'true');
  }

  @Get(':id')
  @Public()
  @ApiOperation({ summary: 'Get a specific agent by ID' })
  @ApiParam({ name: 'id', description: 'Agent ID' })
  @ApiResponse({ status: 200, description: 'Agent details' })
  @ApiResponse({ status: 404, description: 'Agent not found' })
  findOne(@Param('id') id: string) {
    return this.agentQueryService.findOne(id);
  }

  @Patch(':id/public')
  @ApiOperation({ summary: 'Toggle agent public visibility' })
  @ApiParam({ name: 'id', description: 'Agent ID' })
  @ApiResponse({ status: 200, description: 'Updated' })
  @ApiResponse({ status: 404, description: 'Agent not found' })
  updatePublic(@Param('id') id: string, @Body('isPublic') isPublic: boolean) {
    return this.agentCommandService.updatePublic(id, isPublic);
  }

  @Patch(':id/system-prompt')
  @ApiOperation({ summary: 'Update agent system prompt' })
  @ApiParam({ name: 'id', description: 'Agent ID' })
  @ApiResponse({ status: 200, description: 'Updated' })
  @ApiResponse({ status: 404, description: 'Agent not found' })
  updateSystemPrompt(@Param('id') id: string, @Body('systemPrompt') systemPrompt: string | null) {
    return this.agentCommandService.updateSystemPrompt(id, systemPrompt);
  }
}
