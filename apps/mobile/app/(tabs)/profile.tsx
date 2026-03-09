import { View } from 'react-native';
import { useTabFocusNavigate } from '../../src/hooks/use-tab-focus-navigate';

export default function ProfileTab() {
  useTabFocusNavigate('profile');
  return <View />;
}
