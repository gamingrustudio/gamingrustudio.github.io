/* Word Hail — round.js: правила уровня без экрана. Letters — цена букв, Round — один уровень */
'use strict';

const Letters = {
  P: { о: 1, е: 1, а: 1, и: 1, н: 1, т: 1, с: 1, р: 1, в: 2, л: 2, к: 2, м: 2, д: 2, п: 2, у: 2, я: 3, ы: 3, ь: 3, г: 3, з: 3, б: 3, ч: 4, й: 4, х: 5, ж: 5, ш: 5, ц: 5, ю: 8, щ: 8, э: 8, ф: 8, ъ: 10 },
  /* длинное слово дороже: 5 букв в полтора раза, 6 вдвое, от 7 втрое */
  long(n) { return n >= 7 ? 3 : n === 6 ? 2 : n === 5 ? 1.5 : 1; },
  /* star — номер буквы, вместо которой звёздочка: она очков не даёт */
  score(w, star) { let s = 0; for (let i = 0; i < w.length; i++) if (i !== star) s += this.P[w[i]] || 1; return Math.round(s * this.long(w.length)); }
};
const STREAK_MS = 15000;

class Round {
  /* stone — номер клетки с градиной: отгадал слово с ней и получил помощника */
  constructor(level, saved, grid, stone) {
    this.level = level; this.grid = grid; this.known = level.k.split(' '); this.found = []; this.score = 0; this.streak = 0; this.last = 0; this.open = new Set();
    this.total = Dictionary.all(level.l).length; this.sig = level.l + grid.words.length + grid.w + grid.h; this.stone = stone === undefined || (saved && saved.s) ? null : stone;
    if (saved) { this.found = saved.f.filter((w) => Dictionary.has(w) && this.fits(w)); this.score = saved.p; /* сетку могли поменять в новой версии: тогда открытые клетки уже не те */ if (Array.isArray(saved.c) && saved.g === this.sig) saved.c.forEach((k) => { if (grid.cells[k]) this.open.add(k); }); }
    grid.words.forEach((o) => { if (this.found.includes(o.w)) o.c.forEach((k) => this.open.add(k)); }); this.close();
  }
  /* слово, у которого открыты все клетки, засчитывается само */
  close() { const N = []; for (const o of this.grid.words) if (!this.found.includes(o.w) && o.c.every((k) => this.open.has(k))) { this.found.push(o.w); N.push(o.w); } return N; }
  fits(w) { const L = [...this.level.l]; return [...w].every((c) => { const i = L.indexOf(c); if (i < 0) return false; L.splice(i, 1); return true; }); }
  /* клетка под градину: не из слова загадки, всегда одна и та же */
  static stoneIn(grid, seed) { const m = grid.words[0].c, K = Object.keys(grid.cells).map(Number).filter((k) => !m.includes(k)); return K.length ? K[(seed * 7919) % K.length] : undefined; }
  has(w) { return this.found.includes(w); }
  get main() { return this.has(this.level.w); }
  get left() { return this.grid.words.filter((o) => !this.has(o.w)); }
  get got() { return this.grid.words.length - this.left.length; }
  get bonus() { return this.found.filter((w) => !this.grid.words.some((o) => o.w === w)); }
  get done() { return !this.left.length; }
  get shut() { return Object.keys(this.grid.cells).map(Number).filter((k) => !this.open.has(k)); }
  mul() { return this.streak >= 5 ? 2 : this.streak >= 3 ? 1.5 : 1; }
  /* вместо «*» подбираем букву: сначала слова кроссворда, потом любое */
  resolve(w) {
    const at = w.indexOf('*'); if (at < 0) return { w, at };
    const re = new RegExp('^' + w.replace('*', '[а-я]') + '$'), pick = this.left.map((o) => o.w).find((x) => re.test(x)); if (pick) return { w: pick, at };
    for (const c in Letters.P) { const x = w.replace('*', c); if (Dictionary.has(x) && !this.has(x)) return { w: x, at }; }
    return { w, at };
  }
  submit(raw, now) {
    const { w, at } = this.resolve(raw); if (w.length < 2) return { r: 'short' };
    if (this.has(w)) return { r: 'again', w };
    if (!Dictionary.has(w)) return { r: 'no', w };
    this.streak = now - this.last <= STREAK_MS ? this.streak + 1 : 1; this.last = now;
    const o = this.grid.words.find((x) => x.w === w), p = Math.round(Letters.score(w, at) * this.mul()), was = this.done; this.found.push(w); this.score += p; const gem = !!o && this.stone !== null && o.c.includes(this.stone) && !this.open.has(this.stone); if (gem) this.stone = null; if (o) o.c.forEach((k) => this.open.add(k)); const more = o ? this.close() : [];
    return { r: 'ok', w, p, cells: o ? o.c : null, more, rare: !o && !this.known.includes(w) && w.length > 4, main: w === this.level.w, gem, mul: this.mul(), won: !was && this.done };
  }
  /* открыть n закрытых клеток; первыми — клетки слова со снимка */
  reveal(n, rnd) { const O = []; for (; n > 0 && this.shut.length; n--) { const S = this.shut.length > 1 ? this.shut.filter((k) => k !== this.stone) : this.shut, m = this.grid.words.find((o) => o.w === this.level.w).c.filter((k) => !this.open.has(k)), L = n === 1 && !O.length && m.length ? m : S, k = L[Math.floor(rnd() * L.length)]; this.open.add(k); O.push(k); } return { cells: O, more: this.close() }; }
  /* молоток: открыть клетку, которую выбрал игрок */
  hit(k) { this.open.add(k); return this.close(); }
  save(i) { return { i, f: this.found, p: this.score, c: [...this.open], g: this.sig, s: this.stone === null ? 1 : 0 }; }
}
