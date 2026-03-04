import { useMutation, useQueryClient, useSuspenseQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import type { PaginatedUsers, UserUsage } from '@/schemas';

export const userKeys = {
  all: (page: number) => ['users', page] as const,
  usage: (userId: string) => ['users', userId, 'usage'] as const,
};

export function useUsers(page = 1, limit = 20) {
  return useSuspenseQuery({
    queryKey: userKeys.all(page),
    queryFn: () =>
      apiClient.get('/api/plans/users', { searchParams: { page, limit } }).json<PaginatedUsers>(),
  });
}

export function useUserUsage(userId: string) {
  return useSuspenseQuery({
    queryKey: userKeys.usage(userId),
    queryFn: () => apiClient.get(`/api/plans/users/${userId}/usage`).json<UserUsage>(),
  });
}

export function useChangeUserPlan() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ userId, planId }: { userId: string; planId: string }) =>
      apiClient.patch(`/api/plans/users/${userId}`, { json: { planId } }).json(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
    },
  });
}
