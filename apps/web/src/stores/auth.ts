import { create } from 'zustand';
import { apiClient } from '@/lib/api-client';
import { userSchema, type User } from '@/schemas/auth';

interface AuthState {
  user: User | null;
  isLoading: boolean;
  initialize: () => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, name?: string) => Promise<void>;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isLoading: true,
  initialize: async () => {
    try {
      const data = await apiClient.get('auth/me').json();
      set({ user: userSchema.parse(data), isLoading: false });
    } catch {
      set({ user: null, isLoading: false });
    }
  },
  login: async (email, password) => {
    const data = await apiClient.post('auth/login', { json: { email, password } }).json();
    set({ user: userSchema.parse(data) });
  },
  register: async (email, password, name?) => {
    const data = await apiClient
      .post('auth/register', { json: { email, password, name } })
      .json();
    set({ user: userSchema.parse(data) });
  },
  logout: async () => {
    await apiClient
      .post('auth/logout')
      .json()
      .catch(() => {});
    set({ user: null });
  },
}));
