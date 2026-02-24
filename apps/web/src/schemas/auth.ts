import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email('Valid email is required'),
  password: z.string().min(1, 'Password is required'),
});

export type LoginInput = z.infer<typeof loginSchema>;

export const registerSchema = z.object({
  email: z.string().email('Valid email is required'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  name: z.string().optional(),
});

export type RegisterInput = z.infer<typeof registerSchema>;

export const userSchema = z.object({
  id: z.string(),
  email: z.string(),
  name: z.string().optional(),
});

export type User = z.infer<typeof userSchema>;
