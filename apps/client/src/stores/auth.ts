import { create } from 'zustand';
import { apiClient } from '@/lib/api-client';
import { isWebView, postToNative } from '@/lib/webview-bridge';
import { type User, userSchema } from '@/schemas/auth';

interface AuthState {
  user: User | null;
  isLoading: boolean;
  initialize: () => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, name?: string) => Promise<void>;
  logout: () => Promise<void>;
}

let initPromise: Promise<void> | null = null;

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isLoading: true,
  initialize: async () => {
    if (initPromise) return initPromise;
    initPromise = (async () => {
      try {
        const data = await apiClient.get('auth/me').json();
        set({ user: userSchema.parse(data), isLoading: false });
      } catch {
        set({ user: null, isLoading: false });
      }
    })();
    return initPromise;
  },
  login: async (email, password) => {
    const data = await apiClient.post('auth/login', { json: { email, password } }).json();
    set({ user: userSchema.parse(data) });
    if (isWebView()) {
      postToNative({ type: 'AUTH_STATE', payload: { isAuthenticated: true } });
    }
  },
  register: async (email, password, name?) => {
    const data = await apiClient.post('auth/register', { json: { email, password, name } }).json();
    set({ user: userSchema.parse(data) });
    if (isWebView()) {
      postToNative({ type: 'AUTH_STATE', payload: { isAuthenticated: true } });
    }
  },
  logout: async () => {
    await apiClient
      .post('auth/logout')
      .json()
      .catch(() => {});
    set({ user: null });
    if (isWebView()) {
      postToNative({ type: 'AUTH_STATE', payload: { isAuthenticated: false } });
    }
  },
}));
