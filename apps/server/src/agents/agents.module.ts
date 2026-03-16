import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { AgentCommandService } from './application/agent-command.service';
import { AgentQueryService } from './application/agent-query.service';
import { ApiKeyService } from './application/api-key.service';
import { AGENT_REPOSITORY } from './domain/ports/agent.repository.port';
import { API_KEY_REPOSITORY } from './domain/ports/api-key.repository.port';
import { PrismaAgentRepository } from './infrastructure/prisma-agent.repository';
import { PrismaApiKeyRepository } from './infrastructure/prisma-api-key.repository';
import { AgentsController } from './presentation/agents.controller';
import { ApiKeysController } from './presentation/api-keys.controller';

@Module({
  imports: [CqrsModule],
  controllers: [AgentsController, ApiKeysController],
  providers: [
    AgentQueryService,
    AgentCommandService,
    ApiKeyService,
    { provide: AGENT_REPOSITORY, useClass: PrismaAgentRepository },
    { provide: API_KEY_REPOSITORY, useClass: PrismaApiKeyRepository },
  ],
  exports: [AgentQueryService, AgentCommandService, ApiKeyService],
})
export class AgentsModule {}
