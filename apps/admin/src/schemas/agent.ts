import { z } from 'zod';

export const agentRecordSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string(),
  url: z.string().nullable(),
  version: z.string(),
  capabilities: z.object({
    streaming: z.boolean(),
    pushNotifications: z.boolean(),
    stateTransitionHistory: z.boolean(),
  }),
  skills: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      description: z.string(),
      tags: z.array(z.string()),
      examples: z.array(z.string()).optional(),
    })
  ),
  authentication: z
    .object({
      schemes: z.array(z.string()),
      credentials: z.string().optional(),
    })
    .optional(),
  defaultInputModes: z.array(z.string()).optional(),
  defaultOutputModes: z.array(z.string()).optional(),
  isPublic: z.boolean().default(true),
  createdAt: z.string(),
});

export type AgentRecord = z.infer<typeof agentRecordSchema>;
