import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards, Req } from '@nestjs/common';
import { AgentsService } from './agents.service';
import { CreateAgentDto } from './dto/create-agent.dto';
import { UpdateAgentDto } from './dto/update-agent.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { Request } from 'express';

@Controller('agents')
@UseGuards(JwtAuthGuard)
export class AgentsController {
  constructor(private agentsService: AgentsService) {}

  @Post()
  create(@Req() req: Request, @Body() dto: CreateAgentDto) {
    return this.agentsService.create((req.user as any).id, dto);
  }

  @Get()
  findAll(@Req() req: Request) {
    return this.agentsService.findAllByUser((req.user as any).id);
  }

  @Get(':id')
  findOne(@Param('id') id: string, @Req() req: Request) {
    return this.agentsService.findOne(id, (req.user as any).id);
  }

  @Put(':id')
  update(@Param('id') id: string, @Req() req: Request, @Body() dto: UpdateAgentDto) {
    return this.agentsService.update(id, (req.user as any).id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string, @Req() req: Request) {
    return this.agentsService.remove(id, (req.user as any).id);
  }
}
