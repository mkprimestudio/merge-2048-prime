// Pure game logic. No DOM. A seeded engine makes the daily challenge identical for everyone.
export function hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
export function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
// dir: 0 up, 1 right, 2 down, 3 left
export class Engine {
  constructor(n, seed) { this.n = n; this.seed = seed || null; this.reset(); }
  reset() { this.grid = Array.from({ length: this.n }, () => Array(this.n).fill(null)); this.score = 0; this.moves = 0; this.uid = 0; this.sp = 0; }
  rng() { return this.seed ? mulberry(hash(this.seed + ':' + this.sp)) : Math.random; }
  add(v, r, c) { const t = { id: ++this.uid, v, r, c }; this.grid[r][c] = t; return t; }
  tiles() { const o = []; for (const row of this.grid) for (const t of row) if (t) o.push(t); return o; }
  maxTile() { let m = 0; for (const t of this.tiles()) if (t.v > m) m = t.v; return m; }
  spawn() {
    const e = []; for (let r = 0; r < this.n; r++) for (let c = 0; c < this.n; c++) if (!this.grid[r][c]) e.push([r, c]);
    if (!e.length) return null;
    const rnd = this.rng(); this.sp++;
    const [r, c] = e[Math.floor(rnd() * e.length)];
    return this.add(rnd() < 0.9 ? 2 : 4, r, c);
  }
  start() { this.spawn(); this.spawn(); }
  pos(d, i, j) { const n = this.n; return d === 3 ? [i, j] : d === 1 ? [i, n - 1 - j] : d === 0 ? [j, i] : [n - 1 - j, i]; }
  move(d) {
    const n = this.n, res = { moved: false, gain: 0, merges: [], spawned: null, maxLv: 0 };
    for (let i = 0; i < n; i++) {
      const line = []; for (let j = 0; j < n; j++) { const [r, c] = this.pos(d, i, j); if (this.grid[r][c]) line.push(this.grid[r][c]); }
      const out = []; let k = 0;
      while (k < line.length) { const a = line[k]; if (k + 1 < line.length && line[k + 1].v === a.v) { out.push({ a, b: line[k + 1] }); k += 2; } else { out.push({ a }); k++; } }
      for (let j = 0; j < n; j++) { const [r, c] = this.pos(d, i, j); this.grid[r][c] = null; }
      out.forEach((o, j) => {
        const [r, c] = this.pos(d, i, j), a = o.a;
        if (a.r !== r || a.c !== c) res.moved = true;
        a.r = r; a.c = c; this.grid[r][c] = a;
        if (o.b) { o.b.r = r; o.b.c = c; res.moved = true; a.v *= 2; res.gain += a.v; res.merges.push({ a, b: o.b }); res.maxLv = Math.max(res.maxLv, Math.round(Math.log2(a.v))); }
      });
    }
    if (!res.moved) return res;
    this.moves++; this.score += res.gain; res.spawned = this.spawn();
    return res;
  }
  canMove() {
    const n = this.n;
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
      const t = this.grid[r][c]; if (!t) return true;
      if (c + 1 < n && this.grid[r][c + 1] && this.grid[r][c + 1].v === t.v) return true;
      if (r + 1 < n && this.grid[r + 1][c] && this.grid[r + 1][c].v === t.v) return true;
    }
    return false;
  }
  snapshot() { return { n: this.n, vals: this.grid.map(r => r.map(t => t ? t.v : 0)), score: this.score, moves: this.moves, sp: this.sp, seed: this.seed }; }
  restore(s) { this.n = s.n; this.seed = s.seed || null; this.reset(); s.vals.forEach((row, r) => row.forEach((v, c) => { if (v) this.add(v, r, c); })); this.score = s.score; this.moves = s.moves; this.sp = s.sp; }
  shuffle() {
    const ts = this.tiles(), cells = []; for (let r = 0; r < this.n; r++) for (let c = 0; c < this.n; c++) cells.push([r, c]);
    for (let i = cells.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [cells[i], cells[j]] = [cells[j], cells[i]]; }
    this.grid.forEach(row => row.fill(null)); ts.forEach((t, i) => { t.r = cells[i][0]; t.c = cells[i][1]; this.grid[t.r][t.c] = t; });
  }
  remove(r, c) { const t = this.grid[r][c]; this.grid[r][c] = null; return t; }
  removeSmallest(k) { const ts = this.tiles().sort((a, b) => a.v - b.v).slice(0, k); ts.forEach(t => { this.grid[t.r][t.c] = null; }); return ts; }
}
