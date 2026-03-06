// ---------------------------------------------------------------------------
// WebView Bridge — RN ↔ Web 통신 유틸리티
// ---------------------------------------------------------------------------

declare global {
  interface Window {
    ReactNativeWebView?: {
      postMessage: (message: string) => void;
    };
  }
}

// --- Message Types ---

export interface SafeAreaInsets {
  top: number;
  bottom: number;
  left: number;
  right: number;
}

export type NativeToWebMessage =
  | { type: 'SAFE_AREA_INSETS'; payload: SafeAreaInsets }
  | { type: 'BACK_PRESSED' }
  | { type: 'NAVIGATE'; payload: { url: string } }
  | { type: 'APP_STATE_CHANGE'; payload: { state: string } };

export type WebToNativeMessage =
  | { type: 'READY' }
  | { type: 'NAVIGATION_STATE'; payload: { url: string; canGoBack: boolean } }
  | { type: 'HAPTIC'; payload: { style: string } }
  | { type: 'AUTH_STATE'; payload: { isAuthenticated: boolean } };

// --- Helpers ---

export const isWebView = (): boolean =>
  typeof window !== 'undefined' && !!window.ReactNativeWebView;

export const postToNative = (message: WebToNativeMessage): void => {
  window.ReactNativeWebView?.postMessage(JSON.stringify(message));
};

export const addBridgeListener = (
  listener: (message: NativeToWebMessage) => void
): (() => void) => {
  const handler = (event: MessageEvent) => {
    try {
      const data = typeof event.data === 'string' ? JSON.parse(event.data) : event.data;
      if (data?.type) {
        listener(data as NativeToWebMessage);
      }
    } catch {
      // ignore non-bridge messages
    }
  };

  window.addEventListener('message', handler);
  document.addEventListener('message', handler as EventListener);

  return () => {
    window.removeEventListener('message', handler);
    document.removeEventListener('message', handler as EventListener);
  };
};
