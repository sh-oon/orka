import { z } from 'zod';

export const planSchema = z.object({
  id: z.string(),
  name: z.string(),
  slug: z.string(),
  description: z.string(),
  dailyLimit: z.number(),
  monthlyLimit: z.number(),
  isDefault: z.boolean(),
  isActive: z.boolean(),
  sortOrder: z.number(),
  createdAt: z.string(),
  updatedAt: z.string(),
  _count: z
    .object({
      users: z.number(),
      agents: z.number(),
    })
    .optional(),
});

export type PlanRecord = z.infer<typeof planSchema>;

export const planDetailSchema = planSchema.extend({
  agents: z.array(
    z.object({
      id: z.string(),
      agentId: z.string(),
      agent: z.object({
        id: z.string(),
        name: z.string(),
        description: z.string(),
      }),
    })
  ),
});

export type PlanDetailRecord = z.infer<typeof planDetailSchema>;

export const createPlanSchema = z.object({
  name: z.string().min(1),
  slug: z.string().min(1),
  description: z.string().optional(),
  dailyLimit: z.number().min(1),
  monthlyLimit: z.number().min(1),
  isDefault: z.boolean().optional(),
  sortOrder: z.number().optional(),
});

export type CreatePlanInput = z.infer<typeof createPlanSchema>;

export const updatePlanSchema = createPlanSchema.partial().extend({
  isActive: z.boolean().optional(),
});

export type UpdatePlanInput = z.infer<typeof updatePlanSchema>;

export const usageOverviewSchema = z.object({
  todayRequests: z.number(),
  monthlyRequests: z.number(),
  activeUsers: z.number(),
});

export type UsageOverview = z.infer<typeof usageOverviewSchema>;
