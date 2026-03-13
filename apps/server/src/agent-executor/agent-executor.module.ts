import type { DynamicModule, Type } from '@nestjs/common';
import { Module } from '@nestjs/common';
import { AgentsModule } from '../agents/agents.module';
import { OutputAgentModule } from '../output-agent/output-agent.module';
import { TasksModule } from '../tasks/tasks.module';
import { AgentExecutorController } from './agent-executor.controller';
import { AgentExecutorService } from './agent-executor.service';
import { AGENT_HANDLERS, type AgentHandler } from './agent-handler.interface';

@Module({})
// biome-ignore lint/complexity/noStaticOnlyClass: NestJS dynamic module pattern requires a class
export class AgentExecutorModule {
  static forRoot(handlerModules: Type[], handlerClasses: Type<AgentHandler>[]): DynamicModule {
    return {
      module: AgentExecutorModule,
      imports: [TasksModule, OutputAgentModule, AgentsModule, ...handlerModules],
      controllers: [AgentExecutorController],
      providers: [
        {
          provide: AGENT_HANDLERS,
          useFactory: (...handlers: AgentHandler[]) => handlers,
          inject: handlerClasses,
        },
        AgentExecutorService,
      ],
      exports: [AgentExecutorService],
    };
  }
}
