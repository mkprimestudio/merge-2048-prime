# 2048 Merge Prime

<p align="center"><img src="screenshots/icon.png" width="112" alt="2048 Merge Prime"></p>

<p align="center"><a href="https://mkprimestudio.github.io/merge-2048-prime/"><b>▶ الديمو في المتصفح / Live demo</b></a></p>

لعبة 2048 بالعربي والإنجليزي من **MK Prime Studio**: أوضاع لعب كتير، عملات، وثيمات بتتفتح.

## العربية

- **٤ أوضاع لعب مجانية:** كلاسيك، بالوقت، بحركات محدودة، ومراحل.
- **٢٤ ثيم:** ٣ مجانية (كلاسيك، ميدنايت، أوشن) والباقي بيتفتح بالعملات — معالم عالمية وثيمات أنمي برسومات أصلية.
- **عملات ومساعدات:** العملات بتتجمّع من اللعب، وفيها مساعدات بتسهّل الجيم.
- **عربي/إنجليزي**، أوفلاين بالكامل، والنسخة الحالية من غير إعلانات.

### إزاي تلعب
اسحب في أي اتجاه لتحريك كل المربعات. لما رقمين متساويين يلمسوا، بيتجمعوا في رقم أكبر. الهدف توصل لـ 2048 وتكمّل.

### الديمو
https://mkprimestudio.github.io/merge-2048-prime/

### جوجل بلاي
التطبيق في **مرحلة الاختبار المغلق** على جوجل بلاي، اسم الحزمة `com.mkprimestudio.merge2048`.
لينك الانضمام للاختبار: https://play.google.com/apps/testing/com.mkprimestudio.merge2048

### شكل الريبو
- ملفات المتصفح (اللعبة نفسها) في الجذر: `index.html`، `js/`، `css/`، `icons/`.
- `app/` فيه مشروع Capacitor اللي بيحوّل نفس اللعبة لتطبيق أندرويد. خطوات البناء والتوقيع في `app/BUILD_AND_SIGN.md`.

### التقنية
جافاسكريبت عادي من غير أي مكتبات، مع `manifest.webmanifest` و`sw.js` للعمل أوفلاين. تطبيق الأندرويد غلاف Capacitor حوالين نفس الملفات.

### الترخيص
MIT — شوف [LICENSE](LICENSE).

---

## English

A 2048 puzzle in Arabic and English by **MK Prime Studio**, with several game modes, coins and unlockable themes.

- **4 free modes:** classic, timed, limited moves, and level mode.
- **24 themes:** 3 free (classic, midnight, ocean), the rest unlock with coins: world landmarks and original anime-style themes.
- Coins and helpers, Arabic/English, fully offline, and the current build has no ads.

**How to play:** swipe to move every tile. Two equal tiles merge into one. Reach 2048 and keep going.

**Demo:** https://mkprimestudio.github.io/merge-2048-prime/

**Google Play:** in closed testing, package `com.mkprimestudio.merge2048`.
Tester opt-in: https://play.google.com/apps/testing/com.mkprimestudio.merge2048

**Repo layout:** the browser game lives at the root (`index.html`, `js/`, `css/`, `icons/`). `app/` is the Capacitor Android wrapper around the same files; build and signing steps are in `app/BUILD_AND_SIGN.md`.

**License:** MIT, see [LICENSE](LICENSE).

## Screenshots

| Arabic | English |
| --- | --- |
| <img src="screenshots/ar-game.png" width="230"> | <img src="screenshots/en-game.png" width="230"> |
| <img src="screenshots/ar-themes.png" width="230"> | <img src="screenshots/en-themes.png" width="230"> |
