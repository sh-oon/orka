'use client';

// ---------------------------------------------------------------------------
// useWebViewBridge — 웹앱의 브릿지 훅 (Web → Native 메시지 발신 지점)
// ---------------------------------------------------------------------------
//
// 역할:
// 1. 마운트 시 READY 신호를 네이티브에 전송
// 2. Native → Web 메시지를 수신하여 웹앱에 반영 (safe area, 뒤로가기, 네비게이션 등)
// 3. pathname 변경 시 네이티브에 NAVIGATION_STATE, TAB_BAR_VISIBLE 등을 전송
//
// 네이티브 UI를 제어하는 메시지를 추가할 때 이 파일의 pathname effect에서
// postToNative()를 호출하면 됩니다.
// ---------------------------------------------------------------------------

import { useEffect } from 'react';
import { focusManager } from '@tanstack/react-query';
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

    const search = searchParams.toString();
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
  }, [pathname, searchParams]);
};
