// ---------------------------------------------------------------------------
// WebView Context — 브릿지 상태 저장소
// ---------------------------------------------------------------------------
//
// web-app-view.tsx에서 수신한 메시지의 결과를 상태로 저장하고,
// _layout.tsx 등 네이티브 UI 컴포넌트에서 읽어 반영합니다.
//
// 새 브릿지 상태를 추가하려면:
// 1. interface에 상태 + setter 추가 (예: tabRoles, setTabRole)
// 2. Provider 내부에 useState + useCallback 추가
// 3. value 객체와 useMemo deps에 포함
// ---------------------------------------------------------------------------

import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import type { WebAppViewHandle } from '../components/web-app-view';
import { DEV_WEB_APP_URL } from '../constants/config';
import { useServiceDiscovery } from '../hooks/use-service-discovery';

interface WebViewContextValue {
  webViewRef: React.RefObject<WebAppViewHandle | null>;
  webAppUrl: string | null;
  isSearching: boolean;
  hasTimedOut: boolean;
  retryDiscovery: () => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  tabBarVisible: boolean;
  setTabBarVisible: (visible: boolean) => void;
}

const WebViewContext = createContext<WebViewContextValue | null>(null);

export function WebViewProvider({ children }: { children: React.ReactNode }) {
  const webViewRef = useRef<WebAppViewHandle>(null);
  const { serverUrl, isSearching, hasTimedOut, retry } = useServiceDiscovery({
    enabled: !__DEV__,
  });
  const webAppUrl = __DEV__ ? DEV_WEB_APP_URL : serverUrl;
  const [activeTab, setActiveTabState] = useState('home');
  const [tabBarVisible, setTabBarVisibleState] = useState(true);

  const setActiveTab = useCallback((tab: string) => {
    setActiveTabState(tab);
  }, []);

  const setTabBarVisible = useCallback((visible: boolean) => {
    setTabBarVisibleState(visible);
  }, []);

  const value = useMemo(
    () => ({
      webViewRef,
      webAppUrl,
      isSearching,
      hasTimedOut,
      retryDiscovery: retry,
      activeTab,
      setActiveTab,
      tabBarVisible,
      setTabBarVisible,
    }),
    [
      webAppUrl,
      isSearching,
      hasTimedOut,
      retry,
      activeTab,
      setActiveTab,
      tabBarVisible,
      setTabBarVisible,
    ]
  );

  return <WebViewContext.Provider value={value}>{children}</WebViewContext.Provider>;
}

export function useWebView(): WebViewContextValue {
  const context = useContext(WebViewContext);
  if (!context) {
    throw new Error('useWebView must be used within a WebViewProvider');
  }
  return context;
}
