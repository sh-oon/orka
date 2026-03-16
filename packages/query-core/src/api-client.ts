import type { KyInstance } from 'ky';
import ky from 'ky';

export interface ApiClientOptions {
  prefixUrl?: string;
  credentials?: RequestCredentials;
}

export function createApiClient(options: ApiClientOptions = {}): KyInstance {
  return ky.create({
    prefixUrl: options.prefixUrl,
    credentials: options.credentials ?? 'include',
    hooks: {
      beforeError: [
        async (error) => {
          const { response } = error;
          if (response) {
            try {
              const body: { message?: string } = await response.json();
              error.message = body.message || `HTTP ${response.status}`;
            } catch {
              /* noop */
            }
          }
          return error;
        },
      ],
    },
  });
}
