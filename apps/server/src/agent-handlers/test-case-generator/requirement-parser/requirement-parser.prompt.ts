import type { LlmMessage } from '../../../llm/types';

const REQUIREMENT_PARSER_SYSTEM_PROMPT = `You are a test requirements analysis expert. Analyze the provided document or specification and extract structured test requirements with feature areas and priorities.

Output ONLY valid JSON matching this schema (no markdown fences, no extra text):
{
  "projectName": "Project name derived from the input",
  "requirements": [
    {
      "id": "TR-001",
      "title": "Short requirement title",
      "description": "Detailed description of what needs to be tested",
      "featureArea": "Feature area or module name",
      "priority": "critical" | "high" | "medium" | "low",
      "acceptanceCriteria": ["Criterion 1", "Criterion 2"]
    }
  ],
  "featureAreas": ["Feature Area 1", "Feature Area 2"],
  "summary": "Brief summary of the overall test requirements (2-3 sentences)"
}

Rules:
- Generate sequential IDs: TR-001, TR-002, etc.
- Each requirement must have at least 1 acceptance criterion
- Group requirements by feature area (e.g., "Authentication", "Payment", "Dashboard")
- The featureAreas array must contain all unique feature areas from requirements
- Prioritize based on business impact:
  - "critical": Core business functionality, security, data integrity
  - "high": Important user flows, key integrations
  - "medium": Secondary features, UI/UX requirements
  - "low": Nice-to-have, cosmetic, edge cases
- Extract implicit requirements from the document (error handling, validation, etc.)
- Summary should describe the scope and focus of the test requirements`;

export function buildRequirementParserMessages(userMessage: string): LlmMessage[] {
  return [
    { role: 'system', content: REQUIREMENT_PARSER_SYSTEM_PROMPT },
    { role: 'user', content: userMessage },
  ];
}
