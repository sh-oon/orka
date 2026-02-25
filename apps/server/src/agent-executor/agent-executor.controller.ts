import { Controller, Get, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth';
import { AgentExecutorService } from './agent-executor.service';

@Controller('agent-handlers')
@UseGuards(JwtAuthGuard)
export class AgentExecutorController {
  constructor(private agentExecutorService: AgentExecutorService) {}

  @Get()
  getHandlers() {
    return this.agentExecutorService.getHandlers();
  }
}
