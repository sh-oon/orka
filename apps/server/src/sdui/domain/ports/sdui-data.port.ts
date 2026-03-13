export const SDUI_DATA_PORT = Symbol('SDUI_DATA_PORT');

export interface AgentWithTaskCount {
  id: string;
  name: string;
  description: string | null;
  isActive: boolean;
  createdAt: Date;
  taskCount: number;
}

export interface TaskWithAgentName {
  id: string;
  state: string;
  createdAt: Date;
  agentName: string;
}

export interface SDUIDataPort {
  findAgentsByUserWithTaskCount(userId: string): Promise<AgentWithTaskCount[]>;
  findTasksByUserAgents(userId: string, limit: number): Promise<TaskWithAgentName[]>;
}
