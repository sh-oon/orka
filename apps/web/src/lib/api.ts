/**
 * Simple fetch wrapper that communicates with the BFF via Vite's dev proxy.
 *
 * All requests use relative paths (e.g. `/api/agents`, `/auth/login`) which
 * are proxied by Vite to `http://localhost:3001` during development.
 *
 * Authentication is handled entirely via HTTP-only session cookies managed
 * by the BFF -- no tokens are stored or sent from the client.
 */

export interface ApiError {
  message: string;
  statusCode?: number;
}

export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  const { headers, ...rest } = options;

  const res = await fetch(path, {
    headers: {
      'Content-Type': 'application/json',
      ...(headers as Record<string, string>),
    },
    credentials: 'include',
    ...rest,
  });

  if (!res.ok) {
    const err: ApiError = await res.json().catch(() => ({ message: 'Request failed' }));
    throw new Error(err.message || `HTTP ${res.status}`);
  }

  return res.json();
}
