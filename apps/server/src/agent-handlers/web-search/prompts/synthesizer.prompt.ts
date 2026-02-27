import type { LlmMessage } from '../../../llm/types';
import type { TavilySearchResult } from '../types';

export function buildSynthesizerMessages(
  query: string,
  searchResults: TavilySearchResult[]
): LlmMessage[] {
  const formattedResults = searchResults
    .map((r, i) => {
      const text = (r.content ?? '').slice(0, 1000);
      return `[${i + 1}] ${r.title}\nURL: ${r.url}\n${text}`;
    })
    .join('\n\n---\n\n');

  return [
    {
      role: 'system',
      content: `You are a research assistant that synthesizes web search results into a comprehensive answer.

Given the user's question and search results, produce a well-structured answer in the user's language.

Rules:
- Synthesize information from multiple sources into a coherent answer
- Cite sources inline using numbered references like [1], [2], etc.
- After the answer, include a "Sources" section listing each referenced source
- Format: [N] Title - URL
- If the search results don't contain enough information, say so honestly
- Do NOT make up information not present in the search results
- Respond in the same language as the user's question

Output ONLY valid JSON matching this schema (no markdown fences, no extra text):
{
  "answer": "Your synthesized answer with inline citations [1], [2]...\n\nSources:\n[1] Title - URL\n[2] Title - URL",
  "sources": [
    { "title": "Source Title", "url": "https://..." }
  ]
}`,
    },
    {
      role: 'user',
      content: `Question: ${query}\n\nSearch Results:\n${formattedResults}`,
    },
  ];
}
