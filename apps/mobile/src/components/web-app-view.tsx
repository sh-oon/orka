import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react';
import * as Haptics from 'expo-haptics';
import {
  ActivityIndicator,
  AppState,
  BackHandler,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { WebView, WebViewMessageEvent } from 'react-native-webview';
import WebViewComponent from 'react-native-webview';
import type { NativeToWebMessage, WebToNativeMessage } from '../constants/bridge-types';
import { WEB_APP_URL } from '../constants/config';

export interface WebAppViewHandle {
  navigate: (path: string) => void;
}

interface WebAppViewProps {
  initialPath?: string;
}

export const WebAppView = forwardRef<WebAppViewHandle, WebAppViewProps>(function WebAppView(
  { initialPath = '/' },
  ref
) {
  const webViewRef = useRef<WebView>(null);
  const insets = useSafeAreaInsets();
  const [canGoBack, setCanGoBack] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [isWebViewReady, setIsWebViewReady] = useState(false);

  const postToWeb = useCallback((message: NativeToWebMessage) => {
    webViewRef.current?.postMessage(JSON.stringify(message));
  }, []);

  useImperativeHandle(ref, () => ({
    navigate(path: string) {
      const script = `
          (function() {
            window.history.pushState({}, '', '${path}');
            window.dispatchEvent(new PopStateEvent('popstate'));
          })();
          true;
        `;
      webViewRef.current?.injectJavaScript(script);
      postToWeb({ type: 'NAVIGATE', payload: { path } });
    },
  }));

  // Send safe area insets when they change (only after WebView is ready)
  useEffect(() => {
    if (!isWebViewReady) return;

    postToWeb({
      type: 'SAFE_AREA_INSETS',
      payload: { top: insets.top, bottom: insets.bottom, left: insets.left, right: insets.right },
    });
  }, [insets, postToWeb, isWebViewReady]);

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
            setIsWebViewReady(true);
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

  const handleRetry = useCallback(() => {
    setHasError(false);
    setIsWebViewReady(false);
    webViewRef.current?.reload();
  }, []);

  const uri = `${WEB_APP_URL}${initialPath}`;

  if (hasError) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorTitle}>Failed to load</Text>
        <Text style={styles.errorMessage}>
          Something went wrong while loading the app. Please check your connection and try again.
        </Text>
        <TouchableOpacity
          style={styles.retryButton}
          onPress={handleRetry}
        >
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <WebViewComponent
      ref={webViewRef}
      source={{ uri }}
      style={styles.webview}
      onMessage={handleMessage}
      onError={() => setHasError(true)}
      renderLoading={() => (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" />
        </View>
      )}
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
});

const styles = StyleSheet.create({
  webview: {
    flex: 1,
  },
  loadingContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#ffffff',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
    backgroundColor: '#ffffff',
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 8,
  },
  errorMessage: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 24,
  },
  retryButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: '#111827',
    borderRadius: 8,
  },
  retryButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#ffffff',
  },
});
