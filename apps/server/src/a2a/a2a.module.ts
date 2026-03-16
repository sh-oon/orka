import { Module } from '@nestjs/common';
import { AgentExecutorModule } from '../agent-executor/agent-executor.module';
import { ApiDocGeneratorHandler } from '../agent-handlers/api-doc-generator/api-doc-generator.handler';
import { ApiDocGeneratorModule } from '../agent-handlers/api-doc-generator/api-doc-generator.module';
import { ApiDocRendererHandler } from '../agent-handlers/api-doc-generator/api-doc-renderer/api-doc-renderer.handler';
import { DocReviewerHandler } from '../agent-handlers/api-doc-generator/doc-reviewer/doc-reviewer.handler';
import { EndpointDocumenterHandler } from '../agent-handlers/api-doc-generator/endpoint-documenter/endpoint-documenter.handler';
import { ExampleGeneratorHandler } from '../agent-handlers/api-doc-generator/example-generator/example-generator.handler';
import { SpecParserHandler } from '../agent-handlers/api-doc-generator/spec-parser/spec-parser.handler';
import { DiagramGeneratorHandler } from '../agent-handlers/diagram-generator/diagram-generator.handler';
import { DiagramGeneratorModule } from '../agent-handlers/diagram-generator/diagram-generator.module';
import { DiagramPlannerHandler } from '../agent-handlers/diagram-generator/diagram-planner/diagram-planner.handler';
import { DiagramRendererHandler } from '../agent-handlers/diagram-generator/diagram-renderer/diagram-renderer.handler';
import { DiagramReviewerHandler } from '../agent-handlers/diagram-generator/diagram-reviewer/diagram-reviewer.handler';
import { IntentAnalyzerHandler } from '../agent-handlers/diagram-generator/intent-analyzer/intent-analyzer.handler';
import { MermaidGeneratorHandler } from '../agent-handlers/diagram-generator/mermaid-generator/mermaid-generator.handler';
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
import { BacklogParserHandler } from '../agent-handlers/sprint-planner/backlog-parser/backlog-parser.handler';
import { DependencyAnalyzerHandler } from '../agent-handlers/sprint-planner/dependency-analyzer/dependency-analyzer.handler';
import { RiskAssessorHandler } from '../agent-handlers/sprint-planner/risk-assessor/risk-assessor.handler';
import { SprintAllocatorHandler } from '../agent-handlers/sprint-planner/sprint-allocator/sprint-allocator.handler';
import { SprintPlannerHandler } from '../agent-handlers/sprint-planner/sprint-planner.handler';
import { SprintPlannerModule } from '../agent-handlers/sprint-planner/sprint-planner.module';
import { SprintReportRendererHandler } from '../agent-handlers/sprint-planner/sprint-report-renderer/sprint-report-renderer.handler';
import { CoverageAnalyzerHandler } from '../agent-handlers/test-case-generator/coverage-analyzer/coverage-analyzer.handler';
import { RequirementParserHandler } from '../agent-handlers/test-case-generator/requirement-parser/requirement-parser.handler';
import { ScenarioDesignerHandler } from '../agent-handlers/test-case-generator/scenario-designer/scenario-designer.handler';
import { TestCaseGeneratorHandler } from '../agent-handlers/test-case-generator/test-case-generator.handler';
import { TestCaseGeneratorModule } from '../agent-handlers/test-case-generator/test-case-generator.module';
import { TestCaseWriterHandler } from '../agent-handlers/test-case-generator/test-case-writer/test-case-writer.handler';
import { TestReportExporterHandler } from '../agent-handlers/test-case-generator/test-report-exporter/test-report-exporter.handler';
import { WebSearchHandler } from '../agent-handlers/web-search/web-search.handler';
import { WebSearchModule } from '../agent-handlers/web-search/web-search.module';
import { AgentsModule } from '../agents/agents.module';
import { AuthModule } from '../auth/auth.module';
import { PlansModule } from '../plans/plans.module';
import { SessionsModule } from '../sessions/sessions.module';
import { TasksModule } from '../tasks/tasks.module';
import { A2AController } from './a2a.controller';
import { A2AService } from './a2a.service';
import { AgentCardController } from './agent-card.controller';
import { ConversationController } from './conversation.controller';

@Module({
  imports: [
    AgentsModule,
    TasksModule,
    SessionsModule,
    AuthModule,
    PlansModule,
    AgentExecutorModule.forRoot(
      [
        DocGeneratorModule,
        OrchestratorModule,
        WebSearchModule,
        GeneralChatModule,
        PrdAnalyzerModule,
        TestCaseGeneratorModule,
        SprintPlannerModule,
        ApiDocGeneratorModule,
        DiagramGeneratorModule,
      ],
      [
        // Existing handlers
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
        // Test Case Generator handlers
        TestCaseGeneratorHandler,
        RequirementParserHandler,
        ScenarioDesignerHandler,
        TestCaseWriterHandler,
        CoverageAnalyzerHandler,
        TestReportExporterHandler,
        // Sprint Planner handlers
        SprintPlannerHandler,
        BacklogParserHandler,
        DependencyAnalyzerHandler,
        SprintAllocatorHandler,
        RiskAssessorHandler,
        SprintReportRendererHandler,
        // API Doc Generator handlers
        ApiDocGeneratorHandler,
        SpecParserHandler,
        EndpointDocumenterHandler,
        ExampleGeneratorHandler,
        DocReviewerHandler,
        ApiDocRendererHandler,
        // Diagram Generator handlers
        DiagramGeneratorHandler,
        IntentAnalyzerHandler,
        DiagramPlannerHandler,
        MermaidGeneratorHandler,
        DiagramReviewerHandler,
        DiagramRendererHandler,
      ]
    ),
  ],
  controllers: [A2AController, AgentCardController, ConversationController],
  providers: [A2AService],
})
export class A2AModule {}
