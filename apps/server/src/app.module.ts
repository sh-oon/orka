import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';
import { A2AModule } from './a2a/a2a.module';
import { AgentsModule } from './agents/agents.module';
import { AuthModule } from './auth/auth.module';
import { CryptoModule } from './crypto/crypto.module';
import { DatabaseModule } from './database/database.module';
import { ExportModule } from './export/export.module';
import { FileUploadModule } from './file-upload/file-upload.module';
import { LlmModule } from './llm/llm.module';
import { PlansModule } from './plans/plans.module';
import { RedisModule } from './redis/redis.module';
import { SDUIModule } from './sdui/sdui.module';
import { SessionsModule } from './sessions/sessions.module';
import { TasksModule } from './tasks/tasks.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ThrottlerModule.forRoot([{ ttl: 60000, limit: 10 }]),
    CryptoModule,
    DatabaseModule,
    RedisModule,
    LlmModule,
    FileUploadModule,
    AuthModule,
    AgentsModule,
    TasksModule,
    SessionsModule,
    A2AModule,
    SDUIModule,
    PlansModule,
    ExportModule,
  ],
})
export class AppModule {}
