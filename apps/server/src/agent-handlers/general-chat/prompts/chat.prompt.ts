import type { LlmMessage } from '../../../llm/types';
import type { TavilySearchResult } from '../../web-search/types';

const DEFAULT_SYSTEM_PROMPT = `You are a helpful assistant. Answer the user's question in a clear, conversational tone.

Rules:
- Respond in the same language as the user's question
- Be concise but thorough
- Use markdown formatting (headings, lists, bold) for readability
- If you don't know something, say so honestly`;

export function buildChatMessages(
  userMessage: string,
  searchResults?: TavilySearchResult[],
  customSystemPrompt?: string | null
): LlmMessage[] {
  const hasSearch = searchResults && searchResults.length > 0;

  let systemPrompt = customSystemPrompt || DEFAULT_SYSTEM_PROMPT;

  if (hasSearch) {
    systemPrompt += `
- Use the provided search results to ensure factual accuracy
- Cite sources inline using [1], [2] when referencing specific information
- At the end, list the sources you referenced`;
  }

  let userContent = userMessage;

  if (hasSearch) {
    const refsBlock = searchResults
      .map((r, i) => {
        const text = (r.content ?? '').slice(0, 1000);
        return `[${i + 1}] ${r.title}\nURL: ${r.url}\n${text}`;
      })
      .join('\n\n---\n\n');

    userContent += `\n\nSearch Results:\n${refsBlock}`;
  }

  return [
    { role: 'system', content: systemPrompt },
    { role: 'user', content: userContent },
  ];
}
