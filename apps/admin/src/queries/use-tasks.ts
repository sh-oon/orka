import type { Task } from '@orka/types';
import { useMutation, useQuery, useSuspenseQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';

export const taskKeys = {
  byAgent: (agentId: string) => ['tasks', 'agent', agentId] as const,
  detail: (id: string) => ['tasks', id] as const,
};

export function useTasksByAgent(agentId: string | undefined) {
  return useSuspenseQuery({
    queryKey: taskKeys.byAgent(agentId ?? ''),
    queryFn: async () => {
      if (!agentId) return [];
      const data = await apiClient.get(`/api/tasks/agent/${agentId}`).json<Task[]>();
      return data.sort(
        (a, b) => new Date(b.status.timestamp).getTime() - new Date(a.status.timestamp).getTime()
      );
    },
  });
}

export function useTasksByAgentLazy(agentId: string | undefined) {
  return useQuery({
    queryKey: taskKeys.byAgent(agentId ?? ''),
    queryFn: async () => {
      if (!agentId) return [];
      const data = await apiClient.get(`/api/tasks/agent/${agentId}`).json<Task[]>();
      return data.sort(
        (a, b) => new Date(b.status.timestamp).getTime() - new Date(a.status.timestamp).getTime()
      );
    },
    enabled: !!agentId,
  });
}

export function useTask(id: string) {
  return useSuspenseQuery({
    queryKey: taskKeys.detail(id),
    queryFn: async () => {
      return apiClient.get(`/api/tasks/${id}`).json<Task>();
    },
  });
}

export function useSendMessage(agentId: string) {
  return useMutation({
    mutationFn: async (params: { message: string; taskId?: string }) => {
      return apiClient.post(`/api/conversations/${agentId}`, { json: params }).json<Task>();
    },
  });
}
