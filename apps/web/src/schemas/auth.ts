import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email('올바른 이메일을 입력해주세요'),
  password: z.string().min(1, '비밀번호를 입력해주세요'),
});

export type LoginInput = z.infer<typeof loginSchema>;

export const registerSchema = z.object({
  email: z.string().email('올바른 이메일을 입력해주세요'),
  password: z
    .string()
    .min(8, '비밀번호는 8자 이상이어야 합니다')
    .regex(/[a-z]/, '소문자를 포함해야 합니다')
    .regex(/[A-Z]/, '대문자를 포함해야 합니다')
    .regex(/\d/, '숫자를 포함해야 합니다')
    .regex(/[@$!%*?&]/, '특수문자(@$!%*?&)를 포함해야 합니다'),
  name: z.string().optional(),
});

export type RegisterInput = z.infer<typeof registerSchema>;

export const userSchema = z.object({
  id: z.string(),
  email: z.string(),
  name: z.string().optional(),
});

export type User = z.infer<typeof userSchema>;
