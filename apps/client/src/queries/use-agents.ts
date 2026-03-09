import type { AgentCard } from '@a2a/types';
import { useSuspenseQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';

export const agentKeys = {
  all: ['agents'] as const,
  public: ['agents', 'public'] as const,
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
  isPublic: boolean;
  createdAt: string;
}

/** 모든 에이전트 조회 */
export function useAgents() {
  return useSuspenseQuery({
    queryKey: agentKeys.all,
    queryFn: async () => {
      return apiClient.get('api/agents').json<AgentRecord[]>();
    },
  });
}

/** 공개 에이전트만 조회 (사용자에게 노출할 에이전트) */
export function usePublicAgents(options?: { initialData?: AgentRecord[] }) {
  return useSuspenseQuery({
    queryKey: agentKeys.public,
    queryFn: async () => {
      return apiClient
        .get('api/agents', { searchParams: { public: 'true' } })
        .json<AgentRecord[]>();
    },
    ...(options?.initialData ? { initialData: options.initialData } : {}),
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
