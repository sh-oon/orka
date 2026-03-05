import Constants from 'expo-constants';
import { Platform } from 'react-native';

const getDevServerHost = (): string => {
  const hostUri = Constants.expoConfig?.hostUri;
  if (hostUri) {
    return hostUri.split(':')[0];
  }
  return Platform.OS === 'android' ? '10.0.2.2' : 'localhost';
};

const DEV_PORT = 3100;

export const WEB_APP_URL = __DEV__
  ? `http://${getDevServerHost()}:${DEV_PORT}`
  : 'https://app.a2a.example.com';
