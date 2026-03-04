import { Injectable, Logger } from '@nestjs/common';
import { LlmService } from '../../../llm/llm.service';
import type { CoverageReport, ParsedTestRequirements, TestSuite } from '../types/test-case.types';
import { buildCoverageAnalyzerMessages } from './coverage-analyzer.prompt';

@Injectable()
export class CoverageAnalyzerService {
  private readonly logger = new Logger(CoverageAnalyzerService.name);

  constructor(private llm: LlmService) {}

  async analyze(
    requirements: ParsedTestRequirements,
    testSuite: TestSuite
  ): Promise<CoverageReport> {
    const config = this.llm.resolveStepConfig('coverage-analyzer');
    const input = JSON.stringify({ requirements, testSuite }, null, 2);
    const messages = buildCoverageAnalyzerMessages(input);

    this.logger.log(`Analyzing coverage with ${config.provider}/${config.model}`);

    const report = await this.llm.chatJson<CoverageReport>(messages, {
      provider: config.provider,
      model: config.model,
      temperature: 0.3,
      maxTokens: 4096,
    });

    this.logger.log(
      `Coverage analysis: ${report.overallCoverage}% overall, ${report.gaps.length} gaps identified`
    );

    return report;
  }
}
