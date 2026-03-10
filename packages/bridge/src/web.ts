// ---------------------------------------------------------------------------
// WebView Bridge — 웹앱(Next.js) 전용 유틸리티
// ---------------------------------------------------------------------------
//
// 이 모듈은 브라우저/WebView 환경에서만 사용됩니다.
// React Native 쪽에서는 타입만 import하세요.
//
// - isWebView(): WebView 내에서 실행 중인지 판별
// - postToNative(): Web → Native 메시지 전송
// - addBridgeListener(): Native → Web 메시지 수신 리스너 등록
// ---------------------------------------------------------------------------

import type { NativeToWebMessage, WebToNativeMessage } from './types';

declare global {
  interface Window {
    ReactNativeWebView?: {
      postMessage: (message: string) => void;
    };
  }
}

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
