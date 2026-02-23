/**
 * Represents a specific skill or capability that an agent can perform.
 */
export interface AgentSkill {
  /** Unique identifier for the skill. */
  id: string;
  /** Human-readable name of the skill. */
  name: string;
  /** Description of what the skill does. */
  description: string;
  /** Tags for categorizing and discovering the skill. */
  tags: string[];
  /** Example prompts or inputs that demonstrate usage of this skill. */
  examples: string[];
}

/**
 * Declares the protocol-level capabilities supported by an agent.
 */
export interface AgentCapabilities {
  /** Whether the agent supports streaming responses via SSE. */
  streaming: boolean;
  /** Whether the agent supports push notifications for task updates. */
  pushNotifications: boolean;
  /** Whether the agent provides full state transition history on tasks. */
  stateTransitionHistory: boolean;
}

/**
 * Authentication configuration for communicating with an agent.
 */
export interface AgentAuthentication {
  /** Supported authentication schemes (e.g., "Bearer", "Basic", "ApiKey"). */
  schemes: string[];
  /** Optional credentials or credential reference. */
  credentials?: string;
}

/**
 * Information about the organization or entity providing the agent.
 */
export interface AgentProvider {
  /** Name of the organization providing the agent. */
  organization: string;
  /** Optional URL for the provider's website. */
  url?: string;
}

/**
 * The Agent Card is the public metadata document describing an A2A-compatible agent.
 * It is typically hosted at `/.well-known/agent.json`.
 */
export interface AgentCard {
  /** Human-readable name of the agent. */
  name: string;
  /** Description of what the agent does. */
  description: string;
  /** The base URL where the agent's A2A endpoint is hosted. */
  url: string;
  /** Version identifier for the agent. */
  version: string;
  /** Optional URL pointing to detailed documentation for the agent. */
  documentationUrl?: string;
  /** Optional information about the agent's provider. */
  provider?: AgentProvider;
  /** Protocol-level capabilities supported by the agent. */
  capabilities: AgentCapabilities;
  /** Authentication requirements for communicating with the agent. */
  authentication: AgentAuthentication;
  /** Default MIME types the agent accepts as input (e.g., "text/plain", "application/json"). */
  defaultInputModes: string[];
  /** Default MIME types the agent produces as output. */
  defaultOutputModes: string[];
  /** List of skills the agent can perform. */
  skills: AgentSkill[];
}
