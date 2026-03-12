import type { Artifact, Task } from '@orka/types';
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

export interface SessionSummary {
  sessionId: string;
  taskId: string;
  preview: string;
  status: string;
  timestamp: string;
  createdAt: string;
  taskCount: number;
  artifactCount: number;
  usageCount: number;
}

interface SessionListResponse {
  data: SessionSummary[];
  nextCursor: string | null;
}

export interface ArtifactSummary {
  id: string;
  name: string | null;
  description: string | null;
  parts: Artifact['parts'];
  index: number;
  taskId: string;
  sessionId: string | null;
  createdAt: string;
}

interface ArtifactListResponse {
  data: ArtifactSummary[];
  nextCursor: string | null;
}

export const taskKeys = {
  all: ['tasks'] as const,
  sessions: ['tasks', 'sessions'] as const,
  artifacts: ['tasks', 'artifacts'] as const,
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

export function useSessions() {
  return useSuspenseInfiniteQuery({
    queryKey: taskKeys.sessions,
    queryFn: async ({ pageParam }) => {
      const searchParams: Record<string, string> = {};
      if (pageParam) searchParams.cursor = pageParam;
      return apiClient.get('tasks/sessions', { searchParams }).json<SessionListResponse>();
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
      return apiClient.get('tasks/artifacts', { searchParams }).json<ArtifactListResponse>();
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
      queryClient.invalidateQueries({ queryKey: taskKeys.sessions });
      queryClient.invalidateQueries({ queryKey: taskKeys.artifacts });
    },
  });
}
