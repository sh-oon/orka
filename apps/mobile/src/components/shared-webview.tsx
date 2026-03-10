import { ActivityIndicator, StyleSheet, Text, TouchableOpacity } from 'react-native';
import { useWebView } from '../contexts/webview-context';
import { Flex } from './ui';
import { WebAppView } from './web-app-view';

export function SharedWebView() {
  const { webViewRef, webAppUrl, isSearching, hasTimedOut, retryDiscovery } = useWebView();

  if (!webAppUrl) {
    return (
      <Flex
        direction="column"
        align="center"
        justify="center"
        flex={1}
        style={styles.discovering}
      >
        {isSearching ? (
          <>
            <ActivityIndicator size="large" />
            <Text style={styles.discoveringText}>서버를 찾고 있습니다...</Text>
          </>
        ) : hasTimedOut ? (
          <>
            <Text style={styles.errorText}>서버를 찾을 수 없습니다</Text>
            <Text style={styles.errorSubText}>네트워크 연결을 확인하고 다시 시도해 주세요</Text>
            <TouchableOpacity
              style={styles.retryButton}
              onPress={retryDiscovery}
            >
              <Text style={styles.retryButtonText}>다시 시도</Text>
            </TouchableOpacity>
          </>
        ) : (
          <>
            <ActivityIndicator size="large" />
            <Text style={styles.discoveringText}>연결 중...</Text>
          </>
        )}
      </Flex>
    );
  }

  return (
    <Flex
      style={styles.container}
      pointerEvents="box-none"
    >
      <WebAppView
        ref={webViewRef}
        baseUrl={webAppUrl}
        initialPath="/"
      />
    </Flex>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  discovering: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  discoveringText: {
    marginTop: 16,
    fontSize: 14,
    color: '#6b7280',
  },
  errorText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  errorSubText: {
    marginTop: 8,
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
    paddingHorizontal: 32,
  },
  retryButton: {
    marginTop: 24,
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
