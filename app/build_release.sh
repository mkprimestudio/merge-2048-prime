#!/bin/sh
# Full release pipeline for 2048 Merge Prime.
#   1. copy web -> www (ads stubbed while CONFIG.ADS.ENABLED is false)
#   2. npx cap sync android, then strip the AdMob plugin out of the native project
#   3. gradle bundleRelease (AAB) + assembleRelease (APK), signed with android/keystore.properties
# Requires JAVA_HOME / ANDROID_HOME (JDK 21, SDK 36).
set -e
cd "$(dirname "$0")"
./sync_www.sh
npx cap sync android
python3 strip_ads.py
cd android
./gradlew bundleRelease assembleRelease --no-daemon
echo "AAB : app/build/outputs/bundle/release/app-release.aab"
echo "APK : app/build/outputs/apk/release/app-release.apk"
