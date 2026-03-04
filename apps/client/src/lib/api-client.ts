import ky from 'ky';

export const apiClient = ky.create({
  prefixUrl: '/',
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
