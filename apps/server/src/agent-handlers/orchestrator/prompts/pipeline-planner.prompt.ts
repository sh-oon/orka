import type { LlmMessage } from '../../../llm/types';
import type { StepCatalogEntry } from '../pipeline/pipeline.types';

export interface PipelinePlanResult {
  name: string;
  steps: string[];
  reasoning: string;
}

export function buildPipelinePlannerMessages(
  catalog: StepCatalogEntry[],
  userMessage: string
): LlmMessage[] {
  return [
    {
      role: 'system',
      content: `You are a pipeline planning expert. Given a user's request and a catalog of available processing steps, determine the minimum set of steps needed to fulfill the request.

Available Steps:
${JSON.stringify(catalog, null, 2)}

Output ONLY valid JSON matching this schema (no markdown fences, no extra text):
{
  "name": "A short descriptive name for this pipeline",
  "steps": ["stepId1", "stepId2"],
  "reasoning": "Brief explanation of why these steps were selected"
}

Rules:
- Select the MINIMUM set of steps needed to fulfill the user's request
- Respect dependency order: if step B requires step A, step A MUST appear before step B in the array
- Include transitive dependencies: if C requires B and B requires A, all three (A, B, C) must be included in order
- Every stepId in the output must exist in the catalog
- At least one step must be selected
- Do NOT include unnecessary steps — only what the user explicitly or implicitly needs
- If the user asks for the final output of a step, include that step and all its dependencies`,
    },
    {
      role: 'user',
      content: userMessage,
    },
  ];
}
