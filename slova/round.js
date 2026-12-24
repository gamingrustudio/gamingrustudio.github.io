/* Живые слова — round.js: правила уровня без экрана. Letters — цена букв, Round — один уровень */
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
  constructor(level, saved, need) {
    this.level = level; this.known = level.k.split(' '); this.found = []; this.score = 0; this.streak = 0; this.last = 0; this.open = 0;
    /* сколько всего слов складывается из этих букв и сколько найти кроме главного */
    this.total = Dictionary.all(level.l).length; this.need = Math.max(2, Math.min(need || 3, Math.floor(this.total / 5), this.known.length - 1));
    if (saved) { this.found = saved.f.filter((w) => Dictionary.has(w)); this.score = saved.p; this.open = Math.min(saved.o || 0, level.w.length); }
  }
  get main() { return this.found.includes(this.level.w); }
  get extra() { return this.found.length - (this.main ? 1 : 0); }
  get done() { return this.main && this.extra >= this.need; }
  get left() { return this.known.filter((w) => !this.found.includes(w)); }
  /* множитель серии: слова одно за другим, без наказания за паузу */
  mul() { return this.streak >= 5 ? 2 : this.streak >= 3 ? 1.5 : 1; }
  /* вместо «*» подбираем букву: сначала главное слово, потом знакомые, потом любое */
  resolve(w) {
    const at = w.indexOf('*'); if (at < 0) return { w, at };
    const re = new RegExp('^' + w.replace('*', '[а-я]') + '$'), pick = [this.level.w].concat(this.left).find((x) => re.test(x) && !this.found.includes(x)); if (pick) return { w: pick, at };
    for (const c in Letters.P) { const x = w.replace('*', c); if (Dictionary.has(x) && !this.found.includes(x)) return { w: x, at }; }
    return { w, at };
  }
  submit(raw, now) {
    const { w, at } = this.resolve(raw); if (w.length < 2) return { r: 'short' };
    if (this.found.includes(w)) return { r: 'again', w };
    if (!Dictionary.has(w)) return { r: 'no', w };
    this.streak = now - this.last <= STREAK_MS ? this.streak + 1 : 1; this.last = now;
    const rare = !this.known.includes(w) && w.length > 4, p = Math.round(Letters.score(w, at) * this.mul()), was = this.done;
    this.found.push(w); this.score += p;
    return { r: 'ok', w, p, rare, main: w === this.level.w, mul: this.mul(), won: !was && this.done };
  }
  save(i) { return { i, f: this.found, p: this.score, o: this.open }; }
}
