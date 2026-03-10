// ---------------------------------------------------------------------------
// Tab Layout — 브릿지 상태를 NativeTabs에 반영하는 소비 지점
// ---------------------------------------------------------------------------
//
// webview-context에서 상태를 읽어 NativeTabs props에 바인딩합니다.
// 예: hidden={!tabBarVisible}, role={tabRoles.store}
//
// NativeTabs.Trigger에 사용 가능한 role 값 (iOS 전용):
//   'bookmarks' | 'contacts' | 'downloads' | 'favorites' | 'featured' |
//   'history' | 'more' | 'mostRecent' | 'mostViewed' | 'recents' |
//   'search' | 'topRated'
// ---------------------------------------------------------------------------

import { NativeTabs } from 'expo-router/unstable-native-tabs';
import { useWebView } from '@/src/contexts/webview-context';

export default function TabLayout() {
  const { tabBarVisible } = useWebView();

  return (
    <NativeTabs
      sidebarAdaptable
      hidden={!tabBarVisible}
    >
      <NativeTabs.Trigger name="home">
        <NativeTabs.Trigger.Icon sf={{ default: 'house', selected: 'house.fill' }} />
        <NativeTabs.Trigger.Label>홈</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="activity">
        <NativeTabs.Trigger.Icon
          sf={{
            default: 'bubble.left.and.bubble.right',
            selected: 'bubble.left.and.bubble.right.fill',
          }}
        />
        <NativeTabs.Trigger.Label>활동</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="store">
        <NativeTabs.Trigger.Icon
          sf={{ default: 'square.grid.2x2', selected: 'square.grid.2x2.fill' }}
        />
        <NativeTabs.Trigger.Label>스토어</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="profile">
        <NativeTabs.Trigger.Icon sf={{ default: 'person', selected: 'person.fill' }} />
        <NativeTabs.Trigger.Label>마이</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
