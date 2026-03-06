'use client';

import { useEffect } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import {
  addBridgeListener,
  isWebView,
  type NativeToWebMessage,
  postToNative,
} from './webview-bridge';

export const useWebViewBridge = (): void => {
  const pathname = usePathname();
  const searchParams = useSearchParams();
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
            router.back();
          }
          break;
        }
        case 'NAVIGATE': {
          router.push(message.payload.url);
          break;
        }
        case 'APP_STATE_CHANGE':
          break;
      }
    });

    return unsubscribe;
  }, [router]);

  // Sync navigation state to native
  useEffect(() => {
    if (!isWebView()) return;

    const search = searchParams.toString();
    const url = search ? `${pathname}?${search}` : pathname;

    postToNative({
      type: 'NAVIGATION_STATE',
      payload: {
        url,
        canGoBack: window.history.length > 1,
      },
    });
  }, [pathname, searchParams]);
};
