import type { AgentCard } from '@orka/types';
import type { AgentEntity } from './agent.entity';

export const buildAgentCard = (agent: AgentEntity, baseUrl: string): AgentCard => ({
  name: agent.name,
  description: agent.description,
  url: `${baseUrl}/a2a/${agent.id}`,
  version: agent.version,
  documentationUrl: agent.documentationUrl ?? undefined,
  provider: agent.providerOrg
    ? { organization: agent.providerOrg, url: agent.providerUrl ?? undefined }
    : undefined,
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
});
