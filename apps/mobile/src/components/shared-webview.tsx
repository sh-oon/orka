import { StyleSheet, View } from 'react-native';
import { useWebView } from '../contexts/webview-context';
import { WebAppView } from './web-app-view';

export function SharedWebView() {
  const { webViewRef } = useWebView();

  return (
    <View
      style={styles.container}
      pointerEvents="box-none"
    >
      <WebAppView
        ref={webViewRef}
        initialPath="/"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 0,
  },
});
