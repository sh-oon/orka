import { useCallback, useEffect, useRef, useState } from 'react';
import * as Haptics from 'expo-haptics';
import { AppState, BackHandler, Platform, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { WebView, WebViewMessageEvent } from 'react-native-webview';
import WebViewComponent from 'react-native-webview';
import type { NativeToWebMessage, WebToNativeMessage } from '../constants/bridge-types';
import { WEB_APP_URL } from '../constants/config';

export function WebAppView() {
  const webViewRef = useRef<WebView>(null);
  const insets = useSafeAreaInsets();
  const [canGoBack, setCanGoBack] = useState(false);

  const postToWeb = useCallback((message: NativeToWebMessage) => {
    webViewRef.current?.postMessage(JSON.stringify(message));
  }, []);

  // Send safe area insets when they change
  useEffect(() => {
    postToWeb({
      type: 'SAFE_AREA_INSETS',
      payload: { top: insets.top, bottom: insets.bottom, left: insets.left, right: insets.right },
    });
  }, [insets, postToWeb]);

  // Android back button handling
  useEffect(() => {
    if (Platform.OS !== 'android') return;

    const handler = () => {
      if (canGoBack) {
        postToWeb({ type: 'BACK_PRESSED' });
        return true;
      }
      return false;
    };

    const subscription = BackHandler.addEventListener('hardwareBackPress', handler);
    return () => subscription.remove();
  }, [canGoBack, postToWeb]);

  // App state change forwarding
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      postToWeb({ type: 'APP_STATE_CHANGE', payload: { state } });
    });
    return () => subscription.remove();
  }, [postToWeb]);

  const handleMessage = useCallback(
    (event: WebViewMessageEvent) => {
      try {
        const message: WebToNativeMessage = JSON.parse(event.nativeEvent.data);

        switch (message.type) {
          case 'READY':
            // Web app loaded — send initial insets
            postToWeb({
              type: 'SAFE_AREA_INSETS',
              payload: {
                top: insets.top,
                bottom: insets.bottom,
                left: insets.left,
                right: insets.right,
              },
            });
            break;

          case 'NAVIGATION_STATE':
            setCanGoBack(message.payload.canGoBack);
            break;

          case 'HAPTIC':
            Haptics.impactAsync(
              message.payload.style === 'heavy'
                ? Haptics.ImpactFeedbackStyle.Heavy
                : message.payload.style === 'medium'
                  ? Haptics.ImpactFeedbackStyle.Medium
                  : Haptics.ImpactFeedbackStyle.Light
            );
            break;

          case 'AUTH_STATE':
            break;
        }
      } catch {
        // ignore non-bridge messages
      }
    },
    [insets, postToWeb]
  );

  return (
    <WebViewComponent
      ref={webViewRef}
      source={{ uri: WEB_APP_URL }}
      style={styles.webview}
      onMessage={handleMessage}
      sharedCookiesEnabled
      thirdPartyCookiesEnabled
      javaScriptEnabled
      domStorageEnabled
      bounces={false}
      overScrollMode="never"
      allowsBackForwardNavigationGestures
      startInLoadingState
      automaticallyAdjustContentInsets={false}
      contentInsetAdjustmentBehavior="never"
      textInteractionEnabled
    />
  );
}

const styles = StyleSheet.create({
  webview: {
    flex: 1,
  },
});
