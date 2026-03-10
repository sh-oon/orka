import { Injectable } from '@nestjs/common';
import type { SDUIComponent, SDUIScreen } from '@orka/types';
import {
  alert,
  badge,
  body,
  card,
  heading,
  hstack,
  list,
  resetIdCounter,
  section,
  stat,
  table,
  vstack,
} from '../../shared/sdui-helpers';
import type { CoverageReport, TestCase, TestSuite } from '../types/test-case.types';

@Injectable()
export class TestReportSduiService {
  buildReportScreen(testSuite: TestSuite, coverageReport: CoverageReport): SDUIScreen {
    resetIdCounter();

    const totalTestCases = testSuite.suites.reduce((sum, suite) => sum + suite.testCases.length, 0);

    const criticalCount = testSuite.suites.reduce(
      (sum, suite) => sum + suite.testCases.filter((tc) => tc.priority === 'critical').length,
      0
    );

    const children: SDUIComponent[] = [
      heading(`${testSuite.projectName} — 테스트 케이스 리포트`, 1),
      hstack(
        [
          stat('총 테스트', String(totalTestCases)),
          stat('커버리지', `${coverageReport.overallCoverage}%`),
          stat('갭', String(coverageReport.gaps.length)),
          stat('Critical', String(criticalCount)),
        ],
        4
      ),
    ];

    if (coverageReport.gaps.length > 0) {
      const gapSummary = coverageReport.gaps
        .map((g) => `${g.requirementId}: ${g.reason}`)
        .join(', ');
      children.push(
        alert(
          `${coverageReport.gaps.length}개 커버리지 갭 발견: ${gapSummary}`,
          'warning',
          '커버리지 갭 경고'
        )
      );
    }

    for (const suite of testSuite.suites) {
      children.push(this.buildFeatureSection(suite.featureArea, suite.testCases));
    }

    return {
      id: `test-report-${testSuite.projectName.toLowerCase().replace(/\s+/g, '-')}`,
      title: `${testSuite.projectName} — 테스트 케이스 리포트`,
      root: vstack(children, 6),
    };
  }

  private buildFeatureSection(featureArea: string, testCases: TestCase[]): SDUIComponent {
    const sectionChildren: SDUIComponent[] = [];

    for (const testCase of testCases) {
      sectionChildren.push(this.buildTestCaseCard(testCase));
    }

    return section(featureArea, sectionChildren, true);
  }

  private buildTestCaseCard(testCase: TestCase): SDUIComponent {
    const badges: SDUIComponent[] = [
      badge(testCase.priority, this.priorityVariant(testCase.priority)),
      badge(testCase.severity, this.severityVariant(testCase.severity)),
      badge(testCase.category, 'default'),
    ];

    for (const tag of testCase.tags) {
      badges.push(badge(tag, 'info'));
    }

    const cardChildren: SDUIComponent[] = [
      hstack(badges, 2),
      body(`${testCase.id} | 시나리오: ${testCase.scenarioId}`),
    ];

    if (testCase.preconditions.length > 0) {
      const preconditionItems = testCase.preconditions.map((pc, idx) => ({
        id: `pre-${testCase.id}-${idx}`,
        title: pc,
      }));
      cardChildren.push(list(preconditionItems));
    }

    const stepColumns = [
      { key: 'step', header: '#', width: '50px' },
      { key: 'action', header: '액션' },
      { key: 'expected', header: '기대 결과' },
      { key: 'data', header: '테스트 데이터', width: '150px' },
    ];

    const stepRows = testCase.steps.map((s) => ({
      step: String(s.stepNumber),
      action: s.action,
      expected: s.expectedResult,
      data: s.testData ?? '-',
    }));

    cardChildren.push(table(stepColumns, stepRows, '테스트 스텝이 없습니다'));

    return card(testCase.title, cardChildren);
  }

  private priorityVariant(
    priority: TestCase['priority']
  ): 'error' | 'warning' | 'info' | 'default' {
    switch (priority) {
      case 'critical':
        return 'error';
      case 'high':
        return 'warning';
      case 'medium':
        return 'info';
      case 'low':
        return 'default';
    }
  }

  private severityVariant(
    severity: TestCase['severity']
  ): 'error' | 'warning' | 'info' | 'default' {
    switch (severity) {
      case 'blocker':
      case 'critical':
        return 'error';
      case 'major':
        return 'warning';
      case 'minor':
        return 'info';
      case 'trivial':
        return 'default';
    }
  }
}
