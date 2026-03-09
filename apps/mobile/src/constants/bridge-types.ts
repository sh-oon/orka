export interface SafeAreaInsets {
  top: number;
  bottom: number;
  left: number;
  right: number;
}

export type NativeToWebMessage =
  | { type: 'SAFE_AREA_INSETS'; payload: SafeAreaInsets }
  | { type: 'BACK_PRESSED' }
  | { type: 'NAVIGATE'; payload: { path: string } }
  | { type: 'APP_STATE_CHANGE'; payload: { state: 'active' | 'inactive' | 'background' } };

export type WebToNativeMessage =
  | { type: 'READY' }
  | { type: 'NAVIGATION_STATE'; payload: { url: string; canGoBack: boolean } }
  | { type: 'HAPTIC'; payload: { style: 'light' | 'medium' | 'heavy' } }
  | { type: 'AUTH_STATE'; payload: { isAuthenticated: boolean } };
