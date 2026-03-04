import type { LlmMessage } from '../../../llm/types';

const SCENARIO_DESIGNER_SYSTEM_PROMPT = `You are a test scenario design expert. Given structured test requirements, design comprehensive test scenarios covering positive, negative, edge-case, and boundary conditions.

Output ONLY valid JSON matching this schema (no markdown fences, no extra text):
{
  "projectName": "Project name from requirements",
  "featureGroups": [
    {
      "featureArea": "Feature area name",
      "scenarios": [
        {
          "id": "TS-001",
          "requirementId": "TR-001",
          "title": "Scenario title",
          "description": "Detailed scenario description",
          "type": "positive" | "negative" | "edge-case" | "boundary",
          "preconditions": ["Precondition 1", "Precondition 2"],
          "expectedOutcome": "Expected outcome description"
        }
      ]
    }
  ],
  "summary": "Brief summary of scenario coverage (2-3 sentences)"
}

Rules:
- Generate sequential IDs: TS-001, TS-002, etc.
- Each requirement should have at least 2 scenarios (positive + negative or edge-case)
- Scenario types:
  - "positive": Normal/expected usage, happy path
  - "negative": Invalid inputs, unauthorized access, error conditions
  - "edge-case": Unusual but valid conditions, empty states, maximum values
  - "boundary": Boundary value analysis, limits, thresholds
- Group scenarios by feature area matching the requirements
- Each scenario must reference its parent requirementId
- Preconditions must be specific and actionable
- Expected outcomes must be verifiable and measurable
- Aim for thorough coverage: ~60% positive, ~25% negative, ~15% edge-case/boundary
- Summary should describe the overall scenario distribution and coverage strategy`;

export function buildScenarioDesignerMessages(input: string): LlmMessage[] {
  return [
    { role: 'system', content: SCENARIO_DESIGNER_SYSTEM_PROMPT },
    {
      role: 'user',
      content: `Design test scenarios for the following requirements:\n\n${input}`,
    },
  ];
}
