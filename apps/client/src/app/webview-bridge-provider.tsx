'use client';

import { Suspense } from 'react';
import { useWebViewBridge } from '@/lib/use-webview-bridge';

function WebViewBridgeInner({ children }: { children: React.ReactNode }) {
  useWebViewBridge();
  return <>{children}</>;
}

export function WebViewBridgeProvider({ children }: { children: React.ReactNode }) {
  return (
    <Suspense>
      <WebViewBridgeInner>{children}</WebViewBridgeInner>
    </Suspense>
  );
}
