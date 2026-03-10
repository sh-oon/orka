// ---------------------------------------------------------------------------
// WebView Bridge — @orka/bridge re-export
// ---------------------------------------------------------------------------
//
// 타입과 유틸리티는 packages/bridge에서 관리됩니다.
// 새 메시지를 추가하려면 packages/bridge/src/types.ts의 주석을 참고하세요.
// ---------------------------------------------------------------------------

export type {
  NativeToWebMessage,
  SafeAreaInsets,
  WebToNativeMessage,
} from '@orka/bridge';
export {
  addBridgeListener,
  isWebView,
  postToNative,
} from '@orka/bridge';
