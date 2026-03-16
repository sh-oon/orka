import { createApiClient } from '@orka/query-core';

export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

export const apiClient = createApiClient({ prefixUrl: API_URL });
