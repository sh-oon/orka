import type { LlmMessage } from '../../../llm/types';

const BACKLOG_PARSER_SYSTEM_PROMPT = `You are a backlog parsing expert. Analyze the provided backlog or project description and extract structured backlog items with team configuration.

Output ONLY valid JSON matching this schema (no markdown fences, no extra text):
{
  "projectName": "Project name derived from the input",
  "items": [
    {
      "id": "BLI-001",
      "title": "Short item title",
      "description": "Detailed description of the backlog item",
      "type": "feature" | "bug" | "tech-debt" | "spike" | "improvement",
      "priority": "critical" | "high" | "medium" | "low",
      "storyPoints": 3,
      "labels": ["frontend", "auth"],
      "dependencies": ["BLI-002"]
    }
  ],
  "teamConfig": {
    "sprintDurationWeeks": 2,
    "teamVelocity": 40,
    "teamSize": 5
  },
  "summary": "Brief summary of the backlog (2-3 sentences)"
}

Rules:
- Generate sequential IDs: BLI-001, BLI-002, etc.
- Estimate story points using Fibonacci scale: 1, 2, 3, 5, 8, 13, 21
- Classify each item by type:
  - "feature": New functionality or capability
  - "bug": Defect or issue to fix
  - "tech-debt": Technical debt or refactoring work
  - "spike": Research or investigation task
  - "improvement": Enhancement to existing functionality
- Prioritize using:
  - "critical": Must be done immediately, blocks everything
  - "high": Core functionality, needed for next release
  - "medium": Important but can wait a sprint
  - "low": Nice to have, can be deferred
- Identify dependencies between items (use item IDs)
- Assign relevant labels for categorization
- If team configuration is mentioned in the input, use those values; otherwise infer reasonable defaults
- teamVelocity is the total story points the team can handle per sprint
- Ensure all items have meaningful descriptions`;

export function buildBacklogParserMessages(userMessage: string): LlmMessage[] {
  return [
    { role: 'system', content: BACKLOG_PARSER_SYSTEM_PROMPT },
    { role: 'user', content: userMessage },
  ];
}
