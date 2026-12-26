/* Змейка — storage.js: рекорды и настройки на телефоне. Чужие и испорченные значения не пускаем */
'use strict';

class Store {
  constructor() {
    this.key = 'gs.zmeika'; this.d = { v: 1, best: 0, games: 0, kills: 0, skin: 0, sound: true, buzz: true, hand: 'right', ctrl: 'stick', tn: {}, top: [], acorns: 0, up: { start: 0, magnet: 0, boost: 0 }, tasks: [], steps: {}, gift: 0, days: 0, sharp: 2, lang: '', thrift: false, foe: null, seen: {}, vol: 50, snd: 'live', nature: true, music: true, own: [], has: [], wear: { ...PLAIN }, got: {}, eaten: 0, rev: 0, lead: 0, race: 0, cup: 0, glade: 0, won: GLADES.map(() => 0), met: GLADES.map(() => 0), hbest: 0, rares: 0, fruits: {}, baskets: [], prizes: [] };
    try { const s = JSON.parse(localStorage.getItem(this.key) || 'null'); if (s && typeof s === 'object') this.d = Store.clean(this.d, s); } catch (e) { /* играем без сохранений */ }
    delete this.d.tn; /* старые числа «Мастерской» больше не действуют */
  }
  static clean(base, s) {
    const d = { ...base }; for (const k in base) if (typeof s[k] === typeof base[k] && s[k] !== null) d[k] = s[k];
    for (const k of ['best', 'games', 'kills', 'skin', 'eaten', 'rev', 'lead', 'race', 'cup', 'hbest', 'rares']) d[k] = Number.isFinite(d[k]) && d[k] >= 0 ? Math.floor(d[k]) : 0;
    d.top = Array.isArray(d.top) ? d.top.filter((x) => Array.isArray(x) && x.length === 3 && x.every(Number.isFinite)).slice(0, 5) : [];
    for (const k of ['acorns', 'gift', 'days']) d[k] = Number.isFinite(d[k]) && d[k] >= 0 ? Math.min(999999, Math.floor(d[k])) : 0;
    d.cup = Math.min(d.cup, RACE.prize[0]); d.vol = Number.isFinite(d.vol) ? Math.max(0, Math.min(100, d.vol)) : 50; for (const k of ['won', 'met']) d[k] = GLADES.map((_, i) => (Array.isArray(s[k]) && Number.isInteger(s[k][i]) && s[k][i] > 0 ? s[k][i] : 0));
    d.prizes = Array.isArray(d.prizes) ? [...new Set(d.prizes.filter((i) => GLADES[i] && d.won[i]))] : []; if (!GLADES[d.glade] || (d.glade && !d.won[d.glade - 1])) d.glade = 0;
    const U = d.up || {}; d.up = {}; for (const k in UPS) d.up[k] = Number.isInteger(U[k]) ? Math.max(0, Math.min(UP_COST.length, U[k])) : 0;
    d.tasks = Array.isArray(d.tasks) ? d.tasks.filter((t) => t && TASKS[t.k] && Number.isInteger(t.s) && t.s >= 0 && t.s < 5 && Number.isFinite(t.h)).slice(0, 3) : []; const F = s.foe; d.foe = F && NAMES.includes(F.n) && SKINS[F.s] ? { n: F.n, s: F.s } : null;
    d.own = Array.isArray(s.own) ? SKINS.filter((k) => k.cost && s.own.includes(k.id)).map((k) => k.id) : []; const G = d.got || {}; d.got = {}; for (const a of AWARDS) if (G[a.id]) d.got[a.id] = 1; Wear.clean(d); const Q = d.fruits || {}; d.fruits = {}; for (const G of GLADES) if (Number.isInteger(Q[G.id]) && Q[G.id] > 0 && Q[G.id] < 64) d.fruits[G.id] = Q[G.id]; d.baskets = Array.isArray(d.baskets) ? GLADES.map((G) => G.id).filter((x) => d.baskets.includes(x) && d.fruits[x] === 63) : []; if (!['ru', 'en'].includes(d.lang)) d.lang = ''; if (!(d.sharp >= 1.1 && d.sharp <= 2)) d.sharp = 2; if (!SKINS[d.skin] || !Store.has(d, d.skin)) d.skin = 0; if (!['drop', 'wood', 'bell', 'live'].includes(d.snd)) d.snd = 'live'; if (!['left', 'right'].includes(d.hand)) d.hand = 'right'; if (!['stick', 'arrow', 'finger'].includes(d.ctrl)) d.ctrl = 'stick'; return d;
  }
  /* облик открыт: набран рекорд или он куплен */
  static has(d, i) { const k = SKINS[i]; return !!k && k.need <= d.best && (!k.cost || d.own.includes(k.id)); }
  save() { try { localStorage.setItem(this.key, JSON.stringify(this.d)); } catch (e) { /* нет места */ } }
}
