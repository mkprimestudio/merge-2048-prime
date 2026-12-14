// Single place for app-level settings. Rename the app here and in index.html / manifest.
export const CONFIG = {
  APP_NAME: '2048 Merge Prime',
  VERSION: '1.0',
  DEVELOPER: 'Mohamed Kamal',
  STUDIO: 'MK Prime Studio',
  CONTACT: 'mkprimestudio@gmail.com',
  // Link added to shared results. Empty = the page the game is running from (web). Set it before the Play release.
  SHARE_URL: '',
  // Hosted privacy page. Empty = the policy opens inside the app.
  PRIVACY_URL: 'https://files.instinct.com/d6swnechuxca-2048-merge-prime-privacy-policy',
  // Launch decision: full-screen interstitials OFF. Set true to show one after every INTERSTITIAL_EVERY-th game over.
  SHOW_INTERSTITIAL: false,
  INTERSTITIAL_EVERY: 3,
  // Show a gray "ad" strip on the web build (development only).
  WEB_AD_PLACEHOLDER: false,
  // Ad IDs live here only. These are Google's public TEST ids. Replace them before publishing.
  ADS: {
    // Master switch. false = the app ships with no ads at all (no SDK, no consent prompt, no ad buttons).
    // Set true and fill the real AdMob ids below when the AdMob account exists.
    ENABLED: false,
    TESTING: true,
    ADMOB: {
      banner: 'ca-app-pub-3940256099942544/9214589741',
      interstitial: 'ca-app-pub-3940256099942544/1033173712',
      rewarded: 'ca-app-pub-3940256099942544/5224354917'
    },
    ADSENSE: { client: '', slot: '' } // web only, unused until filled in
  }
};
