import { useCallback } from 'react';
import { useFocusEffect } from 'expo-router';
import { useWebView } from '../contexts/webview-context';

const TAB_PATHS: Record<string, string> = {
  home: '/',
  activity: '/activity',
  store: '/store',
  profile: '/profile',
};

export function useTabFocusNavigate(tabName: string): void {
  const { webViewRef, setActiveTab } = useWebView();

  useFocusEffect(
    useCallback(() => {
      setActiveTab(tabName);
      const path = TAB_PATHS[tabName] ?? '/';
      webViewRef.current?.navigate(path);
    }, [tabName, webViewRef, setActiveTab])
  );
}
