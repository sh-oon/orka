import { useEffect, useRef } from 'react';
import * as Linking from 'expo-linking';
import { router, useRootNavigationState } from 'expo-router';
import { useWebView } from '../contexts/webview-context';

const TAB_MAP: Record<string, string> = {
  '/': 'home',
  '/activity': 'activity',
  '/store': 'store',
  '/profile': 'profile',
};

const findTabForPath = (path: string): string | undefined => {
  if (TAB_MAP[path]) return TAB_MAP[path];
  const prefix = Object.keys(TAB_MAP).find((key) => key !== '/' && path.startsWith(key));
  return prefix ? TAB_MAP[prefix] : undefined;
};

const handleDeepLink = (
  url: string,
  webViewRef: React.RefObject<{ navigate: (path: string) => void } | null>
) => {
  const parsed = Linking.parse(url);
  const path = parsed.path ? `/${parsed.path}` : '/';
  const query = parsed.queryParams
    ? `?${new URLSearchParams(parsed.queryParams as Record<string, string>).toString()}`
    : '';
  const fullPath = `${path}${query}`;

  const tab = findTabForPath(path);

  if (tab) {
    router.navigate(`/(tabs)/${tab}` as never);
    setTimeout(() => {
      webViewRef.current?.navigate(fullPath);
    }, 100);
  } else {
    webViewRef.current?.navigate(fullPath);
  }
};

export function useDeepLink(): void {
  const { webViewRef } = useWebView();
  const navigationState = useRootNavigationState();
  const initialHandled = useRef(false);

  useEffect(() => {
    const subscription = Linking.addEventListener('url', ({ url }) => {
      handleDeepLink(url, webViewRef);
    });

    return () => subscription.remove();
  }, [webViewRef]);

  // Initial URL은 navigation이 준비된 후에만 처리
  useEffect(() => {
    if (!navigationState?.key || initialHandled.current) return;
    initialHandled.current = true;

    // 네비게이터 마운트 완료 대기 후 처리
    const timer = setTimeout(() => {
      Linking.getInitialURL().then((url) => {
        if (url) {
          handleDeepLink(url, webViewRef);
        }
      });
    }, 300);

    return () => clearTimeout(timer);
  }, [navigationState?.key, webViewRef]);
}
