import { useMutation, useQuery, useQueryClient, useSuspenseQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import type {
  CreatePlanInput,
  PlanDetailRecord,
  PlanRecord,
  UpdatePlanInput,
  UsageOverview,
} from '@/schemas';

export const planKeys = {
  all: ['plans'] as const,
  detail: (id: string) => ['plans', id] as const,
  usageOverview: ['plans', 'usage', 'overview'] as const,
};

export function usePlans() {
  return useSuspenseQuery({
    queryKey: planKeys.all,
    queryFn: () => apiClient.get('/api/plans').json<PlanRecord[]>(),
  });
}

export function usePlan(id: string) {
  return useSuspenseQuery({
    queryKey: planKeys.detail(id),
    queryFn: () => apiClient.get(`/api/plans/${id}`).json<PlanDetailRecord>(),
  });
}

export function useCreatePlan() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreatePlanInput) =>
      apiClient.post('/api/plans', { json: data }).json<PlanRecord>(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: planKeys.all });
    },
  });
}

export function useUpdatePlan(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: UpdatePlanInput) =>
      apiClient.patch(`/api/plans/${id}`, { json: data }).json<PlanRecord>(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: planKeys.all });
      queryClient.invalidateQueries({ queryKey: planKeys.detail(id) });
    },
  });
}

export function useDeletePlan() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiClient.delete(`/api/plans/${id}`).json(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: planKeys.all });
    },
  });
}

export function useAssignAgents(planId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (agentIds: string[]) =>
      apiClient.put(`/api/plans/${planId}/agents`, { json: { agentIds } }).json(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: planKeys.detail(planId) });
    },
  });
}

export function useUsageOverview() {
  return useQuery({
    queryKey: planKeys.usageOverview,
    queryFn: () => apiClient.get('/api/plans/usage/overview').json<UsageOverview>(),
  });
}
