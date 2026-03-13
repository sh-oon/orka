export interface AgentSkillData {
  id: string;
  name: string;
  description: string;
  tags: string[];
  examples: string[];
}

export interface AgentEntity {
  id: string;
  name: string;
  description: string;
  url: string | null;
  version: string;
  documentationUrl: string | null;
  providerOrg: string | null;
  providerUrl: string | null;
  streaming: boolean;
  pushNotifications: boolean;
  stateTransitionHistory: boolean;
  authSchemes: string[];
  defaultInputModes: string[];
  defaultOutputModes: string[];
  isActive: boolean;
  systemPrompt: string | null;
  isPublic: boolean;
  createdAt: Date;
  skills: AgentSkillData[];
}
