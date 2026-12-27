/* Змейка — awards.js: Awards — награды за всю игру. Готовые сверху, забирает их сам игрок, полученные внизу */
'use strict';

const AWARDS = [
  { id: 'first', n: 'Первый ползок', t: 'Сыграй одну партию', c: 5, v: (d) => [d.games, 1] },
  { id: 'horn', n: 'С рожками', t: 'Вырасти до 150', c: 10, v: (d) => [d.best, 150] },
  { id: 'crest', n: 'С гребнем', t: 'Вырасти до 400', c: 20, v: (d) => [d.best, 400] },
  { id: 'hood', n: 'С капюшоном', t: 'Вырасти до 900', c: 60, v: (d) => [d.best, 900] },
  { id: 'dragon', n: 'Дракон', t: 'Вырасти до 2 000', c: 200, v: (d) => [d.best, 2000] },
  { id: 'top', n: 'Первый на поляне', t: 'Займи первое место в обычной игре', c: 20, v: (d) => [d.lead, 1] },
  { id: 'k10', n: 'Крепкий бок', t: 'Останови 10 соперников', c: 10, v: (d) => [d.kills, 10] },
  { id: 'k50', n: 'Живая изгородь', t: 'Останови 50 соперников', c: 30, v: (d) => [d.kills, 50] },
  { id: 'k200', n: 'Гроза поляны', t: 'Останови 200 соперников', c: 150, v: (d) => [d.kills, 200] },
  { id: 'e1', n: 'Сладкоежка', t: 'Съешь 1 000 ягод', c: 20, v: (d) => [d.eaten, 1000] },
  { id: 'e10', n: 'Ягодный король', t: 'Съешь 10 000 ягод', c: 150, v: (d) => [d.eaten, 10000] },
  { id: 'rev', n: 'Всё помню', t: 'Отомсти обидчикам 5 раз', c: 25, v: (d) => [d.rev, 5] },
  { id: 'boss', n: 'Охотник', t: 'Победи одного хозяина', c: 30, v: (d) => [d.won.filter(Boolean).length, 1] },
  { id: 'all', n: 'Хозяин хозяев', t: 'Победи всех хозяев', c: 500, v: (d) => [d.won.filter(Boolean).length, GLADES.length] },
  { id: 'week', n: 'Каждый день', t: 'Забери подарок 7 дней подряд', c: 100, v: (d) => [d.days, 7] },
  { id: 'up', n: 'Всё прокачано', t: 'Открой все ступени прокачки', c: 300, v: (d) => [Object.values(d.up).reduce((a, b) => a + b, 0), UP_COST.length * Object.keys(UPS).length] },
  { id: 'wear', n: 'Модник', t: 'Купи 3 облика за жёлуди', c: 100, v: (d) => [d.own.length, 3] },
  { id: 'hats', n: 'Шляпный мастер', t: 'Собери 5 шапок', c: 100, v: (d) => [WEAR.hat.filter((x) => x.id !== 'own' && Wear.has(d, 'hat', x.id)).length, 5] },
  { id: 'closet', n: 'Полный шкаф', t: 'Купи 20 вещей в гардеробе', c: 250, v: (d) => [d.has.length, 20] },
  { id: 'rare1', n: 'Редкая находка', t: 'Съешь редкий плод', c: 10, v: (d) => [d.rares, 1] },
  { id: 'rare50', n: 'Гурман', t: 'Съешь 50 редких плодов', c: 100, v: (d) => [d.rares, 50] },
  { id: 'g100', n: 'Старый знакомый', t: 'Сыграй 100 партий', c: 100, v: (d) => [d.games, 100] }
];

class Awards {
  constructor(store) { this.store = store; this.d = store.d; }
  ok(a) { const [x, n] = a.v(this.d); return x >= n; }
  get ready() { return this.prizes + GLADES.filter((G, i) => this.basket(i) === 2).length; }
  get prizes() { return AWARDS.filter((a) => !this.d.got[a.id] && this.ok(a)).length; }
  /* корзина поляны: 1 — ещё собираем, 2 — собраны все шесть, пора забрать, 3 — награда получена */
  basket(i) { const id = GLADES[i].id; return this.d.baskets.includes(id) ? 3 : (this.d.fruits[id] || 0) === 63 ? 2 : 1; }
  empty(i) { if (this.basket(i) !== 2) return 0; this.d.baskets.push(GLADES[i].id); this.d.acorns += BASKET; this.store.save(); return BASKET; }
  get list() { const r = (a) => (this.d.got[a.id] ? 2 : this.ok(a) ? 0 : 1); return AWARDS.slice().sort((a, b) => r(a) - r(b)); }
  take(id) { const a = AWARDS.find((x) => x.id === id); if (!a || this.d.got[id] || !this.ok(a)) return 0; this.d.got[id] = 1; this.d.acorns += a.c; this.store.save(); return a.c; }
}
