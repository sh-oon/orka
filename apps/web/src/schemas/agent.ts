import { z } from 'zod';

const skillInputSchema = z.object({
  name: z.string().min(1, 'Skill name is required'),
  description: z.string(),
  tags: z.array(z.string()).default([]),
  examples: z.array(z.string()).default([]),
});

export const createAgentSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  description: z.string().min(1, 'Description is required'),
  url: z.string().url('Valid URL is required'),
  version: z.string().min(1, 'Version is required'),
  capabilities: z.object({
    streaming: z.boolean(),
    pushNotifications: z.boolean(),
    stateTransitionHistory: z.boolean(),
  }),
  skills: z.array(skillInputSchema).min(0),
  defaultInputModes: z.array(z.string()).default(['text/plain']),
  defaultOutputModes: z.array(z.string()).default(['text/plain']),
  authentication: z
    .object({
      schemes: z.array(z.string()),
    })
    .default({ schemes: ['Bearer'] }),
});

export type CreateAgentInput = z.infer<typeof createAgentSchema>;

export const updateAgentSchema = createAgentSchema
  .pick({
    name: true,
    description: true,
    url: true,
    version: true,
    capabilities: true,
  })
  .partial();

export type UpdateAgentInput = z.infer<typeof updateAgentSchema>;

export const agentRecordSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string(),
  url: z.string(),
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
    }),
  ),
  authentication: z
    .object({
      schemes: z.array(z.string()),
      credentials: z.string().optional(),
    })
    .optional(),
  defaultInputModes: z.array(z.string()).optional(),
  defaultOutputModes: z.array(z.string()).optional(),
  createdAt: z.string(),
});

export type AgentRecord = z.infer<typeof agentRecordSchema>;
