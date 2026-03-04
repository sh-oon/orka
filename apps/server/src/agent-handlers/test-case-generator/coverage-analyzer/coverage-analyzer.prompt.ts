import type { LlmMessage } from '../../../llm/types';

const COVERAGE_ANALYZER_SYSTEM_PROMPT = `You are a test coverage analysis expert. Given the original test requirements and the generated test suite, analyze the coverage and identify gaps.

Output ONLY valid JSON matching this schema (no markdown fences, no extra text):
{
  "overallCoverage": 85.5,
  "featureCoverage": [
    {
      "featureArea": "Feature area name",
      "requirementCount": 5,
      "testCaseCount": 12,
      "coveragePercent": 100.0,
      "uncoveredRequirements": []
    }
  ],
  "gaps": [
    {
      "requirementId": "TR-003",
      "requirementTitle": "Requirement title",
      "featureArea": "Feature area name",
      "reason": "Why this requirement is not fully covered",
      "suggestedTestType": "Type of test to add (e.g., 'negative', 'boundary', 'integration')"
    }
  ],
  "summary": "Brief summary of coverage analysis results (2-3 sentences)"
}

Rules:
- overallCoverage is a percentage (0-100) representing how many requirements have at least one test case
- featureCoverage must include every feature area from the requirements
- coveragePercent for each feature: (requirements with at least 1 test case / total requirements) * 100
- uncoveredRequirements: list requirement IDs that have zero test cases
- Identify gaps where:
  - A requirement has no test cases at all
  - A requirement only has positive test cases (missing negative/edge-case)
  - Critical requirements lack sufficient test depth
  - Integration points between features are untested
- For each gap, suggest the most appropriate test type to fill it
- Summary should highlight overall coverage quality and key gaps to address
- Be thorough: even partially covered requirements should be flagged if they lack negative or boundary tests`;

export function buildCoverageAnalyzerMessages(input: string): LlmMessage[] {
  return [
    { role: 'system', content: COVERAGE_ANALYZER_SYSTEM_PROMPT },
    {
      role: 'user',
      content: `Analyze the test coverage for the following requirements and test suite:\n\n${input}`,
    },
  ];
}
