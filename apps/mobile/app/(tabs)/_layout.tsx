import { Tabs } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { SharedWebView } from '../../src/components/shared-webview';
import { WebViewProvider } from '../../src/contexts/webview-context';

export default function TabLayout() {
  return (
    <WebViewProvider>
      <View style={styles.container}>
        <SharedWebView />
        <Tabs
          screenOptions={{
            headerShown: false,
            freezeOnBlur: true,
            sceneStyle: styles.scene,
          }}
        >
          <Tabs.Screen
            name="home"
            options={{ title: '홈' }}
          />
          <Tabs.Screen
            name="activity"
            options={{ title: '활동' }}
          />
          <Tabs.Screen
            name="store"
            options={{ title: '스토어' }}
          />
          <Tabs.Screen
            name="profile"
            options={{ title: '마이' }}
          />
        </Tabs>
      </View>
    </WebViewProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scene: {
    backgroundColor: 'transparent',
  },
});
