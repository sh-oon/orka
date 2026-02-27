import { Module } from '@nestjs/common';
import { TasksModule } from '../../tasks/tasks.module';
import { DocGeneratorModule } from '../doc-generator/doc-generator.module';
import { CriticStep } from '../doc-generator/steps/critic.step';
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

@Module({
  imports: [TasksModule, DocGeneratorModule, PrdAnalyzerModule],
  providers: [
    AgentResolverService,
    DelegationService,
    OrchestratorHandler,
    PipelineExecutorService,
    {
      provide: PIPELINE_DEFINITIONS,
      useValue: [DOC_GENERATOR_PIPELINE, PRD_ANALYZER_PIPELINE],
    },
    {
      provide: PIPELINE_STEPS,
      useFactory: (
        webSearch: WebSearchStep,
        planner: PlannerStep,
        writer: WriterStep,
        critic: CriticStep,
        styler: StylerStep,
        documentParser: DocumentParserStep,
        requirementExtractor: RequirementExtractorStep,
        taskDecomposer: TaskDecomposerStep,
        estimator: EstimatorStep,
        csvExporter: CsvExporterStep
      ) => [
        webSearch,
        planner,
        writer,
        critic,
        styler,
        documentParser,
        requirementExtractor,
        taskDecomposer,
        estimator,
        csvExporter,
      ],
      inject: [
        WebSearchStep,
        PlannerStep,
        WriterStep,
        CriticStep,
        StylerStep,
        DocumentParserStep,
        RequirementExtractorStep,
        TaskDecomposerStep,
        EstimatorStep,
        CsvExporterStep,
      ],
    },
    PipelineRegistryService,
    PipelinePlannerService,
  ],
  exports: [OrchestratorHandler],
})
export class OrchestratorModule {}
