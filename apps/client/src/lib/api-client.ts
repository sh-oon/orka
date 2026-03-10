import ky from 'ky';

export const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

export const apiClient = ky.create({
  prefixUrl: API_URL,
  credentials: 'include',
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
