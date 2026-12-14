#!/bin/sh
# Copy the web build into app/www/ and add the native bridge bundle.
# Run from the app/ directory: ./sync_www.sh
set -e
cd "$(dirname "$0")"
WEB=../web
WWW=www

# 1. the game itself
rm -rf "$WWW"
mkdir -p "$WWW"
cp -R "$WEB"/. "$WWW"/
rm -f "$WWW"/*.zip

# 2. native bridge bundle -> www/ads.bundle.js (esbuild, minified IIFE)
#    When CONFIG.ADS.ENABLED is false we ship a no-op stub instead of bundling the AdMob bridge,
#    so the app carries no ad SDK, no AD_ID permission and no consent prompt.
if grep -q "ENABLED: *false" "$WEB/js/config.js"; then
  cat > "$WWW/ads.bundle.js" <<'JS'
/* ads disabled in this build (CONFIG.ADS.ENABLED = false) */
window.Ads={native:true,setBanner:function(){},setBars:function(){},showRewarded:async function(){return false},showInterstitial:async function(){return false},checkPrivacy:async function(){return false},showPrivacy:async function(){return false}};
JS
  echo "ads.bundle.js: ads disabled, stub written"
else
  npm run bundle >/dev/null
  echo "ads.bundle.js: AdMob bridge bundled"
fi

# 3. inject the bundle as a classic script (web/js/ads.js reads window.Ads lazily)
python3 - "$WWW/index.html" <<'PY'
import sys
p = sys.argv[1]
s = open(p, encoding='utf-8').read()
tag = '<script src="ads.bundle.js"></script>'
if tag not in s:
    s = s.replace('</body>', tag + '</body>', 1)
    open(p, 'w', encoding='utf-8').write(s)
print('ads.bundle.js injected' if tag in s else 'INJECT FAILED')
PY

echo "www/ ready: $(du -sh "$WWW" | cut -f1)"
