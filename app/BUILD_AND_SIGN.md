# 2048 Merge Prime - build and sign

Needs: JDK 21, Android SDK 36, Node 22.

1. `npm install`
2. `./sync_www.sh`  (copies ../web into www/, bundles the native AdMob bridge to www/ads.bundle.js, injects it into index.html)
3. `npx cap sync android`
4. `cd android && ./gradlew assembleRelease`  -> test-signed-less APK in `app/build/outputs/apk/release/`
   `cd android && ./gradlew bundleRelease`    -> AAB in `app/build/outputs/bundle/release/`

## Upload key (make it ONCE, keep it and its passwords safe)
Losing it means asking Play support to reset it.
```
keytool -genkeypair -v -keystore upload-keystore.jks -alias upload -keyalg RSA -keysize 2048 -validity 10000
```
Create `android/keystore.properties` (never share or commit it):
```
storeFile=../upload-keystore.jks
storePassword=...
keyAlias=upload
keyPassword=...
```
Then wire it in `android/app/build.gradle` (signingConfigs.release) and run `./gradlew bundleRelease`.

## Before publishing
- All ad unit IDs and the test flag live in ONE place: `web/js/config.js` -> `CONFIG.ADS` (ADMOB.banner / interstitial / rewarded, TESTING). The AdMob **app ID** is in `android/app/src/main/AndroidManifest.xml` (`com.google.android.gms.ads.APPLICATION_ID`).
- Both are Google TEST values right now. Replace them with the real ones, then repeat steps 2-4.
- `CONFIG.SHOW_INTERSTITIAL` is `false` (no full-screen ads). Set it to `true` to show one after every 3rd game over.
- `CONFIG.SHARE_URL` and `CONFIG.PRIVACY_URL` are empty: set them to the hosted site / privacy page before release.
- Bump `versionCode` in `android/app/build.gradle` for every upload.

## App identity
- package / applicationId: `com.mkprimestudio.merge2048`
- name: 2048 Merge Prime (same Latin label in Arabic; package unchanged: com.mkprimestudio.merge2048)
