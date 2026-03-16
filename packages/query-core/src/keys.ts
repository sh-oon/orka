export const agentKeys = {
  all: ['agents'] as const,
  public: ['agents', 'public'] as const,
  detail: (id: string) => ['agents', id] as const,
};

export const taskKeys = {
  all: ['tasks'] as const,
  artifacts: ['tasks', 'artifacts'] as const,
  byAgent: (agentId: string) => ['tasks', 'agent', agentId] as const,
  detail: (id: string) => ['tasks', id] as const,
};

export const sessionKeys = {
  all: ['sessions'] as const,
  detail: (id: string) => ['sessions', id] as const,
};

export const usageKeys = {
  me: ['usage', 'me'] as const,
};
