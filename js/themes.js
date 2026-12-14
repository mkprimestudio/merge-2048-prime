// Themes are CSS variables. Tile colors t[0..11] are for 2,4,8,...,2048,4096+. First 3 are free, the rest cost coins.
// Landmark themes are original colour palettes plus a hand-drawn silhouette (MARKS). No photos.
export const THEMES = {
  classic: { price: 0, bars: false, bg: 'linear-gradient(160deg,#faf8ef,#f0e9d6)', board: '#bbada0', cell: '#cdc1b4', ink: '#6b5f55', mute: 'rgba(107,95,85,.7)', card: 'rgba(255,255,255,.7)', accent: '#f2764f', glow: '237,194,46',
    t: ['#eee4da', '#ede0c8', '#f2b179', '#f59563', '#f67c5f', '#f65e3b', '#edcf72', '#edcc61', '#edc850', '#edc53f', '#edc22e', '#3c3a32'] },
  midnight: { price: 0, bars: true, bg: 'linear-gradient(160deg,#0b1022,#1b2150)', board: '#161c3a', cell: '#232b55', ink: '#e8ecff', mute: 'rgba(232,236,255,.65)', card: 'rgba(255,255,255,.08)', accent: '#00d4ff', glow: '0,212,255',
    t: ['#2e3a6b', '#3a4a8c', '#3d6bff', '#00a8d8', '#00cfa8', '#4be36b', '#ffd93d', '#ffb300', '#ff7a00', '#ff3d71', '#ff2bd6', '#ffffff'] },
  ocean: { price: 0, bars: false, bg: 'linear-gradient(160deg,#e3f8fb,#8fdcec 55%,#3aa6cf)', board: '#0f6f8f', cell: '#2a8cab', ink: '#0b3b4d', mute: 'rgba(11,59,77,.7)', card: 'rgba(255,255,255,.55)', accent: '#0097a7', glow: '0,191,165',
    t: ['#e6fbff', '#c2f1fb', '#7fd6ea', '#4cc3e0', '#1fa3d0', '#1e88c8', '#1976d2', '#1565c0', '#0d47a1', '#00838f', '#00bfa5', '#00283a'] },
  sunset: { price: 200, bars: false, bg: 'linear-gradient(160deg,#fff1e0,#ffc9a8 55%,#ff9aa8)', board: '#a64568', cell: '#c0678a', ink: '#5a1030', mute: 'rgba(90,16,48,.7)', card: 'rgba(255,255,255,.6)', accent: '#e8590c', glow: '252,196,25',
    t: ['#ffeedd', '#ffdcb5', '#f98a2b', '#f4741a', '#ee5f1c', '#e24a22', '#d63a3a', '#c42a4f', '#b01f58', '#8e1a45', '#fcc419', '#4a0e2b'] },
  neon: { price: 300, bars: true, bg: 'radial-gradient(circle at 50% 0%,#1a0b33,#05050a 70%)', board: '#0e0e18', cell: '#191926', ink: '#f0f0ff', mute: 'rgba(240,240,255,.62)', card: 'rgba(255,255,255,.07)', accent: '#39ff14', glow: '57,255,20',
    t: ['#1f2a44', '#23305a', '#00b8d4', '#00c27a', '#7acc00', '#d4c400', '#e08a00', '#e04a00', '#e0004a', '#c000a0', '#8a00e0', '#ffffff'] },
  candy: { price: 400, bars: false, bg: 'linear-gradient(160deg,#fff0f6,#e6eeff)', board: '#f0bfd5', cell: '#f9dbe8', ink: '#7a3b64', mute: 'rgba(122,59,100,.7)', card: 'rgba(255,255,255,.7)', accent: '#ff6fae', glow: '255,122,182',
    t: ['#ffe3ee', '#ffd0e1', '#ffb3d1', '#ff9ec7', '#f08cff', '#b99aff', '#8fb0ff', '#7fd4ff', '#7fe8c8', '#b9ef7a', '#ffd966', '#7a3b64'] },

  /* ---- landmark themes: original palettes + hand-drawn silhouette ---- */
  pyr: { grp: 'lm', price: 300, bars: false, mark: 'pyr', bg: 'linear-gradient(160deg,#fdf5e6,#f0d9a8 55%,#d9b271)', board: '#a9853f', cell: '#c3a05a', ink: '#4a3718', mute: 'rgba(74,55,24,.7)', card: 'rgba(255,255,255,.62)', accent: '#b8791a', glow: '230,180,60',
    t: ['#fbf0d6', '#f5e3b6', '#ecd192', '#dfb96e', '#d0a252', '#bd8a3d', '#a6732e', '#8d5d24', '#75491b', '#5c3813', '#e0b021', '#3a2410'] },
  liberty: { grp: 'lm', price: 350, bars: false, mark: 'liberty', bg: 'linear-gradient(160deg,#eaf8f4,#b9e0d5 55%,#6fb3a6)', board: '#2f6f63', cell: '#43897b', ink: '#123f37', mute: 'rgba(18,63,55,.7)', card: 'rgba(255,255,255,.58)', accent: '#0f8f7a', glow: '15,143,122',
    t: ['#eefcf7', '#d2f3e8', '#a4e0cd', '#76c9b2', '#4dad95', '#339379', '#227a63', '#176652', '#0f5243', '#0a4034', '#7fd6b0', '#072c26'] },
  eiffel: { grp: 'lm', price: 400, bars: false, mark: 'eiffel', bg: 'linear-gradient(160deg,#f9f1f4,#ddc8d2 55%,#b093a2)', board: '#4a3a44', cell: '#5e4a56', ink: '#2b1f26', mute: 'rgba(43,31,38,.7)', card: 'rgba(255,255,255,.58)', accent: '#b0577a', glow: '176,87,122',
    t: ['#fbf2f6', '#f0dbe4', '#e0bcca', '#cb93a2', '#b76e83', '#a1546c', '#8a425c', '#73364e', '#5c2b40', '#472136', '#e0a4bd', '#2b1622'] },
  tokyo: { grp: 'lm', price: 400, bars: true, mark: 'tokyo', bg: 'radial-gradient(circle at 50% 0%,#2b1140,#120a24 70%)', board: '#1c1330', cell: '#2a1c48', ink: '#f6ecff', mute: 'rgba(246,236,255,.65)', card: 'rgba(255,255,255,.08)', accent: '#ff3d8b', glow: '255,61,139',
    t: ['#3a2a5e', '#4a3576', '#7b3fa8', '#a83fa0', '#d63f8e', '#ff4d7a', '#ff8a3d', '#ffc93d', '#8ce03d', '#3dd6c0', '#3d9bff', '#ffffff'] },
  bigben: { grp: 'lm', price: 450, bars: false, mark: 'bigben', bg: 'linear-gradient(160deg,#f2f5fb,#c8d1e3 55%,#93a1c0)', board: '#26314f', cell: '#38456a', ink: '#16203a', mute: 'rgba(22,32,58,.7)', card: 'rgba(255,255,255,.58)', accent: '#c9962c', glow: '201,150,44',
    t: ['#f2f6fd', '#dbe3f2', '#bcc8e2', '#97a7cd', '#7385b5', '#57689b', '#445484', '#36446d', '#2a3657', '#1f2945', '#e0b64a', '#0f1729'] },
  colosseum: { grp: 'lm', price: 500, bars: false, mark: 'colosseum', bg: 'linear-gradient(160deg,#fdf4ea,#ecd2ba 55%,#cfa07c)', board: '#8a5a3c', cell: '#a06e4c', ink: '#4a2a18', mute: 'rgba(74,42,24,.7)', card: 'rgba(255,255,255,.62)', accent: '#b34a24', glow: '179,74,36',
    t: ['#fdf3e6', '#f7e2cc', '#ecc9a8', '#e0b184', '#ce9564', '#bb7b4b', '#a5653a', '#8c522d', '#744222', '#5b321a', '#d9a25a', '#3a1e10'] },
  taj: { grp: 'lm', price: 550, bars: false, mark: 'taj', bg: 'linear-gradient(160deg,#f8fcfb,#dceae5 55%,#aecdc2)', board: '#4e7a6c', cell: '#6a9a8a', ink: '#1e4038', mute: 'rgba(30,64,56,.7)', card: 'rgba(255,255,255,.68)', accent: '#2e7d68', glow: '46,125,104',
    t: ['#fdfefd', '#f0f8f4', '#dcefe7', '#c2e2d5', '#a4d0c0', '#84b9a7', '#66a08c', '#4f8875', '#3d7060', '#2f5a4c', '#8fd4b8', '#1b3a31'] },
  opera: { grp: 'lm', price: 600, bars: false, mark: 'opera', bg: 'linear-gradient(160deg,#eef7fd,#c3dcee 55%,#7faacb)', board: '#1f4f70', cell: '#2f6488', ink: '#10324a', mute: 'rgba(16,50,74,.7)', card: 'rgba(255,255,255,.58)', accent: '#0f7fb8', glow: '15,127,184',
    t: ['#eef8fe', '#d6ecf9', '#b2d9f1', '#8cc2e4', '#63a9d4', '#4190bf', '#2c76a6', '#20608b', '#174c70', '#0f3954', '#66c8e8', '#082639'] },
  /* ---- anime-style themes: original palettes + abstract motifs, no franchise names, characters or logos ---- */
  sakura: { grp: 'an', price: 300, bars: false, mark: 'sakura', bg: 'linear-gradient(160deg,#fff5f8,#ffd9e6 55%,#f7b6cf)', board: '#d98aa8', cell: '#e8a8c0', ink: '#5c2440', mute: 'rgba(92,36,64,.7)', card: 'rgba(255,255,255,.66)', accent: '#e5487d', glow: '229,72,125',
    t: ['#fff0f5', '#ffe0ea', '#ffc6d9', '#f7a8c2', '#ef86ab', '#e56794', '#d64b7e', '#c03269', '#a52258', '#8a1848', '#f7c948', '#5c2440'] },
  fire: { grp: 'an', price: 350, bars: true, mark: 'fire', bg: 'radial-gradient(circle at 50% 100%,#3a1006,#140806 70%)', board: '#241210', cell: '#331a16', ink: '#ffe9d6', mute: 'rgba(255,233,214,.65)', card: 'rgba(255,255,255,.07)', accent: '#ff6b1a', glow: '255,107,26',
    t: ['#4a241c', '#5e2c20', '#8a3a1c', '#b84a18', '#e05a12', '#ff6b1a', '#ff8a3d', '#ffab3d', '#ffc93d', '#ffe066', '#ff3d2e', '#fff4e6'] },
  mecha: { grp: 'an', price: 400, bars: true, mark: 'mecha', bg: 'linear-gradient(160deg,#1b2430,#0d131a)', board: '#131b24', cell: '#1e2833', ink: '#dbe9f5', mute: 'rgba(219,233,245,.62)', card: 'rgba(255,255,255,.07)', accent: '#35d6f5', glow: '53,214,245',
    t: ['#26333f', '#33465a', '#2f5f7a', '#2a7d9c', '#1fa3c4', '#35d6f5', '#6ee7ff', '#a5f3ff', '#5b7cff', '#7a5bff', '#ff5b7c', '#e8f6ff'] },
  shrine: { grp: 'an', price: 400, bars: true, mark: 'shrine', bg: 'linear-gradient(160deg,#1a1230,#2b1a3d 60%,#3d1f38)', board: '#241a3a', cell: '#32244c', ink: '#f6e9ff', mute: 'rgba(246,233,255,.65)', card: 'rgba(255,255,255,.08)', accent: '#ff5a3c', glow: '255,90,60',
    t: ['#382a55', '#463469', '#5a3d7e', '#7a3f6e', '#a03d5e', '#c93f4a', '#e8523a', '#ff7a3d', '#ffb03d', '#ffd66b', '#8a6bff', '#fff2e6'] },
  forest: { grp: 'an', price: 450, bars: true, mark: 'forest', bg: 'linear-gradient(160deg,#0c1f1a,#123027 60%,#0a1a16)', board: '#102a22', cell: '#173a2f', ink: '#dff7ec', mute: 'rgba(223,247,236,.62)', card: 'rgba(255,255,255,.07)', accent: '#3ddc97', glow: '61,220,151',
    t: ['#1d3a30', '#264a3c', '#2a6b4f', '#2f8f60', '#2fae6f', '#3ddc97', '#7ce8b8', '#a8f5d4', '#d4ffb8', '#e8ff7a', '#4fd1c5', '#f0fff8'] },
  city: { grp: 'an', price: 450, bars: true, mark: 'city', bg: 'radial-gradient(circle at 20% 0%,#241a4a,#0a0a1a 70%)', board: '#12122a', cell: '#1c1c3a', ink: '#eaeaff', mute: 'rgba(234,234,255,.62)', card: 'rgba(255,255,255,.07)', accent: '#b14bff', glow: '177,75,255',
    t: ['#24244a', '#2f2f5e', '#3d3d8a', '#4a4ac4', '#5a5aff', '#7a4bff', '#b14bff', '#e04bff', '#ff4bd1', '#ff4b8a', '#4bd1ff', '#ffffff'] },
  idol: { grp: 'an', price: 500, bars: false, mark: 'idol', bg: 'linear-gradient(160deg,#fff0fb,#f0e0ff 55%,#c9b6ff)', board: '#8f6bd9', cell: '#a98ae6', ink: '#3d1f66', mute: 'rgba(61,31,102,.7)', card: 'rgba(255,255,255,.68)', accent: '#a53cff', glow: '165,60,255',
    t: ['#fff5ff', '#ffe6fb', '#ffc9f0', '#f5a8e0', '#e07ac9', '#c95aad', '#a53c8f', '#8a2f7a', '#6b2466', '#4f1a4f', '#ffd93d', '#3d1f66'] },
  ramen: { grp: 'an', price: 300, bars: false, mark: 'ramen', bg: 'linear-gradient(160deg,#fff6e8,#f7dfb8 55%,#e0b878)', board: '#9a5b2e', cell: '#b3703c', ink: '#4a2410', mute: 'rgba(74,36,16,.7)', card: 'rgba(255,255,255,.62)', accent: '#d2691e', glow: '210,105,30',
    t: ['#fff4e0', '#ffe6c2', '#f7d39a', '#eab86f', '#d69a4a', '#bf7d33', '#a5622a', '#8a4d22', '#6f3d1b', '#573014', '#ffcf4a', '#3a1f0c'] },
  wizard: { grp: 'an', price: 550, bars: true, mark: 'wizard', bg: 'radial-gradient(circle at 50% 10%,#2a1f5a,#0d0a20 70%)', board: '#191238', cell: '#241a4a', ink: '#ece6ff', mute: 'rgba(236,230,255,.62)', card: 'rgba(255,255,255,.08)', accent: '#ffd93d', glow: '255,217,61',
    t: ['#2a2154', '#362a6e', '#46378a', '#5a45a8', '#7a5ac4', '#9a72e0', '#c99aff', '#e0c4ff', '#ffd93d', '#ffb03d', '#ff7a5a', '#ffffff'] },
  ronin: { grp: 'an', price: 600, bars: true, mark: 'ronin', bg: 'linear-gradient(160deg,#20202a,#101018 60%,#2a1418)', board: '#1a1a22', cell: '#26262f', ink: '#eae6e0', mute: 'rgba(234,230,224,.6)', card: 'rgba(255,255,255,.07)', accent: '#d93a3a', glow: '217,58,58',
    t: ['#2a2a36', '#383844', '#4a4a58', '#5e5e6e', '#7a7a8a', '#9a9aa8', '#bdbdc8', '#8a5a5a', '#a84a4a', '#c93a3a', '#e8dcc8', '#ffffff'] }
};

// Hand-drawn silhouettes, 24x24, filled with currentColor.
export const MARKS = {
  pyr: '<path d="M2 21L9 6l3.2 7.2L14.6 8 22 21z"/>',
  liberty: '<path d="M11 2h2v3h-2z"/><path d="M9.4 5h5.2l-1 3H10.4z"/><path d="M10.6 8h2.8l1 6h-4.8z"/><path d="M7.5 21c0-3.4 2-6.2 4.5-7 2.5.8 4.5 3.6 4.5 7z"/>',
  eiffel: '<path d="M12 2l1.1 4h-2.2z"/><path d="M9.6 21l2.4-15 2.4 15h-1.9l-.5-4h0l-.5 4z"/><path d="M5 19h14v2H5z"/>',
  tokyo: '<circle cx="12" cy="6" r="3"/><path d="M11 9h2l.8 5h-3.6z"/><path d="M7 21l5-7 5 7h-2.6L12 17l-2.4 4z"/>',
  bigben: '<path d="M12 1.6l4 4.4H8z"/><path d="M9.4 6h5.2v15H9.4z"/><circle cx="12" cy="10.5" r="1.7" fill="#0000"/>',
  colosseum: '<path d="M2.5 21V9.5a9.5 9.5 0 0119 0V21h-3.2v-5.6a6.3 6.3 0 00-12.6 0V21z"/>',
  taj: '<path d="M12 1.4l2.2 3.2H9.8z"/><path d="M12 4.6c3.3 0 5.6 3.2 5.6 6.4V21H6.4V11c0-3.2 2.3-6.4 5.6-6.4z"/><path d="M2.6 21v-3.4h2.6V21zM18.8 17.6h2.6V21h-2.6z"/>',
  opera: '<path d="M1.6 20.4c3.2-.9 5.2-5.8 6.2-10.6 1.2 5.4 2.4 8.8 4.4 10.6z"/><path d="M11.6 20.4c2.2-2.2 4.2-7.4 5.2-13 1.1 6.4 2.3 9.8 5.6 13z"/>',
  sakura: '<circle cx="12" cy="12" r="2.6"/><path d="M12 2.2c1.7 2.1 1.7 4.6 0 6.7-1.7-2.1-1.7-4.6 0-6.7zM12 21.8c-1.7-2.1-1.7-4.6 0-6.7 1.7 2.1 1.7 4.6 0 6.7zM2.2 12c2.1-1.7 4.6-1.7 6.7 0-2.1 1.7-4.6 1.7-6.7 0zM21.8 12c-2.1 1.7-4.6 1.7-6.7 0 2.1-1.7 4.6-1.7 6.7 0z"/>',
  fire: '<path d="M12 1.8c4.2 4.4 6.2 7.8 6.2 11.1A6.2 6.2 0 015.8 13c0-3.3 2-6.8 6.2-11.2z"/>',
  mecha: '<path d="M4.2 12.6a7.8 7.8 0 0115.6 0v2.6H4.2z"/><path d="M2.2 15.6h19.6v2.2H2.2z"/><path d="M12 2.2l1.6 2.6h-3.2z"/>',
  shrine: '<path d="M1.8 5.6h20.4v2.2H1.8zM4.4 8.6h15.2v2.2H4.4zM6.4 10.8h2.6V22H6.4zM15 10.8h2.6V22H15zM11 2.6h2v2.6h-2z"/>',
  forest: '<path d="M12 1.8l6.2 8.2h-3.6l4.2 5.8H5.2L9.4 10H5.8z"/><path d="M10.7 15.4h2.6V22h-2.6z"/>',
  city: '<path d="M2 21.6V10.4h4v11.2zM7.4 21.6V4.6h5.2v17zM14.2 21.6v-8.2h4v8.2zM19.6 21.6v-9.4H22v9.4z"/>',
  idol: '<path d="M12 2.2l2.9 6.3 6.8.8-5 4.8 1.3 6.8-6-3.4-6 3.4 1.3-6.8-5-4.8 6.8-.8z"/>',
  ramen: '<path d="M2.6 11.2h18.8c0 5.2-4.2 8.8-9.4 8.8s-9.4-3.6-9.4-8.8z"/><path d="M7.4 2.4l7 6.8H13l-7-6.8zM12.4 2.4l7 6.8h-1.4l-7-6.8z"/>',
  wizard: '<path d="M12 1.6l7.4 14.2H4.6z"/><path d="M2.2 16.8h19.6v2.4H2.2z"/>',
  ronin: '<path d="M2.4 21.8l2.6-2.6 1.6 1.6-2.6 2.6zM6.4 17.8L19.4 4.9l1.6 1.6L8 19.4z"/><path d="M17.8 2.6l3.8 3.8-1.4 1.4-3.8-3.8z"/>'
};


export const ORDER = ['classic', 'midnight', 'ocean', 'sunset', 'neon', 'candy',
  'pyr', 'liberty', 'eiffel', 'tokyo', 'bigben', 'colosseum', 'taj', 'opera',
  'sakura', 'ramen', 'fire', 'mecha', 'shrine', 'forest', 'city', 'idol', 'wizard', 'ronin'];
const lum = h => { const n = parseInt(h.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255; return (0.299 * r + 0.587 * g + 0.114 * b) / 255; };
export function markURI(key, color) {
  const p = MARKS[key]; if (!p) return 'none';
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="' + color + '">' + p + '</svg>';
  return 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")';
}
export function markSVG(key, color) {
  const p = MARKS[key]; if (!p) return '';
  return '<svg class="mk" viewBox="0 0 24 24" fill="' + color + '" aria-hidden="true">' + p + '</svg>';
}
export function themeMarkColor(th) { return lum(th.cell) < 0.5 ? th.t[10] : th.t[9]; }
export function applyTheme(name) {
  const th = THEMES[name] || THEMES.classic, s = document.documentElement.style;
  for (const k of ['bg', 'board', 'cell', 'ink', 'mute', 'card', 'accent', 'glow']) s.setProperty('--' + k, th[k]);
  th.t.forEach((c, i) => { s.setProperty('--t' + (i + 1), c); s.setProperty('--x' + (i + 1), lum(c) > 0.62 ? '#4a3a30' : '#ffffff'); });
  s.setProperty('--mark', th.mark ? markURI(th.mark, th.ink) : 'none');
  const m = document.getElementById('metaTheme'); if (m) m.setAttribute('content', th.t[0]);
  return th;
}
