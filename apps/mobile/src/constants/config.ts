import Constants from 'expo-constants';
import { Platform } from 'react-native';

const getDevServerHost = (): string => {
  const hostUri = Constants.expoConfig?.hostUri;
  if (hostUri) {
    return hostUri.split(':')[0];
  }
  return Platform.OS === 'android' ? '10.0.2.2' : 'localhost';
};

/** 개발 환경에서는 Expo dev 서버 호스트를 사용하고, 프로덕션에서는 mDNS로 탐색 */
export const DEV_WEB_APP_URL = `http://${getDevServerHost()}:3100`;
