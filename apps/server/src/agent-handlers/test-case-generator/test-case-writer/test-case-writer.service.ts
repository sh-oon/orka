import { Injectable, Logger } from '@nestjs/common';
import { LlmService } from '../../../llm/llm.service';
import type { TestScenarioTree, TestSuite } from '../types/test-case.types';
import { buildTestCaseWriterMessages } from './test-case-writer.prompt';

@Injectable()
export class TestCaseWriterService {
  private readonly logger = new Logger(TestCaseWriterService.name);

  constructor(private llm: LlmService) {}

  async write(scenarioTree: TestScenarioTree): Promise<TestSuite> {
    const config = this.llm.resolveStepConfig('test-case-writer');
    const messages = buildTestCaseWriterMessages(JSON.stringify(scenarioTree, null, 2));

    this.logger.log(`Writing test cases with ${config.provider}/${config.model}`);

    const testSuite = await this.llm.chatJson<TestSuite>(messages, {
      provider: config.provider,
      model: config.model,
      temperature: 0.3,
      maxTokens: 4096,
    });

    const totalTestCases = testSuite.suites.reduce((sum, suite) => sum + suite.testCases.length, 0);

    this.logger.log(
      `Test cases written: ${totalTestCases} cases across ${testSuite.suites.length} suites`
    );

    return testSuite;
  }
}
