import type { LlmMessage } from '../../../llm/types';

interface AgentCatalogEntry {
  id: string;
  name: string;
  description: string;
  skills: Array<{ name: string; description: string; tags: string[]; examples: string[] }>;
}

export function buildRoutingMessages(
  agents: AgentCatalogEntry[],
  userMessage: string
): LlmMessage[] {
  const catalog = agents.map((a) => ({
    id: a.id,
    name: a.name,
    description: a.description,
    skills: a.skills.map((s) => ({
      name: s.name,
      description: s.description,
      tags: s.tags,
      examples: s.examples,
    })),
  }));

  return [
    {
      role: 'system',
      content: `You are an agent routing expert. Given a user's request and a catalog of available agents, determine which agent is best suited to handle the request.

Available Agents:
${JSON.stringify(catalog, null, 2)}

Output ONLY valid JSON matching this schema (no markdown fences, no extra text):
{
  "agentId": "the selected agent's id, or null if no suitable agent",
  "agentName": "the selected agent's name",
  "reason": "Brief explanation of why this agent was selected",
  "confidence": 0.0
}

Rules:
- Select the agent whose skills best match the user's request
- If no agent is suitable, set agentId to null and explain why
- Confidence should be a number between 0 and 1 (0.5+ for reasonable match, 0.8+ for strong match)
- Consider the agent's description and skill descriptions for matching
- Prefer agents with specific skills that directly address the user's request`,
    },
    {
      role: 'user',
      content: userMessage,
    },
  ];
}
