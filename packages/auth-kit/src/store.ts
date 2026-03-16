import { create } from 'zustand';
import { userSchema } from './schemas';
import type { AuthState, AuthStoreOptions } from './types';

const DEFAULT_ENDPOINTS = {
  me: 'auth/me',
  login: 'auth/login',
  register: 'auth/register',
  logout: 'auth/logout',
};

export function createAuthStore(options: AuthStoreOptions) {
  const { apiClient, onAuthChange } = options;
  const endpoints = { ...DEFAULT_ENDPOINTS, ...options.endpoints };
  const useSingleton = options.singleton !== false;

  let initPromise: Promise<void> | null = null;

  return create<AuthState>((set) => ({
    user: null,
    isLoading: true,
    initialize: async () => {
      if (useSingleton) {
        if (initPromise) return initPromise;
        initPromise = (async () => {
          try {
            const data = await apiClient.get(endpoints.me).json();
            set({ user: userSchema.parse(data), isLoading: false });
          } catch {
            set({ user: null, isLoading: false });
          }
        })();
        return initPromise;
      }
      try {
        const data = await apiClient.get(endpoints.me).json();
        set({ user: userSchema.parse(data), isLoading: false });
      } catch {
        set({ user: null, isLoading: false });
      }
    },
    login: async (email, password) => {
      const data = await apiClient.post(endpoints.login, { json: { email, password } }).json();
      set({ user: userSchema.parse(data) });
      onAuthChange?.(true);
    },
    register: async (email, password, name?) => {
      const data = await apiClient
        .post(endpoints.register, { json: { email, password, name } })
        .json();
      set({ user: userSchema.parse(data) });
      onAuthChange?.(true);
    },
    logout: async () => {
      await apiClient
        .post(endpoints.logout)
        .json()
        .catch(() => {});
      set({ user: null });
      onAuthChange?.(false);
    },
  }));
}
