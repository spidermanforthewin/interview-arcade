import { Platform } from 'react-native';

/**
 * These are Google's official test-unit IDs. They are deliberately the fallback
 * until production IDs are supplied through EAS environment variables.
 */
const TEST_UNITS = Platform.select({
  android: {
    banner: 'ca-app-pub-3940256099942544/9214589741',
    rewarded: 'ca-app-pub-3940256099942544/5224354917'
  },
  ios: {
    banner: 'ca-app-pub-3940256099942544/2435281174',
    rewarded: 'ca-app-pub-3940256099942544/1712485313'
  }
});

const productionUnits = Platform.select({
  android: {
    banner: process.env.EXPO_PUBLIC_ADMOB_ANDROID_BANNER_UNIT_ID?.trim(),
    rewarded: process.env.EXPO_PUBLIC_ADMOB_ANDROID_REWARDED_UNIT_ID?.trim()
  },
  ios: {
    banner: process.env.EXPO_PUBLIC_ADMOB_IOS_BANNER_UNIT_ID?.trim(),
    rewarded: process.env.EXPO_PUBLIC_ADMOB_IOS_REWARDED_UNIT_ID?.trim()
  }
});

export const ADS = {
  enabled: Platform.OS === 'android' || Platform.OS === 'ios',
  bannerUnitId: productionUnits?.banner || TEST_UNITS?.banner || '',
  rewardedUnitId: productionUnits?.rewarded || TEST_UNITS?.rewarded || '',
  usingTestUnits: !productionUnits?.banner || !productionUnits?.rewarded
} as const;
