import { Injectable, Logger } from '@nestjs/common';
import { LlmService } from '../../../llm/llm.service';
import type { DependencyGraph, ParsedBacklog } from '../types/sprint.types';
import { buildDependencyAnalyzerMessages } from './dependency-analyzer.prompt';

@Injectable()
export class DependencyAnalyzerService {
  private readonly logger = new Logger(DependencyAnalyzerService.name);

  constructor(private llm: LlmService) {}

  async analyze(backlog: ParsedBacklog): Promise<DependencyGraph> {
    const config = this.llm.resolveStepConfig('dependency-analyzer');
    const messages = buildDependencyAnalyzerMessages(JSON.stringify(backlog, null, 2));

    this.logger.log(`Analyzing dependencies with ${config.provider}/${config.model}`);

    const graph = await this.llm.chatJson<DependencyGraph>(messages, {
      provider: config.provider,
      model: config.model,
      temperature: 0.3,
      maxTokens: 4096,
    });

    this.logger.log(
      `Dependencies analyzed: ${graph.edges.length} edges, ` +
        `${graph.clusters.length} clusters, critical path: ${graph.criticalPath.length} items`
    );

    return graph;
  }
}
