import { Module } from '@nestjs/common';
import { OutputAgentModule } from '../../output-agent/output-agent.module';
import { TasksModule } from '../../tasks/tasks.module';
import { WebSearchModule } from '../web-search/web-search.module';
import { DocGeneratorHandler } from './doc-generator.handler';
import { CriticService } from './services/critic.service';
import { PlannerService } from './services/planner.service';
import { StylerService } from './services/styler.service';
import { WriterService } from './services/writer.service';
import { CriticStep } from './steps/critic.step';
import { OutputFormatterStep } from './steps/output-formatter.step';
import { PlannerStep } from './steps/planner.step';
import { StylerStep } from './steps/styler.step';
import { WebSearchStep } from './steps/web-search.step';
import { WriterStep } from './steps/writer.step';

@Module({
  imports: [WebSearchModule, TasksModule, OutputAgentModule],
  providers: [
    PlannerService,
    WriterService,
    StylerService,
    CriticService,
    DocGeneratorHandler,
    WebSearchStep,
    PlannerStep,
    WriterStep,
    CriticStep,
    StylerStep,
    OutputFormatterStep,
  ],
  exports: [
    DocGeneratorHandler,
    WebSearchStep,
    PlannerStep,
    WriterStep,
    CriticStep,
    StylerStep,
    OutputFormatterStep,
  ],
})
export class DocGeneratorModule {}
