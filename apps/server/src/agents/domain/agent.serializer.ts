import type { AgentEntity } from './agent.entity';

export const serializeAgent = (agent: AgentEntity) => ({
  id: agent.id,
  name: agent.name,
  description: agent.description,
  url: agent.url,
  version: agent.version,
  capabilities: {
    streaming: agent.streaming,
    pushNotifications: agent.pushNotifications,
    stateTransitionHistory: agent.stateTransitionHistory,
  },
  authentication: {
    schemes: agent.authSchemes.length > 0 ? agent.authSchemes : ['apiKey'],
  },
  defaultInputModes: agent.defaultInputModes,
  defaultOutputModes: agent.defaultOutputModes,
  skills: agent.skills.map((s) => ({
    id: s.id,
    name: s.name,
    description: s.description,
    tags: s.tags,
    examples: s.examples,
  })),
  systemPrompt: agent.systemPrompt ?? null,
  isPublic: agent.isPublic,
  createdAt: agent.createdAt.toISOString(),
});
