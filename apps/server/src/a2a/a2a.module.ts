import { Module } from '@nestjs/common';
import { AgentsModule } from '../agents/agents.module';
import { TasksModule } from '../tasks/tasks.module';
import { A2AController } from './a2a.controller';
import { A2AService } from './a2a.service';
import { AgentCardController } from './agent-card.controller';

@Module({
  imports: [AgentsModule, TasksModule],
  controllers: [A2AController, AgentCardController],
  providers: [A2AService],
})
export class A2AModule {}
