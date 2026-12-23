/* Богатства страны: жители, товары, чудеса, открытия, болезни, займы и санкции.
   Дополняет класс Game. Числа жителей примерные: они подобраны для игры. */
/* где в игре добывают особые товары; второе число — с какого года */
const GOODS = {
  iron: { n: 'Руда', e: '⛏️', t: 'сила войск +4%', at: { england: 0, sweden: 0, austria: 0, burgundy: 0, ural: 0, schina: 0, deccan: 0, japan: 0, khorasan: 0, mali: 0, zimbabwe: 0, greatlakes: 0, lakes: 0, tiwanaku: 0, eastcoast: 1788, highlands: 0 } },
  horse: { n: 'Кони', e: '🐎', t: 'третий вид войск дешевле на 30%', at: { don: 0, hungary: 0, castile: 0, steppe: 0, mongolia: 0, arabia: 0, morocco: 0, hausa: 0, splains: 1600, pampa: 1600 } },
  spice: { n: 'Пряности', e: '🌶️', t: 'золото +5 за провинцию', at: { java: 0, sulawesi: 0, ceylon: 0, tamil: 0, malaya: 0, antilles: 0, wpapua: 0 } },
  silk: { n: 'Шёлк', e: '🧵', t: 'золото +3, порядок растёт', at: { cchina: 0, sogdia: 0, persia: 0, bengal: 0, thrace: 0, andalus: 0, lombardy: 1300, japan: 1000 } }
};
/* настоящие чудеса: год, родная провинция, польза */
const WONDERS = {
  monks: { n: 'Пирамида Монахов', y: 1000, p: 'cahokia', b: { food: 0.05 }, t: 'еда +5%' },
  zimb: { n: 'Большой Зимбабве', y: 1100, p: 'zimbabwe', b: { gold: 0.05 }, t: 'золото +5%' },
  angkor: { n: 'Ангкор-Ват', y: 1113, p: 'khmer', b: { order: 0.3 }, t: 'порядок растёт' },
  dame: { n: 'Собор Парижской Богоматери', y: 1163, p: 'france', b: { order: 0.3 }, t: 'порядок растёт' },
  haam: { n: 'Каменные ворота Тонги', y: 1200, p: 'tonga', b: { ship: 1, craft: 0.04 }, t: 'дерево и камень +4%, корабли сильнее' },
  alham: { n: 'Альгамбра', y: 1238, p: 'andalus', b: { like: 6 }, t: 'отношения +6' },
  city: { n: 'Запретный город', y: 1406, p: 'nchina', b: { size: 0.01 }, t: 'большой страной легче управлять' },
  machu: { n: 'Мачу-Пикчу', y: 1450, p: 'cusco', b: { def: 0.08 }, t: 'защита +8%' },
  basil: { n: 'Собор Василия Блаженного', y: 1555, p: 'moscow', b: { att: 0.04, order: 0.15 }, t: 'атака +4%, порядок растёт' },
  taj: { n: 'Тадж-Махал', y: 1632, p: 'ganges', b: { gold: 0.07 }, t: 'золото +7%' },
  suez: { n: 'Суэцкий канал', y: 1859, p: 'egypt', b: { trade: 4 }, t: 'каждый торговый договор +4 золота' },
  eiffel: { n: 'Эйфелева башня', y: 1887, p: 'france', b: { gold: 0.05, like: 4 }, t: 'золото +5%, отношения +4' }
};
const WOND_COST = [120, 170, 190, 110], WOND_TURNS = 14;
/* дерево открытий: четыре ветви по пять шагов, шаг открывает следующий */
const TREE = {
  land: { n: 'Хозяйство', o: ['field', 'wmill', 'manuf', 'steam', 'rail'] },
  arms: { n: 'Армия', o: ['bow', 'powder', 'musket', 'staff', 'rifle'] },
  mind: { n: 'Наука', o: ['paper', 'press', 'optics', 'vacc', 'wire'] },
  sea: { n: 'Море', o: ['rudder', 'compass', 'carav', 'globe', 'steamer'] }
};
const INV = {
  field: { n: 'Трёхполье', y: 0, b: { food: 0.06 }, t: 'еда +6%' }, wmill: { n: 'Водяные мельницы', y: 1100, b: { craft: 0.06 }, t: 'дерево и камень +6%' }, manuf: { n: 'Мануфактуры', y: 1500, b: { gold: 0.07 }, t: 'золото +7%' }, steam: { n: 'Паровая машина', y: 1769, b: { craft: 0.12, gold: 0.05 }, t: 'дерево и камень +12%, золото +5%' }, rail: { n: 'Железная дорога', y: 1825, b: { size: 0.015 }, t: 'большой страной легче управлять' },
  bow: { n: 'Тугой лук и арбалет', y: 0, b: { def: 0.05 }, t: 'защита +5%' }, powder: { n: 'Порох', y: 1250, b: { breach: 1 }, t: 'орудия снимают ещё одну ступень стен' }, musket: { n: 'Мушкеты', y: 1500, b: { att: 0.06 }, t: 'атака +6%' }, staff: { n: 'Военная школа', y: 1700, b: { def: 0.06, att: 0.03 }, t: 'защита +6%, атака +3%' }, rifle: { n: 'Нарезное ружьё', y: 1840, b: { att: 0.08 }, t: 'атака +8%' },
  paper: { n: 'Бумага', y: 0, b: { study: 1 }, t: 'знания на ход быстрее' }, press: { n: 'Книгопечатание', y: 1440, b: { order: 0.2, study: 1 }, t: 'порядок растёт, знания на ход быстрее' }, optics: { n: 'Очки и телескоп', y: 1608, b: { gold: 0.04 }, t: 'золото +4%' }, vacc: { n: 'Прививка', y: 1796, b: { heal: 0.8 }, t: 'болезни почти не страшны' }, wire: { n: 'Телеграф', y: 1837, b: { like: 8 }, t: 'отношения +8' },
  rudder: { n: 'Кормовой руль', y: 0, b: { ship: 1 }, t: 'корабли сильнее' }, compass: { n: 'Компас', y: 1190, b: { trade: 1 }, t: 'каждый торговый договор +1 золото' }, carav: { n: 'Каравелла', y: 1430, b: { ship: 2 }, t: 'корабли намного сильнее' }, globe: { n: 'Кругосветное плавание', y: 1522, b: { trade: 2 }, t: 'каждый торговый договор +2 золота' }, steamer: { n: 'Пароход', y: 1807, b: { ship: 3 }, t: 'корабли сильнее всех парусных' }
};
/* насколько густо жили люди в каждой провинции: грубая прикидка для карты и таблиц, на силу страны не влияет */
const DENSE = {}; 'nchina 8 cchina 12 sichuan 6 schina 5 ganges 14 punjab 6 gujarat 5 deccan 8 tamil 6 bengal 9 ceylon 1 japan 4.5 korea 2.5 viet 1.5 java 2 khmer 1 siam 0.8 burma 1.2 malaya 0.3 sumatra 0.6 borneo 0.3 sulawesi 0.3 philippines 0.5 formosa 0.2 anatolia 3.5 levant 1.5 iraq 2 persia 2.5 khorasan 1.2 khwarezm 0.5 sogdia 1 caucasus 0.8 yemen 1.3 arabia 0.8 ghazni 0.9 semirech 0.3 tarim 0.3 gansu 0.8 tibet 0.5 steppe 0.4 mongolia 0.4 manchuria 0.8 wsiberia 0.06 esiberia 0.05 yakutia 0.02 chukotka 0.01 france 3 aquitaine 2 burgundy 1.2 england 1.1 scotland 0.25 ireland 0.4 iceland 0.03 norway 0.15 sweden 0.25 finland 0.08 lapland 0.01 denmark 0.4 neth 0.8 saxony 1.2 bavaria 1 prussia 0.6 bohemia 0.7 austria 0.7 lombardy 2 rome 1.2 naples 1.4 sicily 0.7 sardinia 0.2 croatia 0.4 hungary 0.8 serbia 0.5 greece 0.9 thrace 1.3 wallachia 0.4 galicia 0.5 kiev 1.3 novgorod 0.4 moscow 0.8 lithuania 0.4 baltic 0.3 poland 0.9 pomor 0.08 ural 0.08 volga 0.4 don 0.2 nogai 0.15 crimea 0.15 ncaucasus 0.3 castile 1.5 andalus 2.2 aragon 0.8 portugal 0.5 egypt 3 ifriqiya 1 algeria 0.9 morocco 1.5 tripoli 0.3 sahara 0.05 wsahara 0.04 nubia 0.7 ethiopia 1.5 somali 0.4 darfur 0.4 kanem 0.8 hausa 1.5 songhai 0.7 mali 1.2 ghana 0.4 senegal 0.8 gold 0.9 benin 2 cameroon 0.8 congoforest 0.4 kongo 0.9 luba 0.7 greatlakes 1 swahili 0.5 angola 0.5 zambezi 0.4 zimbabwe 0.5 kalahari 0.05 cape 0.1 natal 0.2 madagascar 0.3 tula 3.5 yucatan 1.3 central 1.2 antilles 0.4 sonora 0.2 pueblo 0.15 cahokia 0.3 delta 0.2 florida 0.12 appal 0.12 iroquois 0.12 lakes 0.12 dawn 0.05 vinland 0.02 nplains 0.05 splains 0.08 rockies 0.05 california 0.2 northwest 0.1 athabasca 0.03 hudson 0.02 arctic 0.01 alaska 0.02 greenland 0.01 cusco 2 quito 1 chimor 1.5 tiwanaku 1 muisca 1 atacama 0.15 chile 0.5 mapuche 0.4 caribe 0.3 guiana 0.1 upamazon 0.2 amazon 0.2 marajo 0.2 mato 0.15 tupi 0.4 bahia 0.3 sertao 0.15 guarani 0.3 chaco 0.1 uruguay 0.1 pampa 0.05 patagonia 0.02 fuego 0.01 pilbara 0.01 nullarbor 0.01 centre 0.01 noongar 0.02 kimberley 0.02 murray 0.05 arnhem 0.03 capeyork 0.03 wpapua 0.15 papua 0.2 highlands 0.4 solomon 0.08 vanuatu 0.06 fiji 0.08 tonga 0.04 samoa 0.05 eastcoast 0.04 eora 0.03 tasmania 0.01 kanaky 0.04 north 0.06 south 0.02'.split(' ').forEach((x, i, L) => { if (i % 2) DENSE[L[i - 1]] = +x; });
const LOAN = { get: 150, pay: 10, turns: 18, max: 2 }, MEN = 60;
const bigMen = (n) => { const v = n * MEN; if (v < 10) return `${Math.max(1, Math.round(v))} тыс.`; return v >= 1000 ? `${(v / 1000).toFixed(1).replace('.', ',')} млн` : `${Math.round(v / 10) * 10} тыс.`; };

Object.assign(Game.prototype, {
  /* общая прибавка от чудес и открытий */
  boon(c, key) {
    const k = this.s.c[c]; let n = 0;
    /* сумма от открытий запоминается, пока страна не узнает новое */
    if (k.inv) { const M = this.invB = this.invB || {}; let q = M[c]; if (!q || q.of !== k.inv) q = M[c] = { of: k.inv, v: {} }; if (q.v[key] === undefined) { let t = 0; for (const i in k.inv) t += INV[i].b[key] || 0; q.v[key] = t; } n += q.v[key]; }
    const wond = this.s.wond; for (const w in wond) { const v = WONDERS[w].b[key]; if (v) { const x = wond[w]; if (!x.left && this.s.prov[x.p].o === c) n += v; } }
    return key === 'order' ? n : n + this.stateBoon(c, key);
  },

  /* ---------- Жители ---------- */
  room(p) { const x = this.s.prov[p], y = RULES.LAND[this.P[p].land].y; return ((y[0] * 1.6 + y[1] + y[2] + y[3]) * 2 + x.b.farm * 5 + x.b.market * 3) * (1 + 0.12 * this.eraNow()); },
  base(p) { const y = RULES.LAND[this.P[p].land].y; return (y[0] * 1.6 + y[1] + y[2] + y[3]) * 2; },
  people(p) { const x = this.s.prov[p]; return x.pop === undefined ? this.base(p) * 0.5 : x.pop; },
  heads(p) { return this.people(p) * (DENSE[p] || 0.3) * this.crowd(); },
  /* сколько людей жило на Земле в год начала по сравнению с 1000 годом */
  crowd() { if (this.crowdK) return this.crowdK; const y = this.s.start, L = [[-4999, 0.03], [-3099, 0.06], [-1791, 0.12], [-1273, 0.15], [-489, 0.35], [-217, 0.5], [9, 0.75], [260, 0.7], [632, 0.7], [800, 0.8], [1000, 1], [1756, 1], [1789, 2.4], [1861, 3.4], [1904, 4.4], [1922, 5], [1939, 6], [1949, 6.6]]; let k = 1; if (this.s.map !== 'now' && !this.s.list) for (const [a, v] of L) if (y >= a) k = v; return (this.crowdK = k); },
  folk(c) { return this.owned(c).reduce((n, p) => n + this.heads(p), 0); },
  /* много рабочих рук — больше дохода */
  hands(p) { const r = this.people(p) / this.base(p); return Math.max(0.65, Math.min(1.2, r < 0.5 ? 0.6 + 0.8 * r : 0.9 + 0.2 * r)); },
  lives() {
    const s = this.s;
    for (const p in s.prov) {
      const x = s.prov[p]; if (!x.o) continue;
      let n = this.people(p); const room = this.room(p), hungry = s.c[x.o].res[0] <= 0;
      n += hungry ? -n * 0.02 : n * 0.012 * (1 - n / room);
      /* из неспокойной провинции люди уезжают к соседям */
      if (x.u > 55) { const q = this.P[p].adj.find((r) => s.prov[r].o && s.prov[r].u < 30); if (q) { const go = n * 0.01; n -= go; s.prov[q].pop = +(this.people(q) + go).toFixed(1); } }
      x.pop = Math.max(2, +n.toFixed(1));
    }
  },

  /* ---------- Товары ---------- */
  goodAt(p) { for (const g in GOODS) if (GOODS[g].at[p] !== undefined && GOODS[g].at[p] <= this.year()) return g; return null; },
  ownGoods(c, g) { let n = 0; for (const p of this.owned(c)) if (this.goodAt(p) === g) n++; return n; },
  mates(c) { return this.tied(this.s.trade, c); },
  hasGood(c, g) { return this.ownGoods(c, g) > 0 || this.mates(c).some((o) => this.ownGoods(o, g) > 0); },
  goodsGold(c) { return 5 * Math.min(4, this.ownGoods(c, 'spice')) + 3 * Math.min(4, this.ownGoods(c, 'silk')); },
  unitCost(c, i) { const u = RULES.UNIT_COST[i]; return i === 2 && this.hasGood(c, 'horse') ? u.map((v) => Math.ceil(v * 0.7)) : u; },

  /* ---------- Чудеса ---------- */
  wonderPlace(c) { const cap = this.s.c[c].cap, busy = Object.values(this.s.wond).map((x) => x.p); return [cap, ...this.owned(c).sort((a, b) => this.levels(b) - this.levels(a))].find((p) => this.s.prov[p].o === c && !busy.includes(p)); },
  isWonder(p) { for (const w in this.s.wond) if (this.s.wond[w].p === p && !this.s.wond[w].left) return true; return false; },
  raising(c) { return Object.keys(this.s.wond).find((w) => this.s.wond[w].left && this.s.prov[this.s.wond[w].p].o === c); },
  raise(c, w) {
    const p = this.wonderPlace(c);
    if (this.s.wond[w] || !this.hasWonder(w) || WONDERS[w].y > this.year() || !p || this.raising(c) || !this.can(c, WOND_COST)) return false;
    this.pay(c, WOND_COST); this.s.wond[w] = { p, left: WOND_TURNS }; if (!this.hero(c)) this.s.wond[w].by = c; return true;
  },

  /* ---------- Открытия ---------- */
  knows(c, i) { const k = this.s.c[c]; return !!(k.inv && k.inv[i]); },
  invCost(i) { const n = this.invStep(i) + 1; return [15 * n, 0, 0, 40 + 30 * n]; },
  invTime(c, i) { return Math.max(3, 5 + 2 * this.invStep(i) - this.boon(c, 'study') - this.great(c, 'sage') - this.work(c, 'school') + [2, 0, -2][this.law(c, 'school')] - (this.ruler(c, 'wise') ? 2 : 0)); },
  invent(c, i) {
    const x = this.s.c[c];
    if (x.study || !this.invNext(c).includes(i) || !this.can(c, this.invCost(i))) return false;
    this.pay(c, this.invCost(i)); x.study = { k: 'inv:' + i, left: this.invTime(c, i) }; return true;
  },
  studyName(k) { return k.startsWith('inv:') ? INV[k.slice(4)].n : RULES.TECH[k].n; },

  /* ---------- Болезни ---------- */
  sick() { return Object.keys(this.s.prov).filter((p) => this.s.prov[p].ill); },
  shield(p) { const o = this.s.prov[p].o; if (!o) return 1; const C = this.s.c[o]; return (this.law(o, 'trade') === 0 ? 0.6 : 1) * (C.shut > this.s.turn ? 0.25 : 1) * (this.hero(o) ? (this.open('folk') ? [0.4, 0.8, 1][this.s.diff] : 0) : 1) * (1 - Math.min(0.9, this.boon(o, 'heal'))); },
  outbreak(p) { const x = this.s.prov[p]; if (!x || x.ill || x.imm > this.s.turn || (this.hero(x.o) && !this.open('folk'))) return false; x.ill = 4; this.s.plagueAt = this.s.turn; if (this.hero(x.o)) this.note(`Болезнь! ${this.P[p].name}: люди болеют. Поможет карантин в окне «Казна».`, true, p); return true; },
  shutCost() { return [0, 0, 0, 30 + 4 * this.owned(this.s.me).length]; },
  shutBorders() { const me = this.s.me, k = this.s.c[me]; if (k.shut > this.s.turn || !this.can(me, this.shutCost())) return false; this.pay(me, this.shutCost()); k.shut = this.s.turn + 10; return true; },
  plague() {
    const s = this.s, L = this.sick();
    if (!L.length) {
      if (s.turn - (s.plagueAt || 0) < 80 || this.rnd() > 0.012) return;
      /* начинается там, где больше торговли: в портах и на рынках */
      const c = Object.keys(s.prov).filter((p) => s.prov[p].o).sort((a, b) => s.prov[b].b.market - s.prov[a].b.market).slice(0, 12), p = c[this.int(c.length)];
      if (p && this.outbreak(p)) this.note(`Новая болезнь: ${this.P[p].name}. Она может перейти к соседям.`, this.loud(p) ? 2 : false, p);
      return;
    }
    for (const p of L) {
      const x = s.prov[p]; if (!x.ill) continue;
      const w = 1 - 0.7 * Math.min(0.9, x.o ? this.boon(x.o, 'heal') : 0);
      x.pop = +(this.people(p) * (1 - 0.05 * w)).toFixed(1); x.a = x.a.map((v) => Math.floor(v * (1 - 0.06 * w)));
      if (x.o) this.addSt(x.o, -0.8 / Math.sqrt(this.owned(x.o).length));
      const near = this.P[p].adj.slice(); if (x.o) for (const o of this.mates(x.o)) near.push(s.c[o].cap);
      for (const q of near) if (s.prov[q].o && this.rnd() < 0.14 * this.shield(q)) this.outbreak(q);
      if (--x.ill <= 0) { delete x.ill; x.imm = s.turn + 60; }
    }
    if (!this.sick().length && s.sawIll) { s.sawIll = 0; this.note('Болезнь отступила.', 2); } else if (this.sick().some((p) => s.prov[p].o === s.me)) s.sawIll = 1;
  },

  /* ---------- Займы ---------- */
  debt(c) { const L = this.s.c[c].loan || []; return L.length * LOAN.pay; },
  canLoan() { const k = this.s.c[this.s.me]; return (k.loan || []).length < LOAN.max && !(k.nocredit > this.s.turn); },
  borrow() { const me = this.s.me, k = this.s.c[me]; if (!this.canLoan()) return false; k.loan = k.loan || []; k.loan.push(LOAN.turns); this.give(me, 3, LOAN.get); return true; },
  refuse() { const me = this.s.me, k = this.s.c[me]; if (!(k.loan || []).length) return false; k.loan = []; k.nocredit = this.s.turn + 60; this.addSt(me, -10); this.habit(me, 'liar', 1); this.note('Вы отказались платить долги. Тридцать лет никто не даст вам взаймы.', 2); return true; },

  /* ---------- Санкции: несколько стран перестают торговать с одной ---------- */
  banOn(c) { const b = this.s.ban[c]; return b && b.until > this.s.turn ? b : null; },
  banCut(c) { const b = this.banOn(c); return b ? 1 - 0.07 * Math.min(4, b.by.length) : 1; },
  ban(by, c) {
    const s = this.s, near = [...new Set([...this.neighbours(c), ...this.allies(by)])].filter((o) => o !== by && o !== c && !this.bound(o, c) && !this.hero(o));
    const team = [by, ...near.filter((o) => this.like(o, c) < 30 || (this.like(by, o) >= 50 && this.rnd() < 0.7))].slice(0, 5);
    for (const o of team) delete s.trade[this.key(o, c)];
    s.ban[c] = { by: team, until: s.turn + 20 }; s.grudge[this.key(by, c)] = s.turn + 40;
    this.note(`Санкции на 10 лет: ${s.c[c].n}. С ней не торгуют: ${team.map((o) => s.c[o].n).join(', ')}.`, this.hero(c) || this.hero(by)); return team;
  },
  banCost: [0, 0, 0, 30],
  askBan(c) { const me = this.s.me; if (this.banOn(c) || this.bound(me, c) || !this.can(me, this.banCost)) return null; this.pay(me, this.banCost); return this.ban(me, c); },

  /* ---------- Каждый ход ---------- */
  richTurn() {
    const s = this.s;
    this.lives(); this.plague();
    for (const w in s.wond) {
      const x = s.wond[w], o = s.prov[x.p].o; if (!x.left) continue;
      if (!o) { delete s.wond[w]; continue; }
      if (--x.left === 0) { delete x.by; x.by0 = o; this.addSt(o, 8); this.note(`${WONDERS[w].n}: чудо построено. Страна: ${s.c[o].n}.`, this.hero(o) || 2, x.p); }
    }
    for (const c in s.ban) if (s.ban[c].until <= s.turn || !this.owned(c).length) delete s.ban[c];
    for (const c of this.alive()) {
      const k = s.c[c];
      if (k.loan && k.loan.length) { k.loan = k.loan.map((v) => v - 1).filter((v) => v > 0); if (!k.loan.length && this.hero(c)) this.note('Долги выплачены полностью.', 2); }
      if (this.hero(c)) continue;
      if (!k.study && this.rnd() < 0.12) { const L = this.invNext(c); if (L.length) this.invent(c, L[this.int(L.length)]); }
      if (!s.task && this.rnd() < 0.006 && this.can(c, WOND_COST) && !this.foesOf(c).length) { const L = Object.keys(WONDERS).filter((w) => !s.wond[w] && this.hasWonder(w) && WONDERS[w].y <= this.year()); if (L.length) this.raise(c, L[this.int(L.length)]); }
      if (s.turn % 8 === 0 && this.greedy(c) > 2 && !this.banOn(c) && this.rnd() < 0.3) { const n = this.neighbours(c).find((o) => !this.bound(o, c) && !this.hero(o)); if (n) this.ban(n, c); }
    }
    if (s.watch) return;
    /* слишком жадному игроку соседи перестают продавать */
    const me = s.me;
    if (this.open('sly') && !this.banOn(me) && this.greedy(me) >= 2 && this.rnd() < [0.03, 0.06, 0.1][s.diff]) { const n = this.neighbours(me).find((o) => !this.bound(o, me) && !this.atWar(o, me)); if (n) this.ban(n, me); }
  }
});
