import { Module } from '@nestjs/common';
import { TasksModule } from '../../tasks/tasks.module';
import { CsvExporterHandler } from './csv-exporter/csv-exporter.handler';
import { CsvExporterService } from './csv-exporter/csv-exporter.service';
import { CsvExporterStep } from './csv-exporter/csv-exporter.step';
import { DocumentParserHandler } from './document-parser/document-parser.handler';
import { DocumentParserService } from './document-parser/document-parser.service';
import { DocumentParserStep } from './document-parser/document-parser.step';
import { EstimatorHandler } from './estimator/estimator.handler';
import { EstimatorService } from './estimator/estimator.service';
import { EstimatorStep } from './estimator/estimator.step';
import { PrdAnalyzerHandler } from './prd-analyzer.handler';
import { RequirementExtractorHandler } from './requirement-extractor/requirement-extractor.handler';
import { RequirementExtractorService } from './requirement-extractor/requirement-extractor.service';
import { RequirementExtractorStep } from './requirement-extractor/requirement-extractor.step';
import { TaskDecomposerHandler } from './task-decomposer/task-decomposer.handler';
import { TaskDecomposerService } from './task-decomposer/task-decomposer.service';
import { TaskDecomposerStep } from './task-decomposer/task-decomposer.step';
import { TaskTreeSduiService } from './task-decomposer/task-tree-sdui.service';

@Module({
  imports: [TasksModule],
  providers: [
    // Services
    DocumentParserService,
    RequirementExtractorService,
    TaskDecomposerService,
    TaskTreeSduiService,
    EstimatorService,
    CsvExporterService,

    // Handlers
    PrdAnalyzerHandler,
    DocumentParserHandler,
    RequirementExtractorHandler,
    TaskDecomposerHandler,
    EstimatorHandler,
    CsvExporterHandler,

    // Steps
    DocumentParserStep,
    RequirementExtractorStep,
    TaskDecomposerStep,
    EstimatorStep,
    CsvExporterStep,
  ],
  exports: [
    PrdAnalyzerHandler,
    DocumentParserHandler,
    RequirementExtractorHandler,
    TaskDecomposerHandler,
    EstimatorHandler,
    CsvExporterHandler,
    DocumentParserStep,
    RequirementExtractorStep,
    TaskDecomposerStep,
    EstimatorStep,
    CsvExporterStep,
  ],
})
export class PrdAnalyzerModule {}
