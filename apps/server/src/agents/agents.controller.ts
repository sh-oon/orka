import { Body, Controller, Get, Param, Patch, Query, Req, UseGuards } from '@nestjs/common';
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
import { AgentsService } from './agents.service';

@ApiTags('Agents')
@ApiBearerAuth('jwt')
@Controller('agents')
@UseGuards(JwtAuthGuard)
export class AgentsController {
  constructor(private agentsService: AgentsService) {}

  @Get()
  @ApiOperation({ summary: 'List all agents (user + public)' })
  @ApiQuery({ name: 'public', required: false, description: 'Filter only public agents' })
  @ApiQuery({
    name: 'all',
    required: false,
    description: 'Return all agents without plan filtering',
  })
  @ApiResponse({ status: 200, description: 'List of agents' })
  findAll(
    @Req() req: AuthenticatedRequest,
    @Query('public') onlyPublic?: string,
    @Query('all') all?: string
  ) {
    if (all === 'true') {
      return this.agentsService.findAll(onlyPublic === 'true');
    }
    return this.agentsService.findAllByUserWithPlan(req.user.id, onlyPublic === 'true');
  }

  @Get(':id')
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
}
