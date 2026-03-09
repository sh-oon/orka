import { View } from 'react-native';
import { useTabFocusNavigate } from '../../src/hooks/use-tab-focus-navigate';

export default function StoreTab() {
  useTabFocusNavigate('store');
  return <View />;
}
