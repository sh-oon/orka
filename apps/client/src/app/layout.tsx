import type { Metadata, Viewport } from 'next';
import { Providers } from './providers';
import { WebViewBridgeProvider } from './webview-bridge-provider';
import '@/app.css';
import 'katex/dist/katex.min.css';
import 'highlight.js/styles/github-dark.css';

export const metadata: Metadata = {
  title: 'A2A',
  description: 'AI 에이전트 플랫폼',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  viewportFit: 'cover',
  themeColor: '#ffffff',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body>
        <Providers>
          <WebViewBridgeProvider>{children}</WebViewBridgeProvider>
        </Providers>
      </body>
    </html>
  );
}
