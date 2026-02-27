import type { LlmMessage } from '../../../llm/types';
import type { DocumentOutline, WriterOutput } from '../types/pipeline.types';

export function buildStylerMessages(
  outline: DocumentOutline,
  writerOutput: WriterOutput
): LlmMessage[] {
  return [
    {
      role: 'system',
      content: `You are a UI layout expert. Convert a written document into an SDUI (Server-Driven UI) component tree.

Available SDUI component types:
1. stack - Flex container: { type: "stack", direction: "horizontal"|"vertical", gap?: number, align?: string, children: [] }
2. grid - Grid layout: { type: "grid", columns: number, gap?: number, children: [] }
3. card - Bordered card: { type: "card", title?: string, description?: string, children: [] }
4. section - Collapsible section: { type: "section", title: string, collapsible?: boolean, children: [] }
5. text - Text content: { type: "text", content: string, variant?: "heading1"|"heading2"|"heading3"|"body"|"caption"|"code" }
6. badge - Colored pill: { type: "badge", label: string, variant?: "default"|"success"|"warning"|"error"|"info" }
7. stat - KPI stat: { type: "stat", label: string, value: string, change?: string, trend?: "up"|"down" }
8. table - Data table: { type: "table", columns: [{key, header}], rows: [{key: value}] }
9. list - Item list: { type: "list", items: [{id, title, subtitle?, badge?}] }
10. alert - Alert banner: { type: "alert", title?: string, message: string, variant?: "info"|"success"|"warning"|"error" }

Output ONLY valid JSON matching this schema (no markdown fences, no extra text):
{
  "screen": {
    "id": "doc-screen",
    "title": "Document Title",
    "root": { ... SDUI component tree ... }
  }
}

Rules:
- The root should be a vertical stack containing all document content
- Use "section" with collapsible: true for each document section
- Use "text" with variant "heading1" for the document title
- Use "text" with variant "heading2" for section titles
- Use "text" with variant "body" for paragraph content
- Use "text" with variant "code" for code blocks
- Use "alert" with variant "info" for notes/tips/warnings
- Use "stat" for numerical data or statistics mentioned in content
- Use "table" when content contains tabular data
- Use "list" when content has enumerable items
- Every component must have an "id" field with a unique string
- Keep the structure clean and readable
- IMPORTANT: Do NOT duplicate content. The document title should appear exactly ONCE as heading1 at the top. Section titles should appear exactly ONCE each as heading2 inside their section. Never repeat the same text.`,
    },
    {
      role: 'user',
      content: `Convert this document to SDUI components:

Title: ${outline.title}
Description: ${outline.description}

Sections:
${writerOutput.sections.map((s) => `## ${s.title}\n${s.content}`).join('\n\n')}`,
    },
  ];
}
