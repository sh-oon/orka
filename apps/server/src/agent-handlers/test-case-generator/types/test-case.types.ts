// ─── Requirement Parser output ──────────────────────────────────────────────

export interface TestRequirement {
  id: string;
  title: string;
  description: string;
  featureArea: string;
  priority: 'critical' | 'high' | 'medium' | 'low';
  acceptanceCriteria: string[];
}

export interface ParsedTestRequirements {
  projectName: string;
  requirements: TestRequirement[];
  featureAreas: string[];
  summary: string;
}

// ─── Scenario Designer output ───────────────────────────────────────────────

export interface TestScenario {
  id: string;
  requirementId: string;
  title: string;
  description: string;
  type: 'positive' | 'negative' | 'edge-case' | 'boundary';
  preconditions: string[];
  expectedOutcome: string;
}

export interface TestScenarioTree {
  projectName: string;
  featureGroups: {
    featureArea: string;
    scenarios: TestScenario[];
  }[];
  summary: string;
}

// ─── Test Case Writer output ────────────────────────────────────────────────

export interface TestStep {
  stepNumber: number;
  action: string;
  expectedResult: string;
  testData?: string;
}

export interface TestCase {
  id: string;
  scenarioId: string;
  title: string;
  preconditions: string[];
  steps: TestStep[];
  priority: 'critical' | 'high' | 'medium' | 'low';
  severity: 'blocker' | 'critical' | 'major' | 'minor' | 'trivial';
  category: 'functional' | 'integration' | 'regression' | 'smoke' | 'performance';
  tags: string[];
}

export interface TestSuite {
  projectName: string;
  suites: {
    featureArea: string;
    testCases: TestCase[];
  }[];
  summary: string;
}

// ─── Coverage Analyzer output ───────────────────────────────────────────────

export interface FeatureCoverage {
  featureArea: string;
  requirementCount: number;
  testCaseCount: number;
  coveragePercent: number;
  uncoveredRequirements: string[];
}

export interface CoverageGap {
  requirementId: string;
  requirementTitle: string;
  featureArea: string;
  reason: string;
  suggestedTestType: string;
}

export interface CoverageReport {
  overallCoverage: number;
  featureCoverage: FeatureCoverage[];
  gaps: CoverageGap[];
  summary: string;
}
