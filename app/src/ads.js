// Native AdMob bridge for 2048 Merge Prime.
// Exposes window.Ads, which web/js/ads.js (AdsService) calls when running inside the app.
// Every ad unit ID and the test flag come from web/js/config.js so there is one place to change them.
import { SystemBars, SystemBarsStyle } from '@capacitor/core';
import { AdMob, BannerAdSize, BannerAdPosition, BannerAdPluginEvents, AdmobConsentStatus } from '@capacitor-community/admob';
import { CONFIG } from '../../web/js/config.js';

const A = CONFIG.ADS.ADMOB;
const TESTING = CONFIG.ADS.TESTING;
const A_ = { native: true, ready: false, canAds: false, privacyAvail: false, wantBanner: false };

const emit = (n, d) => window.dispatchEvent(new CustomEvent(n, { detail: d }));

let bannerOn = false;
let rewardReady = false;
let interReady = false;
let interBusy = false;

async function syncBanner() {
  if (!A_.ready) return;
  try {
    if (A_.wantBanner && !bannerOn) {
      bannerOn = true;
      await AdMob.showBanner({
        adId: A.banner,
        adSize: BannerAdSize.ADAPTIVE_BANNER,
        position: BannerAdPosition.BOTTOM_CENTER,
        margin: 0,
        isTesting: TESTING
      });
    } else if (!A_.wantBanner && bannerOn) {
      bannerOn = false;
      await AdMob.removeBanner();
      emit('ads-banner', { h: 0 });
    }
  } catch (e) {
    bannerOn = false;
  }
}

async function prepareReward() {
  if (!A_.ready) return;
  try {
    await AdMob.prepareRewardVideoAd({ adId: A.rewarded, isTesting: TESTING });
    rewardReady = true;
  } catch (e) {
    rewardReady = false;
  }
}

async function prepareInterstitial() {
  if (!A_.ready || !CONFIG.SHOW_INTERSTITIAL) return;
  try {
    await AdMob.prepareInterstitial({ adId: A.interstitial, isTesting: TESTING });
    interReady = true;
  } catch (e) {
    interReady = false;
  }
}

A_.setBanner = function (v) {
  A_.wantBanner = !!v;
  syncBanner();
};

A_.setBars = function (lightIcons) {
  try {
    SystemBars.setStyle({ style: lightIcons ? SystemBarsStyle.Dark : SystemBarsStyle.Light });
  } catch (e) {}
};

A_.init = async function () {
  if (A_.ready) return true;
  try {
    let info = await AdMob.requestConsentInfo({});
    if (info.isConsentFormAvailable && info.status === AdmobConsentStatus.REQUIRED) info = await AdMob.showConsentForm();
    A_.canAds = !!info.canRequestAds;
    emit('ads-state', {});
    if (!A_.canAds) return false;
    await AdMob.initialize({ initializeForTesting: TESTING });
    AdMob.addListener(BannerAdPluginEvents.SizeChanged, s => emit('ads-banner', { h: s && s.height ? s.height : 0 }));
    A_.ready = true;
    syncBanner();
    prepareReward();
    prepareInterstitial();
    return true;
  } catch (e) {
    console.warn('ads init', e);
    return false;
  }
};

// Resolves true only when the reward was actually earned.
A_.showRewarded = async function () {
  if (!A_.ready && !(await A_.init())) return false;
  try {
    if (!rewardReady) await prepareReward();
    if (!rewardReady) return false;
    const item = await AdMob.showRewardVideoAd();
    prepareReward();
    return !!item;
  } catch (e) {
    prepareReward();
    return false;
  }
};

// Only used when CONFIG.SHOW_INTERSTITIAL is true. Never during play.
A_.showInterstitial = async function () {
  if (!CONFIG.SHOW_INTERSTITIAL) return false;
  if (!A_.ready && !(await A_.init())) return false;
  if (interBusy) return false;
  interBusy = true;
  try {
    if (!interReady) await prepareInterstitial();
    if (!interReady) return false;
    await AdMob.showInterstitial();
    prepareInterstitial();
    return true;
  } catch (e) {
    prepareInterstitial();
    return false;
  } finally {
    interBusy = false;
  }
};

A_.checkPrivacy = async function () {
  try {
    const info = await AdMob.requestConsentInfo({});
    A_.privacyAvail = info.privacyOptionsRequirementStatus === 'REQUIRED' && info.isConsentFormAvailable !== false;
  } catch (e) {
    A_.privacyAvail = false;
  }
  emit('ads-state', {});
  return A_.privacyAvail;
};

A_.showPrivacy = async function () {
  try {
    if (!(await A_.checkPrivacy())) return false;
    await AdMob.showPrivacyOptionsForm();
    return true;
  } catch (e) {
    return false;
  }
};

window.Ads = A_;
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => { A_.init(); setTimeout(A_.checkPrivacy, 2500); });
else { A_.init(); setTimeout(A_.checkPrivacy, 2500); }
