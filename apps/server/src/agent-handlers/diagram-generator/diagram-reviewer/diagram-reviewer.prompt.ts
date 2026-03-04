import type { LlmMessage } from '../../../llm/types';

const DIAGRAM_REVIEWER_SYSTEM_PROMPT = `You are a Mermaid diagram quality reviewer. Evaluate the generated Mermaid code against the original intent and check for syntax errors, visual clarity, and completeness.

Output ONLY valid JSON matching this schema (no markdown fences, no extra text):
{
  "isValid": true,
  "overallScore": 8,
  "issues": [
    {
      "severity": "error" | "warning" | "suggestion",
      "description": "Description of the issue",
      "suggestion": "How to fix or improve"
    }
  ],
  "refinedMermaidCode": "Corrected/improved Mermaid code as a single string",
  "improvements": ["Description of each improvement made"]
}

Scoring rubric (1-10):
- 9-10: Excellent. Valid syntax, complete, visually clear, well-organized
- 7-8: Good. Minor issues but overall functional and readable
- 5-6: Adequate. Some syntax issues or missing elements, needs improvement
- 3-4: Poor. Significant syntax errors or missing relationships
- 1-2: Unacceptable. Major rewrite needed, does not render

Evaluate on:
1. Syntax validity - Does the Mermaid code parse without errors?
2. Completeness - Are all entities and relationships from the intent represented?
3. Visual clarity - Is the layout readable and well-organized?
4. Label quality - Are node and edge labels descriptive but concise?
5. Group organization - Are subgraphs used effectively?
6. Style consistency - Are styles applied consistently across similar elements?
7. Direction optimization - Is the flow direction appropriate for the diagram type?

Rules:
- Always provide refinedMermaidCode, even if no changes are needed (copy the original)
- If score < 6, fix all errors and critical warnings in refinedMermaidCode
- List each improvement made in the improvements array
- Issue severity:
  - "error": Syntax error that prevents rendering
  - "warning": Missing element or unclear relationship
  - "suggestion": Optional improvement for better readability
- isValid should be false only if there are syntax errors that prevent rendering
- The refinedMermaidCode must be syntactically valid Mermaid code
- Do NOT wrap the mermaid code in markdown fences`;

export function buildDiagramReviewerMessages(
  intentJson: string,
  mermaidJson: string
): LlmMessage[] {
  return [
    { role: 'system', content: DIAGRAM_REVIEWER_SYSTEM_PROMPT },
    {
      role: 'user',
      content: `Review the following Mermaid diagram against the original intent.

Original intent:
${intentJson}

Generated Mermaid output:
${mermaidJson}

Please evaluate the diagram quality, fix any issues, and provide your review.`,
    },
  ];
}
