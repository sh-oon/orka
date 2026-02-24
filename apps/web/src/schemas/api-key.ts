import { z } from 'zod';

export const createApiKeySchema = z.object({
  name: z.string().min(1, 'Key name is required'),
});

export type CreateApiKeyInput = z.infer<typeof createApiKeySchema>;

export const apiKeyRecordSchema = z.object({
  id: z.string(),
  name: z.string(),
  keyPrefix: z.string(),
  active: z.boolean(),
  createdAt: z.string(),
  lastUsedAt: z.string().nullable(),
});

export type ApiKeyRecord = z.infer<typeof apiKeyRecordSchema>;

export const createApiKeyResponseSchema = apiKeyRecordSchema.extend({
  key: z.string(),
});

export type CreateApiKeyResponse = z.infer<typeof createApiKeyResponseSchema>;
