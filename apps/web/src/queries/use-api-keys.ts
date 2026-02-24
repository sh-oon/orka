import { useMutation, useQueryClient, useSuspenseQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import {
  apiKeyRecordSchema,
  createApiKeyResponseSchema,
  type ApiKeyRecord,
  type CreateApiKeyResponse,
} from '@/schemas';

export const apiKeyKeys = {
  all: ['api-keys'] as const,
};

export function useApiKeys() {
  return useSuspenseQuery({
    queryKey: apiKeyKeys.all,
    queryFn: async () => {
      const data = await apiClient.get('api/api-keys').json<unknown[]>();
      return data.map((item) => apiKeyRecordSchema.parse(item));
    },
  });
}

export function useCreateApiKey() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (name: string): Promise<CreateApiKeyResponse> => {
      const data = await apiClient.post('api/api-keys', { json: { name } }).json();
      return createApiKeyResponseSchema.parse(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: apiKeyKeys.all });
    },
  });
}

export function useDeleteApiKey() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await apiClient.delete(`api/api-keys/${id}`).json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: apiKeyKeys.all });
    },
  });
}
