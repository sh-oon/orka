import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import type { WebAppViewHandle } from '../components/web-app-view';

interface WebViewContextValue {
  webViewRef: React.RefObject<WebAppViewHandle | null>;
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

const WebViewContext = createContext<WebViewContextValue | null>(null);

export function WebViewProvider({ children }: { children: React.ReactNode }) {
  const webViewRef = useRef<WebAppViewHandle>(null);
  const [activeTab, setActiveTabState] = useState('home');

  const setActiveTab = useCallback((tab: string) => {
    setActiveTabState(tab);
  }, []);

  const value = useMemo(() => ({ webViewRef, activeTab, setActiveTab }), [activeTab, setActiveTab]);

  return <WebViewContext.Provider value={value}>{children}</WebViewContext.Provider>;
}

export function useWebView(): WebViewContextValue {
  const context = useContext(WebViewContext);
  if (!context) {
    throw new Error('useWebView must be used within a WebViewProvider');
  }
  return context;
}
