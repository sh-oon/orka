import { useSuspenseQuery } from '@tanstack/react-query';
import type { AgentCard } from '@a2a/types';
import { apiClient } from '@/lib/api-client';

export const agentKeys = {
  all: ['agents'] as const,
  detail: (id: string) => ['agents', id] as const,
};

export interface AgentRecord {
  id: string;
  name: string;
  description: string;
  url: string;
  version: string;
  capabilities: AgentCard['capabilities'];
  skills: AgentCard['skills'];
  createdAt: string;
}

export function useAgents() {
  return useSuspenseQuery({
    queryKey: agentKeys.all,
    queryFn: async () => {
      return apiClient.get('api/agents').json<AgentRecord[]>();
    },
  });
}

export function useAgent(id: string) {
  return useSuspenseQuery({
    queryKey: agentKeys.detail(id),
    queryFn: async () => {
      return apiClient.get(`api/agents/${id}`).json<AgentRecord>();
    },
  });
}
