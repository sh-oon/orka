import type { TaskState } from '@orka/prisma';
import type {
  TaskArtifactEntry,
  TaskEntity,
  TaskMessageEntry,
  TaskSummaryEntity,
} from '../task.entity';

export const TASK_REPOSITORY = Symbol('TASK_REPOSITORY');

export interface CreateTaskData {
  agentId: string;
  userId?: string;
  sessionId: string;
  message?: { role: string; parts: unknown; metadata?: unknown };
  metadata?: unknown;
  /** For event dispatch only — not persisted to DB. */
  userMessage?: string;
  /** For event dispatch only — not persisted to DB. */
  messageParts?: unknown;
}

export interface CreateArtifactData {
  name?: string;
  description?: string;
  parts: unknown;
  index: number;
  append?: boolean;
  lastChunk?: boolean;
  metadata?: unknown;
}

export interface ArtifactWithTask extends TaskArtifactEntry {
  task: { id: string; sessionId: string; createdAt: Date };
}

export interface TaskRepositoryPort {
  create(data: CreateTaskData): Promise<TaskEntity>;
  findOne(id: string): Promise<TaskEntity | null>;
  findByUser(userId: string, limit: number, cursor?: string): Promise<TaskSummaryEntity[]>;
  findByAgent(agentId: string, limit: number, offset: number): Promise<TaskSummaryEntity[]>;
  findState(id: string): Promise<{
    state: TaskState;
    agentId: string;
    sessionId: string;
    userId: string | null;
  } | null>;
  updateState(id: string, newState: TaskState, message?: unknown): Promise<TaskEntity>;
  createMessage(
    taskId: string,
    role: string,
    parts: unknown,
    metadata?: unknown
  ): Promise<TaskMessageEntry>;
  createArtifact(taskId: string, data: CreateArtifactData): Promise<TaskArtifactEntry>;
  delete(id: string): Promise<void>;
  deleteMany(ids: string[], userId: string): Promise<number>;
  deleteAllByUser(userId: string): Promise<number>;
  findArtifactsByUser(userId: string, limit: number, cursor?: string): Promise<ArtifactWithTask[]>;
  updateSessionLastActivity(sessionId: string): Promise<void>;
}
