# AdMob release setup

Preview builds use Google test ads. Test ads do not earn money and must remain
in place until the production AdMob setup is complete.

## Create the Android app and a banner unit

1. Create an AdMob account at <https://admob.google.com/>.
2. Add an Android app with package name `com.codeblue.interviewarcade`.
3. Create one **adaptive banner** unit. Interview Arcade renders it
   only in the Home feed, clearly labelled `ADVERTISEMENT`; never in a
   question, answer, timer, or app-open screen.
4. Copy the Android app ID and banner unit ID. These are public identifiers,
   not secrets. Never put a Google account password or AdMob publisher password
   in the app or an EAS variable.

## Add production EAS variables

Add these only to the EAS `production` environment. Keep them absent from
`preview`; preview intentionally uses Google's official test IDs.

```powershell
npx eas-cli@latest env:create --environment production --name EXPO_PUBLIC_ADMOB_ANDROID_APP_ID --value "ca-app-pub-...~..." --visibility plaintext
npx eas-cli@latest env:create --environment production --name EXPO_PUBLIC_ADMOB_ANDROID_BANNER_UNIT_ID --value "ca-app-pub-.../..." --visibility plaintext
```

`app.config.js` sends the app ID to the native AdMob plugin at build time. The
banner unit is read by the JavaScript app. Build a new production AAB after
adding the variables.

## Consent and release declarations

1. Create and publish an EEA/UK/Switzerland privacy message in AdMob before
   release. The app requests Google UMP consent at startup and exposes **Ad
   privacy options** on the account screen.
2. In Play Console, declare that the app contains ads.
3. Update the public privacy policy and Data Safety form for Google Mobile Ads
   SDK data practices before submitting the release.
4. Never tap live ads while testing. Use preview test ads instead.

## Future rewarded ads

Rewarded ads are intentionally not displayed yet. They need a clear optional,
non-learning-critical reward before release and must never appear during a
timed question or answer review.
