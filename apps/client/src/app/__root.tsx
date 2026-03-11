import { Suspense } from 'react';
import { ToastProvider } from '@orka/ui';
import { type QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createRootRouteWithContext, HeadContent, Outlet, Scripts } from '@tanstack/react-router';
import highlightCss from 'highlight.js/styles/github-dark.css?url';
import katexCss from 'katex/dist/katex.min.css?url';
import appCss from '@/app.css?url';
import { useWebViewBridge } from '@/lib/use-webview-bridge';

function WebViewBridgeInit({ children }: { children: React.ReactNode }) {
  useWebViewBridge();
  return <>{children}</>;
}

export const Route = createRootRouteWithContext<{
  queryClient: QueryClient;
}>()({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      {
        name: 'viewport',
        content: 'width=device-width, initial-scale=1, maximum-scale=1, viewport-fit=cover',
      },
      { title: 'A2A' },
      { name: 'description', content: 'AI 에이전트 플랫폼' },
      { name: 'apple-mobile-web-app-capable', content: 'yes' },
      { name: 'apple-mobile-web-app-status-bar-style', content: 'default' },
      { name: 'theme-color', content: '#ffffff' },
    ],
    links: [
      { rel: 'stylesheet', href: appCss },
      { rel: 'stylesheet', href: katexCss },
      { rel: 'stylesheet', href: highlightCss },
      { rel: 'icon', href: '/favicon.ico' },
      { rel: 'apple-touch-icon', href: '/apple-icon.png' },
    ],
  }),
  component: RootLayout,
});

function RootLayout() {
  const { queryClient } = Route.useRouteContext();

  return (
    <html lang="ko">
      <head>
        <HeadContent />
      </head>
      <body>
        <QueryClientProvider client={queryClient}>
          <Suspense>
            <WebViewBridgeInit>
              <Outlet />
            </WebViewBridgeInit>
          </Suspense>
          <ToastProvider />
        </QueryClientProvider>
        <Scripts />
      </body>
    </html>
  );
}
