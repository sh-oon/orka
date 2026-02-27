import { Module } from '@nestjs/common';
import { AgentExecutorModule } from '../agent-executor/agent-executor.module';
import { DocGeneratorHandler } from '../agent-handlers/doc-generator/doc-generator.handler';
import { DocGeneratorModule } from '../agent-handlers/doc-generator/doc-generator.module';
import { GeneralChatHandler } from '../agent-handlers/general-chat/general-chat.handler';
import { GeneralChatModule } from '../agent-handlers/general-chat/general-chat.module';
import { OrchestratorHandler } from '../agent-handlers/orchestrator/orchestrator.handler';
import { OrchestratorModule } from '../agent-handlers/orchestrator/orchestrator.module';
import { CsvExporterHandler } from '../agent-handlers/prd-analyzer/csv-exporter/csv-exporter.handler';
import { DocumentParserHandler } from '../agent-handlers/prd-analyzer/document-parser/document-parser.handler';
import { EstimatorHandler } from '../agent-handlers/prd-analyzer/estimator/estimator.handler';
import { PrdAnalyzerHandler } from '../agent-handlers/prd-analyzer/prd-analyzer.handler';
import { PrdAnalyzerModule } from '../agent-handlers/prd-analyzer/prd-analyzer.module';
import { RequirementExtractorHandler } from '../agent-handlers/prd-analyzer/requirement-extractor/requirement-extractor.handler';
import { TaskDecomposerHandler } from '../agent-handlers/prd-analyzer/task-decomposer/task-decomposer.handler';
import { WebSearchHandler } from '../agent-handlers/web-search/web-search.handler';
import { WebSearchModule } from '../agent-handlers/web-search/web-search.module';
import { AgentsModule } from '../agents/agents.module';
import { AuthModule } from '../auth/auth.module';
import { TasksModule } from '../tasks/tasks.module';
import { A2AController } from './a2a.controller';
import { A2AService } from './a2a.service';
import { AgentCardController } from './agent-card.controller';
import { ConversationController } from './conversation.controller';

@Module({
  imports: [
    AgentsModule,
    TasksModule,
    AuthModule,
    AgentExecutorModule.forRoot(
      [
        DocGeneratorModule,
        OrchestratorModule,
        WebSearchModule,
        GeneralChatModule,
        PrdAnalyzerModule,
      ],
      [
        DocGeneratorHandler,
        OrchestratorHandler,
        WebSearchHandler,
        GeneralChatHandler,
        PrdAnalyzerHandler,
        DocumentParserHandler,
        RequirementExtractorHandler,
        TaskDecomposerHandler,
        EstimatorHandler,
        CsvExporterHandler,
      ]
    ),
  ],
  controllers: [A2AController, AgentCardController, ConversationController],
  providers: [A2AService],
})
export class A2AModule {}
