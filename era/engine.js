/* Era of Provinces — правила. Чистая логика без экрана: её проверяют тесты.
   Класс Game хранит партию в this.s (обычный объект, сохраняется целиком). */
/* до какого года на островах никто не жил */
const EMPTY = { north: 1280, south: 1280, iceland: 874, madagascar: 500, tonga: -850, samoa: -800, fiji: -1000, vanuatu: -1000, kanaky: -1000, greenland: -2400 };
const RULES = {
  LAST_YEAR: 1900, CAP: 400, WIN_SHARE: 0.5, WONDER_TURNS: 30, HOLD: 40,
  RES: ['f', 'w', 's', 'g'],
  RES_NAME: { f: 'Еда', w: 'Дерево', s: 'Камень', g: 'Золото' },
  LAND: {
    plain: { n: 'равнина', y: [8, 3, 2, 3], d: 1 }, forest: { n: 'лес', y: [5, 7, 2, 2], d: 1.1 },
    mount: { n: 'горы', y: [4, 3, 7, 3], d: 1.25 }, desert: { n: 'пустыня', y: [4, 2, 4, 5], d: 1 },
    jungle: { n: 'джунгли', y: [6, 6, 2, 2], d: 1.15 }, swamp: { n: 'низина', y: [6, 5, 2, 2], d: 1.1 },
    tundra: { n: 'тундра', y: [4, 2, 3, 3], d: 1 }, ice: { n: 'ледник', y: [3, 1, 2, 4], d: 1.1 }
  },
  BUILD: {
    farm: { n: 'Ферма', t: '+4 еды', c: [0, 20, 8, 8] }, mill: { n: 'Лесопилка', t: '+3 дерева', c: [5, 12, 15, 10] },
    quarry: { n: 'Каменоломня', t: '+3 камня', c: [5, 25, 0, 12] }, market: { n: 'Рынок', t: '+3 золота', c: [5, 25, 20, 10] },
    barracks: { n: 'Казармы', t: '+4 к набору', c: [15, 30, 22, 22] }, wall: { n: 'Стены', t: '+20% к защите', c: [10, 10, 45, 16] }
  },
  MAX_LVL: 5, MAX_TECH: 3,
  /* во сколько раз дороже каждая ступень постройки */
  STEP: [1, 2, 3, 5, 8],
  UNIT_COST: [[11, 5, 0, 2], [11, 8, 0, 3], [15, 2, 0, 9]],
  TECH: {
    agro: { n: 'Земледелие', t: 'еда +12%' }, trade: { n: 'Торговля', t: 'золото +15%' }, craft: { n: 'Ремёсла', t: 'дерево и камень +12%' },
    arms: { n: 'Оружие', t: 'атака +8%' }, fort: { n: 'Крепости', t: 'защита +8%' }, supply: { n: 'Снабжение', t: 'войска едят на 12% меньше' }
  },
  TRAIT: { f: ['Земледельцы', 'еда +20%'], t: ['Торговцы', 'золото +25%'], w: ['Воины', 'атака +10%'], b: ['Строители', 'постройки дешевле на 20%'], d: ['Защитники', 'защита +15%'] },
  COLORS: ['#9a5a5c', '#5a7f8c', '#6c8f5f', '#b89a50', '#676a9e', '#8a6787', '#7d9c9f', '#a97553', '#54785f', '#a39c62', '#7a93b8', '#9b7f70', '#4a807d', '#b8806a', '#78708f', '#87894f', '#566b94', '#a86c7e', '#6ba088', '#8d5f44', '#94a36c', '#6f5c74']
};

class Game {
  constructor(state) {
    this.s = state;
    state.did = state.did || {}; state.quest = state.quest || 0; state.calm = state.calm || 0; state.seen = state.seen || []; state.due = state.due || [];
    for (const k of ['ally', 'lord', 'gain']) state[k] = state[k] || {}; state.dues = state.dues || []; state.grudge = state.grudge || {}; state.ban = state.ban || {}; state.wond = state.wond || {}; state.duel = state.duel || {}; state.thanks = state.thanks || {};
    if (state.event !== null && !EVENTS[state.event]) state.event = null; state.due = state.due.filter((d) => EVENTS[d[1]]);
    this.map = MAPS[state.map];
    this.P = {};
    for (const p of this.map.provinces) this.P[p.id] = { ...p, adj: p.adj.slice() };
    this.world = state.map === 'world' || state.map === 'now';
    this.share = this.world ? 0.35 : RULES.WIN_SHARE;
    this.sail();
    if (state.order.length) this.setFaith();
  }
  /* страна, за которую отвечает игрок; зритель ни за кого не отвечает */
  hero(c) { return !this.s.watch && c === this.s.me; }

  /* океанские пути открываются в 1500 году */
  sail() {
    if (this.sails || !this.map.ocean || this.year() < 1500) return false;
    this.sails = true;
    for (const [a, b] of this.map.ocean) if (!this.P[a].adj.includes(b)) { this.P[a].adj.push(b); this.P[b].adj.push(a); }
    return true;
  }

  /* ---------- Новая партия ---------- */
  static create(mapId, era, me, seed, diff, list) {
    const s = { v: 2, map: mapId, era, start: STARTS[era].y, end: STARTS[era].end, turn: 0, me, rng: (seed || 1) >>> 0, prov: {}, c: {}, order: [], war: {}, pact: {}, trade: {}, log: [], event: null, q: [], over: null, came: {}, asked: {}, did: {}, quest: 0, diff: diff === undefined ? 1 : diff, offer: null };
    const g = new Game(s);
    for (const p of g.map.provinces) {
      const empty = s.start < (EMPTY[p.id] || -99999);
      const n = empty ? 0 : 5 + g.int(5);
      s.prov[p.id] = g.blank(null, [Math.ceil(n * 0.5), Math.floor(n * 0.3), Math.floor(n * 0.2)]);
    }
    /* list — страны из редактора сценариев: настоящая история их не касается */
    if (list) s.list = list;
    (list || HISTORY[mapId][era]).forEach((d) => g.addCountry(d, d[3].split(' ')));
    for (const e of COMING[mapId]) if (e[0] < s.start) s.came[e[0] + e[1]] = 1;
    HIST[mapId].forEach((e, i) => { if (e[0] <= s.start) s.came['h' + i] = 1; });
    if (s.diff === 0) { s.c[me].res = s.c[me].res.map((v) => v + 60); s.prov[s.c[me].cap].a = s.prov[s.c[me].cap].a.map((v) => v + 2); }
    g.setAge(); g.oldWonders(); g.startFog(); g.setFaith(); g.shoot(true);
    return g;
  }

  /* приглушённый цвет, которого ещё нет на карте */
  paint(used) {
    const f = RULES.COLORS.find((c) => !used.includes(c)); if (f) return f;
    for (let i = 0; i < 400; i++) { const c = `hsl(${(i * 137) % 360} ${20 + (i % 3) * 7}% ${40 + (i % 4) * 6}%)`; if (!used.includes(c)) return c; }
    return '#777';
  }

  blank(o, army) {
    return { o, a: army || [0, 0, 0], t: [0, 0, 0], b: { farm: 0, mill: 0, quarry: 0, market: 0, barracks: 0, wall: 0 }, q: null, r: 0, u: 0 };
  }

  addCountry(d, provs) {
    const s = this.s, id = d[0];
    const used = s.order.map((c) => s.c[c].color);
    s.c[id] = { n: d[1], tr: d[2], cap: provs[0], txt: d[4], color: this.paint(used), reg: d[5] || this.s.map, res: [90, 80, 50, 50], tech: {}, study: null, wonder: 0 };
    if (d[6]) s.c[id].fl = d[6];
    s.order.push(id); this.initPower(id);
    /* большие державы получают меньше войск на провинцию, чтобы у малых был шанс */
    const each = Math.max(3, Math.round(13 / Math.sqrt(provs.length)));
    this.own = null;
    provs.forEach((p, i) => {
      const n = i ? each : each + 5;
      s.prov[p] = this.blank(id, [Math.ceil(n * 0.45), Math.floor(n * 0.3), Math.floor(n * 0.25)]);
      if (!i) { s.prov[p].b.farm = 1; s.prov[p].b.wall = 1; }
    });
  }

  /* ---------- Случайность (сохраняется вместе с партией) ---------- */
  rnd() {
    let t = (this.s.rng = (this.s.rng + 0x6d2b79f5) >>> 0);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  int(n) { return Math.floor(this.rnd() * n); }

  /* ---------- Справки ---------- */
  year() { return this.s.start + Math.floor(this.s.turn / 2); }
  half() { return this.s.turn % 2 ? 'июль — декабрь' : 'январь — июнь'; }
  eraNow() { const y = this.year(); let e = 0; ERAS.forEach((x, i) => { if (y >= x.year) e = i; }); return e; }
  /* списки земель пересчитываются, только когда кто-то сменил владельца */
  index() {
    if (this.own) return this.own;
    const o = {}; for (const p in this.s.prov) { const c = this.s.prov[p].o; if (c) (o[c] = o[c] || []).push(p); }
    this.live = this.s.order.filter((c) => o[c]);
    return (this.own = o);
  }
  owned(c) { return (this.index()[c] || []).slice(); }
  alive() { this.index(); return this.live.slice(); }
  need() { return Math.ceil(this.map.provinces.length * this.share); }
  sum(a) { return a[0] + a[1] + a[2]; }
  troops(p) { const x = this.s.prov[p]; return [0, 1, 2].map((i) => x.a[i] + x.t[i]); }
  power(c) { return this.owned(c).reduce((n, p) => n + this.sum(this.troops(p)), 0); }
  key(a, b) { return a < b ? a + '|' + b : b + '|' + a; }
  /* с кем страна связана в списке пар «а|б»: быстрее, чем спрашивать каждую страну мира */
  tied(list, c) {
    let L = null;
    for (const k in list) if (list[k]) { const i = k.indexOf('|'), a = k.slice(0, i), b = k.slice(i + 1); if (a === c) (L = L || []).push(b); else if (b === c) (L = L || []).push(a); }
    if (!L) return []; const live = this.alive(); return L.length === 1 ? (live.includes(L[0]) ? L : []) : live.filter((o) => L.includes(o));
  }
  atWar(a, b) { return !!this.s.war[this.key(a, b)]; }
  /* мир по договору, союз или власть сюзерена: напасть нельзя */
  hasPact(a, b) { return this.bound(a, b) || (this.s.pact[this.key(a, b)] || 0) > this.s.turn; }
  tech(c, k) { return this.s.c[c].tech[k] || 0; }

  yieldOf(p) {
    const x = this.s.prov[p], y = RULES.LAND[this.P[p].land].y.slice();
    y[0] += x.b.farm * 4; y[1] += x.b.mill * 3; y[2] += x.b.quarry * 3; y[3] += x.b.market * 3;
    const hands = this.hands(p); if (hands !== 1) for (let i = 0; i < 4; i++) y[i] = Math.round(y[i] * hands);
    if (x.o && this.s.c[x.o].cap === p) for (let i = 0; i < 4; i++) y[i] += 7;
    /* недавно захваченная земля десять лет даёт половину */
    if (x.f > this.s.turn) for (let i = 0; i < 4; i++) y[i] = Math.ceil(y[i] / 2);
    return y;
  }
  income(c) {
    const k = this.s.c[c], sum = [0, 0, 0, 0];
    for (const p of this.owned(c)) this.yieldOf(p).forEach((v, i) => { sum[i] += v; });
    const land = this.law(c, 'land'), deal = this.law(c, 'trade'), craft = 1 + 0.12 * this.tech(c, 'craft') + [0.12, 0, -0.08][deal] + this.boon(c, 'craft');
    sum[0] *= 1 + 0.12 * this.tech(c, 'agro') + (k.tr === 'f' ? 0.2 : 0) + [0.2, 0, -0.08][land] + this.boon(c, 'food');
    sum[1] *= craft; sum[2] *= craft;
    sum[3] *= (1 + 0.15 * this.tech(c, 'trade') + (k.tr === 't' ? 0.25 : 0) + (this.ruler(c, 'gold') ? 0.12 : 0) + (this.adviser(c, 'gold') ? 0.07 : 0) + 0.04 * this.great(c, 'trade') + this.boon(c, 'gold') + (land === 2 ? 0.08 : 0) - (this.law(c, 'school') === 2 ? 0.08 : 0)) * [0.6, 1, 1.5][k.tax];
    const shut = this.blockade(c);
    if (shut) sum[3] *= 0.85;
    if (k.shut > this.s.turn) sum[3] *= 0.85;
    sum[3] = sum[3] * this.banCut(c) + this.goodsGold(c);
    const each = [2, 5, 9][deal] + this.boon(c, 'trade');
    if (!shut) sum[3] += each * Math.min(this.tradeMax(c), this.tied(this.s.trade, c).length);
    /* чем больше страна, тем больше уходит на дороги, чиновников и воровство */
    const eff = this.order(c) * this.ecoMul(c);
    for (let i = 0; i < 4; i++) sum[i] *= eff * (1 + 0.05 * this.workEff(c, 'roads') + (i < 3 ? 0.04 * this.workEff(c, 'stores') : 0) + 0.02 * this.arch(c, 'homes'));
    /* сложность: доход соперников */
    if (!this.hero(c)) for (let i = 0; i < 4; i++) sum[i] *= [0.75, 1, 1.4][this.s.diff];
    sum[0] -= this.power(c) * 0.6 * (1 - 0.12 * this.tech(c, 'supply'));
    sum[3] -= this.upkeep(c) + this.debt(c) + this.putCost(c);
    /* дань сюзерену, от вассалов и по мирным договорам */
    if (this.lordOf(c)) { const t = this.tributeOf(c); sum[0] -= t[0]; sum[3] -= t[1]; }
    for (const v of this.vassals(c)) { const t = this.tributeOf(v); sum[0] += t[0]; sum[3] += t[1]; }
    for (const d of this.s.dues) { if (d.from === c) sum[3] -= d.v; if (d.to === c) sum[3] += d.v; }
    return sum.map((v) => Math.round(v));
  }
  /* сколько торговых путей держит страна: рынки и порты добавляют */
  tradeMax(c) { let n = 0; for (const p of this.owned(c)) { const b = this.s.prov[p].b; n += (b.market || 0) + (b.port || 0); } return Math.min(12, 5 + Math.floor(n / 3)); }
  tradeFull() { return this.tied(this.s.trade, this.s.me).length >= this.tradeMax(this.s.me); }
  /* применившему ядерное оружие 40 лет никто не верит */
  sinful(c) { return !!(this.s.sin && this.s.sin[c] > this.s.turn); }
  order(c) { return 1 / (1 + Math.max(0.03, 0.07 - this.boon(c, 'size')) * Math.max(0, this.size(c) - 3)); }
  can(c, cost) { return cost.every((v, i) => this.s.c[c].res[i] >= v); }
  pay(c, cost) { cost.forEach((v, i) => { this.s.c[c].res[i] -= v; }); }
  /* «полная казна»: от неё считаются цены дружбы и подъёмы хозяйства */
  cap(c) { return RULES.CAP + 20 * this.owned(c).length; }
  /* у игрока запасы копятся без предела; соперники держат не больше cap, чтобы за столицу не доставались горы золота */
  give(c, i, v) { const r = this.s.c[c].res; r[i] = Math.max(0, Math.min(this.hero(c) ? 9999999 : this.cap(c), r[i] + v)); }

  /* ---------- Постройки, войска, знания ---------- */
  buildCost(p, k) {
    const x = this.s.prov[p], m = RULES.STEP[x.b[k]] * (x.o && this.s.c[x.o].tr === 'b' ? 0.8 : 1) * (x.o && this.ruler(x.o, 'build') ? 0.9 : 1) * (x.o ? 1 - 0.05 * Math.min(5, this.great(x.o, 'arch')) : 1);
    return RULES.BUILD[k].c.map((v) => Math.round(v * m));
  }
  build(p, k) {
    const x = this.s.prov[p];
    if (x.q || x.b[k] >= RULES.MAX_LVL) return false;
    const c = this.buildCost(p, k);
    if (!this.can(x.o, c)) return false;
    this.pay(x.o, c); x.q = { k, left: x.b[k] + 1 };
    return true;
  }
  recruitMax(p) { const x = this.s.prov[p]; return Math.max(0, 4 + x.b.barracks * 4 + (x.o ? [-2, 0, 4][this.law(x.o, 'army')] : 0) - (this.people(p) < this.base(p) * 0.3 ? 3 : 0) - x.r); }
  recruitCan(p, i) {
    const x = this.s.prov[p];
    return Math.min(this.recruitMax(p), ...this.unitCost(x.o, i).map((v, r) => (v ? Math.floor(this.s.c[x.o].res[r] / v) : 99)));
  }
  recruit(p, i, n) {
    n = Math.min(n, this.recruitCan(p, i));
    if (n <= 0) return 0;
    const x = this.s.prov[p];
    this.pay(x.o, this.unitCost(x.o, i).map((v) => v * n)); x.t[i] += n; x.r += n; x.pop = Math.max(2, +(this.people(p) - 0.12 * n).toFixed(1));
    return n;
  }
  techCost(c, k) { const l = this.tech(c, k) + 1; return [25 * l, 0, 0, 50 * l]; }
  studyTime(c, k) { return Math.max(2, 3 + 2 * this.tech(c, k) - (this.ruler(c, 'wise') ? 2 : 0) - this.great(c, 'sage') - this.boon(c, 'study') - Math.floor(this.workEff(c, 'school')) + [2, 0, -2][this.law(c, 'school')]); }
  study(c, k) {
    const x = this.s.c[c];
    if (x.study || this.tech(c, k) >= RULES.MAX_TECH || !this.can(c, this.techCost(c, k))) return false;
    this.pay(c, this.techCost(c, k)); x.study = { k, left: this.studyTime(c, k) };
    return true;
  }
  wonderCost() { return [450, 450, 450, 450]; }
  wonderNeed() { return Math.min(16, Math.ceil(this.map.provinces.length / 3)); }
  startWonder(c) {
    const x = this.s.c[c];
    if (x.wonder || this.owned(c).length < this.wonderNeed() || this.s.prov[x.cap].o !== c || !this.can(c, this.wonderCost())) return false;
    this.pay(c, this.wonderCost()); x.wonder = RULES.WONDER_TURNS;
    this.note(`${x.n}: началась стройка Чуда света. Осталось ${RULES.WONDER_TURNS} ходов.`, c !== this.s.me, x.cap);
    return true;
  }

  /* ---------- Бой ---------- */
  strength(a, b) {
    const n = this.sum(b) || 1, beats = [2, 0, 1];
    return a.reduce((s, v, i) => s + v * (1 + 0.5 * b[beats[i]] / n), 0);
  }
  attackMul(c) { return 1 + 0.08 * this.tech(c, 'arms') + (this.s.c[c].tr === 'w' ? 0.1 : 0) + (this.ruler(c, 'war') ? 0.08 : 0) + (this.adviser(c, 'war') ? 0.05 : 0) + (this.trait(c, 'brave') ? 0.04 : 0) + this.boon(c, 'att') + (this.hasGood(c, 'iron') ? 0.04 : 0); }
  defenceMul(p, breach) {
    const x = this.s.prov[p];
    let m = RULES.LAND[this.P[p].land].d * (1 + 0.2 * (x.b.wall - (breach || 0))) * this.genMul(x.g);
    if (x.o) m *= 1 + 0.08 * this.tech(x.o, 'fort') + (this.s.c[x.o].tr === 'd' ? 0.15 : 0) + 0.04 * this.great(x.o, 'hero') + this.boon(x.o, 'def') + (this.hasGood(x.o, 'iron') ? 0.04 : 0);
    return m;
  }
  /* from — откуда идут: важны полководец и море */
  odds(c, army, to, from, gen) {
    const d = this.troops(to);
    const own = this.mine(to, c), help = own ? 0 : this.garrison(to) + (this.hero(c) ? this.dread(to) : 0);
    if (!this.sum(d) && !help) return 99;
    const lead = gen || (from && this.s.prov[from].g);
    return this.strength(army, d) * this.attackMul(c) * this.genMul(lead) * this.landing(c, from, to) / ((this.strength(d, army) + help) * this.defenceMul(to, this.breach(c, to))) * (own ? 1.2 : 1) * (!this.hero(c) && this.hero(this.s.prov[to].o) ? [0.88, 0.85, 1][this.s.diff] * (this.isNem(c) && this.s.diff ? 1 + NEM_UP[this.s.diff] + 0.02 * this.s.nem.lv : 1) : 1);
  }
  split(p, share) { return this.s.prov[p].a.map((v) => Math.ceil(v * share)); }
  canGo(from, to) {
    const a = this.s.prov[from].o, b = this.s.prov[to].o;
    return this.P[from].adj.includes(to) && (b === a || !b || this.atWar(a, b));
  }
  /* Двигает армию. Возвращает null или итог: {moved} или {win, lostA, lostD} */
  move(from, to, army) {
    const A = this.s.prov[from], B = this.s.prov[to], c = A.o;
    if (!this.canGo(from, to) || !this.sum(army) || army.some((v, i) => v > A.a[i])) return null;
    /* полководец уходит с войском, если уходит хотя бы половина */
    const lead = A.g && this.sum(army) * 2 >= this.sum(A.a) && !(B.o === c && B.g) ? A.g : null;
    army.forEach((v, i) => { A.a[i] -= v; }); if (lead) delete A.g;
    if (B.o === c) { army.forEach((v, i) => { B.t[i] += v; }); if (lead) B.g = lead; return { moved: true }; }
    return this.fight(c, army, to, from, lead);
  }
  fight(c, army, to, from, lead) {
    const B = this.s.prov[to], d = this.troops(to), old = B.o, foeLead = B.g, k = this.odds(c, army, to, null, lead) * this.landing(c, from, to) * (0.88 + this.rnd() * 0.24);
    /* орудия под стенами ломаются */
    if (this.breach(c, to) && this.rnd() < 0.4) this.s.c[c].court.eng--;
    const win = k >= 1, r = Math.pow(win ? 1 / k : k, 1.4);
    const left = (win ? army : d).map((v) => Math.round(v * (1 - r)));
    if (!this.sum(left)) { const a = win ? army : d; left[a.indexOf(Math.max(...a))] = 1; }
    const out = { win, from: old, to, c, lostA: this.sum(army) - (win ? this.sum(left) : 0), lostD: this.sum(d) - (win ? 0 : this.sum(left)) };
    if (win) { delete B.g; this.capture(to, c, left); if (foeLead && this.s.c[old] && this.owned(old).length) this.genAfter(old, foeLead, to, false); this.genAfter(c, lead, to, true); } else { B.a = left; B.t = [0, 0, 0]; this.genAfter(c, lead, to, false); if (foeLead) this.genAfter(old, foeLead, to, true); }
    if (old) this.habit(win ? c : old, 'brave', 1);
    return out;
  }
  capture(p, c, army) {
    const B = this.s.prov[p], old = B.o;
    if (old && this.atWar(old, c)) { const k = this.key(old, c), n = this.s.gain[k] = this.s.gain[k] || {}; n[c] = (n[c] || 0) + 1; }
    if (old === this.s.me) this.s.warLoss = (this.s.warLoss || 0) + 1;
    this.conquer(c, B, old);
    this.own = null; B.o = c; B.a = [0, 0, 0]; B.t = army.slice(); B.q = null; B.r = 99; B.b.wall = 0; B.u = old ? 58 : 38;
    if (!old) return;
    this.s.grudge[this.key(old, c)] = this.s.turn + 60;
    const O = this.s.c[old];
    if (O.cap === p) {
      O.wonder = 0;
      O.res.forEach((v, i) => { const x = Math.round(v * 0.3); O.res[i] -= x; this.give(c, i, x); });
      const rest = this.owned(old);
      this.addSt(old, -15); this.addSt(c, 4);
      if (this.hero(c) && rest.length && this.rnd() < 0.5) this.s.q.push({ k: 'captive', c: old, n: this.who(old) });
      if (rest.length) O.cap = rest.sort((a, b) => this.sum(this.troops(b)) - this.sum(this.troops(a)))[0];
      if (rest.length && old !== this.s.me && this.power(old) < this.power(c) * 0.45 && this.rnd() < 0.6) { this.surrender(old, c); return; }
    }
    if (!this.owned(old).length) {
      this.note(`${O.n}: этой державы больше нет на карте.`, this.loud(p) ? 2 : false, p);
      this.wipe(old);
    }
  }

  /* ---------- Дипломатия ---------- */
  declare(a, b) {
    if (a === b || this.atWar(a, b) || this.hasPact(a, b)) return false;
    if (this.lordOf(a)) return false;
    if (this.hero(a) && !this.reason(a, b)) { this.addSt(a, -8); this.habit(a, 'liar', 1); this.s.unfair = this.s.turn + 20; this.note('Война без повода: народ недоволен, соседи встревожены.', 2); }
    this.s.war[this.key(a, b)] = this.s.turn + 1; delete this.s.trade[this.key(a, b)]; delete this.s.gain[this.key(a, b)];
    this.note(`${this.s.c[a].n} и ${this.s.c[b].n}: началась война.`, this.hero(a) || this.hero(b), this.s.c[a].cap);
    this.rally(b, a, 0.75); this.rally(a, b, 0.5);
    return true;
  }
  makePeace(a, b) {
    delete this.s.gain[this.key(a, b)];
    delete this.s.war[this.key(a, b)]; this.s.pact[this.key(a, b)] = this.s.turn + 12;
    this.note(`${this.s.c[a].n} и ${this.s.c[b].n}: заключён мир на 6 лет.`, this.hero(a) || this.hero(b), this.s.c[a].cap);
  }
  askedNow(b, what) { return this.s.asked[b + what] === this.s.turn; }
  /* сколько ходов идёт война и сколько земель игрок в ней потерял */
  warAge(b) { return this.s.turn - (this.s.war[this.key(this.s.me, b)] - 1); }
  askPeace(b) {
    if (this.askedNow(b, 'p')) return null;
    this.s.asked[b + 'p'] = this.s.turn;
    /* первые четыре года враг и слушать не хочет, потом решают сила и усталость */
    const me = this.s.me, t = this.warAge(b), k = this.power(me) / Math.max(1, this.power(b));
    const ok = t > 8 && this.rnd() < 0.06 + Math.min(0.24, (t - 8) * 0.012) + (k > 1.5 ? 0.2 : k > 1 ? 0.08 : 0);
    if (ok) this.makePeace(me, b);
    return ok;
  }
  askTrade(b) {
    const me = this.s.me;
    if (this.sinful(me) || this.tradeFull() || this.askedNow(b, 't') || this.atWar(me, b) || (this.banOn(me) && this.banOn(me).by.includes(b)) || (this.banOn(b) && this.banOn(b).by.includes(me))) return null;
    this.s.asked[b + 't'] = this.s.turn;
    const ok = this.rnd() < (this.like(me, b) < 30 ? 0.25 : 0.55);
    if (ok) { this.s.trade[this.key(me, b)] = 1; this.note(`Торговый договор: ${this.s.c[b].n}. Каждый ход +5 золота обеим сторонам.`); }
    return ok;
  }

  /* на карте мира тревожат только события рядом */
  loud(p) { if (this.s.watch) return !this.world || !p || (this.s.prov[p].o && this.owned(this.s.prov[p].o).length > 4); return !this.world || !p || this.s.prov[p].o === this.s.me || this.P[p].adj.some((q) => this.s.prov[q].o === this.s.me); }
  /* big: true — важное, останавливает пропуск ходов; 2 — только показать */
  note(t, big, p) {
    /* о неизвестных землях вестей нет */
    if (p && this.s.known && !this.seenP(p)) return;
    const e = { y: this.year(), t, p: p || null, b: big ? 1 : 0 }; if (this.telling) e.h = 1; this.s.log.unshift(e);
    /* места мало: первыми забываются старые чужие новости */
    const L = this.s.log; if (L.length > 150) { let i = L.length - 1; while (i > 60 && (L[i].b || L[i].h)) i--; L.splice(i > 60 ? i : L.length - 1, 1); }
    if (big && big !== 2) this.stop = true;
  }

  /* ---------- Конец хода ---------- */
  endTurn() {
    const s = this.s;
    this.stop = false; this.moves = [];
    if (s.over || s.event !== null || s.q.length) return;
    if (!s.watch) { this.serve(); this.threat(); }
    for (const c of s.order) if (!this.hero(c) && this.owned(c).length) this.think(c);
    for (const c of this.alive()) this.economy(c);
    const done = [];
    for (const p in s.prov) {
      const x = s.prov[p];
      x.a = x.a.map((v, i) => v + x.t[i]); x.t = [0, 0, 0]; x.r = 0;
      if (x.q && --x.q.left <= 0) {
        x.b[x.q.k]++;
        if (this.hero(x.o)) done.push(`${this.P[p].name}: ${RULES.BUILD[x.q.k].n.toLowerCase()} ${x.b[x.q.k]}`);
        x.q = null;
      }
    }
    if (done.length) this.note(`Построено. ${done.slice(0, 3).join('; ')}${done.length > 3 ? ` и ещё ${done.length - 3}` : ''}.`, 2);
    const e0 = this.eraNow();
    s.turn++;
    if (this.eraNow() > e0 && this.year() >= 1000) this.note(`Новая эпоха: ${ERAS[this.eraNow()].name}. Войска меняют оружие.`, true);
    if (this.sail()) this.note('Корабли научились пересекать океаны: открыты новые морские пути.', true);
    this.telling = 1; this.comeIn(); this.telling = 0;
    this.powerTurn();
    this.faithTurn();
    this.unionTurn();
    this.courtTurn();
    this.richTurn();
    this.fateTurn();
    this.ecoTurn();
    this.stateTurn();
    this.easeTurn();
    this.wayTurn();
    this.checkEnd();
    this.shoot(!!s.over);
    if (!s.watch) this.happen();
  }

  economy(c) {
    let inc = this.income(c); const k = this.s.c[c], mine = this.hero(c);
    if (k.res[3] + inc[3] < 0 && this.putStop(c)) inc = this.income(c);
    /* вклад в науку: лишний шаг учёных каждый второй или четвёртый ход */
    if (k.study && this.putOf(c, 's') && this.s.turn % (this.putOf(c, 's') === 2 ? 2 : 4) === 0) k.study.left--;
    inc.forEach((v, i) => { if (i === 0 && k.res[0] + v < 0) this.starve(c); if (i === 3 && k.res[3] + v < 0) this.broke(c); this.give(c, i, v); });
    if (k.study && --k.study.left <= 0) {
      const inv = k.study.k.startsWith('inv:') && k.study.k.slice(4);
      if (inv) { k.inv = { ...k.inv, [inv]: 1 }; if (mine) this.note(`Изучено: ${INV[inv].n}, ${INV[inv].t}.`, true); } else {
        k.tech[k.study.k] = this.tech(c, k.study.k) + 1;
        if (mine) this.note(`Изучено: ${RULES.TECH[k.study.k].n}, ступень ${k.tech[k.study.k]}.`, true);
      }
      k.study = null;
    }
    if (k.wonder && --k.wonder === 0) { k.glory = 1; if (mine) { this.note('Чудо света достроено!', true); this.s.over = { win: true, why: 'wonder', c }; } }
  }
  /* жалованье платить нечем: часть войск уходит, народ ропщет */
  broke(c) {
    for (const p of this.owned(c)) { const x = this.s.prov[p]; x.a = x.a.map((v) => Math.floor(v * 0.92)); }
    this.addSt(c, -2);
    if (this.hero(c)) this.note('Казна пуста, платить войскам нечем: часть отрядов ушла.', true);
  }
  starve(c) {
    for (const p of this.owned(c)) { const x = this.s.prov[p]; x.a = x.a.map((v) => Math.floor(v * 0.88)); }
    if (this.hero(c)) this.note('Не хватает еды: часть войск разошлась по домам.', true);
  }
  comeIn() {
    const s = this.s, y = this.year();
    if (s.turn % 2 || s.list) return;
    for (const e of COMING[s.map]) {
      if (e[0] !== y || s.came[e[0] + e[1]] || (e[7] && s.era < 4 && y < 1900)) continue;
      s.came[e[0] + e[1]] = 1;
      const [, id, n, tr, p, txt, pow] = e, army = [Math.ceil(pow * 0.4), Math.ceil(pow * 0.35), Math.floor(pow * 0.25)], x = s.prov[p];
      if (x.o === id) { army.forEach((v, i) => { x.a[i] += v; }); this.note(`${txt} Подкрепление получили: ${n}.`, this.loud(p), p); continue; }
      const back = s.order.includes(id), old = x.o;
      if (!back) {
        s.c[id] = { n, tr, cap: p, txt, color: this.paint(this.alive().map((o) => s.c[o].color)), reg: this.P[p].reg || s.map, res: [120, 100, 60, 80], tech: {}, study: null, wonder: 0 };
        s.order.push(id); this.initPower(id, 70);
      }
      this.giveFaith(id);
      if (back && !this.owned(id).length) { this.wipe(id); s.c[id].cap = p; this.initPower(id, 70); }
      const r = this.fight(id, army, p);
      if (old && old !== id && this.owned(old).length && r.win) { delete this.s.ally[this.key(id, old)]; this.s.war[this.key(id, old)] = s.turn + 1; }
      /* новая страна получает и земли, вырезанные из этой */
      if (r.win) for (const k of (KIDS[s.map][p] || [])) { const z = s.prov[k]; if (z.o === old && (!old || s.c[old].cap !== k) && !kidRule(k, y)) { this.own = null; z.o = id; z.a = [2, 1, 1]; z.t = [0, 0, 0]; z.q = null; z.u = 30; } }
      this.note(r.win ? `${txt} ${this.P[p].name} теперь под властью: ${n}.` : `${txt} Но атаку на провинцию ${this.P[p].name} отбили, и история пошла иначе.`, this.loud(p) || old === s.me, p);
    }
  }
  checkEnd() {
    const s = this.s;
    if (s.over) return;
    if (s.watch) { if (this.year() >= this.last()) s.over = { win: true, why: 'watch', c: s.me }; return; }
    if (!this.owned(s.me).length) { s.over = { win: false, why: 'dead' }; return; }
    if (s.task) {
      const T = TASKS[s.task];
      if (T.ok(this)) s.over = { win: true, why: 'task', c: s.me }; else if ((T.fail && T.fail(this)) || s.turn >= T.turns) s.over = { win: false, why: 'late' };
      return;
    }
    if (!s.free) {
      /* занять карту мало: её надо удержать двадцать лет */
      if (this.owned(s.me).length >= this.need()) {
        /* проверка бывает и после похода: счёт идёт по ходам, а не по проверкам */
        if (s.holdAt !== s.turn) { s.holdAt = s.turn; s.hold = (s.hold || 0) + 1; }
        if (s.hold === 1 && !s.holdSaid) this.note(`Последняя война эпохи! Удержите земли ${RULES.HOLD / 2} лет.`, true);
        s.holdSaid = 1;
        if (s.hold >= RULES.HOLD) { s.over = { win: true, why: 'land', c: s.me }; return; }
      } else if (s.hold && s.holdAt !== s.turn) {
        /* потеря земли не обнуляет всё: годы уходят назад вдвое быстрее, чем копились */
        s.holdAt = s.turn; s.hold = Math.max(0, s.hold - 2);
        if (s.holdSaid) { s.holdSaid = 0; this.note('Земель стало меньше, чем нужно. Верните их: годы уходят назад.', true); }
      }
    }
    if (this.year() >= this.last()) {
      s.over = { win: true, why: 'time', c: s.me };
    }
  }
  /* событие: сначала продолжения прошлых решений, потом случайное, но не из последних десяти */
  happen() {
    const s = this.s;
    if (s.over || s.q.length || s.event !== null || s.turn < 4) return;
    const due = s.due.findIndex((d) => d[0] <= s.turn);
    if (due >= 0) s.event = s.due.splice(due, 1)[0][1];
    else if (this.rnd() < (s.seen.length ? 0.1 : 0.4)) {
      const ok = EVENTS.map((e, i) => i).filter((i) => !EVENTS[i].chain && !s.seen.includes(i) && (!EVENTS[i].when || EVENTS[i].when(this)));
      if (!ok.length) return;
      s.event = ok[this.int(ok.length)]; s.seen.push(s.event); if (s.seen.length > 18) s.seen.shift();
    }
    if (s.event !== null) this.stop = true;
  }
  /* первый вариант может быть не по карману, второй доступен всегда */
  canAnswer(k) {
    const e = EVENTS[this.s.event], r = (k ? e.b : e.a)[1], have = this.s.c[this.s.me].res, gain = r.st > 0 || r.army > 0 || r.know || r.like > 0 || RULES.RES.some((x) => r[x] > 0);
    /* второй ответ за деньги доступен бесплатно, только если не по карману оба: тогда без награды */
    if (k && gain && this.canAnswer(0)) return RULES.RES.every((x, i) => !(r[x] < 0) || have[i] >= -r[x]);
    return !!k || RULES.RES.every((x, i) => !(r[x] < 0) || have[i] >= -r[x]);
  }
  /* платить нечем: ответ есть, а награды нет */
  poorAnswer() { const r = EVENTS[this.s.event].b[1], have = this.s.c[this.s.me].res; return (r.st > 0 || r.army > 0 || r.know || r.like > 0 || RULES.RES.some((x) => r[x] > 0)) && RULES.RES.some((x, i) => r[x] < 0 && have[i] < -r[x]); }
  answer(k) {
    const e = EVENTS[this.s.event], me = this.s.me;
    if (!this.canAnswer(k)) return false;
    const r = k && this.poorAnswer() ? { st: -3 } : k ? e.b[1] : e.a[1];
    RULES.RES.forEach((x, i) => { if (r[x]) this.give(me, i, r[x]); });
    if (r.army) { const a = this.s.prov[this.s.c[me].cap].a; a[0] = Math.max(0, a[0] + r.army); }
    if (r.st) this.addSt(me, r.st);
    if (r.know) { const st = this.s.c[me].study; if (st && st.left > 1) st.left = Math.max(1, st.left - 2 * r.know); else this.give(me, 3, 15 * r.know); }
    if (r.next) this.s.due.push([this.s.turn + r.next[1], r.next[0]]);
    this.s.event = null;
    return true;
  }

  /* ---------- Противники ---------- */
  think(c) {
    const s = this.s, me = s.watch ? null : s.me, k = s.c[c], mine = this.owned(c), inc = this.income(c);
    this.stateThink(c);
    /* знания и стройка */
    if (!k.study && this.rnd() < 0.25) {
      const t = Object.keys(RULES.TECH); this.study(c, t[this.int(t.length)]);
    }
    const free = mine.filter((p) => !s.prov[p].q);
    for (let n = 0; n < Math.min(2, free.length); n++) {
      const p = free[this.int(free.length)], b = s.prov[p].b;
      const want = inc[0] < 6 ? 'farm' : ['mill', 'quarry', 'market', 'farm', 'barracks', 'wall'].sort((x, y) => b[x] - b[y] + (this.rnd() - 0.5) * 1.5)[0];
      this.build(p, want);
    }
    /* границы */
    const foe = (p) => { const o = s.prov[p].o; return o !== c && (!o || this.atWar(c, o)); };
    const edge = (p) => this.P[p].adj.some((q) => s.prov[q].o !== c);
    const front = mine.filter((p) => this.P[p].adj.some(foe));
    const rim = front.length ? front : mine.filter(edge);
    /* набор */
    const limit = (6 + 9 * Math.pow(mine.length, 0.75)) * (c === me ? 1 : [0.7, 1, 1.4][s.diff]);
    let army = this.power(c);
    const spots = (rim.length ? rim : mine).slice().sort((a, b) => this.danger(b, c) - this.danger(a, c));
    for (const p of spots.slice(0, 4)) {
      if (army >= limit || (inc[0] < 0 && k.res[0] < 90)) break;
      army += this.recruit(p, this.int(3), 3 + this.int(4));
    }
    /* походы: свободные земли занимают не спеша, на войне действуют решительно */
    let raids = this.isNem(c) && this.nemStrike(c) ? 1 : 0;
    for (const p of mine) {
      const a = s.prov[p].a.slice(), n = this.sum(a);
      if (n < 3) continue;
      const t = this.P[p].adj.filter(foe).map((q) => [q, this.odds(c, a, q, p)]).sort((x, y) => y[1] - x[1])[0];
      const threat = this.danger(p, c);
      /* против игрока решительнее, но не больше одной-двух провинций за ход */
      const vs = t && s.prov[t[0]].o === me, edgeOk = vs ? [1.3, 1.16, 1.12][s.diff] : t && s.prov[t[0]].o ? 1.35 : 1.5;
      if (t && t[1] > edgeOk && (!vs || this.canLose()) && raids < 2 && this.rnd() < (s.prov[t[0]].o ? 0.6 : 0.07)) {
        const keep = threat > 3 ? 0.8 : 1, go = a.map((v) => Math.ceil(v * keep));
        if (this.odds(c, go, t[0], p) > Math.min(1.2, edgeOk)) {
          raids++;
          /* заклятый враг сначала показывает, куда ударит */
          if (vs && this.isNem(c)) { if (!s.aim) { s.aim = { from: p, to: t[0], at: s.turn }; this.note(`«${s.nem.nick}» готовит удар: ${this.P[t[0]].name}. У вас один ход!`, true, t[0]); } continue; }
          this.strike(c, p, t[0], go); continue;
        }
      }
      /* слабый отряд у врага не стоит в одиночку: отряды собираются в кулак */
      if (front.length > 1 && front.includes(p) && this.rnd() < [0, 0.6, 1][s.diff] && t && t[1] < 0.9 && t[1] > 0.3 && s.prov[t[0]].o && p !== k.cap) {
        const q = this.P[p].adj.find((r) => front.includes(r) && this.P[r].adj.includes(t[0]) && this.sum(this.troops(r)) >= n);
        if (q && this.rnd() < 0.5) { this.move(p, q, a.map((v) => Math.floor(v * 0.75))); continue; }
      }
      if (rim.length && !rim.includes(p)) { const q = this.step(p, new Set(rim), c); if (q) this.move(p, q, a); }
    }
    /* война и мир */
    for (const o of this.foesOf(c)) {
      const long = s.turn - s.war[this.key(c, o)];
      if (o === me && long > 50 && this.rnd() < 0.1) { this.makePeace(c, o); continue; }
      if (long < 14) continue;
      if (o === me) { if (long % 10 === 0 && !s.offer && this.rnd() < 0.5) { s.offer = c; this.stop = true; } }
      else if (this.rnd() < 0.06) { if (this.rnd() < 0.3 && !this.lordOf(o) && !this.lordOf(c) && this.owned(o).length <= 3 && this.power(c) > this.power(o) * 2.5 && this.vassals(c).length < 3) { delete s.war[this.key(c, o)]; this.makeVassal(o, c); } else this.makePeace(c, o); }
    }
    /* вассал сам войн не начинает */
    if (this.lordOf(c)) return;
    /* против слишком большой державы соседи выступают вместе */
    const N = this.map.provinces.length;
    const big = N * (this.world ? 0.2 : 0.42), own = this.index(); for (const o of this.alive()) if (own[o] && own[o].length > big && o !== c && !this.atWar(c, o) && !this.hasPact(c, o) && !(o === me && s.calm < 0) && this.rnd() < (o === me ? [0.004, 0.012, 0.025][s.diff] : 0.015) && this.near2(c, o)) this.declare(c, o);
    /* Чудо света пугает соседей: они нападают, даже если слабее */
    for (const o of this.live) if (s.c[o].wonder && o !== c && s.c[o].wonder && !this.atWar(c, o) && this.rnd() < [0.03, 0.07, 0.12][s.diff] && mine.some((p) => this.P[p].adj.some((q) => s.prov[q].o === o))) this.declare(c, o);
    const wars = this.foesOf(c).length;
    if (!wars && s.turn > 10 && !mine.some((p) => this.P[p].adj.some((q) => !s.prov[q].o)) && this.rnd() < 0.035) {
      const near = [...new Set(mine.flatMap((p) => this.P[p].adj.map((q) => s.prov[q].o)))].filter((o) => o && o !== c && !this.hasPact(c, o));
      /* старая обида перевешивает небольшую разницу в силах */
      const mad = (o) => this.power(o) * ((s.grudge[this.key(c, o)] || 0) > s.turn ? 0.6 : 1), v = near.sort((a, b) => mad(a) - mad(b))[0];
      /* игрока в начале не трогают: есть время освоиться */
      const calm = v === me && (s.turn < [40, 24, 12][s.diff] || s.calm < 0);
      if (v && !calm && this.power(v) < this.power(c) * (v === me ? [0.5, 0.7, 0.95][s.diff] : 0.85)) this.declare(c, v);
    }
  }
  near2(c, o) { return this.owned(c).some((p) => this.P[p].adj.some((q) => this.s.prov[q].o === o)); }
  danger(p, c) {
    return this.P[p].adj.reduce((n, q) => { const o = this.s.prov[q].o; return n + (o && o !== c ? this.sum(this.troops(q)) * (this.atWar(c, o) ? 1 : 0.3) : 0); }, 0);
  }
  step(from, goal, c) {
    const prev = { [from]: null }, st = [from];
    while (st.length) {
      const p = st.shift();
      if (goal.has(p)) { let x = p; while (prev[x] !== from) x = prev[x]; return x; }
      for (const q of this.P[p].adj) if (!(q in prev) && this.s.prov[q].o === c) { prev[q] = p; st.push(q); }
    }
    return null;
  }
  strike(c, from, to, army) {
    const old = this.s.prov[to].o, r = this.move(from, to, army);
    if (!r) return;
    this.moves.push({ c, from, to, win: r.win });
    const n = this.s.c[c].n, P = this.P[to].name;
    if (this.hero(old) && r.win) this.s.lastLoss = this.s.turn;
    if (this.hero(old)) this.note(r.win ? `Захвачена ваша провинция ${P}. Напали: ${n}. Ваши потери: ${r.lostD}.` : `${P}: атака отбита. Напали: ${n}. Их потери: ${r.lostA}, ваши: ${r.lostD}.`, true, to);
    else if (r.win && old) this.note(P === n ? `${n}: старые земли снова свои.` : `Провинция ${P} теперь под властью: ${n}.`, false, to);
  }
}
if (typeof module !== 'undefined') module.exports = { Game, RULES };
