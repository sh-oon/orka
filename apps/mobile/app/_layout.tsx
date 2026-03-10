import { useEffect } from 'react';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { DeepLinkHandler } from '@/src/components/deep-link-handler';
import { useWebView, WebViewProvider } from '@/src/contexts/webview-context';

SplashScreen.preventAutoHideAsync();

function RootLayoutContent() {
  const { webAppUrl, hasTimedOut } = useWebView();

  useEffect(() => {
    if (webAppUrl || hasTimedOut) {
      SplashScreen.hideAsync();
    }
  }, [webAppUrl, hasTimedOut]);

  return (
    <>
      <StatusBar style="auto" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
      </Stack>
      <DeepLinkHandler />
    </>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <WebViewProvider>
        <RootLayoutContent />
      </WebViewProvider>
    </SafeAreaProvider>
  );
}
