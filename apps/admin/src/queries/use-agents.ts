import { useMutation, useQueryClient, useSuspenseQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import { agentRecordSchema } from '@/schemas';

export const agentKeys = {
  all: ['agents'] as const,
  detail: (id: string) => ['agents', id] as const,
  card: (id: string) => ['agents', id, 'card'] as const,
};

export function useAgents() {
  return useSuspenseQuery({
    queryKey: agentKeys.all,
    queryFn: async () => {
      const data = await apiClient.get('/api/agents').json<unknown[]>();
      return data.map((item) => agentRecordSchema.parse(item));
    },
  });
}

export function useAllAgents() {
  return useSuspenseQuery({
    queryKey: [...agentKeys.all, 'all'],
    queryFn: async () => {
      const data = await apiClient.get('/api/agents?all=true').json<unknown[]>();
      return data.map((item) => agentRecordSchema.parse(item));
    },
  });
}

export function useAgent(id: string) {
  return useSuspenseQuery({
    queryKey: agentKeys.detail(id),
    queryFn: async () => {
      const data = await apiClient.get(`/api/agents/${id}`).json();
      return agentRecordSchema.parse(data);
    },
  });
}

export function useToggleAgentPublic(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (isPublic: boolean) => {
      return apiClient
        .patch(`/api/agents/${id}/public`, { json: { isPublic } })
        .json<{ id: string; isPublic: boolean }>();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: agentKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: agentKeys.all });
    },
  });
}

export function useAgentCard(id: string) {
  return useSuspenseQuery({
    queryKey: agentKeys.card(id),
    queryFn: async () => {
      try {
        const data = await apiClient
          .get(`/api/agents/${id}/.well-known/agent.json`)
          .json<Record<string, unknown>>();
        return JSON.stringify(data, null, 2);
      } catch {
        return null;
      }
    },
  });
}
