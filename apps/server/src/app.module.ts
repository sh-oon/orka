import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { A2AModule } from './a2a/a2a.module';
import { AgentsModule } from './agents/agents.module';
import { AuthModule } from './auth/auth.module';
import { DatabaseModule } from './database/database.module';
import { RedisModule } from './redis/redis.module';
import { SDUIModule } from './sdui/sdui.module';
import { TasksModule } from './tasks/tasks.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    DatabaseModule,
    RedisModule,
    AuthModule,
    AgentsModule,
    TasksModule,
    A2AModule,
    SDUIModule,
  ],
})
export class AppModule {}
