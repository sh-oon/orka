import { SafeAreaProvider } from 'react-native-safe-area-context';
import { WebAppView } from '../src/components/web-app-view';

export default function IndexScreen() {
  return (
    <SafeAreaProvider>
      <WebAppView />
    </SafeAreaProvider>
  );
}
