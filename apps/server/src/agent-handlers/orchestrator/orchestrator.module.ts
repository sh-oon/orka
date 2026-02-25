import { Module } from '@nestjs/common';
import { TasksModule } from '../../tasks/tasks.module';
import { DocGeneratorModule } from '../doc-generator/doc-generator.module';
import { CriticStep } from '../doc-generator/steps/critic.step';
import { PlannerStep } from '../doc-generator/steps/planner.step';
import { StylerStep } from '../doc-generator/steps/styler.step';
import { WebSearchStep } from '../doc-generator/steps/web-search.step';
import { WriterStep } from '../doc-generator/steps/writer.step';
import { AgentResolverService } from './agent-resolver.service';
import { DelegationService } from './delegation.service';
import { OrchestratorHandler } from './orchestrator.handler';
import type { PipelineDefinition } from './pipeline/pipeline.types';
import { PipelineExecutorService } from './pipeline/pipeline-executor.service';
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

@Module({
  imports: [TasksModule, DocGeneratorModule],
  providers: [
    AgentResolverService,
    DelegationService,
    OrchestratorHandler,
    PipelineExecutorService,
    {
      provide: PIPELINE_DEFINITIONS,
      useValue: [DOC_GENERATOR_PIPELINE],
    },
    {
      provide: PIPELINE_STEPS,
      useFactory: (
        webSearch: WebSearchStep,
        planner: PlannerStep,
        writer: WriterStep,
        critic: CriticStep,
        styler: StylerStep
      ) => [webSearch, planner, writer, critic, styler],
      inject: [WebSearchStep, PlannerStep, WriterStep, CriticStep, StylerStep],
    },
    PipelineRegistryService,
  ],
  exports: [OrchestratorHandler],
})
export class OrchestratorModule {}
