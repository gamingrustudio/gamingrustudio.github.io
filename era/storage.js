/* Память браузера: настройки, рекорды и сохранения.
   Если память недоступна, игра работает, но предупреждает игрока. */
class Store {
  constructor() { this.ok = true; }
  get(key, fallback) {
    try { const v = localStorage.getItem('epoha.' + key); const x = v ? JSON.parse(v) : null; return x === null ? fallback : x; } catch (e) { return fallback; }
  }
  set(key, value) {
    try { localStorage.setItem('epoha.' + key, JSON.stringify(value)); this.ok = true; } catch (e) { this.ok = false; }
    return this.ok;
  }
  del(key) { try { localStorage.removeItem('epoha.' + key); } catch (e) { /* нечего удалять */ } }
}

/* Сохранения.
   auto        — последняя секунда игры, пишется после каждого действия
   back        — партия, которую прервала загрузка или новая игра
   a1, a2, a3  — автосохранения раз в 10 лет, по кругу
   s1 … s6     — ручные ячейки игрока */
class Saves {
  constructor(store) {
    this.store = store;
    const m = store.get('meta', null), fine = m && typeof m === 'object' && Object.values(m).every((x) => x && typeof x.name === 'string' && Number.isFinite(x.year) && Number.isFinite(x.start) && Object.prototype.hasOwnProperty.call(MAPS, x.map));
    this.meta = fine ? m : this.rebuild();
    this.moveOld();
  }
  /* партия из самой первой версии игры */
  moveOld() {
    const old = this.store.get('save', null);
    if (old && old.v === Saves.VERSION) this.write('auto', old);
    this.store.del('save');
  }
  rebuild() {
    const m = {};
    for (const k of ['auto', ...Object.keys(Saves.EXTRA), ...Saves.RING, ...Saves.SLOTS]) { const s = growSave(this.store.get('slot.' + k, null)); if (Saves.good(s)) m[k] = Saves.label(s); }
    return m;
  }
  static label(s) { return { map: s.map, name: s.c[s.me].n, year: s.start + Math.floor(s.turn / 2), start: s.start, when: Date.now() }; }
  static good(s) { return !!(s && s.v === Saves.VERSION && MAPS[s.map] && s.c && s.c[s.me] && s.prov && MAPS[s.map].provinces.every((p) => s.prov[p.id])); }
  info(slot) { return this.meta[slot] || null; }
  write(slot, state) {
    if (!this.store.set('slot.' + slot, state)) return false;
    this.meta[slot] = Saves.label(state);
    return this.store.set('meta', this.meta);
  }
  read(slot) {
    const s = growSave(this.store.get('slot.' + slot, null));
    return Saves.good(s) ? s : null;
  }
  remove(slot) { this.store.del('slot.' + slot); delete this.meta[slot]; this.store.set('meta', this.meta); }
  /* снимок раз в 10 лет: самый старый из трёх заменяется */
  ring(state) {
    if (state.over || state.turn === 0 || state.turn % 20 !== 0) return;
    const free = Saves.RING.find((k) => !this.meta[k]);
    const old = Saves.RING.slice().sort((a, b) => this.meta[a] && this.meta[b] ? this.meta[a].when - this.meta[b].when : 0)[0];
    this.write(free || old, state);
  }
  any() { return Object.keys(this.meta).length > 0; }
}
Saves.VERSION = 2;
Saves.RING = ['a1', 'a2', 'a3'];
Saves.EXTRA = { back: 'Прошлая партия' };
Saves.SLOTS = ['s1', 's2', 's3', 's4', 's5', 's6'];
