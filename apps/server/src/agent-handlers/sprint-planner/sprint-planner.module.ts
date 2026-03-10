import { Module } from '@nestjs/common';
import { TasksModule } from '../../tasks/tasks.module';
import { BacklogParserHandler } from './backlog-parser/backlog-parser.handler';
import { BacklogParserService } from './backlog-parser/backlog-parser.service';
import { BacklogParserStep } from './backlog-parser/backlog-parser.step';
import { DependencyAnalyzerHandler } from './dependency-analyzer/dependency-analyzer.handler';
import { DependencyAnalyzerService } from './dependency-analyzer/dependency-analyzer.service';
import { DependencyAnalyzerStep } from './dependency-analyzer/dependency-analyzer.step';
import { RiskAssessorHandler } from './risk-assessor/risk-assessor.handler';
import { RiskAssessorService } from './risk-assessor/risk-assessor.service';
import { RiskAssessorStep } from './risk-assessor/risk-assessor.step';
import { SprintAllocatorHandler } from './sprint-allocator/sprint-allocator.handler';
import { SprintAllocatorService } from './sprint-allocator/sprint-allocator.service';
import { SprintAllocatorStep } from './sprint-allocator/sprint-allocator.step';
import { SprintPlannerHandler } from './sprint-planner.handler';
import { SprintReportRendererHandler } from './sprint-report-renderer/sprint-report-renderer.handler';
import { SprintReportRendererStep } from './sprint-report-renderer/sprint-report-renderer.step';
import { SprintReportSduiService } from './sprint-report-renderer/sprint-report-sdui.service';

@Module({
  imports: [TasksModule],
  providers: [
    // Services
    BacklogParserService,
    DependencyAnalyzerService,
    SprintAllocatorService,
    RiskAssessorService,
    SprintReportSduiService,

    // Handlers
    SprintPlannerHandler,
    BacklogParserHandler,
    DependencyAnalyzerHandler,
    SprintAllocatorHandler,
    RiskAssessorHandler,
    SprintReportRendererHandler,

    // Steps
    BacklogParserStep,
    DependencyAnalyzerStep,
    SprintAllocatorStep,
    RiskAssessorStep,
    SprintReportRendererStep,
  ],
  exports: [
    SprintPlannerHandler,
    BacklogParserHandler,
    DependencyAnalyzerHandler,
    SprintAllocatorHandler,
    RiskAssessorHandler,
    SprintReportRendererHandler,
    BacklogParserStep,
    DependencyAnalyzerStep,
    SprintAllocatorStep,
    RiskAssessorStep,
    SprintReportRendererStep,
  ],
})
export class SprintPlannerModule {}
