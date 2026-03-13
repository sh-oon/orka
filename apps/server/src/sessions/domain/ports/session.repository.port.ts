export const SESSION_REPOSITORY = Symbol('SESSION_REPOSITORY');

export interface SessionCreateData {
  userId: string;
  agentId: string;
  title?: string;
}

export interface SessionCreateWithIdData {
  userId: string;
  agentId: string;
}

export interface SessionEntity {
  id: string;
  userId: string;
  agentId: string;
  title: string | null;
  lastActivityAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface SessionWithTasksEntity extends SessionEntity {
  tasks: SessionTaskEntity[];
}

export interface SessionTaskEntity {
  id: string;
  state: string;
  createdAt: Date;
  statusHistory: { timestamp: Date }[];
  messages: { role: string; parts: unknown; createdAt: Date }[];
  artifacts: { index: number }[];
}

export interface SessionSummaryEntity extends SessionEntity {
  tasks: SessionSummaryTaskEntity[];
  _count: { tasks: number };
}

export interface SessionSummaryTaskEntity {
  id: string;
  state: string;
  statusHistory: { timestamp: Date }[];
  messages: { role: string; parts: unknown; createdAt: Date }[];
}

export interface SessionRepositoryPort {
  create(data: SessionCreateData): Promise<SessionEntity>;
  findOneWithTasks(id: string): Promise<SessionWithTasksEntity | null>;
  findByUser(userId: string, limit: number, cursor?: string): Promise<SessionSummaryEntity[]>;
  findById(id: string): Promise<SessionEntity | null>;
  findOrCreate(id: string, data: SessionCreateWithIdData): Promise<SessionEntity>;
  updateTitle(id: string, title: string): Promise<SessionEntity>;
  updateLastActivity(id: string): Promise<void>;
  delete(id: string): Promise<void>;
  deleteBatch(ids: string[], userId: string): Promise<number>;
  deleteAllByUser(userId: string): Promise<number>;
}
