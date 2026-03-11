import type { Task } from '@orka/types';
import {
  useMutation,
  useQueryClient,
  useSuspenseInfiniteQuery,
  useSuspenseQuery,
} from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';

interface TaskListResponse {
  data: Task[];
  nextCursor: string | null;
}

export const taskKeys = {
  all: ['tasks'] as const,
  byAgent: (agentId: string) => ['tasks', 'agent', agentId] as const,
  detail: (id: string) => ['tasks', id] as const,
};

export function useMyTasks() {
  return useSuspenseInfiniteQuery({
    queryKey: taskKeys.all,
    queryFn: async ({ pageParam }) => {
      const searchParams: Record<string, string> = {};
      if (pageParam) searchParams.cursor = pageParam;
      return apiClient.get('tasks', { searchParams }).json<TaskListResponse>();
    },
    initialPageParam: null as string | null,
    getNextPageParam: (lastPage) => lastPage.nextCursor,
  });
}

export function useTasksByAgent(agentId: string) {
  return useSuspenseQuery({
    queryKey: taskKeys.byAgent(agentId),
    queryFn: async () => {
      const data = await apiClient.get(`tasks/agent/${agentId}`).json<Task[]>();
      return data.sort(
        (a, b) => new Date(b.status.timestamp).getTime() - new Date(a.status.timestamp).getTime()
      );
    },
  });
}

export function useTask(id: string) {
  return useSuspenseQuery({
    queryKey: taskKeys.detail(id),
    queryFn: async () => {
      return apiClient.get(`tasks/${id}`).json<Task>();
    },
  });
}

export function useDeleteTasks() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (ids: string[]) => {
      await apiClient.post('tasks/delete-batch', { json: { ids } });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: taskKeys.all });
    },
  });
}
