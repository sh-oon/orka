import { Injectable, Logger } from '@nestjs/common';
import type { TestCase, TestSuite } from '../types/test-case.types';

const CSV_HEADER =
  'Test ID,Title,Feature,Priority,Severity,Category,Preconditions,Steps,Expected Result';

@Injectable()
export class TestReportExporterService {
  private readonly logger = new Logger(TestReportExporterService.name);

  export(testSuite: TestSuite): string {
    const rows: string[] = [CSV_HEADER];

    for (const suite of testSuite.suites) {
      for (const testCase of suite.testCases) {
        rows.push(this.buildCsvRow(testCase, suite.featureArea));
      }
    }

    this.logger.log(`CSV exported: ${rows.length - 1} rows`);
    return rows.join('\n');
  }

  private buildCsvRow(testCase: TestCase, featureArea: string): string {
    const preconditions = testCase.preconditions.join('; ');
    const steps = testCase.steps.map((s) => `${s.stepNumber}. ${s.action}`).join('; ');
    const expectedResults = testCase.steps
      .map((s) => `${s.stepNumber}. ${s.expectedResult}`)
      .join('; ');

    const fields = [
      this.escapeCsv(testCase.id),
      this.escapeCsv(testCase.title),
      this.escapeCsv(featureArea),
      this.escapeCsv(testCase.priority),
      this.escapeCsv(testCase.severity),
      this.escapeCsv(testCase.category),
      this.escapeCsv(preconditions),
      this.escapeCsv(steps),
      this.escapeCsv(expectedResults),
    ];

    return fields.join(',');
  }

  private escapeCsv(value: string): string {
    if (value.includes(',') || value.includes('"') || value.includes('\n')) {
      return `"${value.replace(/"/g, '""')}"`;
    }
    return value;
  }
}
