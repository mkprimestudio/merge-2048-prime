#!/usr/bin/env python3
"""Remove the AdMob Capacitor plugin from the generated Android project.

`npx cap sync` regenerates capacitor.settings.gradle / capacitor.build.gradle from the installed
plugins, so this runs after every sync while ads are disabled (CONFIG.ADS.ENABLED = false).
Result: the AAR, its manifest permissions (AD_ID, ACCESS_ADSERVICES_*, WAKE_LOCK, FOREGROUND_SERVICE)
and its native libraries stay out of the APK/AAB.
"""
import re, pathlib, sys

root = pathlib.Path(__file__).resolve().parent / 'android'
changed = []

p = root / 'capacitor.settings.gradle'
s = p.read_text(encoding='utf-8')
new = re.sub(r"\ninclude ':capacitor-community-admob'\nproject\(':capacitor-community-admob'\)\.projectDir = new File\('[^']+'\)\n", "\n", s)
if new != s:
    p.write_text(new, encoding='utf-8'); changed.append(p.name)

p = root / 'app' / 'capacitor.build.gradle'
s = p.read_text(encoding='utf-8')
new = re.sub(r"\n\s*implementation project\(':capacitor-community-admob'\)\n", "\n", s)
if new != s:
    p.write_text(new, encoding='utf-8'); changed.append(p.name)

print('stripped admob from:', ', '.join(changed) if changed else 'nothing (already clean)')
