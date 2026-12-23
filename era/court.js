/* Двор и армия: советники, черты характера, полководцы, великие люди,
   повод к войне, осадные орудия и флот. Дополняет класс Game. */
const ADVISERS = {
  war: { n: 'Генерал', e: '🎖️', t: 'атака +5%', auto: 'Сам набирает войска и ведёт их к опасным границам' },
  gold: { n: 'Казначей', e: '🧾', t: 'золото +7%', auto: 'Сам строит по всей стране, когда запасов много' },
  talk: { n: 'Дипломат', e: '🕊️', t: 'отношения +8', auto: 'Сам предлагает соседям торговлю' },
  spy: { n: 'Глава разведки', e: '🕵️', t: 'заговоры врагов чаще срываются', auto: 'За 2 года предупреждает о нападении соседей' }
};
const HABITS = {
  brave: { n: 'Храбрый', t: 'атака +4%', how: 'выиграть 5 боёв', need: 5 },
  liar: { n: 'Вероломный', t: 'отношения −8', how: 'дважды нарушить слово или напасть без повода', need: 2 },
  kind: { n: 'Щедрый', t: 'отношения +6', how: 'трижды послать дары', need: 3 },
  wise: { n: 'Реформатор', t: 'реформы на 2 года чаще', how: 'провести 2 реформы', need: 2 },
  loved: { n: 'Любимец народа', t: 'порядок растёт', how: '15 лет держать порядок выше 65%', need: 30 },
  thrift: { n: 'Бережливый', t: 'содержание дешевле на 6%', how: '10 лет иметь больше 200 золота', need: 20 },
  tired: { n: 'Уставший от войны', t: 'порядок падает', how: 'воевать 15 лет подряд', need: 30 }
};
const GREATS = {
  sage: { n: 'Учёный', e: '🔬', now: 'Знания: изучаемое готово сразу, или 80 золота', stay: 'Знания навсегда на ход быстрее' },
  arch: { n: 'Зодчий', e: '📐', now: 'Две постройки в столице сразу', stay: 'Постройки навсегда дешевле на 5%' },
  trade: { n: 'Купец', e: '⚓', now: 'Золото +160', stay: 'Золото навсегда +4%' },
  hero: { n: 'Военный гений', e: '⚔️', now: 'Полководец третьей ступени', stay: 'Защита навсегда +4%' },
  muse: { n: 'Поэт и художник', e: '🎭', now: 'Порядок +18%', stay: 'Порядок навсегда растёт быстрее' }
};
const MAX_GEN = 3, MAX_SHIP = 12, MAX_ENGINE = 6;
const ENGINE_COST = [0, 45, 25, 20], SHIP_COST = [0, 50, 0, 25], GEN_COST = [20, 0, 0, 60], ADV_COST = [0, 0, 0, 50], CLAIM_COST = [0, 0, 0, 45];

Object.assign(Game.prototype, {
  /* у каждой страны свой двор; старым партиям недостающее добавляем на ходу */
  court(c) { const k = this.s.c[c]; return (k.court = k.court || { adv: {}, hab: {}, tr: [], gr: {}, ship: 0, eng: 0, claim: {} }); },

  /* ---------- Советники ---------- */
  adviser(c, k) { return !!this.court(c).adv[k]; },
  hireAdviser(k) {
    const me = this.s.me, C = this.court(me);
    if (C.adv[k] || !this.can(me, ADV_COST)) return false;
    this.pay(me, ADV_COST); C.adv[k] = { n: this.person(me, 0).n, auto: 0 }; return true;
  },
  fireAdviser(k) { delete this.court(this.s.me).adv[k]; },
  auto(k) { const a = !this.s.watch && this.court(this.s.me).adv[k]; return !!a && !!a.auto; },
  /* поручения: советники берут на себя рутину большой страны */
  serve() {
    const s = this.s, me = s.me, k = s.c[me];
    if (this.auto('gold')) {
      /* в сундуке всегда остаётся запас на чёрный день */
      const L = this.owned(me).filter((p) => !s.prov[p].q).sort((a, b) => this.levels(a) - this.levels(b)), inc = this.income(me); let n = 0;
      for (const p of L) {
        if (n >= 3) break;
        const b = s.prov[p].b, want = inc[0] < 8 ? ['farm'] : ['market', 'farm', 'mill', 'quarry', 'barracks', 'wall'].sort((x, y) => b[x] - b[y]);
        for (const w of want) { if (b[w] >= RULES.MAX_LVL || !this.buildCost(p, w).every((v, i) => k.res[i] - v >= 90)) continue; if (inc[3] < 4 && w !== 'market' && w !== 'farm') continue; if (this.build(p, w)) n++; break; }
      }
    }
    if (this.auto('war')) {
      const mine = this.owned(me), rim = mine.filter((p) => this.P[p].adj.some((q) => s.prov[q].o && s.prov[q].o !== me && !this.hasPact(me, s.prov[q].o))).sort((a, b) => this.danger(b, me) - this.danger(a, me));
      const inc = this.income(me);
      for (const p of rim.slice(0, 3)) { if (inc[0] < 5 || inc[3] < 3 || k.res[0] < 120 || k.res[3] < 70) break; if (this.sum(this.troops(p)) < Math.min(16, 5 + this.danger(p, me) * 0.6)) this.recruit(p, this.int(3), 3); }
      if (rim.length) for (const p of mine) { const a = s.prov[p].a; if (rim.includes(p) || this.sum(a) < 3) continue; const go = p === k.cap ? a.map((v) => Math.floor(v / 2)) : a.slice(), q = this.step(p, new Set(rim.slice(0, 4)), me); if (q && this.sum(go)) this.move(p, q, go); }
    }
    if (this.auto('talk') && s.turn % 4 === 0) {
      const o = this.neighbours(me).find((x) => !this.atWar(me, x) && !s.trade[this.key(me, x)] && !this.askedNow(x, 't') && this.like(me, x) >= 20);
      if (o) this.askTrade(o);
    }
  },
  levels(p) { const b = this.s.prov[p].b; let n = 0; for (const k in b) n += b[k]; return n; },

  /* ---------- Черты характера ---------- */
  trait(c, t) { const C = this.s.c[c].court; return !!C && C.tr.includes(t); },
  habit(c, t, n) {
    if (!this.hero(c)) return;
    const C = this.court(c); if (C.tr.includes(t)) return;
    C.hab[t] = Math.max(0, (C.hab[t] || 0) + n);
    if (C.hab[t] < HABITS[t].need) return;
    C.tr.push(t); if (C.tr.length > 3) C.tr.shift();
    if (t === 'loved') C.tr = C.tr.filter((x) => x !== 'tired');
    this.note(`Новая черта: ${HABITS[t].n.toLowerCase()}. ${this.who(c)}: ${HABITS[t].t}.`, 2);
  },

  /* ---------- Полководцы ---------- */
  generals(c) { return this.owned(c).filter((p) => this.s.prov[p].g); },
  genTitle(g) { return g.n || `Полководец №${g.no}`; },
  newGeneral(c, lv, p) {
    const x = this.s.prov[p && !this.s.prov[p].g ? p : !this.s.prov[this.s.c[c].cap].g ? this.s.c[c].cap : this.owned(c).find((q) => !this.s.prov[q].g)];
    if (!x) return false;
    const h = this.person(c, 0); x.g = { n: h.n, no: h.no, lv: lv || 1, xp: 0, old: this.s.turn + 40 + this.int(40) }; return x.g;
  },
  hireGeneral(p) {
    const me = this.s.me; if (this.generals(me).length >= MAX_GEN || this.s.prov[p].g || !this.can(me, GEN_COST)) return false;
    this.pay(me, GEN_COST); return !!this.newGeneral(me, 1, p);
  },
  genMul(g) { return g ? 1 + 0.05 * g.lv : 1; },
  /* опыт за бой; проигравший полководец может погибнуть */
  genAfter(c, g, to, win) {
    if (!g) return;
    const mine = this.hero(c);
    if (win) { g.xp++; if (g.lv < 5 && g.xp >= g.lv * 2) { g.lv++; g.xp = 0; if (mine) this.note(`${this.genTitle(g)}: полководец стал опытнее. Ступень ${g.lv}.`, 2, to); } this.s.prov[to].g = g; return; }
    if (this.rnd() < 0.3) { if (mine) this.note(`${this.genTitle(g)}: полководец погиб в бою.`, true, to); return; }
    const home = this.s.c[c].cap && this.s.prov[this.s.c[c].cap]; if (home && home.o === c && !home.g) home.g = g; else { const q = this.owned(c).find((r) => !this.s.prov[r].g); if (q) this.s.prov[q].g = g; }
  },

  /* ---------- Великие люди ---------- */
  great(c, k) { const C = this.s.c[c].court; return (C && C.gr[k]) || 0; },
  greatUse(k, stay) {
    const s = this.s, me = s.me, C = this.court(me), K = s.c[me];
    if (stay) { C.gr[k] = (C.gr[k] || 0) + 1; return; }
    if (k === 'sage') { if (K.study) K.study.left = 1; else this.give(me, 3, 80); }
    if (k === 'arch') { const b = s.prov[K.cap].b, L = Object.keys(b).sort((x, y) => b[x] - b[y]); for (const n of L.slice(0, 2)) b[n] = Math.min(this.maxOf(n), b[n] + 1); }
    if (k === 'trade') this.give(me, 3, 160);
    if (k === 'hero') this.newGeneral(me, 3);
    if (k === 'muse') this.addSt(me, 18);
  },

  /* ---------- Повод к войне ---------- */
  reason(a, b) {
    const s = this.s, C = this.s.c[a].court;
    if (this.owned(b).some((p) => s.prov[p].was === a && s.prov[p].back > s.turn - 40)) return 'вернуть свои земли';
    if (s.c[b].wonder) return 'остановить стройку Чуда света';
    if (this.allies(a).some((o) => this.atWar(o, b))) return 'помочь союзнику';
    if ((s.grudge[this.key(a, b)] || 0) > s.turn) return 'старая обида';
    if (this.owned(b).length > this.map.provinces.length * 0.3) return 'остановить слишком сильную державу';
    if (C && C.claim[b] > s.turn) return 'найденные старые грамоты';
    return null;
  },
  /* разведка находит старые грамоты: повод на 10 лет */
  findClaim(b) {
    const me = this.s.me, C = this.court(me);
    if (this.reason(me, b) || this.askedNow(b, 'c') || !this.can(me, CLAIM_COST)) return null;
    this.pay(me, CLAIM_COST); this.s.asked[b + 'c'] = this.s.turn;
    if (this.rnd() < (this.adviser(me, 'spy') ? 0.75 : 0.5)) { C.claim[b] = this.s.turn + 20; return true; }
    return false;
  },

  /* ---------- Осадные орудия ---------- */
  buyEngine(c) { const C = this.court(c); if (C.eng >= MAX_ENGINE || !this.can(c, ENGINE_COST)) return false; this.pay(c, ENGINE_COST); C.eng++; return true; },
  /* каждое орудие снимает одну ступень стен */
  breach(c, to) { const C = this.s.c[c].court; const n = (C && C.eng) || 0; return Math.min(this.s.prov[to].b.wall, n ? n + this.boon(c, 'breach') : 0); },

  /* ---------- Флот ---------- */
  seaPair(a, b) {
    if (!this.seas) { this.seas = new Set(); this.shore = new Set(); for (const [x, y] of this.map.sea.concat(this.map.ocean || [])) { this.seas.add(this.key(x, y)); this.shore.add(x); this.shore.add(y); } }
    return this.seas.has(this.key(a, b));
  },
  coast(c) { this.seaPair('', ''); return this.owned(c).some((p) => this.shore.has(p)); },
  ships(c) { const C = this.s.c[c].court; return (C && C.ship) || 0; },
  buyShip(c) { const C = this.court(c); if (C.ship >= MAX_SHIP || !this.coast(c) || !this.can(c, SHIP_COST)) return false; this.pay(c, SHIP_COST); C.ship++; return true; },
  /* высадка через море: сильный флот помогает, слабый мешает */
  landing(c, from, to) {
    const o = this.s.prov[to].o; if (!from || !this.seaPair(from, to)) return 1;
    const a = this.fleet(c), b = o ? this.fleet(o) : 0;
    return a > b ? 1.1 : a < b ? Math.max(0.6, 1 - 0.08 * (b - a)) : 0.95;
  },
  /* кто перекрыл стране торговлю с моря */
  blockade(c) { if (!this.coast(c)) return null; const n = this.fleet(c); return this.foesOf(c).find((o) => this.ships(o) >= 3 && this.fleet(o) > n * 1.5) || null; },
  /* сила флота: корабли и морские открытия */
  fleet(c) { const n = this.ships(c); return n ? n + this.boon(c, 'ship') : 0; },

  /* ---------- Каждый ход ---------- */
  courtTurn() {
    const s = this.s;
    for (const k in s.grudge) if (s.grudge[k] <= s.turn) delete s.grudge[k];
    /* полководец без своей земли пропадает, старый уходит на покой */
    for (const p in s.prov) { const x = s.prov[p], g = x.g; if (!g) continue; if (!x.o) delete x.g; else if (g.old <= s.turn) { delete x.g; if (this.hero(x.o)) this.note(`${this.genTitle(g)}: старый полководец ушёл на покой.`, 2, p); } }
    for (const c of this.alive()) {
      if (this.hero(c)) continue;
      const k = s.c[c], war = this.foesOf(c).length;
      if (this.rnd() < 0.03 && war && this.generals(c).length < Math.min(2, Math.ceil(this.owned(c).length / 4))) this.newGeneral(c, 1);
      if (war && this.rnd() < 0.05 && k.res[1] > 150) this.buyEngine(c);
      if (this.rnd() < 0.03 && k.res[1] > 140 && k.res[3] > 90 && this.coast(c) && this.ships(c) < Math.min(MAX_SHIP, 1 + this.owned(c).length * 0.7)) this.buyShip(c);
    }
    if (s.watch) return;
    const me = s.me, k = s.c[me], C = this.court(me);
    this.habit(me, 'loved', k.st > 65 ? 1 : -2);
    this.habit(me, 'thrift', k.res[3] > 200 ? 1 : -2);
    this.habit(me, 'tired', this.foes().length ? 1 : -3);
    const no = this.blockade(me);
    if (no && C.shut !== no) this.note(`Морская блокада! ${s.c[no].n}: их флот перекрыл вашу торговлю. Нужны корабли или мир.`, true);
    C.shut = no;
    /* великий человек рождается раз в 20–40 лет, школы помогают */
    if (this.open('court') && s.turn > 30 && s.turn - (s.greatAt || 0) > 36 && this.rnd() < 0.025 + 0.012 * this.law(me, 'school') + (k.st > 60 ? 0.01 : 0)) {
      const L = Object.keys(GREATS).filter((x) => x !== s.greatOld), g = L[this.int(L.length)];
      s.greatAt = s.turn; s.greatOld = g; s.q.push({ k: 'great', g, n: this.person(me, 0).n }); this.stop = true;
    }
  }
});
