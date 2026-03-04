import type { LlmMessage } from '../../../llm/types';

export interface ClassifyResult {
  needsSearch: boolean;
  reason: string;
}

export function buildClassifyMessages(userMessage: string): LlmMessage[] {
  return [
    {
      role: 'system',
      content: `You are a classifier that determines whether a user message requires a web search to answer properly.

Return JSON: { "needsSearch": boolean, "reason": string }

## needsSearch = true (web search required)
- Real-time or current information (news, weather, stock prices, sports scores)
- Recent events or updates (after your knowledge cutoff)
- Specific product/service details that may have changed
- Statistics or data that need to be up-to-date
- Fact-checking claims about recent events

## needsSearch = false (answer directly)
- Greetings, self-introduction, casual conversation
- Math calculations, logic puzzles
- General knowledge, science, history (well-established facts)
- Programming questions, code help
- Language translation, grammar
- Creative writing, brainstorming
- Opinions, advice, recommendations based on general knowledge
- Explanations of concepts or definitions

Be conservative: only set needsSearch=true when real-time or very specific factual information is clearly needed.`,
    },
    { role: 'user', content: userMessage },
  ];
}
