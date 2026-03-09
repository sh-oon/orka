import { Module } from '@nestjs/common';
import { TasksModule } from '../tasks/tasks.module';
import { AggregatorService } from './aggregator/aggregator.service';
import { MergeStrategy } from './aggregator/strategies/merge.strategy';
import { SelectStrategy } from './aggregator/strategies/select.strategy';
import { OutputAgentService } from './output-agent.service';
import { HtmlSanitizerService } from './output-renderer/html-sanitizer.service';
import { OutputRendererService } from './output-renderer/output-renderer.service';
import { PostProcessorService } from './post-processor/post-processor.service';
import { EnrichStep } from './post-processor/steps/enrich.step';
import { FormatStep } from './post-processor/steps/format.step';
import { SanitizeStep } from './post-processor/steps/sanitize.step';
import { POST_PROCESS_STEPS } from './post-processor/steps/step.interface';
import { CompositeProcessor } from './processors/composite.processor';
import { DataProcessor } from './processors/data.processor';
import { DocumentProcessor } from './processors/document.processor';
import { FileProcessor } from './processors/file.processor';
import { TextProcessor } from './processors/text.processor';
import { SDUIConverterService } from './sdui-converter/sdui-converter.service';

@Module({
  imports: [TasksModule],
  providers: [
    // Main service
    OutputAgentService,

    // Processors
    TextProcessor,
    FileProcessor,
    DocumentProcessor,
    DataProcessor,
    CompositeProcessor,

    // SDUI Converter
    SDUIConverterService,

    // Post-processor pipeline
    FormatStep,
    SanitizeStep,
    EnrichStep,
    {
      provide: POST_PROCESS_STEPS,
      useFactory: (format: FormatStep, sanitize: SanitizeStep, enrich: EnrichStep) => [
        format,
        sanitize,
        enrich,
      ],
      inject: [FormatStep, SanitizeStep, EnrichStep],
    },
    PostProcessorService,

    // Output renderer (Phase 2에서 확장)
    HtmlSanitizerService,
    OutputRendererService,

    // Aggregator
    MergeStrategy,
    SelectStrategy,
    AggregatorService,
  ],
  exports: [OutputAgentService],
})
export class OutputAgentModule {}
