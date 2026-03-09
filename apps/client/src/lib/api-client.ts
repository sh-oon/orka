import ky from 'ky';

const isServer = typeof window === 'undefined';
const API_URL = process.env.API_URL || 'http://localhost:4000';

export const apiClient = ky.create({
  prefixUrl: isServer ? API_URL : '/',
  credentials: 'include',
  hooks: {
    beforeRequest: isServer
      ? [
          (request: Request) => {
            // Next.js rewrites strip /api/ prefix on client side.
            // Replicate this for server-side requests going directly to API.
            const url = new URL(request.url);
            if (url.pathname.startsWith('/api/')) {
              url.pathname = url.pathname.replace(/^\/api/, '');
              return new Request(url, request);
            }
          },
        ]
      : [],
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
