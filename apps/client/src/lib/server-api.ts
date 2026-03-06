import { cookies } from 'next/headers';

const API_URL = process.env.API_URL || 'http://localhost:4000';

export async function serverFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get('a2a_session');

  const res = await fetch(`${API_URL}/${path}`, {
    ...init,
    headers: {
      ...init?.headers,
      Cookie: sessionCookie ? `a2a_session=${sessionCookie.value}` : '',
    },
    cache: 'no-store',
  });

  if (!res.ok) {
    throw new Error(`API error: ${res.status}`);
  }

  return res.json();
}
