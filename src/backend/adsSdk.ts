import { TurboModuleRegistry } from 'react-native';

/** Google's ads code, or null in a build without it, such as Expo Go. Importing it there crashes. */
export const loadSdk = TurboModuleRegistry.get('RNGoogleMobileAdsModule') ? () => import('react-native-google-mobile-ads') : null;
