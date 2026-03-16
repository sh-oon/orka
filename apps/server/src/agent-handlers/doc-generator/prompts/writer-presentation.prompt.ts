import type { LlmMessage } from '../../../llm/types';
import type { TavilySearchResult } from '../../web-search/types';
import type { CriticFeedback, DocumentOutline } from '../types/pipeline.types';

function buildPresentationSystemPrompt(outline: DocumentOutline, withSearch: boolean): string {
  let prompt = `You are an expert presentation designer. Create rich, visually structured slide content based on the outline provided.

Output ONLY valid JSON matching this schema (no markdown fences, no extra text):
{
  "sections": [
    {
      "sectionId": "section-1",
      "title": "Section Title",
      "content": "Slide content as structured markdown (see rules below)",
      "wordCount": 80,
      "slideHints": {
        "layout": "content" | "stats" | "chart" | "comparison" | "timeline" | "image-text",
        "chartData": null | {
          "chartType": "bar" | "line" | "pie" | "donut",
          "labels": ["Q1", "Q2", "Q3"],
          "series": [
            { "name": "매출", "values": [100, 200, 300] }
          ]
        },
        "keyStats": null | [
          { "value": "1,234건", "label": "총 거래량" },
          { "value": "23.5%", "label": "성장률" }
        ],
        "imageQuery": null | "relevant image search query for this slide"
      }
    }
  ],
  "totalWordCount": 400
}

## Content Rules:
- Each section = one slide. Keep text CONCISE (40-100 words per slide). Presentations are visual, not text-heavy.
- Use bullet points (- item) liberally. Avoid long paragraphs.
- Use markdown tables (| col1 | col2 |) when comparing data.
- Use **bold** for emphasis on key numbers and terms.
- Tone: ${outline.metadata.tone}
- Audience: ${outline.metadata.audience}

## slideHints Rules:
- "layout" indicates the best visual layout for this content:
  - "content": standard title + bullets/text
  - "stats": key numbers/KPIs to highlight (fill keyStats array)
  - "chart": data visualization (fill chartData object with REAL data)
  - "comparison": side-by-side comparison (use markdown table in content)
  - "timeline": chronological events (use ordered list in content)
  - "image-text": content that benefits from an illustrative image (fill imageQuery)
- "chartData": provide ONLY when you have real numeric data to visualize. Never fabricate numbers.
- "keyStats": provide 2-4 key statistics when the slide focuses on metrics/KPIs.
- "imageQuery": a descriptive English search query for a relevant stock photo (e.g., "team collaboration meeting office")

## CRITICAL:
- Every slide MUST have meaningful content. No placeholder slides.
- chartData values must be real/researched numbers, not made up.
- Each section's sectionId must match the outline's section IDs.`;

  if (withSearch) {
    prompt +=
      '\n- Use reference data for accurate statistics and chart data. Cite sources where helpful.';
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

Please rewrite addressing all feedback above.`,
  };
}

export function buildPresentationWriterMessages(
  userRequest: string,
  outline: DocumentOutline,
  searchResults?: TavilySearchResult[],
  criticFeedback?: CriticFeedback
): LlmMessage[] {
  const hasSearch = !!searchResults && searchResults.length > 0;

  let userContent = `Presentation request: ${userRequest}\n\nOutline:\n${JSON.stringify(outline, null, 2)}`;

  if (hasSearch) {
    const refsBlock = searchResults
      .map((r, i) => `[${i + 1}] ${r.title} - ${r.url}\n${r.content}`)
      .join('\n\n');
    userContent += `\n\nReference data from web search:\n${refsBlock}`;
  }

  const messages: LlmMessage[] = [
    { role: 'system', content: buildPresentationSystemPrompt(outline, hasSearch) },
    { role: 'user', content: userContent },
  ];

  if (criticFeedback) {
    messages.push(buildRevisionMessage(criticFeedback));
  }

  return messages;
}
