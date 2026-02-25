import type { LlmMessage } from '../../../llm/types';
import type { TavilySearchResult } from '../../web-search/types';
import type { CriticFeedback, DocumentOutline } from '../types/pipeline.types';

function buildWriterSystemPrompt(outline: DocumentOutline, withSearch: boolean): string {
  let prompt = `You are an expert document writer. Write the full document content based on the outline provided.

Output ONLY valid JSON matching this schema (no markdown fences, no extra text):
{
  "sections": [
    {
      "sectionId": "section-1",
      "title": "Section Title",
      "content": "Full markdown content for this section...",
      "wordCount": 150
    }
  ],
  "totalWordCount": 600
}

Rules:
- Write each section in markdown format (headings, lists, bold, code blocks are OK)
- Maintain the tone: ${outline.metadata.tone}
- Target audience: ${outline.metadata.audience}
- Each section should be substantive (100-500 words depending on complexity)
- Ensure smooth transitions between sections
- wordCount should be accurate for each section`;

  if (withSearch) {
    prompt += '\n- Use the reference data to ensure factual accuracy. Cite sources when possible.';
  }

  return prompt;
}

function buildRevisionMessage(criticFeedback: CriticFeedback): LlmMessage {
  return {
    role: 'user',
    content: `REVISION REQUIRED. Previous version scored ${criticFeedback.overallScore}/10.

Feedback to address:
${criticFeedback.generalNotes}

Section-specific feedback:
${criticFeedback.sectionFeedback
  .filter((sf) => sf.score < 7)
  .map(
    (sf) => `- ${sf.sectionId}: ${sf.issues.join('; ')} | Suggestions: ${sf.suggestions.join('; ')}`
  )
  .join('\n')}

Please rewrite the document addressing all feedback above.`,
  };
}

export function buildWriterMessages(
  userRequest: string,
  outline: DocumentOutline,
  criticFeedback?: CriticFeedback
): LlmMessage[] {
  const messages: LlmMessage[] = [
    { role: 'system', content: buildWriterSystemPrompt(outline, false) },
    {
      role: 'user',
      content: `Document request: ${userRequest}\n\nOutline:\n${JSON.stringify(outline, null, 2)}`,
    },
  ];

  if (criticFeedback) {
    messages.push(buildRevisionMessage(criticFeedback));
  }

  return messages;
}

export function buildWriterMessagesWithSearch(
  userRequest: string,
  outline: DocumentOutline,
  searchResults?: TavilySearchResult[],
  criticFeedback?: CriticFeedback
): LlmMessage[] {
  const hasSearch = !!searchResults && searchResults.length > 0;

  let userContent = `Document request: ${userRequest}\n\nOutline:\n${JSON.stringify(outline, null, 2)}`;

  if (hasSearch) {
    const refsBlock = searchResults
      .map((r, i) => `[${i + 1}] ${r.title} - ${r.url}\n${r.content}`)
      .join('\n\n');
    userContent += `\n\nReference data from web search:\n${refsBlock}`;
  }

  const messages: LlmMessage[] = [
    { role: 'system', content: buildWriterSystemPrompt(outline, hasSearch) },
    { role: 'user', content: userContent },
  ];

  if (criticFeedback) {
    messages.push(buildRevisionMessage(criticFeedback));
  }

  return messages;
}
