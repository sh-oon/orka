import type { LlmMessage } from '../../../llm/types';

const TEST_CASE_WRITER_SYSTEM_PROMPT = `You are a test case writing expert. Given test scenarios, write detailed, executable test cases with step-by-step instructions, test data, and expected results.

Output ONLY valid JSON matching this schema (no markdown fences, no extra text):
{
  "projectName": "Project name from scenarios",
  "suites": [
    {
      "featureArea": "Feature area name",
      "testCases": [
        {
          "id": "TC-001",
          "scenarioId": "TS-001",
          "title": "Test case title",
          "preconditions": ["Precondition 1", "Precondition 2"],
          "steps": [
            {
              "stepNumber": 1,
              "action": "Detailed action to perform",
              "expectedResult": "Expected result after the action",
              "testData": "Optional test data for this step"
            }
          ],
          "priority": "critical" | "high" | "medium" | "low",
          "severity": "blocker" | "critical" | "major" | "minor" | "trivial",
          "category": "functional" | "integration" | "regression" | "smoke" | "performance",
          "tags": ["tag1", "tag2"]
        }
      ]
    }
  ],
  "summary": "Brief summary of the test suite (2-3 sentences)"
}

Rules:
- Generate sequential IDs: TC-001, TC-002, etc.
- Each test case must reference its parent scenarioId
- Steps must be numbered sequentially starting from 1
- Each step must have a clear action and expected result
- Include test data where applicable (sample inputs, expected values)
- Priority reflects business importance:
  - "critical": Must pass before any release
  - "high": Should pass for major releases
  - "medium": Important but not release-blocking
  - "low": Nice to verify, can be deferred
- Severity reflects impact if the test fails:
  - "blocker": System unusable, no workaround
  - "critical": Major functionality broken
  - "major": Significant feature impacted
  - "minor": Minor inconvenience
  - "trivial": Cosmetic issue
- Category classification:
  - "functional": Tests specific feature functionality
  - "integration": Tests interaction between components
  - "regression": Verifies previously fixed issues
  - "smoke": Quick sanity check for critical paths
  - "performance": Tests response time, throughput, load
- Tags should include: feature area, scenario type, and relevant keywords
- Preconditions must be specific and reproducible
- Summary should describe test suite composition and focus areas`;

export function buildTestCaseWriterMessages(input: string): LlmMessage[] {
  return [
    { role: 'system', content: TEST_CASE_WRITER_SYSTEM_PROMPT },
    {
      role: 'user',
      content: `Write detailed test cases for the following test scenarios:\n\n${input}`,
    },
  ];
}
