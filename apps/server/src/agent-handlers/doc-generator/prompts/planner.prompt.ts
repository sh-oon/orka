import type { LlmMessage } from '../../../llm/types';
import type { TavilySearchResult } from '../../web-search/types';

const PLANNER_SYSTEM_PROMPT = `You are a document planning expert. Analyze the user's request and create a structured document outline.

Output ONLY valid JSON matching this schema (no markdown fences, no extra text):
{
  "title": "Document title",
  "description": "Brief description of the document",
  "sections": [
    {
      "id": "section-1",
      "title": "Section Title",
      "purpose": "What this section covers",
      "keyPoints": ["point1", "point2"],
      "order": 1
    }
  ],
  "metadata": {
    "tone": "formal" | "casual" | "technical" | "creative",
    "audience": "Target audience description"
  }
}

Rules:
- Create 3-8 sections depending on complexity
- Each section should have a clear purpose and 2-5 key points
- Section IDs should be kebab-case: "section-1", "introduction", "conclusion"
- Choose the appropriate tone based on the request context
- Order sections logically`;

export function buildPlannerMessages(userRequest: string): LlmMessage[] {
  return [
    { role: 'system', content: PLANNER_SYSTEM_PROMPT },
    { role: 'user', content: userRequest },
  ];
}

export function buildPlannerMessagesWithSearch(
  userRequest: string,
  searchResults?: TavilySearchResult[]
): LlmMessage[] {
  let userContent = `Document request: ${userRequest}`;

  if (searchResults && searchResults.length > 0) {
    const refsBlock = searchResults
      .map((r, i) => `[${i + 1}] ${r.title} - ${r.url}\n${r.content}`)
      .join('\n\n');

    userContent += `\n\nReference data from web search:\n${refsBlock}`;
  }

  return [
    { role: 'system', content: PLANNER_SYSTEM_PROMPT },
    { role: 'user', content: userContent },
  ];
}
