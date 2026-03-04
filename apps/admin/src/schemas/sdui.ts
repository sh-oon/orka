import { z } from 'zod';

export const sduiScreenSchema = z.object({
  id: z.string(),
  title: z.string(),
  root: z.any(),
});

export type SduiScreenRecord = z.infer<typeof sduiScreenSchema>;
