/* Word Hail — storage.js: сохранения (Store) и достижения (Awards) */
'use strict';

/* цвета букв за монеты: только вид, на игру не влияют */
const SKINS = [{ id: 'bone', n: 'Как на снимке', c: 0 }, { id: 'wood', n: 'Янтарь', c: 150 }, { id: 'stone', n: 'Графит', c: 800 }, { id: 'china', n: 'Сапфир', c: 1500 }, { id: 'jade', n: 'Изумруд', c: 2300 }, { id: 'night', n: 'Аметист', c: 3200 }];
class Store {
  constructor() {
    this.key = 'zhivyeslova';
    this.d = { v: 1, open: 0, done: {}, now: null, nowDay: null, nowFree: null, free: 0, day: 0, days: 0, coins: 100, sound: true, music: true, buzz: true, book: '', skin: 'bone', skins: {}, seen: {}, told: {}, words: 0, rare: 0, best: 0, long: 0, streak: 0, clean: 0, got: {}, have: { hint: 0, hammer: 0, star: 0, hail: 0 }, jar: 0, stones: 0, cards: {}, cal: [], calGot: {} };
    try { const s = JSON.parse(localStorage.getItem(this.key) || 'null'); if (s && typeof s === 'object') this.d = Store.clean(this.d, s); } catch (e) { /* хранилище закрыто: играем без сохранений */ }
  }
  /* чужие и испорченные значения не пускаем */
  static clean(base, s) {
    const d = { ...base }; for (const k in base) if (k in s && (base[k] === null || typeof s[k] === typeof base[k])) d[k] = s[k];
    for (const k of ['open', 'coins', 'words', 'rare', 'best', 'long', 'streak', 'clean', 'free', 'day', 'days', 'jar', 'stones']) if (!Number.isFinite(d[k]) || d[k] < 0) d[k] = base[k];
    if (!/^[а-я ]*$/.test(d.book)) d.book = '';
    d.open = Math.min(Math.floor(d.open), PLACES.reduce((s, p) => s + p.levels.length, 0)); d.coins = Math.min(Math.floor(d.coins), 999999);
    for (const k of ['done', 'seen', 'told', 'got', 'skins', 'cards', 'calGot']) if (!d[k]) d[k] = {};
    const H = d.have || {}; d.have = {}; for (const k in base.have) d.have[k] = Number.isInteger(H[k]) && H[k] > 0 ? Math.min(H[k], 999) : 0;
    /* календарь: номера дней, храним последние два месяца. Из старых сохранений берём дни подряд */
    d.cal = Array.isArray(d.cal) ? d.cal.filter(Number.isInteger).slice(-62) : []; if (!('cal' in s) && d.day) for (let k = Math.min(d.days, 31) - 1; k >= 0; k--) d.cal.push(d.day - k);
    /* кто играл до 1.4, у того старые помощники уже открыты */
    if (!('have' in s) && (d.open || d.words)) for (const k of ['hint', 'star', 'hail']) d.seen['h_' + k] = 1;
    for (const k of ['now', 'nowDay', 'nowFree']) { const n = d[k]; if (n && !(Number.isInteger(n.i) && n.i >= 0 && Array.isArray(n.f) && n.f.every((w) => typeof w === 'string') && Number.isFinite(n.p))) d[k] = null; }
    if (d.now && d.now.i > d.open) d.now = null; d.free = Math.floor(d.free);
    if (!SKINS.some((s) => s.id === d.skin && (!s.c || d.skins[s.id]))) d.skin = 'bone';
    return d;
  }
  /* тетрадь: каждое слово записывается один раз */
  get book() { return this.words || (this.words = new Set(this.d.book.split(' ').filter(Boolean))); }
  note(w) { const b = this.book; if (b.has(w)) return false; b.add(w); this.d.book += (this.d.book ? ' ' : '') + w; return true; }
  save() { try { localStorage.setItem(this.key, JSON.stringify(this.d)); } catch (e) { /* нет места или режим инкогнито */ } }
}

/* звания за разные слова в тетради */
const RANKS = [[0, 'Новичок'], [20, 'Читатель'], [60, 'Рассказчик'], [150, 'Знаток'], [300, 'Писатель'], [600, 'Мастер слова'], [1200, 'Хранитель слов'], [2500, 'Живая энциклопедия']];
const rankOf = (n) => { let k = 0; while (k + 1 < RANKS.length && n >= RANKS[k + 1][0]) k++; return { name: RANKS[k][1], next: RANKS[k + 1] || null, from: RANKS[k][0] }; };
const AWARDS = [
  { id: 'first', n: 'Первое слово', t: 'Собери любое слово', c: 10, ok: (d) => d.words >= 1 },
  { id: 'w50', n: 'Полсотни', t: 'Собери 50 слов', c: 20, ok: (d) => d.words >= 50 },
  { id: 'w200', n: 'Двести слов', t: 'Собери 200 слов', c: 40, ok: (d) => d.words >= 200 },
  { id: 'long6', n: 'Длинное слово', t: 'Собери слово из 6 букв', c: 15, ok: (d) => d.long >= 6 },
  { id: 'long7', n: 'Ещё длиннее', t: 'Собери слово из 7 букв', c: 25, ok: (d) => d.long >= 7 },
  { id: 'rare10', n: 'Знаток', t: 'Найди 10 редких слов', c: 25, ok: (d) => d.rare >= 10 },
  { id: 'streak5', n: 'На одном дыхании', t: 'Серия из 5 слов', c: 20, ok: (d) => d.streak >= 5 },
  { id: 'full', n: 'Ничего не упустил', t: 'Найди 10 бонусных слов на одном уровне', c: 30, ok: (d) => d.clean >= 1 },
  { id: 'half', n: 'Проявляется', t: 'Верни цвет половине снимка', c: 20, ok: (d) => d.open >= 5 },
  { id: 'place', n: 'Озеро ожило', t: 'Верни весь цвет Горному озеру', c: 50, ok: (d) => d.open >= 10 },
  { id: 'town', n: 'Город ожил', t: 'Верни весь цвет Старому городу', c: 50, ok: (d) => d.open >= 20 },
  { id: 'port', n: 'Порт ожил', t: 'Верни весь цвет Старому порту', c: 50, ok: (d) => d.open >= 30 },
  /* по званию за каждый следующий снимок */
  ...PLACES.slice(3).map((p, k) => ({ id: p.id, n: p.name, t: 'Верни снимку весь цвет', c: 50, ok: (d) => d.open >= PLACES.slice(0, k + 4).reduce((s, x) => s + x.levels.length, 0) })),
  { id: 'day3', n: 'Три дня подряд', t: 'Проходи уровень дня три дня', c: 30, ok: (d) => d.days >= 3 },
  { id: 'free20', n: 'Не остановить', t: 'Пройди 20 уровней «Без конца»', c: 40, ok: (d) => d.free >= 20 }
];
