import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  addBridgeListener,
  isWebView,
  type NativeToWebMessage,
  postToNative,
} from './webview-bridge';

export const useWebViewBridge = (): void => {
  const location = useLocation();
  const navigate = useNavigate();

  // Send READY signal & listen for native messages
  useEffect(() => {
    if (!isWebView()) return;

    postToNative({ type: 'READY' });

    const unsubscribe = addBridgeListener((message: NativeToWebMessage) => {
      switch (message.type) {
        case 'SAFE_AREA_INSETS': {
          const { top, bottom, left, right } = message.payload;
          const root = document.documentElement;
          root.style.setProperty('--sat', `${top}px`);
          root.style.setProperty('--sab', `${bottom}px`);
          root.style.setProperty('--sal', `${left}px`);
          root.style.setProperty('--sar', `${right}px`);
          break;
        }
        case 'BACK_PRESSED': {
          if (window.history.length > 1) {
            navigate(-1);
          }
          break;
        }
        case 'APP_STATE_CHANGE':
          break;
      }
    });

    return unsubscribe;
  }, [navigate]);

  // Sync navigation state to native
  useEffect(() => {
    if (!isWebView()) return;

    postToNative({
      type: 'NAVIGATION_STATE',
      payload: {
        url: location.pathname + location.search,
        canGoBack: window.history.length > 1,
      },
    });
  }, [location]);
};
