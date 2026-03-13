import { Module } from '@nestjs/common';
import { AgentsModule } from '../../agents/agents.module';
import { TasksModule } from '../../tasks/tasks.module';
import { ApiDocGeneratorModule } from '../api-doc-generator/api-doc-generator.module';
import { ApiDocRendererStep } from '../api-doc-generator/api-doc-renderer/api-doc-renderer.step';
import { DocReviewerStep } from '../api-doc-generator/doc-reviewer/doc-reviewer.step';
import { EndpointDocumenterStep } from '../api-doc-generator/endpoint-documenter/endpoint-documenter.step';
import { ExampleGeneratorStep } from '../api-doc-generator/example-generator/example-generator.step';
import { SpecParserStep } from '../api-doc-generator/spec-parser/spec-parser.step';
import { DiagramGeneratorModule } from '../diagram-generator/diagram-generator.module';
import { DiagramPlannerStep } from '../diagram-generator/diagram-planner/diagram-planner.step';
import { DiagramRendererStep } from '../diagram-generator/diagram-renderer/diagram-renderer.step';
import { DiagramReviewerStep } from '../diagram-generator/diagram-reviewer/diagram-reviewer.step';
import { IntentAnalyzerStep } from '../diagram-generator/intent-analyzer/intent-analyzer.step';
import { MermaidGeneratorStep } from '../diagram-generator/mermaid-generator/mermaid-generator.step';
import { DocGeneratorModule } from '../doc-generator/doc-generator.module';
import { CriticStep } from '../doc-generator/steps/critic.step';
import { OutputFormatterStep } from '../doc-generator/steps/output-formatter.step';
import { PlannerStep } from '../doc-generator/steps/planner.step';
import { StylerStep } from '../doc-generator/steps/styler.step';
import { WebSearchStep } from '../doc-generator/steps/web-search.step';
import { WriterStep } from '../doc-generator/steps/writer.step';
import { CsvExporterStep } from '../prd-analyzer/csv-exporter/csv-exporter.step';
import { DocumentParserStep } from '../prd-analyzer/document-parser/document-parser.step';
import { EstimatorStep } from '../prd-analyzer/estimator/estimator.step';
import { PrdAnalyzerModule } from '../prd-analyzer/prd-analyzer.module';
import { RequirementExtractorStep } from '../prd-analyzer/requirement-extractor/requirement-extractor.step';
import { TaskDecomposerStep } from '../prd-analyzer/task-decomposer/task-decomposer.step';
import { BacklogParserStep } from '../sprint-planner/backlog-parser/backlog-parser.step';
import { DependencyAnalyzerStep } from '../sprint-planner/dependency-analyzer/dependency-analyzer.step';
import { RiskAssessorStep } from '../sprint-planner/risk-assessor/risk-assessor.step';
import { SprintAllocatorStep } from '../sprint-planner/sprint-allocator/sprint-allocator.step';
import { SprintPlannerModule } from '../sprint-planner/sprint-planner.module';
import { SprintReportRendererStep } from '../sprint-planner/sprint-report-renderer/sprint-report-renderer.step';
import { CoverageAnalyzerStep } from '../test-case-generator/coverage-analyzer/coverage-analyzer.step';
import { RequirementParserStep } from '../test-case-generator/requirement-parser/requirement-parser.step';
import { ScenarioDesignerStep } from '../test-case-generator/scenario-designer/scenario-designer.step';
import { TestCaseGeneratorModule } from '../test-case-generator/test-case-generator.module';
import { TestCaseWriterStep } from '../test-case-generator/test-case-writer/test-case-writer.step';
import { TestReportExporterStep } from '../test-case-generator/test-report-exporter/test-report-exporter.step';
import { AgentResolverService } from './agent-resolver.service';
import { DelegationService } from './delegation.service';
import { OrchestratorHandler } from './orchestrator.handler';
import type { PipelineDefinition } from './pipeline/pipeline.types';
import { PipelineExecutorService } from './pipeline/pipeline-executor.service';
import { PipelinePlannerService } from './pipeline/pipeline-planner.service';
import {
  PIPELINE_DEFINITIONS,
  PIPELINE_STEPS,
  PipelineRegistryService,
} from './pipeline/pipeline-registry.service';

const DOC_GENERATOR_PIPELINE: PipelineDefinition = {
  handlerId: 'doc-generator',
  name: 'Document Generator Pipeline',
  steps: ['web-search', 'planner', 'writer', 'critic', 'styler'],
};

const PRD_ANALYZER_PIPELINE: PipelineDefinition = {
  handlerId: 'prd-analyzer',
  name: 'PRD Analyzer Pipeline',
  steps: [
    'document-parser',
    'requirement-extractor',
    'task-decomposer',
    'estimator',
    'csv-exporter',
  ],
};

const TEST_CASE_GENERATOR_PIPELINE: PipelineDefinition = {
  handlerId: 'test-case-generator',
  name: 'Test Case Generator Pipeline',
  steps: [
    'requirement-parser',
    'scenario-designer',
    'test-case-writer',
    'coverage-analyzer',
    'test-report-exporter',
  ],
};

const SPRINT_PLANNER_PIPELINE: PipelineDefinition = {
  handlerId: 'sprint-planner',
  name: 'Sprint Planner Pipeline',
  steps: [
    'backlog-parser',
    'dependency-analyzer',
    'sprint-allocator',
    'risk-assessor',
    'sprint-report-renderer',
  ],
};

const API_DOC_GENERATOR_PIPELINE: PipelineDefinition = {
  handlerId: 'api-doc-generator',
  name: 'API Doc Generator Pipeline',
  steps: [
    'spec-parser',
    'endpoint-documenter',
    'example-generator',
    'doc-reviewer',
    'api-doc-renderer',
  ],
};

const DIAGRAM_GENERATOR_PIPELINE: PipelineDefinition = {
  handlerId: 'diagram-generator',
  name: 'Diagram Generator Pipeline',
  steps: [
    'intent-analyzer',
    'diagram-planner',
    'mermaid-generator',
    'diagram-reviewer',
    'diagram-renderer',
  ],
};

@Module({
  imports: [
    TasksModule,
    AgentsModule,
    DocGeneratorModule,
    PrdAnalyzerModule,
    TestCaseGeneratorModule,
    SprintPlannerModule,
    ApiDocGeneratorModule,
    DiagramGeneratorModule,
  ],
  providers: [
    AgentResolverService,
    DelegationService,
    OrchestratorHandler,
    PipelineExecutorService,
    {
      provide: PIPELINE_DEFINITIONS,
      useValue: [
        DOC_GENERATOR_PIPELINE,
        PRD_ANALYZER_PIPELINE,
        TEST_CASE_GENERATOR_PIPELINE,
        SPRINT_PLANNER_PIPELINE,
        API_DOC_GENERATOR_PIPELINE,
        DIAGRAM_GENERATOR_PIPELINE,
      ],
    },
    {
      provide: PIPELINE_STEPS,
      useFactory: (
        // doc-generator
        webSearch: WebSearchStep,
        planner: PlannerStep,
        writer: WriterStep,
        critic: CriticStep,
        styler: StylerStep,
        outputFormatter: OutputFormatterStep,
        // prd-analyzer
        documentParser: DocumentParserStep,
        requirementExtractor: RequirementExtractorStep,
        taskDecomposer: TaskDecomposerStep,
        estimator: EstimatorStep,
        csvExporter: CsvExporterStep,
        // test-case-generator
        requirementParser: RequirementParserStep,
        scenarioDesigner: ScenarioDesignerStep,
        testCaseWriter: TestCaseWriterStep,
        coverageAnalyzer: CoverageAnalyzerStep,
        testReportExporter: TestReportExporterStep,
        // sprint-planner
        backlogParser: BacklogParserStep,
        dependencyAnalyzer: DependencyAnalyzerStep,
        sprintAllocator: SprintAllocatorStep,
        riskAssessor: RiskAssessorStep,
        sprintReportRenderer: SprintReportRendererStep,
        // api-doc-generator
        specParser: SpecParserStep,
        endpointDocumenter: EndpointDocumenterStep,
        exampleGenerator: ExampleGeneratorStep,
        docReviewer: DocReviewerStep,
        apiDocRenderer: ApiDocRendererStep,
        // diagram-generator
        intentAnalyzer: IntentAnalyzerStep,
        diagramPlanner: DiagramPlannerStep,
        mermaidGenerator: MermaidGeneratorStep,
        diagramReviewer: DiagramReviewerStep,
        diagramRenderer: DiagramRendererStep
      ) => [
        // doc-generator
        webSearch,
        planner,
        writer,
        critic,
        styler,
        outputFormatter,
        // prd-analyzer
        documentParser,
        requirementExtractor,
        taskDecomposer,
        estimator,
        csvExporter,
        // test-case-generator
        requirementParser,
        scenarioDesigner,
        testCaseWriter,
        coverageAnalyzer,
        testReportExporter,
        // sprint-planner
        backlogParser,
        dependencyAnalyzer,
        sprintAllocator,
        riskAssessor,
        sprintReportRenderer,
        // api-doc-generator
        specParser,
        endpointDocumenter,
        exampleGenerator,
        docReviewer,
        apiDocRenderer,
        // diagram-generator
        intentAnalyzer,
        diagramPlanner,
        mermaidGenerator,
        diagramReviewer,
        diagramRenderer,
      ],
      inject: [
        // doc-generator
        WebSearchStep,
        PlannerStep,
        WriterStep,
        CriticStep,
        StylerStep,
        OutputFormatterStep,
        // prd-analyzer
        DocumentParserStep,
        RequirementExtractorStep,
        TaskDecomposerStep,
        EstimatorStep,
        CsvExporterStep,
        // test-case-generator
        RequirementParserStep,
        ScenarioDesignerStep,
        TestCaseWriterStep,
        CoverageAnalyzerStep,
        TestReportExporterStep,
        // sprint-planner
        BacklogParserStep,
        DependencyAnalyzerStep,
        SprintAllocatorStep,
        RiskAssessorStep,
        SprintReportRendererStep,
        // api-doc-generator
        SpecParserStep,
        EndpointDocumenterStep,
        ExampleGeneratorStep,
        DocReviewerStep,
        ApiDocRendererStep,
        // diagram-generator
        IntentAnalyzerStep,
        DiagramPlannerStep,
        MermaidGeneratorStep,
        DiagramReviewerStep,
        DiagramRendererStep,
      ],
    },
    PipelineRegistryService,
    PipelinePlannerService,
  ],
  exports: [OrchestratorHandler],
})
export class OrchestratorModule {}
