import { Injectable, Logger } from '@nestjs/common';
import { AggregatorService } from './aggregator/aggregator.service';
import type { AggregationStrategyType } from './aggregator/strategies/strategy.interface';
import { OutputRendererService } from './output-renderer/output-renderer.service';
import { PostProcessorService } from './post-processor/post-processor.service';
import { CompositeProcessor } from './processors/composite.processor';
import { DataProcessor } from './processors/data.processor';
import { DocumentProcessor } from './processors/document.processor';
import { FileProcessor } from './processors/file.processor';
import type { OutputProcessor } from './processors/processor.interface';
import { TextProcessor } from './processors/text.processor';
import type { HandlerResult, OutputType } from './types';

@Injectable()
export class OutputAgentService {
  private readonly logger = new Logger(OutputAgentService.name);
  private readonly processors: Map<OutputType, OutputProcessor>;

  constructor(
    private readonly postProcessor: PostProcessorService,
    private readonly outputRenderer: OutputRendererService,
    private readonly aggregator: AggregatorService,
    textProcessor: TextProcessor,
    fileProcessor: FileProcessor,
    documentProcessor: DocumentProcessor,
    dataProcessor: DataProcessor,
    compositeProcessor: CompositeProcessor
  ) {
    this.processors = new Map<OutputType, OutputProcessor>([
      ['text', textProcessor],
      ['file', fileProcessor],
      ['document', documentProcessor],
      ['data', dataProcessor],
      ['composite', compositeProcessor],
    ]);
  }

  async process(taskId: string, result: HandlerResult): Promise<void> {
    const processed = await this.postProcessor.run(result);

    if (processed.renderAs) {
      const rendered = await this.outputRenderer.render(processed);
      const sanitized = this.outputRenderer.sanitizeHtmlInResult(rendered);
      await this.processResult(taskId, sanitized);
      return;
    }

    await this.processResult(taskId, processed);
  }

  async processAggregated(
    taskId: string,
    results: HandlerResult[],
    strategy: AggregationStrategyType
  ): Promise<void> {
    const aggregated = await this.aggregator.aggregate(results, strategy);
    await this.process(taskId, aggregated);
  }

  private async processResult(taskId: string, result: HandlerResult): Promise<void> {
    const processor = this.processors.get(result.type);
    if (!processor) {
      this.logger.error(`No processor found for output type "${result.type}"`);
      return;
    }
    await processor.process(taskId, result);
  }
}
