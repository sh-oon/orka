import type { KyInstance } from 'ky';

export interface User {
  id: string;
  email: string;
  name?: string;
}

export interface AuthStoreOptions {
  apiClient: KyInstance;
  endpoints?: {
    me?: string;
    login?: string;
    register?: string;
    logout?: string;
  };
  onAuthChange?: (isAuthenticated: boolean) => void;
  singleton?: boolean;
}

export interface AuthState {
  user: User | null;
  isLoading: boolean;
  initialize: () => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, name?: string) => Promise<void>;
  logout: () => Promise<void>;
}
