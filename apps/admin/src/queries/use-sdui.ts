import type { SDUIScreen } from '@orka/types';
import { useSuspenseQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';

export const sduiKeys = {
  screen: (screenId: string) => ['sdui', 'screen', screenId] as const,
};

export function useSduiScreen(screenId: string) {
  return useSuspenseQuery({
    queryKey: sduiKeys.screen(screenId),
    queryFn: async () => {
      return apiClient.get(`/sdui/screens/${screenId}`).json<SDUIScreen>();
    },
  });
}
