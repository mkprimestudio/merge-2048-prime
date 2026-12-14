// localStorage wrapper. Every call is guarded, the game still runs if storage is blocked.
const P = 'm2048_';
const mem = {};
export const store = {
  get(k, d) { try { const v = localStorage.getItem(P + k); return v === null ? (k in mem ? mem[k] : d) : JSON.parse(v); } catch (e) { return k in mem ? mem[k] : d; } },
  set(k, v) { mem[k] = v; try { localStorage.setItem(P + k, JSON.stringify(v)); } catch (e) {} },
  del(k) { delete mem[k]; try { localStorage.removeItem(P + k); } catch (e) {} }
};
export const todayStr = (d = new Date()) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
export const addDays = (s, n) => { const [y, m, d] = s.split('-').map(Number); return todayStr(new Date(y, m - 1, d + n)); };
export function profile() {
  return Object.assign({ coins: 100, played: 0, wins: 0, bestScore: 0, bestTile: 0, ach: {}, owned: ['classic', 'midnight', 'ocean'], overs: 0, lastReward: '' }, store.get('profile', {}));
}
export const saveProfile = p => store.set('profile', p);
export const dailyLog = () => store.get('daily', {});
export function streak() {
  const D = dailyLog(); let t = todayStr(); if (!D[t]) t = addDays(t, -1); let c = 0; while (D[t]) { c++; t = addDays(t, -1); } return c;
}
