import { usageKeys } from '@orka/query-core';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';

interface MyUsage {
  plan: {
    id: string;
    name: string;
    slug: string;
    dailyLimit: number;
    monthlyLimit: number;
  } | null;
  dailyCount: number;
  monthlyCount: number;
  dailyLimit: number;
  monthlyLimit: number;
}

export { usageKeys };

export function useMyUsage() {
  return useQuery({
    queryKey: usageKeys.me,
    queryFn: () => apiClient.get('plans/me/usage').json<MyUsage>(),
  });
}
