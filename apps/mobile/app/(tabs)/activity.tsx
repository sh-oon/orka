import { View } from 'react-native';
import { useTabFocusNavigate } from '../../src/hooks/use-tab-focus-navigate';

export default function ActivityTab() {
  useTabFocusNavigate('activity');
  return <View />;
}
