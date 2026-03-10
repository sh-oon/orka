import { Module } from '@nestjs/common';
import { TasksModule } from '../../tasks/tasks.module';
import { WebSearchModule } from '../web-search/web-search.module';
import { DocGeneratorHandler } from './doc-generator.handler';
import { CriticService } from './services/critic.service';
import { PlannerService } from './services/planner.service';
import { StylerService } from './services/styler.service';
import { WriterService } from './services/writer.service';
import { CriticStep } from './steps/critic.step';
import { PlannerStep } from './steps/planner.step';
import { StylerStep } from './steps/styler.step';
import { WebSearchStep } from './steps/web-search.step';
import { WriterStep } from './steps/writer.step';

@Module({
  imports: [WebSearchModule, TasksModule],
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
  ],
  exports: [DocGeneratorHandler, WebSearchStep, PlannerStep, WriterStep, CriticStep, StylerStep],
})
export class DocGeneratorModule {}
