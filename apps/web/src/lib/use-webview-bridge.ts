// ---------------------------------------------------------------------------
// useWebViewBridge — 웹앱의 브릿지 훅 (Web → Native 메시지 발신 지점)
// ---------------------------------------------------------------------------

import { useEffect } from 'react';
import { focusManager } from '@tanstack/react-query';
import { useLocation, useRouter } from '@tanstack/react-router';
import {
  addBridgeListener,
  isWebView,
  type NativeToWebMessage,
  postToNative,
} from './webview-bridge';

export const useWebViewBridge = (): void => {
  const { pathname } = useLocation();
  const search = useLocation({ select: (l) => l.searchStr });
  const router = useRouter();

  // Send READY signal & listen for native messages
  useEffect(() => {
    if (!isWebView()) return;

    postToNative({ type: 'READY' });

    const unsubscribe = addBridgeListener((message: NativeToWebMessage) => {
      switch (message.type) {
        case 'SAFE_AREA_INSETS': {
          const { top, bottom, left, right } = message.payload;
          const root = document.documentElement;
          root.style.setProperty('--sat', `${top}px`);
          root.style.setProperty('--sab', `${bottom}px`);
          root.style.setProperty('--sal', `${left}px`);
          root.style.setProperty('--sar', `${right}px`);
          break;
        }
        case 'BACK_PRESSED': {
          if (window.history.length > 1) {
            window.history.back();
          }
          break;
        }
        case 'NAVIGATE': {
          router.navigate({ to: message.payload.url });
          break;
        }
        case 'APP_STATE_CHANGE': {
          focusManager.setFocused(message.payload.state === 'active');
          break;
        }
      }
    });

    return unsubscribe;
  }, [router]);

  // Sync navigation state to native
  useEffect(() => {
    if (!isWebView()) return;

    const url = search ? `${pathname}?${search}` : pathname;

    postToNative({
      type: 'NAVIGATION_STATE',
      payload: {
        url,
        canGoBack: window.history.length > 1,
      },
    });

    // Hide tab bar on chat page
    const isChatPage = pathname.startsWith('/chat');
    postToNative({
      type: 'TAB_BAR_VISIBLE',
      payload: { visible: !isChatPage },
    });
  }, [pathname, search]);
};
