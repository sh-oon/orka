import type { TaskState } from '@orka/prisma';

export interface TaskStatusEntry {
  state: TaskState;
  timestamp: Date;
  message: unknown;
}

export interface TaskMessageEntry {
  id: string;
  taskId: string;
  role: string;
  parts: unknown;
  metadata: unknown;
  createdAt: Date;
}

export interface TaskArtifactEntry {
  id: string;
  taskId: string;
  name: string | null;
  description: string | null;
  parts: unknown;
  index: number;
  append: boolean;
  lastChunk: boolean;
  metadata: unknown;
  createdAt: Date;
}

export interface TaskEntity {
  id: string;
  sessionId: string;
  state: TaskState;
  agentId: string;
  userId: string | null;
  metadata: unknown;
  createdAt: Date;
  updatedAt: Date;
  statusHistory: TaskStatusEntry[];
  messages: TaskMessageEntry[];
  artifacts: TaskArtifactEntry[];
}

export interface TaskSummaryEntity {
  id: string;
  sessionId: string;
  state: TaskState;
  agentId: string;
  userId: string | null;
  metadata: unknown;
  createdAt: Date;
  updatedAt: Date;
  statusHistory: TaskStatusEntry[];
  messages?: TaskMessageEntry[];
  _count?: { messages: number; artifacts: number };
}
