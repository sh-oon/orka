import type { LlmMessage } from '../../../llm/types';
import type { StepCatalogEntry } from '../pipeline/pipeline.types';

export interface PipelinePlanResult {
  name: string;
  steps: string[];
  reasoning: string;
}

export function buildPipelinePlannerMessages(
  catalog: StepCatalogEntry[],
  userMessage: string,
  outputFormat?: string | null
): LlmMessage[] {
  const formatInstruction = outputFormat
    ? `\nOutput format decided by router: "${outputFormat}". Use "output-formatter" as the final step.`
    : '\nNo specific output format requested. Use "styler" as the final step for screen display.';

  return [
    {
      role: 'system',
      content: `You are a pipeline planning expert. Given a user's request and available processing steps, select the minimum steps needed.

Available Steps:
${JSON.stringify(catalog, null, 2)}

Respond with ONLY valid JSON (no markdown fences):
{
  "name": "short pipeline name",
  "steps": ["stepId1", "stepId2"],
  "reasoning": "why these steps"
}

Rules:
- MINIMUM steps needed — do not include unnecessary steps
- Respect dependency order (if B requires A, A must come first)
- Include transitive dependencies
- All stepIds must exist in the catalog
- At least one step required
- "styler" and "output-formatter" are MUTUALLY EXCLUSIVE — never include both
${formatInstruction}`,
    },
    {
      role: 'user',
      content: userMessage,
    },
  ];
}
