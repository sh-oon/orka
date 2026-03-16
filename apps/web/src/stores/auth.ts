import { createAuthStore } from '@orka/auth-kit';
import { apiClient } from '@/lib/api-client';
import { isWebView, postToNative } from '@/lib/webview-bridge';

export const useAuthStore = createAuthStore({
  apiClient,
  singleton: true,
  onAuthChange: (isAuthenticated) => {
    if (isWebView()) {
      postToNative({ type: 'AUTH_STATE', payload: { isAuthenticated } });
    }
  },
});
