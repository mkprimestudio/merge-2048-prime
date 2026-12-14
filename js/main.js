// UI + game controller. Engine (engine.js) holds the rules, this file draws and wires everything together.
import { CONFIG } from './config.js';
import { Engine } from './engine.js';
import { store, profile, saveProfile, todayStr, addDays, dailyLog, streak } from './storage.js';
import { t, setLang, getLang, detectLang, TX } from './i18n.js';
import { THEMES, ORDER, MARKS, markSVG, themeMarkColor, applyTheme } from './themes.js';
import { sfx, setSound, unlock } from './audio.js';
import { AdsService } from './ads.js';
import { ic } from './icons.js';

const $ = id => document.getElementById(id);
const REDUCED = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
const LEVELS = [{ goal: 128, n: 5 }, { goal: 256, n: 5 }, { goal: 256, n: 4 }, { goal: 512, n: 5 }, { goal: 512, n: 4 }, { goal: 1024, n: 5 }, { goal: 1024, n: 4 }, { goal: 2048, n: 5 }, { goal: 2048, n: 4 }, { goal: 4096, n: 6 }];
const COST = { undo: 15, shuffle: 50, remove: 40 };
const AD_COINS = 40; // flat coins paid for every completed rewarded ad
// Modes that cost coins to unlock. Empty = every mode is free. Example: { time: 150, moves: 150 }
const MODE_PRICE = {};
const TIME_LIMIT = 180, MOVE_LIMIT = 50;

let S = Object.assign({ lang: null, theme: 'classic', snd: true, vib: true, size: 4 }, store.get('settings', {}));
let PR = profile();
let G = null;            // current game
let stack = ['sHome'];   // screen history
let tiles = new Map();   // tile id -> element
const saveS = () => store.set('settings', S);
const pf = () => saveProfile(PR);

/* ---------- small helpers ---------- */
let tt; function toast(m) { const e = $('toast'); e.textContent = m; e.classList.add('show'); clearTimeout(tt); tt = setTimeout(() => e.classList.remove('show'), 2600); }
function vib(p) { if (S.vib) { try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} } }
const anyOv = () => !!document.querySelector('.ov.show');
function dlg(o) {
  $('dTitle').textContent = o.title || ''; $('dBody').innerHTML = o.html || '';
  const bx = $('dBtns'); bx.innerHTML = '';
  o.buttons.forEach(b => { const e = document.createElement('button'); e.className = 'btn ' + (b.cls || ''); e.innerHTML = (b.icon ? ic(b.icon) : '') + '<span>' + b.t + '</span>'; e.onclick = () => { closeDlg(); if (b.fn) b.fn(); }; bx.appendChild(e); });
  $('ovDlg').classList.add('show');
}
const closeDlg = () => $('ovDlg').classList.remove('show');
const stars = n => '<span class="stars">' + [1, 2, 3].map(i => ic('star', 'st' + (i <= n ? ' on' : ''))).join('') + '</span>';
const coinChip = () => '<div class="chip">' + ic('coin') + '<span id="coinNum">' + PR.coins + '</span></div>';
function addCoins(n, silent) { PR.coins = Math.max(0, PR.coins + n); pf(); const c = $('coinNum'); if (c) c.textContent = PR.coins; if (n > 0 && !silent) sfx('coin'); }
const hdr = title => '<div class="top"><button class="ibtn" data-act="back" aria-label="' + t('back') + '">' + ic('back') + '</button><h1>' + title + '</h1>' + coinChip() + '</div>';

/* ---------- screens ---------- */
const SCREENS = ['sHome', 'sModes', 'sLevels', 'sThemes', 'sStats', 'sSet', 'sInfo', 'sGame'];
function show(id) { if (id !== 'sHome' && logoIv) { clearInterval(logoIv); logoIv = null; } SCREENS.forEach(s => $(s).classList.toggle('show', s === id)); AdsService.banner(id === 'sGame'); if (id !== 'sGame') $('board').classList.remove('rm'); if (id === 'sGame') setTimeout(fit, 30); }
function go(id) { if (stack[stack.length - 1] !== id) stack.push(id); render(id); show(id); }
function back() { if (stack.length > 1) stack.pop(); const id = stack[stack.length - 1]; render(id); show(id); }
function goHome() { stack = ['sHome']; render('sHome'); show('sHome'); }
function render(id) { ({ sHome: rHome, sModes: rModes, sLevels: rLevels, sThemes: rThemes, sStats: rStats, sSet: rSet, sInfo: () => {} }[id] || (() => {}))(); }
function rerender() { const id = stack[stack.length - 1]; if (id !== 'sGame') render(id); gameStatic(); if (G) hud(); }

const LOGO_V = [2, 16, 4, 8], LOGO_T = [1, 5, 2, 3];
function logoHTML() { return LOGO_V.map((n, i) => '<i style="background:var(--t' + LOGO_T[i] + ');color:var(--x' + LOGO_T[i] + ')">' + n + '</i>').join(''); }
let logoIv = null;
function logoLoop() {
  const host = document.querySelector('#sHome .logo');
  if (!host || !$('sHome').classList.contains('show') || REDUCED) return;
  const t = [...host.querySelectorAll('i')]; if (t.length < 4) return;
  const G1 = 'calc(100% + 7px)', GM = 'calc(-100% - 7px)';
  const reset = () => t.forEach((e, i) => { e.style.transform = ''; e.style.opacity = ''; e.style.zIndex = ''; e.textContent = LOGO_V[i]; e.classList.remove('pop', 'new'); });
  const at = (ms, fn) => setTimeout(fn, ms);
  reset();
  at(120, () => { t[0].style.transform = 'translate(' + G1 + ',0)'; t[1].style.transform = 'translate(' + GM + ',0)'; t[0].style.zIndex = 2; });
  at(700, () => { t[0].style.transform = ''; t[1].style.transform = ''; t[0].style.zIndex = ''; });
  at(1150, () => { t[3].textContent = '4'; t[3].classList.remove('pop'); void t[3].offsetWidth; t[3].classList.add('pop'); });
  at(1450, () => { t[2].style.transform = 'translate(' + G1 + ',0)'; t[2].style.zIndex = 3; });
  at(1800, () => { t[3].textContent = '8'; t[3].classList.remove('pop'); void t[3].offsetWidth; t[3].classList.add('pop'); t[2].style.opacity = '0'; t[2].style.transform = 'translate(' + G1 + ',0) scale(.6)'; });
  at(2150, () => { t[2].style.opacity = ''; t[2].style.transform = ''; t[2].style.zIndex = ''; t[2].textContent = '4'; t[2].classList.remove('new'); void t[2].offsetWidth; t[2].classList.add('new'); });
}
function confetti() {
  if (REDUCED) return;
  const cv = document.getElementById('cfx'); if (!cv) return;
  const dpr = Math.min(2, window.devicePixelRatio || 1), W = cv.clientWidth, H = cv.clientHeight;
  if (!W || !H) return;
  cv.width = W * dpr; cv.height = H * dpr;
  const ctx = cv.getContext('2d'); if (!ctx) return; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const cols = ['#f2764f', '#f5a623', '#edc22e', '#8ac926', '#00a8d8', '#e8590c', '#ff6fae'];
  const P = Array.from({ length: 90 }, () => ({ x: Math.random() * W, y: -20 - Math.random() * H * .5, w: 5 + Math.random() * 6, h: 7 + Math.random() * 8, vx: (Math.random() - .5) * 2.2, vy: 2 + Math.random() * 3.4, a: Math.random() * 6.28, va: (Math.random() - .5) * .26, c: cols[(Math.random() * cols.length) | 0] }));
  const t0 = performance.now();
  const frame = now => {
    const el = now - t0; ctx.clearRect(0, 0, W, H);
    const al = Math.max(0, 1 - el / 1900);
    P.forEach(p => { p.x += p.vx; p.y += p.vy; p.a += p.va; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.globalAlpha = al; ctx.fillStyle = p.c; ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); ctx.restore(); });
    if (el < 1900) requestAnimationFrame(frame); else ctx.clearRect(0, 0, W, H);
  };
  requestAnimationFrame(frame);
}
function lastSlot() { return store.get('last', { mode: 'classic', n: 4 }); }
function rHome() {
  const d = dailyLog()[todayStr()], st = streak(), saved = store.get('g_daily', null), l = lastSlot();
  const dsub = d ? t('dailyDone') + ' · ' + d.score : saved ? t('cont') : t('dailyPlay');
  const lbl = l.mode === 'level' ? t('level') + ' ' + (l.level + 1) : t(l.mode === 'time' ? 'timeAttack' : l.mode === 'moves' ? 'limited' : 'classic') + ' ' + l.n + '×' + l.n;
  const has = !!store.get('g_' + slotKey(l), null);
  const mc = (act, m, icon, key) => '<button class="mc" data-act="' + act + '"' + (m ? ' data-m="' + m + '"' : '') + '>' + ic(icon) + '<span>' + t(key) + '</span></button>';
  const stk = streak();
  $('sHome').innerHTML = '<div class="top"><div style="flex:1"></div>' + (stk > 0 ? '<div class="chip stk">' + ic('flame') + stk + '</div>' : '') + coinChip() + '</div><div class="logo">' + logoHTML() + '</div>' +
    '<div class="brand">' + CONFIG.APP_NAME + '</div><div class="brandAr">' + t('brandAr') + '</div>' +
    '<div class="bestline">' + t('bestLine') + ' <b>' + (PR.bestScore || 0) + '</b></div>' +
    '<div class="mcards">' + mc('mode', 'classic', 'play', 'classic') + mc('mode', 'time', 'clock', 'timeAttack') + mc('mode', 'moves', 'target', 'limited') + mc('daily', null, 'calendar', 'daily') + '</div>' +
    '<button class="thstrip" data-act="themes">' +
      '<span class="thtxt"><span class="tpill">' + t('newTag') + '</span><span class="ttl">' + t('newThemes') + '</span><span class="sub">' + t('tapExplore') + '</span></span>' +
      '<span class="tsws">' + NEWPICK.map((k, i) => { const th = THEMES[k]; return '<i class="tsw' + (i === 0 ? ' isnew' : '') + '" style="background:' + th.bg + ';--mk:' + themeMarkColor(th) + '">' + markSVG(th.mark, themeMarkColor(th)) + '</i>'; }).join('') + '</span>' +
      '<span class="tchev">' + ic('next', 'chev') + '</span>' +
    '</button>' +
    '<div style="flex:1;min-height:4px"></div>' +
    '<button class="hbtn pri" data-act="play">' + ic('play') + '<span class="tx">' + (has ? t('cont') : t('play')) + '<small>' + lbl + '</small></span></button>' +
    '<div class="two"><button class="hbtn" data-act="modes">' + ic('grid') + t('modes') + '</button><button class="hbtn" data-act="themes">' + ic('palette') + t('themes') + '<span class="newb">' + t('newTag') + '</span></button><button class="hbtn" data-act="stats">' + ic('chart') + t('stats') + '</button><button class="hbtn" data-act="settings">' + ic('gear') + t('settings') + '</button></div>';
  if (logoIv) clearInterval(logoIv);
  logoIv = setInterval(logoLoop, 3600);
  setTimeout(logoLoop, 900);
}
const mstats = () => store.get('mstats', {});
function gamesWord(n) {
  if (getLang() !== 'ar') return n === 1 ? 'game' : 'games';
  if (n === 1) return 'لعبة'; if (n === 2) return 'لعبتين'; if (n >= 3 && n <= 10) return 'ألعاب'; return 'لعبة';
}
function modeSub(k, def) { const s = mstats()[k]; return s && s.p ? t('best') + ' ' + (s.b || 0) + ' · ' + s.p + ' ' + gamesWord(s.p) : t(def); }
function tipToday() { const T = tr('tips'); if (!T || !T.length) return ''; const d = new Date(); const n = Math.floor((d - new Date(d.getFullYear(), 0, 0)) / 86400000); return T[n % T.length]; }
function rModes() {
  const M = MODE_PRICE, ms = mstats();
  const card = (act, m, icon, key, def) => {
    const price = m && M[m] && !(ms[m] && ms[m].u);
    return '<button class="card' + (price ? ' lk' : '') + '" data-act="' + act + '"' + (m ? ' data-m="' + m + '"' : '') + '>' + ic(icon) + '<span class="tx">' + t(key) + '<small>' + (price ? t('locked') + ' · ' + price + ' ' + t('coinsWord') : modeSub(m || act, def)) + '</small></span>' + (price ? ic('lock', 'chev') : ic('next', 'chev')) + '</button>';
  };
  $('sModes').innerHTML = hdr(t('modes')) + '<div class="sec">' + t('gridSize') + '</div><div class="chips">' + [3, 4, 5, 6].map(n => '<button class="sz' + (S.size === n ? ' sel' : '') + '" data-act="size" data-n="' + n + '">' + n + '×' + n + '<small>' + (n === 3 ? t('hard') : '') + '&nbsp;</small></button>').join('') + '</div>' +
    '<div class="mlist">' +
    card('mode', 'classic', 'play', 'classic', 'classicD') + card('mode', 'time', 'clock', 'timeAttack', 'timeD') + card('mode', 'moves', 'target', 'limited', 'limitedD') +
    card('levels', null, 'trophy', 'levels', 'levelsD') + card('daily', 'daily', 'calendar', 'daily', 'dailyD') +
    '</div>' +
    '<div class="tipcard">' + ic('help') + '<div><b>' + t('tipTitle') + '</b><div>' + tipToday() + '</div></div></div>';
}
const lvStars = () => store.get('levels', {});
function rLevels() {
  const ls = lvStars();
  $('sLevels').innerHTML = hdr(t('levels')) + '<div class="lv">' + LEVELS.map((L, i) => { const lk = i > 0 && !(ls[i - 1] > 0); return '<button class="lvc' + (lk ? ' lk' : '') + '" data-act="level" data-i="' + i + '"><small>' + t('level') + ' ' + (i + 1) + '</small><span class="g">' + (lk ? ic('lock') : L.goal) + '</span><small>' + L.n + '×' + L.n + '</small>' + stars(ls[i] || 0) + '</button>'; }).join('') + '</div>';
}
const txc = h => { const n = parseInt(h.slice(1), 16); return ((0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255) > 0.62 ? '#4a3a30' : '#fff'; };
const TGROUPS = [['', 'grpBase'], ['lm', 'grpLm'], ['an', 'grpAn']];
const NEWPICK = ['pyr', 'liberty', 'sakura', 'eiffel', 'tokyo', 'city'];
function themeCard(k) {
  const th = THEMES[k], own = PR.owned.includes(k), cur = S.theme === k;
  const pv = [0, 2, 5, 10].map(i => '<i style="background:' + th.t[i] + ';color:' + txc(th.t[i]) + '">' + [2, 8, 64, 2048][[0, 2, 5, 10].indexOf(i)] + '</i>').join('');
  const mk = th.mark ? '<svg class="mk" viewBox="0 0 24 24" fill="currentColor">' + MARKS[th.mark] + '</svg>' : '';
  return '<div class="thc' + (th.mark ? ' lm' : '') + '"><div class="pv" style="background:' + th.board + '">' + mk + pv + '</div><div class="nm">' + t('th_' + k) + '</div><button class="' + (cur ? 'on' : '') + '" data-act="theme" data-k="' + k + '">' + (cur ? ic('check') + t('active') : own ? t('owned') : ic('coin') + th.price + ' \u00b7 ' + t('unlock')) + '</button></div>';
}
function rThemes() {
  $('sThemes').innerHTML = hdr(t('themes')) + TGROUPS.map(g => {
    const ks = ORDER.filter(k => (THEMES[k].grp || '') === g[0]);
    if (!ks.length) return '';
    return '<div class="sec">' + t(g[1]) + '</div><div class="thm">' + ks.map(themeCard).join('') + '</div>';
  }).join('');
}
const ACH = [['a512', 'a_512'], ['a2048', 'a_2048'], ['as7', 'a_s7'], ['ag10', 'a_g10']];
function rStats() {
  $('sStats').innerHTML = hdr(t('stats')) + '<div class="stg">' + [['played', PR.played], ['bestScore', PR.bestScore], ['bestTile', PR.bestTile || '-'], ['wins', PR.wins], ['streak', streak()], ['coins', PR.coins]].map(x => '<div class="sc"><b>' + x[1] + '</b><span>' + t(x[0]) + '</span></div>').join('') + '</div><div class="sec">' + t('achievements') + '</div>' +
    ACH.map(a => '<div class="ach ' + (PR.ach[a[0]] ? 'on' : 'off') + '">' + ic('award') + '<span class="tx">' + t(a[1]) + '<small>' + t(a[1] + 'd') + '</small></span>' + (PR.ach[a[0]] ? ic('check') : ic('lock')) + '</div>').join('');
}
function rSet() {
  $('sSet').innerHTML = hdr(t('settings')) +
    '<button class="row" data-act="snd">' + ic('vol') + '<span class="lbl">' + t('sound') + '</span><span class="sw' + (S.snd ? ' on' : '') + '"></span></button>' +
    '<button class="row" data-act="vibr">' + ic('phone') + '<span class="lbl">' + t('vib') + '</span><span class="sw' + (S.vib ? ' on' : '') + '"></span></button>' +
    '<div class="sec">' + t('language') + '</div><div class="seg"><button data-act="lang" data-l="ar" class="' + (getLang() === 'ar' ? 'sel' : '') + '">العربية</button><button data-act="lang" data-l="en" class="' + (getLang() === 'en' ? 'sel' : '') + '">English</button></div>' +
    [['how', 'help'], ['about', 'info'], ['privacy', 'shield']].map(x => '<button class="row" data-act="info" data-k="' + x[0] + '">' + ic(x[1]) + '<span class="lbl">' + t(x[0] === 'privacy' ? 'privPol' : x[0]) + '</span>' + ic('next', 'chev') + '</button>').join('') +
    (AdsService.privacyAvailable() ? '<button class="row" data-act="privopts">' + ic('lock') + '<span class="lbl">' + t('privOpts') + '</span>' + ic('next', 'chev') + '</button>' : '');
}
function openInfo(k) {
  let html;
  if (k === 'how') html = '<ul>' + tr('howT').map(x => '<li>' + x + '</li>').join('') + '</ul>';
  else if (k === 'about') html = '<p><b dir="ltr">' + CONFIG.APP_NAME + '</b></p><p>' + t('abVer') + ': ' + CONFIG.VERSION + '</p><p>' + t('abDev') + ' ' + CONFIG.DEVELOPER + ' · ' + CONFIG.STUDIO + '</p><p>' + t('abContact') + ': <a href="mailto:' + CONFIG.CONTACT + '">' + CONFIG.CONTACT + '</a></p>';
  else { html = tr('pol').map(s => '<p><b>' + s[0] + '</b><br>' + s[1] + '</p>').join('') + '<p><a href="mailto:' + CONFIG.CONTACT + '">' + CONFIG.CONTACT + '</a></p>' + (CONFIG.PRIVACY_URL ? '<p style="font-size:13px;opacity:.8;word-break:break-all"><a href="' + CONFIG.PRIVACY_URL + '" target="_blank" rel="noopener">' + CONFIG.PRIVACY_URL.replace('https://','') + '</a></p>' : ''); }
  $('sInfo').innerHTML = hdr(t(k === 'how' ? 'how' : k === 'about' ? 'about' : 'privPol')) + '<div class="ib glass">' + html + '</div>';
  go('sInfo');
}
const tr = k => TX[getLang()][k] || TX.en[k];

/* ---------- board rendering ---------- */
function fit() {
  const p = $('play'), n = G ? G.eng.n : 4, s = Math.floor(Math.min(p.clientWidth, p.clientHeight)); if (s < 100) return;
  const b = $('board'); b.style.setProperty('--bw', s + 'px'); b.style.setProperty('--gap', Math.round(s * (n === 3 ? .03 : n === 4 ? .026 : n === 5 ? .022 : .018)) + 'px'); b.style.setProperty('--pad', Math.round(s * (n === 3 ? .035 : n === 4 ? .03 : n === 5 ? .026 : .022)) + 'px');
  const f = $('fx'); f.width = s; f.height = s;
}
function place(el, r, c) { el.style.setProperty('--r', r); el.style.setProperty('--c', c); }
function paint(el, v) { const lv = Math.min(12, Math.round(Math.log2(v))); el.firstChild.className = 'in v' + lv + ' d' + Math.min(5, String(v).length); el.firstChild.textContent = v; }
function mkEl(tl, isNew) { const el = document.createElement('div'); el.className = 'tile' + (isNew ? ' new' : ''); el.appendChild(document.createElement('div')); place(el, tl.r, tl.c); paint(el, tl.v); $('board').appendChild(el); tiles.set(tl.id, el); el.dataset.id = tl.id; return el; }
function buildBoard() {
  const b = $('board'), n = G.eng.n; b.style.setProperty('--n', n);
  tiles.forEach(e => e.remove()); tiles.clear();
  const c = $('cells'); c.innerHTML = ''; for (let i = 0; i < n * n; i++) c.appendChild(document.createElement('i'));
  G.eng.tiles().forEach(tl => mkEl(tl, false)); fit();
}
function syncPositions() { G.eng.tiles().forEach(tl => { const e = tiles.get(tl.id); if (e) place(e, tl.r, tl.c); }); }
function burst(r, c, v) {
  if (REDUCED) return; const cv = $('fx'), x = cv.getContext('2d'); if (!cv.width) return;
  const n = G.eng.n, s = cv.width, pad = parseFloat(getComputedStyle($('board')).getPropertyValue('--pad')) || 10, gap = parseFloat(getComputedStyle($('board')).getPropertyValue('--gap')) || 8, cs = (s - pad * 2 - gap * (n - 1)) / n;
  const cx = pad + c * (cs + gap) + cs / 2, cy = pad + r * (cs + gap) + cs / 2, col = getComputedStyle(document.documentElement).getPropertyValue('--t' + Math.min(12, Math.round(Math.log2(v)))) || '#fc0';
  const ps = Array.from({ length: 16 }, (_, i) => { const a = i / 16 * 6.283 + Math.random() * .4, sp = 1.5 + Math.random() * 3; return { x: cx, y: cy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: 2 + Math.random() * 3 }; });
  let f = 0; (function step() { x.clearRect(0, 0, s, s); f++; ps.forEach(p => { p.x += p.vx; p.y += p.vy; p.vy += .08; x.globalAlpha = Math.max(0, 1 - f / 34); x.fillStyle = col.trim(); x.beginPath(); x.arc(p.x, p.y, p.r, 0, 6.283); x.fill(); }); if (f < 34) requestAnimationFrame(step); else x.clearRect(0, 0, s, s); })();
}

/* ---------- game state ---------- */
const slotKey = g => g.mode === 'daily' ? 'daily' : g.mode === 'level' ? 'level_' + g.level : g.mode + '_' + (g.n || (g.eng && g.eng.n) || S.size || 4);
const bestKey = g => 'best_' + slotKey(g);
function newGame(mode, n, level) {
  const nn = mode === 'daily' ? 4 : mode === 'level' ? LEVELS[level].n : n;
  const eng = new Engine(nn, mode === 'daily' ? 'daily-' + todayStr() : null); eng.start();
  G = { mode, level: level || 0, eng, over: false, won: false, keep: false, freeUndo: 1, continued: false, started: false, timeLeft: TIME_LIMIT, hist: [], removing: false, earned: 0, doubled: false, done: false };
  afterStart();
}
function loadGame(s) {
  const eng = new Engine(s.snap.n, s.snap.seed); eng.restore(s.snap);
  G = { mode: s.mode, level: s.level || 0, eng, over: false, won: s.won, keep: s.keep, freeUndo: s.freeUndo, continued: s.continued, started: s.started, timeLeft: s.timeLeft, hist: [], removing: false, earned: s.earned || 0, doubled: false, done: false };
  afterStart();
}
function afterStart() { store.set('last', { mode: G.mode === 'daily' ? lastSlot().mode : G.mode, n: G.eng.n, level: G.level }); if (G.mode === 'daily' && lastSlot().mode === 'daily') store.set('last', { mode: 'classic', n: 4 }); buildBoard(); gameStatic(); hud(); save(); }
function save() { if (!G || G.done) return; store.set('g_' + slotKey(G), { mode: G.mode, n: G.eng.n, level: G.level, snap: G.eng.snapshot(), won: G.won, keep: G.keep, freeUndo: G.freeUndo, continued: G.continued, started: G.started, timeLeft: G.timeLeft, earned: G.earned }); }
function startMode(mode, n, level) {
  lastMode = { mode, n, level };
  const key = mode === 'daily' ? 'daily' : mode === 'level' ? 'level_' + level : mode + '_' + n, s = store.get('g_' + key, null);
  if (s && s.snap) loadGame(s); else newGame(mode, n, level);
  stack = stack.filter(x => x !== 'sGame'); go('sGame');
  if (mode === 'time' && !G.started) toast(t('timeD'));
}
let lastMode = null;
function gameStatic() {
  $('gHome').innerHTML = ic('home'); $('gHome').setAttribute('aria-label', t('home'));
  $('gRestart').innerHTML = ic(G && G.mode === 'daily' ? 'check' : 'restart'); $('gRestart').setAttribute('aria-label', t(G && G.mode === 'daily' ? 'finish' : 'newGame'));
  $('bUndo').innerHTML = ic('undo') + '<span>' + t('undo') + '</span><span class="cost" id="cUndo"></span>';
  $('bShuf').innerHTML = ic('shuffle') + '<span>' + t('shuffle') + '</span><span class="cost">' + ic('coin') + COST.shuffle + '</span>';
  $('bRem').innerHTML = ic('remove') + '<span>' + t('remove') + '</span><span class="cost">' + ic('coin') + COST.remove + '</span>';
  $('l1').textContent = t('score'); $('l2').textContent = t('best'); $('board').setAttribute('aria-label', CONFIG.APP_NAME);
}
const fmt = s => { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
function hud() {
  if (!G) return; const e = G.eng, b = store.get(bestKey(G), 0);
  $('v1').textContent = e.score; $('v2').textContent = Math.max(b, e.score);
  const m = G.mode; $('l3').textContent = t(m === 'time' ? 'time' : m === 'moves' ? 'movesLeft' : 'moves');
  $('v3').textContent = m === 'time' ? fmt(G.timeLeft) : m === 'moves' ? Math.max(0, MOVE_LIMIT - e.moves) : e.moves;
  $('bx3').classList.toggle('low', (m === 'time' && G.timeLeft <= 15) || (m === 'moves' && MOVE_LIMIT - e.moves <= 5));
  const L = m === 'level' ? LEVELS[G.level] : null;
  $('gTitle').innerHTML = m === 'daily' ? t('daily') + '<small>' + todayStr() + '</small>' : m === 'level' ? t('level') + ' ' + (G.level + 1) + '<small>' + t('reachTile', { n: L.goal }) + ' · ' + L.n + '×' + L.n + '</small>' : t(m === 'time' ? 'timeAttack' : m === 'moves' ? 'limited' : 'classic') + '<small>' + e.n + '×' + e.n + '</small>';
  const cu = $('cUndo'); if (cu) cu.innerHTML = G.freeUndo > 0 ? t('free') : ic('coin') + COST.undo;
  $('bUndo').disabled = !G.hist.length || G.over; $('bShuf').disabled = G.mode === 'daily' || G.over; $('bRem').disabled = G.mode === 'daily' || G.over; $('bRem').classList.toggle('on', G.removing);
  $('live').textContent = t('score') + ' ' + e.score;
}

/* ---------- moves ---------- */
function doMove(d) {
  if (!G || G.over || G.removing || anyOv() || !$('sGame').classList.contains('show')) return;
  const before = G.eng.snapshot(), res = G.eng.move(d); if (!res.moved) return;
  G.hist.push(before); if (G.hist.length > 50) G.hist.shift(); G.started = true;
  G.eng.tiles().forEach(tl => { const el = tiles.get(tl.id); if (el) place(el, tl.r, tl.c); });
  res.merges.forEach(m => { setTimeout(() => { const bEl = tiles.get(m.b.id); if (bEl) { bEl.remove(); tiles.delete(m.b.id); } const aEl = tiles.get(m.a.id); if (aEl) { paint(aEl, m.a.v); aEl.classList.remove('pop'); void aEl.offsetWidth; aEl.classList.add('pop'); if (m.a.v >= 128) burst(m.a.r, m.a.c, m.a.v); } }, 120); });
  if (res.spawned) mkEl(res.spawned, true);
  if (res.gain) { const p = document.createElement('div'); p.className = 'plus'; p.textContent = '+' + res.gain; $('bx1').appendChild(p); setTimeout(() => p.remove(), 780); }
  let coins = res.merges.filter(m => m.a.v >= 64).length; if (coins) { G.earned += coins; addCoins(coins, true); }
  if (res.merges.length) { sfx('merge', res.maxLv); vib(res.maxLv >= 7 ? [14, 20, 14] : 12); } else sfx('move');
  const mx = G.eng.maxTile(); if (mx >= 512) unlock_('a512'); if (mx >= 2048) unlock_('a2048');
  if (mx >= 512) { G.cel = G.cel || {}; [512, 1024, 2048].forEach(v => { if (mx >= v && !G.cel[v]) { G.cel[v] = 1; confetti(); sfx(v >= 1024 ? 'win' : 'coin'); vib(v >= 1024 ? [20, 30, 20] : 14); } }); }
  hud(); save();
  if (G.mode === 'level' && mx >= LEVELS[G.level].goal) return setTimeout(() => finish('level'), 350);
  if (G.mode === 'moves' && G.eng.moves >= MOVE_LIMIT) return setTimeout(() => finish('moves'), 350);
  if (!G.eng.canMove()) return setTimeout(() => finish('over'), 450);
  if (G.mode !== 'level' && !G.won && !G.keep && res.merges.some(m => m.a.v === 2048)) { G.won = true; save(); setTimeout(() => { sfx('win'); vib([30, 40, 60]); const sc = G.eng.score; dlg({ title: t('win'), html: '<div class="big">' + sc + '</div>', buttons: [{ t: t('keepGoing'), fn: () => { G.keep = true; save(); } }, { t: t('newGame'), cls: 'alt', fn: () => { finish('win'); } }] }); }, 400); }
}
function unlock_(k) { if (PR.ach[k]) return; PR.ach[k] = 1; pf(); const m = { a512: 'a_512', a2048: 'a_2048', as7: 'a_s7', ag10: 'a_g10' }[k]; setTimeout(() => { toast(t('achUnlocked', { n: t(m) })); sfx('coin'); }, 250); }

/* ---------- finishing ---------- */
function finish(kind) {
  if (!G || G.done) return; G.over = true; G.done = true; const e = G.eng, sc = e.score, mx = e.maxTile();
  PR.played++; PR.bestScore = Math.max(PR.bestScore, sc);
  { const mk = G.mode === 'level' ? 'level' : G.mode, MS = mstats(), e0 = MS[mk] || { b: 0, p: 0 }; MS[mk] = { b: Math.max(e0.b || 0, sc), p: (e0.p || 0) + 1, u: e0.u || 0 }; store.set('mstats', MS); } PR.bestTile = Math.max(PR.bestTile, mx); if (mx >= 2048 || kind === 'win') PR.wins++; PR.overs++;
  let st = 0, bonus = Math.min(40, Math.floor(sc / 150)), newBest = false;
  const bk = bestKey(G), old = store.get(bk, 0); if (G.mode !== 'daily' && G.mode !== 'level' && sc > old) { store.set(bk, sc); newBest = old > 0; }
  if (G.mode === 'level') { const L = LEVELS[G.level]; if (kind === 'level') { st = e.moves <= L.goal * .6 ? 3 : e.moves <= L.goal * .8 ? 2 : 1; const ls = lvStars(); if (st > (ls[G.level] || 0)) { ls[G.level] = st; store.set('levels', ls); } bonus += 20 * st; } else bonus = 0; }
  if (G.mode === 'daily') { const D = dailyLog(); D[todayStr()] = { score: sc, tile: mx, moves: e.moves }; store.set('daily', D); bonus += 50 + 10 * Math.min(streak(), 10); }
  G.bonus = bonus; G.earned += bonus; PR.coins += bonus; if (PR.played >= 10) unlock_('ag10'); if (streak() >= 7) unlock_('as7'); pf();
  store.del('g_' + slotKey(G)); hud();
  if (kind === 'over' || kind === 'time' || kind === 'moves') { if (!REDUCED) { $('board').classList.remove('shake'); void $('board').offsetWidth; $('board').classList.add('shake'); } sfx('over'); vib(90); } else if (kind === 'level') { sfx('win'); vib([30, 40, 60]); }
  setTimeout(async () => { await AdsService.maybeInterstitial(); endDialog(kind, st, newBest); }, 500);
}
function shareText() { const e = G.eng; return G.mode === 'daily' ? t('shareDaily', { d: todayStr(), s: e.score, t: e.maxTile() }) : t('shareText', { s: e.score }); }
function endDialog(kind, st, newBest) {
  const e = G.eng, mode = G.mode, btns = [];
  const title = kind === 'level' ? t('levelDone') : kind === 'time' ? t('timeUp') : kind === 'moves' ? t('noMovesLeft') : t('gameOver');
  let html = '<div class="big">' + e.score + '</div>' + (newBest ? '<div style="color:var(--accent);font-weight:800">' + t('newBest') + '</div>' : '') + (kind === 'level' ? '<div style="display:flex;justify-content:center;margin:6px 0">' + stars(st) + '</div>' : '') + '<div>' + t('best') + ': ' + Math.max(store.get(bestKey(G), 0), e.score) + ' · ' + e.n + '×' + e.n + '</div>' + (G.bonus ? '<div style="color:var(--accent);font-weight:800">' + t('coinsEarned', { n: G.bonus }) + '</div>' : '');
  const g = G;
  if (AdsService.enabled() && kind === 'over' && mode !== 'daily' && !g.continued) btns.push({ t: t('continueAd', { n: AD_COINS }), icon: 'video', fn: async () => { if (await AdsService.rewarded()) { addCoins(AD_COINS); toast(t('coinsEarned', { n: AD_COINS })); g.continued = true; g.over = false; g.done = false; const r = g.eng.removeSmallest(Math.max(3, g.eng.n)); r.forEach(x => { const el = tiles.get(x.id); if (el) { el.remove(); tiles.delete(x.id); } }); toast(t('cleared', { n: r.length })); hud(); save(); } else { toast(t('adNA')); endDialog(kind, st, newBest); } } });
  if (AdsService.enabled() && G.bonus > 0 && !G.doubled) btns.push({ t: t('doubleCoins', { n: AD_COINS }), icon: 'video', cls: 'alt', fn: async () => { if (await AdsService.rewarded()) { g.doubled = true; addCoins(g.bonus + AD_COINS); toast(t('coinsEarned', { n: g.bonus + AD_COINS })); } else toast(t('adNA')); g.bonus = g.doubled ? 0 : g.bonus; endDialog(kind, st, newBest); } });
  if (kind === 'level') { if (g.level + 1 < LEVELS.length) btns.push({ t: t('nextLevel'), fn: () => startMode('level', 0, g.level + 1) }); btns.push({ t: t('retry'), cls: 'alt', fn: () => startMode('level', 0, g.level) }); btns.push({ t: t('toLevels'), cls: 'alt', fn: () => { stack = ['sHome', 'sModes']; go('sLevels'); } }); }
  else if (mode === 'daily') btns.push({ t: t('home'), fn: goHome });
  else btns.push({ t: t('retry'), fn: () => startMode(mode, e.n, 0) });
  btns.push({ t: t('share'), icon: 'share', cls: 'alt', fn: () => share(shareText()) });
  if (mode !== 'daily' && kind !== 'level') btns.push({ t: t('home'), cls: 'alt', fn: goHome });
  dlg({ title, html, buttons: btns });
}
async function share(text) {
  const url = CONFIG.SHARE_URL || (location.protocol.startsWith('http') && location.hostname !== 'localhost' ? location.origin : '');
  const full = url ? text + ' ' + url : text;
  try { if (navigator.share) { await navigator.share({ title: CONFIG.APP_NAME, text, url: url || undefined }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
  dlg({ title: t('share'), html: '<div style="font-size:15px">' + text + '</div>', buttons: [
    { t: t('copy'), icon: 'copy', fn: async () => { try { await navigator.clipboard.writeText(full); toast(t('copied')); } catch (e) { toast(full); } } },
    { t: t('whatsapp'), icon: 'share', cls: 'alt', fn: () => { try { window.open('https://wa.me/?text=' + encodeURIComponent(full), '_blank', 'noopener'); } catch (e) {} } },
    { t: t('close'), cls: 'alt', fn: () => {} }] });
}

/* ---------- boosters ---------- */
function needCoins(kind, doIt) {
  dlg({ title: t('notEnough'), html: kind ? '<p>' + t(kind === 'undo' ? 'needUndo' : 'needRemove', { n: AD_COINS }) + '</p>' : '', buttons: (AdsService.enabled() && kind ? [{ t: t('watchAd'), icon: 'video', fn: async () => { if (await AdsService.rewarded()) { addCoins(AD_COINS); toast(t('coinsEarned', { n: AD_COINS })); doIt(); } else toast(t('adNA')); } }] : []).concat([{ t: t('cancel'), cls: 'alt', fn: () => {} }]) });
}
function undo() {
  if (!G || G.over || !G.hist.length || G.removing) return;
  const run = () => { const s = G.hist.pop(); G.eng.restore(s); buildBoard(); hud(); save(); sfx('tap'); };
  if (G.freeUndo > 0) { G.freeUndo--; return run(); }
  if (PR.coins >= COST.undo) { addCoins(-COST.undo, true); return run(); }
  needCoins('undo', run);
}
function shuffle() {
  if (!G || G.over || G.mode === 'daily') return;
  if (PR.coins < COST.shuffle) return needCoins(null);
  addCoins(-COST.shuffle, true); G.eng.shuffle(); syncPositions(); hud(); save(); sfx('move');
}
function toggleRemove() {
  if (!G || G.over || G.mode === 'daily') return;
  G.removing = !G.removing; $('board').classList.toggle('rm', G.removing); if (G.removing) toast(t('tapRemove')); hud();
}
function removeAt(el) {
  const id = +el.dataset.id, tl = G.eng.tiles().find(x => x.id === id); if (!tl) return;
  const run = () => { G.eng.remove(tl.r, tl.c); el.remove(); tiles.delete(id); G.removing = false; $('board').classList.remove('rm'); hud(); save(); sfx('tap'); };
  if (PR.coins >= COST.remove) { addCoins(-COST.remove, true); return run(); }
  G.removing = false; $('board').classList.remove('rm'); hud(); needCoins('remove', run);
}

/* ---------- actions ---------- */
function applyLang(l) { setLang(l); S.lang = l; saveS(); document.querySelectorAll('[data-lg]').forEach(b => b.classList.toggle('sel', b.dataset.lg === l)); $('bLangGo').textContent = t('start'); $('gBrand').textContent = CONFIG.APP_NAME; rerender(); }
function openDaily() {
  const d = dailyLog()[todayStr()];
  if (d) return dlg({ title: t('dailyResult'), html: '<div class="big">' + d.score + '</div><div>' + t('bestTile') + ': ' + d.tile + ' · ' + d.moves + ' ' + t('moves') + '</div><div style="margin-top:6px"><span class="badge" style="justify-content:center">' + ic('flame') + streak() + ' ' + t('dayStreak') + '</span></div><p style="margin-top:6px">' + t('comeBack') + '</p>', buttons: [{ t: t('share'), icon: 'share', fn: () => share(t('shareDaily', { d: todayStr(), s: d.score, t: d.tile })) }, { t: t('close'), cls: 'alt', fn: () => {} }] });
  startMode('daily', 4);
}
const ACTIONS = {
  back, play() { const l = lastSlot(); startMode(l.mode, l.n, l.level || 0); }, daily: openDaily, modes() { go('sModes'); }, themes() { go('sThemes'); }, stats() { go('sStats'); }, settings() { go('sSet'); },
  size(d) { S.size = +d.n; saveS(); rModes(); }, mode(d) { startMode(d.m, S.size, 0); }, levels() { go('sLevels'); },
  level(d) { const i = +d.i, ls = lvStars(); if (i > 0 && !(ls[i - 1] > 0)) return toast(t('locked')); startMode('level', 0, i); },
  theme(d) {
    const k = d.k, th = THEMES[k]; if (PR.owned.includes(k)) { S.theme = k; saveS(); applyTheme(k); bars(); return rThemes(); }
    if (PR.coins < th.price) return toast(t('notEnough'));
    dlg({ title: t('th_' + k), html: ic('coin') + ' ' + th.price, buttons: [{ t: t('unlock'), fn: () => { addCoins(-th.price, true); PR.owned.push(k); pf(); S.theme = k; saveS(); applyTheme(k); bars(); toast(t('unlocked')); rThemes(); } }, { t: t('cancel'), cls: 'alt', fn: () => {} }] });
  },
  snd() { S.snd = !S.snd; setSound(S.snd); saveS(); rSet(); if (S.snd) sfx('merge', 4); }, vibr() { S.vib = !S.vib; saveS(); rSet(); if (S.vib) vib(25); },
  lang(d) { applyLang(d.l); }, info(d) { openInfo(d.k); },
  async privopts() { if (!(await AdsService.privacyForm())) toast(t('privNA')); }
};
function bars() { try { window.Ads && window.Ads.setBars && window.Ads.setBars(THEMES[S.theme].bars); } catch (e) {} }
document.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (b && ACTIONS[b.dataset.act]) { unlock(); ACTIONS[b.dataset.act](b.dataset); } });
$('gHome').onclick = () => { if (G && G.removing) { G.removing = false; $('board').classList.remove('rm'); } goHome(); };
$('gRestart').onclick = () => {
  if (!G) return;
  if (G.mode === 'daily') return dlg({ title: t('finish'), html: t('confirmFinish'), buttons: [{ t: t('yes'), fn: () => finish('over') }, { t: t('no'), cls: 'alt', fn: () => {} }] });
  const run = () => { store.del('g_' + slotKey(G)); newGame(G.mode, G.eng.n, G.level); };
  if (G.eng.score > 0 && !G.over) dlg({ title: t('newGame'), html: t('confirmNew'), buttons: [{ t: t('yes'), fn: run }, { t: t('no'), cls: 'alt', fn: () => {} }] }); else run();
};
$('bUndo').onclick = undo; $('bShuf').onclick = shuffle; $('bRem').onclick = toggleRemove;
document.querySelectorAll('[data-lg]').forEach(b => b.onclick = () => applyLang(b.dataset.lg));
$('bLangGo').onclick = () => { $('ovLang').classList.remove('show'); dailyReward(); };

/* ---------- input ---------- */
let sx = 0, sy = 0, sid = null; const pl = $('play');
pl.addEventListener('pointerdown', e => { sx = e.clientX; sy = e.clientY; sid = e.pointerId; unlock(); });
pl.addEventListener('pointerup', e => {
  if (sid !== e.pointerId) return; sid = null; const dx = e.clientX - sx, dy = e.clientY - sy, ax = Math.abs(dx), ay = Math.abs(dy);
  if (G && G.removing && Math.max(ax, ay) < 14) { const el = document.elementFromPoint(e.clientX, e.clientY), tl = el && el.closest && el.closest('.tile'); if (tl) removeAt(tl); return; }
  if (Math.max(ax, ay) < 22) return; doMove(ax > ay ? (dx > 0 ? 1 : 3) : (dy > 0 ? 2 : 0));
});
pl.addEventListener('pointercancel', () => { sid = null; });
document.addEventListener('keydown', e => { const m = { ArrowUp: 0, ArrowRight: 1, ArrowDown: 2, ArrowLeft: 3, w: 0, d: 1, s: 2, a: 3, W: 0, D: 1, S: 2, A: 3 }; if (e.key in m && $('sGame').classList.contains('show')) { e.preventDefault(); doMove(m[e.key]); } });
window.addEventListener('resize', fit); if (window.ResizeObserver) new ResizeObserver(fit).observe(pl);
window.addEventListener('ads-banner', e => { document.documentElement.style.setProperty('--adh', ((e.detail && e.detail.h) || 0) + 'px'); const g = $('sGame'); g.style.paddingBottom = 'calc(' + (((e.detail && e.detail.h) || 0) + 14) + 'px + env(safe-area-inset-bottom,0px))'; setTimeout(fit, 60); });
window.addEventListener('ads-state', () => { if (stack[stack.length - 1] === 'sSet') rSet(); });
window.addEventListener('pagehide', save);

/* ---------- timer (Time Attack) ---------- */
let lastT = performance.now();
setInterval(() => {
  const now = performance.now(), dt = (now - lastT) / 1000; lastT = now;
  if (!G || G.mode !== 'time' || !G.started || G.over || document.hidden || anyOv() || !$('sGame').classList.contains('show')) return;
  G.timeLeft -= Math.min(dt, 1); if (G.timeLeft <= 0) { G.timeLeft = 0; hud(); finish('time'); } else { $('v3').textContent = fmt(G.timeLeft); $('bx3').classList.toggle('low', G.timeLeft <= 15); if (Math.floor(G.timeLeft) % 5 === 0) save(); }
}, 250);

/* ---------- start ---------- */
function dailyReward() {
  const d = todayStr(); if (PR.lastReward === d) return; PR.lastReward = d; PR.coins += 20; pf(); setTimeout(() => { toast(t('dailyBonus', { n: 20 })); sfx('coin'); const c = $('coinNum'); if (c) c.textContent = PR.coins; }, 400);
}
setSound(S.snd);
if (!THEMES[S.theme] || !PR.owned.includes(S.theme)) S.theme = 'classic';
applyTheme(S.theme); bars();
const lang0 = S.lang || detectLang(); setLang(lang0); $('gLogo').innerHTML = logoHTML();
document.querySelectorAll('[data-lg]').forEach(b => b.classList.toggle('sel', b.dataset.lg === lang0)); $('bLangGo').textContent = t('start'); $('gBrand').textContent = CONFIG.APP_NAME;
gameStatic(); render('sHome'); show('sHome');
if (!S.lang) $('ovLang').classList.add('show'); else dailyReward();
if ('serviceWorker' in navigator && location.protocol.startsWith('http') && !(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform())) navigator.serviceWorker.register('sw.js').catch(() => {});
window.__g = { get G() { return G; }, startMode, finish, doMove, go, PR, S, store, buildBoard, hud, show, goHome, share };

/* Android hardware back: handled here so the button goes up a screen instead of closing the app. */
window.__androidBack = function () {
  try {
    if ($('ovDlg').classList.contains('show')) { closeDlg(); return '1'; }
    if ($('ovAd').classList.contains('show')) { $('ovAd').classList.remove('show'); return '1'; }
    if (stack.length > 1) { back(); return '1'; }
    return '0';
  } catch (e) { return '0'; }
};
