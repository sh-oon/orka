import { Controller, Get, Param, Req } from '@nestjs/common';
import type { Request } from 'express';
import type { AgentsService } from '../agents/agents.service';

@Controller()
export class AgentCardController {
  constructor(private agentsService: AgentsService) {}

  @Get('.well-known/agent.json')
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
  async getAgentCard(@Param('id') id: string, @Req() req: Request) {
    const agent = await this.agentsService.findOne(id);
    const baseUrl = `${req.protocol}://${req.get('host')}`;
    return this.agentsService.buildAgentCard(agent, baseUrl);
  }
}
