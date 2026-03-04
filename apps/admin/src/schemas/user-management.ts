import { z } from 'zod';
import { planSchema } from './plan';

export const managedUserSchema = z.object({
  id: z.string(),
  email: z.string(),
  name: z.string().nullable(),
  plan: planSchema.nullable(),
  createdAt: z.string(),
});

export type ManagedUser = z.infer<typeof managedUserSchema>;

export const userUsageSchema = z.object({
  plan: planSchema.nullable(),
  dailyCount: z.number(),
  monthlyCount: z.number(),
  dailyLimit: z.number(),
  monthlyLimit: z.number(),
});

export type UserUsage = z.infer<typeof userUsageSchema>;

export const paginatedUsersSchema = z.object({
  data: z.array(managedUserSchema),
  total: z.number(),
  page: z.number(),
  limit: z.number(),
});

export type PaginatedUsers = z.infer<typeof paginatedUsersSchema>;
