import { Controller, Get, Param, Req } from '@nestjs/common';
import { ApiOperation, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';
import type { Request } from 'express';
import { AgentsService } from '../agents/agents.service';

@ApiTags('Agent Discovery')
@Controller()
export class AgentCardController {
  constructor(private agentsService: AgentsService) {}

  @Get('.well-known/agent.json')
  @ApiOperation({ summary: 'Get platform-level agent card' })
  @ApiResponse({ status: 200, description: 'Platform agent card (A2A discovery)' })
  async getPlatformAgentCard(@Req() req: Request) {
    return {
      name: 'A2A SaaS Platform',
      description: 'A2A protocol-based SaaS platform for agent-to-agent communication',
      url: `${req.protocol}://${req.get('host')}`,
      version: '1.0.0',
      capabilities: {
        streaming: true,
        pushNotifications: false,
        stateTransitionHistory: true,
      },
      authentication: { schemes: ['apiKey'] },
      defaultInputModes: ['text'],
      defaultOutputModes: ['text'],
      skills: [],
    };
  }

  @Get('agents/:id/.well-known/agent.json')
  @ApiOperation({ summary: 'Get agent card for a specific agent' })
  @ApiParam({ name: 'id', description: 'Agent ID' })
  @ApiResponse({ status: 200, description: 'Agent card (A2A discovery)' })
  @ApiResponse({ status: 404, description: 'Agent not found' })
  async getAgentCard(@Param('id') id: string, @Req() req: Request) {
    const agent = await this.agentsService.findOne(id);
    const baseUrl = `${req.protocol}://${req.get('host')}`;
    return this.agentsService.buildAgentCard(agent, baseUrl);
  }
}
