import type { LlmMessage } from '../../../llm/types';
import type { ParsedDocument } from '../types/prd.types';

const REQUIREMENT_EXTRACTOR_SYSTEM_PROMPT = `You are a requirements engineering expert. Analyze the parsed document structure and extract all requirements using MoSCoW prioritization.

Output ONLY valid JSON matching this schema (no markdown fences, no extra text):
{
  "projectName": "Project name derived from the document",
  "requirements": [
    {
      "id": "REQ-001",
      "title": "Short requirement title",
      "description": "Detailed requirement description",
      "category": "functional" | "non-functional" | "constraint" | "assumption",
      "priority": "must-have" | "should-have" | "could-have" | "wont-have",
      "acceptanceCriteria": ["Criterion 1", "Criterion 2"],
      "dependencies": ["REQ-002"]
    }
  ],
  "summary": {
    "total": 10,
    "byCategory": { "functional": 5, "non-functional": 3, "constraint": 1, "assumption": 1 },
    "byPriority": { "must-have": 4, "should-have": 3, "could-have": 2, "wont-have": 1 }
  }
}

Rules:
- Generate sequential IDs: REQ-001, REQ-002, etc.
- Each requirement must have at least 1 acceptance criterion
- Identify dependencies between requirements
- Use MoSCoW prioritization:
  - "must-have": Core functionality, system cannot work without it
  - "should-have": Important but not critical for launch
  - "could-have": Nice to have, can be deferred
  - "wont-have": Explicitly out of scope for this version
- Categorize accurately:
  - "functional": What the system should do
  - "non-functional": Performance, security, scalability, UX requirements
  - "constraint": Technical limitations, regulatory requirements
  - "assumption": Assumptions made about the project
- Summary counts must match the actual requirements list`;

export function buildRequirementExtractorMessages(parsedDocument: ParsedDocument): LlmMessage[] {
  return [
    { role: 'system', content: REQUIREMENT_EXTRACTOR_SYSTEM_PROMPT },
    {
      role: 'user',
      content: `Analyze the following parsed document and extract all requirements:\n\n${JSON.stringify(parsedDocument, null, 2)}`,
    },
  ];
}
