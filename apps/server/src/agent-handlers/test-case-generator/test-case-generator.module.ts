import { Module } from '@nestjs/common';
import { TasksModule } from '../../tasks/tasks.module';
import { CoverageAnalyzerHandler } from './coverage-analyzer/coverage-analyzer.handler';
import { CoverageAnalyzerService } from './coverage-analyzer/coverage-analyzer.service';
import { CoverageAnalyzerStep } from './coverage-analyzer/coverage-analyzer.step';
import { RequirementParserHandler } from './requirement-parser/requirement-parser.handler';
import { RequirementParserService } from './requirement-parser/requirement-parser.service';
import { RequirementParserStep } from './requirement-parser/requirement-parser.step';
import { ScenarioDesignerHandler } from './scenario-designer/scenario-designer.handler';
import { ScenarioDesignerService } from './scenario-designer/scenario-designer.service';
import { ScenarioDesignerStep } from './scenario-designer/scenario-designer.step';
import { TestCaseGeneratorHandler } from './test-case-generator.handler';
import { TestCaseWriterHandler } from './test-case-writer/test-case-writer.handler';
import { TestCaseWriterService } from './test-case-writer/test-case-writer.service';
import { TestCaseWriterStep } from './test-case-writer/test-case-writer.step';
import { TestReportExporterHandler } from './test-report-exporter/test-report-exporter.handler';
import { TestReportExporterService } from './test-report-exporter/test-report-exporter.service';
import { TestReportExporterStep } from './test-report-exporter/test-report-exporter.step';
import { TestReportSduiService } from './test-report-exporter/test-report-sdui.service';

@Module({
  imports: [TasksModule],
  providers: [
    // Services
    RequirementParserService,
    ScenarioDesignerService,
    TestCaseWriterService,
    CoverageAnalyzerService,
    TestReportExporterService,
    TestReportSduiService,

    // Handlers
    TestCaseGeneratorHandler,
    RequirementParserHandler,
    ScenarioDesignerHandler,
    TestCaseWriterHandler,
    CoverageAnalyzerHandler,
    TestReportExporterHandler,

    // Steps
    RequirementParserStep,
    ScenarioDesignerStep,
    TestCaseWriterStep,
    CoverageAnalyzerStep,
    TestReportExporterStep,
  ],
  exports: [
    TestCaseGeneratorHandler,
    RequirementParserHandler,
    ScenarioDesignerHandler,
    TestCaseWriterHandler,
    CoverageAnalyzerHandler,
    TestReportExporterHandler,
    RequirementParserStep,
    ScenarioDesignerStep,
    TestCaseWriterStep,
    CoverageAnalyzerStep,
    TestReportExporterStep,
  ],
})
export class TestCaseGeneratorModule {}
