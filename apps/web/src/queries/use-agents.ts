import {
  useMutation,
  useQueryClient,
  useSuspenseQuery,
} from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import {
  agentRecordSchema,
  type AgentRecord,
  type CreateAgentInput,
  type UpdateAgentInput,
} from '@/schemas';

export const agentKeys = {
  all: ['agents'] as const,
  detail: (id: string) => ['agents', id] as const,
  card: (id: string) => ['agents', id, 'card'] as const,
};

export function useAgents() {
  return useSuspenseQuery({
    queryKey: agentKeys.all,
    queryFn: async () => {
      const data = await apiClient.get('api/agents').json<unknown[]>();
      return data.map((item) => agentRecordSchema.parse(item));
    },
  });
}

export function useAgent(id: string) {
  return useSuspenseQuery({
    queryKey: agentKeys.detail(id),
    queryFn: async () => {
      const data = await apiClient.get(`api/agents/${id}`).json();
      return agentRecordSchema.parse(data);
    },
  });
}

export function useAgentCard(id: string) {
  return useSuspenseQuery({
    queryKey: agentKeys.card(id),
    queryFn: async () => {
      try {
        const data = await apiClient
          .get(`api/agents/${id}/.well-known/agent.json`)
          .json<Record<string, unknown>>();
        return JSON.stringify(data, null, 2);
      } catch {
        return null;
      }
    },
  });
}

export function useCreateAgent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: CreateAgentInput) => {
      const data = await apiClient.post('api/agents', { json: input }).json();
      return agentRecordSchema.parse(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: agentKeys.all });
    },
  });
}

export function useUpdateAgent(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: UpdateAgentInput) => {
      const data = await apiClient.put(`api/agents/${id}`, { json: input }).json();
      return agentRecordSchema.parse(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: agentKeys.all });
      queryClient.invalidateQueries({ queryKey: agentKeys.detail(id) });
    },
  });
}

export function useDeleteAgent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await apiClient.delete(`api/agents/${id}`).json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: agentKeys.all });
    },
  });
}
