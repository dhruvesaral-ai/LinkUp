import { Platform } from 'react-native';

// Set this to the HTTPS backend origin for device or release builds.
const deployedOrigin = '';
export const apiOrigin =
  deployedOrigin ||
  (__DEV__
    ? Platform.OS === 'android'
      ? 'http://10.0.2.2:3000'
      : 'http://127.0.0.1:3000'
    : '');
