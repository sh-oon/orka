import type { ArtifactSummary, CursorPaginatedResponse, SessionSummary } from '@orka/query-core';
import { sessionKeys, taskKeys } from '@orka/query-core';
import type { Task } from '@orka/types';
import {
  useMutation,
  useQueryClient,
  useSuspenseInfiniteQuery,
  useSuspenseQuery,
} from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';

export type { ArtifactSummary, SessionSummary };

export { sessionKeys, taskKeys };

export function useMyTasks() {
  return useSuspenseInfiniteQuery({
    queryKey: taskKeys.all,
    queryFn: async ({ pageParam }) => {
      const searchParams: Record<string, string> = {};
      if (pageParam) searchParams.cursor = pageParam;
      return apiClient.get('tasks', { searchParams }).json<CursorPaginatedResponse<Task>>();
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

export function useSessions() {
  return useSuspenseInfiniteQuery({
    queryKey: sessionKeys.all,
    queryFn: async ({ pageParam }) => {
      const searchParams: Record<string, string> = {};
      if (pageParam) searchParams.cursor = pageParam;
      return apiClient
        .get('sessions', { searchParams })
        .json<CursorPaginatedResponse<SessionSummary>>();
    },
    initialPageParam: null as string | null,
    getNextPageParam: (lastPage) => lastPage.nextCursor,
  });
}

export function useUserArtifacts() {
  return useSuspenseInfiniteQuery({
    queryKey: taskKeys.artifacts,
    queryFn: async ({ pageParam }) => {
      const searchParams: Record<string, string> = {};
      if (pageParam) searchParams.cursor = pageParam;
      return apiClient
        .get('tasks/artifacts', { searchParams })
        .json<CursorPaginatedResponse<ArtifactSummary>>();
    },
    initialPageParam: null as string | null,
    getNextPageParam: (lastPage) => lastPage.nextCursor,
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
      queryClient.invalidateQueries({ queryKey: sessionKeys.all });
      queryClient.invalidateQueries({ queryKey: taskKeys.artifacts });
    },
  });
}
