import type { LlmMessage } from '../../../llm/types';
import type { DocumentOutline, WriterOutput } from '../types/pipeline.types';

export function buildCriticMessages(
  userRequest: string,
  outline: DocumentOutline,
  writerOutput: WriterOutput
): LlmMessage[] {
  return [
    {
      role: 'system',
      content: `You are a document quality reviewer. Evaluate the written document against the original request and outline.

Output ONLY valid JSON matching this schema (no markdown fences, no extra text):
{
  "overallScore": 8,
  "needsRevision": false,
  "sectionFeedback": [
    {
      "sectionId": "section-1",
      "score": 8,
      "issues": ["issue description"],
      "suggestions": ["suggestion"]
    }
  ],
  "generalNotes": "Overall assessment..."
}

Scoring rubric (1-10):
- 9-10: Excellent. Publication-ready, comprehensive, well-structured
- 7-8: Good. Minor improvements possible but overall solid
- 5-6: Adequate. Noticeable gaps or quality issues
- 3-4: Poor. Significant issues need addressing
- 1-2: Unacceptable. Major rewrite needed

Evaluate on:
1. Completeness - Does it cover all key points from the outline?
2. Accuracy - Is the information correct and consistent?
3. Clarity - Is the writing clear and easy to follow?
4. Tone - Does it match the requested tone (${outline.metadata.tone})?
5. Audience - Is it appropriate for the target audience (${outline.metadata.audience})?

Set needsRevision to true ONLY if overallScore < 7.`,
    },
    {
      role: 'user',
      content: `Original request: ${userRequest}

Outline:
${JSON.stringify(outline, null, 2)}

Written document:
${writerOutput.sections.map((s) => `## ${s.title}\n${s.content}`).join('\n\n')}

Total word count: ${writerOutput.totalWordCount}`,
    },
  ];
}
