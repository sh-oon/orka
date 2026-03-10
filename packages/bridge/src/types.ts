// ---------------------------------------------------------------------------
// WebView Bridge Message Types — Native(RN) ↔ Web(Next.js) 통신 계약
// ---------------------------------------------------------------------------
//
// [브릿지 아키텍처]
//
//   ┌─────────────┐  postToNative()  ┌──────────────────┐  context  ┌──────────────┐
//   │  Web (Next)  │ ──────────────> │  web-app-view.tsx │ ───────> │ _layout.tsx   │
//   │  웹앱 페이지  │                 │  handleMessage()  │          │ NativeTabs 등 │
//   └─────────────┘ <────────────── └──────────────────┘          └──────────────┘
//                    postToWeb()           ↕
//                                  webview-context.tsx
//                                  (상태 저장소)
//
// [새 메시지 추가 방법]
//
// 1. 이 파일 — WebToNativeMessage 또는 NativeToWebMessage에 타입 추가
// 2. apps/mobile/src/components/web-app-view.tsx — handleMessage switch에 case 추가
// 3. apps/mobile/src/contexts/webview-context.tsx — 필요 시 상태 + setter 추가
// 4. apps/mobile/app/(tabs)/_layout.tsx — context에서 상태를 읽어 UI에 반영
// 5. apps/client/src/lib/use-webview-bridge.ts — postToNative() 호출 추가
//
// [예시: 탭 role을 웹에서 동적으로 변경하려면]
//
// 1. WebToNativeMessage에 추가:
//    | { type: 'TAB_ROLE'; payload: { tab: string; role: string } }
//
// 2. web-app-view.tsx handleMessage에 case 추가:
//    case 'TAB_ROLE':
//      setTabRole(message.payload.tab, message.payload.role);
//      break;
//
// 3. webview-context.tsx에 상태 추가:
//    tabRoles: Record<string, string>
//    setTabRole: (tab: string, role: string) => void
//
// 4. _layout.tsx에서 적용:
//    <NativeTabs.Trigger name="store" role={tabRoles.store}>
//
// 5. use-webview-bridge.ts에서 전송:
//    postToNative({ type: 'TAB_ROLE', payload: { tab: 'store', role: 'search' } });
//
// [NativeTabs.Trigger role 지원 값 (iOS 전용)]
//   'bookmarks' | 'contacts' | 'downloads' | 'favorites' | 'featured' |
//   'history' | 'more' | 'mostRecent' | 'mostViewed' | 'recents' |
//   'search' | 'topRated'
// ---------------------------------------------------------------------------

export interface SafeAreaInsets {
  top: number;
  bottom: number;
  left: number;
  right: number;
}

/** Native → Web: 네이티브 앱이 웹앱에 전달하는 메시지 */
export type NativeToWebMessage =
  | { type: 'SAFE_AREA_INSETS'; payload: SafeAreaInsets }
  | { type: 'BACK_PRESSED' }
  | { type: 'NAVIGATE'; payload: { url: string } }
  | { type: 'APP_STATE_CHANGE'; payload: { state: 'active' | 'inactive' | 'background' } };

/** Web → Native: 웹앱이 네이티브 앱에 전달하는 메시지 */
export type WebToNativeMessage =
  | { type: 'READY' }
  | { type: 'NAVIGATION_STATE'; payload: { url: string; canGoBack: boolean } }
  | { type: 'HAPTIC'; payload: { style: 'light' | 'medium' | 'heavy' } }
  | { type: 'AUTH_STATE'; payload: { isAuthenticated: boolean } }
  | { type: 'TAB_BAR_VISIBLE'; payload: { visible: boolean } };
