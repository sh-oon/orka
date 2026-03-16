import type { AgentCard, Artifact } from '@orka/types';

export interface AgentRecord {
  id: string;
  name: string;
  description: string;
  url: string;
  version: string;
  capabilities: AgentCard['capabilities'];
  skills: AgentCard['skills'];
  isPublic: boolean;
  createdAt: string;
}

export interface SessionSummary {
  id: string;
  title: string | null;
  taskId: string;
  preview: string;
  status: string;
  timestamp: string;
  createdAt: string;
  taskCount: number;
  artifactCount: number;
  usageCount: number;
}

export interface ArtifactSummary {
  id: string;
  name: string | null;
  description: string | null;
  parts: Artifact['parts'];
  index: number;
  taskId: string;
  sessionId: string;
  createdAt: string;
}

export interface CursorPaginatedResponse<T> {
  data: T[];
  nextCursor: string | null;
}
