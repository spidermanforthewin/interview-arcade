import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import mobileAds, { AdsConsent, BannerAd, BannerAdSize } from 'react-native-google-mobile-ads';
import { ADS } from './ads';

let initialization: Promise<boolean> | undefined;

/**
 * Requests UMP consent each app launch, then starts the SDK only when ads may
 * be requested. A failure means no ad is shown; learning remains unaffected.
 */
export function initializeAds(): Promise<boolean> {
  if (!ADS.enabled) return Promise.resolve(false);
  if (initialization) return initialization;

  initialization = (async () => {
    try {
      await AdsConsent.gatherConsent();
      const { canRequestAds } = await AdsConsent.getConsentInfo();
      if (!canRequestAds) return false;
      await mobileAds().initialize();
      return true;
    } catch {
      return false;
    }
  })();

  return initialization;
}

/** Lets users revisit their advertising/privacy choices whenever UMP requires it. */
export async function openAdPrivacyOptions(): Promise<boolean> {
  if (!ADS.enabled) return false;
  try {
    await AdsConsent.showPrivacyOptionsForm();
    return true;
  } catch {
    return false;
  }
}

/** A single, clearly labelled inline banner shown only in the Home feed. */
export function HomeBannerAd() {
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    void initializeAds().then(value => { if (active) setReady(value); });
    return () => { active = false; };
  }, []);

  if (!ready || failed || !ADS.bannerUnitId) return null;

  return <View style={styles.container} accessibilityLabel="Advertisement">
    <Text style={styles.label}>ADVERTISEMENT</Text>
    <View style={styles.adSurface}>
      <BannerAd
        unitId={ADS.bannerUnitId}
        size={BannerAdSize.INLINE_ADAPTIVE_BANNER}
        maxHeight={90}
        onAdFailedToLoad={() => setFailed(true)}
      />
    </View>
  </View>;
}

const styles = StyleSheet.create({
  container: { marginTop: 26, alignItems: 'center' },
  label: { alignSelf: 'flex-start', color: '#69718D', fontWeight: '800', fontSize: 9, letterSpacing: 1, marginBottom: 8 },
  adSurface: { minHeight: 52, width: '100%', alignItems: 'center', justifyContent: 'center', borderRadius: 12, overflow: 'hidden', backgroundColor: '#11162A' }
});
