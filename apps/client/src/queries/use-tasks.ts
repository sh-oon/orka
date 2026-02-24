import { useSuspenseQuery } from '@tanstack/react-query';
import type { Task } from '@a2a/types';
import { apiClient } from '@/lib/api-client';

export const taskKeys = {
  all: ['tasks'] as const,
  byAgent: (agentId: string) => ['tasks', 'agent', agentId] as const,
  detail: (id: string) => ['tasks', id] as const,
};

export function useMyTasks() {
  return useSuspenseQuery({
    queryKey: taskKeys.all,
    queryFn: async () => {
      return apiClient.get('api/tasks').json<Task[]>();
    },
  });
}

export function useTasksByAgent(agentId: string) {
  return useSuspenseQuery({
    queryKey: taskKeys.byAgent(agentId),
    queryFn: async () => {
      const data = await apiClient.get(`api/tasks/agent/${agentId}`).json<Task[]>();
      return data.sort(
        (a, b) =>
          new Date(b.status.timestamp).getTime() - new Date(a.status.timestamp).getTime(),
      );
    },
  });
}

export function useTask(id: string) {
  return useSuspenseQuery({
    queryKey: taskKeys.detail(id),
    queryFn: async () => {
      return apiClient.get(`api/tasks/${id}`).json<Task>();
    },
  });
}
