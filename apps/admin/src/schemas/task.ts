import { z } from 'zod';

export const taskStatusSchema = z.object({
  state: z.string(),
  timestamp: z.string(),
  message: z
    .object({
      role: z.string(),
      parts: z.array(z.any()),
    })
    .optional(),
});

export type TaskStatusRecord = z.infer<typeof taskStatusSchema>;

const partSchema = z.object({
  type: z.string(),
  text: z.string().optional(),
  file: z.any().optional(),
  data: z.any().optional(),
});

export const messageSchema = z.object({
  role: z.string(),
  parts: z.array(partSchema),
});

export const artifactSchema = z.object({
  index: z.number(),
  name: z.string().optional(),
  description: z.string().optional(),
  parts: z.array(partSchema),
});

export const taskSchema = z.object({
  id: z.string(),
  sessionId: z.string().optional(),
  status: taskStatusSchema,
  history: z.array(messageSchema).optional(),
  artifacts: z.array(artifactSchema).optional(),
  metadata: z.record(z.string(), z.any()).optional(),
});

export type TaskRecord = z.infer<typeof taskSchema>;
