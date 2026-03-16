import { createAuthStore } from '@orka/auth-kit';
import { apiClient } from '@/lib/api-client';

export const useAuthStore = createAuthStore({
  apiClient,
  endpoints: {
    me: '/auth/me',
    login: '/auth/login',
    register: '/auth/register',
    logout: '/auth/logout',
  },
});
