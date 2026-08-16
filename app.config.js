const staticConfig = require('./app.json');

const testAppIds = {
  android: 'ca-app-pub-3940256099942544~3347511713',
  ios: 'ca-app-pub-3940256099942544~1458002511'
};

const admobPlugin = [
  'react-native-google-mobile-ads',
  {
    // IDs are public identifiers, not secrets. The fallback is Google's test app.
    androidAppId: process.env.EXPO_PUBLIC_ADMOB_ANDROID_APP_ID || testAppIds.android,
    iosAppId: process.env.EXPO_PUBLIC_ADMOB_IOS_APP_ID || testAppIds.ios
  }
];

module.exports = {
  expo: {
    ...staticConfig.expo,
    plugins: staticConfig.expo.plugins.map(plugin =>
      Array.isArray(plugin) && plugin[0] === 'react-native-google-mobile-ads' ? admobPlugin : plugin
    )
  }
};
