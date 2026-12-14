// AdsService: the only place the game touches ads. In the Android app, window.Ads is the native AdMob wrapper.
// On the web it falls back to a clearly labeled demo for rewarded ads, and nothing for banners.
import { CONFIG } from './config.js';
import { store } from './storage.js';
import { t } from './i18n.js';
const native = () => !!(window.Ads && window.Ads.native);
// One master switch for the whole app (CONFIG.ADS.ENABLED). When it is off nothing here does anything.
const on = () => CONFIG.ADS.ENABLED !== false;
let demoEl = null;
function demoAd() {
  return new Promise(res => {
    if (!demoEl) { demoEl = document.getElementById('ovAd'); }
    let n = 3; const cnt = demoEl.querySelector('.cnt'), btn = demoEl.querySelector('.btn');
    demoEl.querySelector('h2').textContent = t('demoAd'); demoEl.querySelector('p').textContent = t('demoAdText'); btn.textContent = t('demoClaim'); btn.disabled = true; btn.style.opacity = .4; cnt.textContent = n;
    demoEl.classList.add('show');
    const iv = setInterval(() => { n--; cnt.textContent = n; if (n <= 0) { clearInterval(iv); btn.disabled = false; btn.style.opacity = 1; } }, 1000);
    btn.onclick = () => { if (btn.disabled) return; demoEl.classList.remove('show'); res(true); };
  });
}
export const AdsService = {
  enabled: on,
  isNative: native,
  /** Show or hide the bottom banner (game screen only). */
  banner(show) {
    if (!on()) { const q = document.getElementById('adph'); if (q) q.classList.add('hide'); return; }
    try { if (window.Ads && window.Ads.setBanner) window.Ads.setBanner(!!show); } catch (e) {}
    const p = document.getElementById('adph'); if (p) p.classList.toggle('hide', !(show && CONFIG.WEB_AD_PLACEHOLDER && !native()));
  },
  /** Rewarded video. Resolves true only if the reward was earned. */
  async rewarded() {
    if (!on()) return false;
    if (native()) { try { return !!(await window.Ads.showRewarded()); } catch (e) { return false; } }
    return demoAd();
  },
  /** Interstitial after every Nth game over. OFF unless CONFIG.SHOW_INTERSTITIAL is true. Never called during play. */
  async maybeInterstitial() {
    if (!on() || !CONFIG.SHOW_INTERSTITIAL) return;
    const n = (store.get('overs', 0) || 0) + 1; store.set('overs', n);
    if (n % CONFIG.INTERSTITIAL_EVERY !== 0) return;
    try { if (native() && window.Ads.showInterstitial) await window.Ads.showInterstitial(); } catch (e) {}
  },
  async privacyForm() { if (!on()) return false; try { return !!(window.Ads && window.Ads.showPrivacy && await window.Ads.showPrivacy()); } catch (e) { return false; } },
  privacyAvailable() { return on() && !!(window.Ads && window.Ads.showPrivacy && window.Ads.privacyAvail === true); }
};
