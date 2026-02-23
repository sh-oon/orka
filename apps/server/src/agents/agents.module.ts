import { Module } from '@nestjs/common';
import { AgentsController } from './agents.controller';
import { AgentsService } from './agents.service';
import { ApiKeysController } from './api-keys.controller';
import { ApiKeysService } from './api-keys.service';

@Module({
  controllers: [AgentsController, ApiKeysController],
  providers: [AgentsService, ApiKeysService],
  exports: [AgentsService, ApiKeysService],
})
export class AgentsModule {}
