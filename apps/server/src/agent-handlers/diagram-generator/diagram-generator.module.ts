import { Module } from '@nestjs/common';
import { TasksModule } from '../../tasks/tasks.module';
import { DiagramGeneratorHandler } from './diagram-generator.handler';
import { DiagramPlannerHandler } from './diagram-planner/diagram-planner.handler';
import { DiagramPlannerService } from './diagram-planner/diagram-planner.service';
import { DiagramPlannerStep } from './diagram-planner/diagram-planner.step';
import { DiagramRendererHandler } from './diagram-renderer/diagram-renderer.handler';
import { DiagramRendererStep } from './diagram-renderer/diagram-renderer.step';
import { DiagramSduiService } from './diagram-renderer/diagram-sdui.service';
import { DiagramReviewerHandler } from './diagram-reviewer/diagram-reviewer.handler';
import { DiagramReviewerService } from './diagram-reviewer/diagram-reviewer.service';
import { DiagramReviewerStep } from './diagram-reviewer/diagram-reviewer.step';
import { IntentAnalyzerHandler } from './intent-analyzer/intent-analyzer.handler';
import { IntentAnalyzerService } from './intent-analyzer/intent-analyzer.service';
import { IntentAnalyzerStep } from './intent-analyzer/intent-analyzer.step';
import { MermaidGeneratorHandler } from './mermaid-generator/mermaid-generator.handler';
import { MermaidGeneratorService } from './mermaid-generator/mermaid-generator.service';
import { MermaidGeneratorStep } from './mermaid-generator/mermaid-generator.step';

@Module({
  imports: [TasksModule],
  providers: [
    // Services
    IntentAnalyzerService,
    DiagramPlannerService,
    MermaidGeneratorService,
    DiagramReviewerService,
    DiagramSduiService,

    // Handlers
    DiagramGeneratorHandler,
    IntentAnalyzerHandler,
    DiagramPlannerHandler,
    MermaidGeneratorHandler,
    DiagramReviewerHandler,
    DiagramRendererHandler,

    // Steps
    IntentAnalyzerStep,
    DiagramPlannerStep,
    MermaidGeneratorStep,
    DiagramReviewerStep,
    DiagramRendererStep,
  ],
  exports: [
    DiagramGeneratorHandler,
    IntentAnalyzerHandler,
    DiagramPlannerHandler,
    MermaidGeneratorHandler,
    DiagramReviewerHandler,
    DiagramRendererHandler,
    IntentAnalyzerStep,
    DiagramPlannerStep,
    MermaidGeneratorStep,
    DiagramReviewerStep,
    DiagramRendererStep,
  ],
})
export class DiagramGeneratorModule {}
