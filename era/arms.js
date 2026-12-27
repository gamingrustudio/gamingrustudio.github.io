/* Век за веком: постройки, рода войск, корабли, самолёты и ракеты. Дополняет класс Game.
   У постройки: from — год появления, m — сколько ступеней, y — доход, rec — набор, def — защита, pic — рисунок. */
Object.assign(RULES.BUILD.farm, { pic: 'barn' }); Object.assign(RULES.BUILD.mill, { pic: 'hammer' }); Object.assign(RULES.BUILD.quarry, { pic: 'pick' });
Object.assign(RULES.BUILD.market, { pic: 'coins' }); Object.assign(RULES.BUILD.barracks, { pic: 'barracks', war: 1 }); Object.assign(RULES.BUILD.wall, { pic: 'castle', war: 1 });
Object.assign(RULES.BUILD, {
  well: { n: 'Колодцы', t: 'людей больше, болезни реже', c: [0, 15, 25, 5], from: -6000, m: 2, pic: 'well' },
  port: { n: 'Порт', t: '+5 золота', c: [20, 45, 20, 30], from: -3000, m: 3, y: [0, 0, 0, 5], sea: 1, pic: 'port' },
  tower: { n: 'Сторожевая башня', t: '+10% к защите', c: [10, 25, 20, 15], from: -3000, m: 2, def: 0.1, war: 1, pic: 'tower' },
  smith: { n: 'Кузница', t: '+2 к набору и +2 камня', c: [10, 20, 35, 25], from: -2500, m: 2, rec: 2, y: [0, 0, 2, 0], war: 1, pic: 'smith' },
  dock: { n: 'Верфь', t: 'все корабли дешевле на 10%', c: [20, 80, 20, 40], from: -1200, m: 1, sea: 1, war: 1, pic: 'dock' },
  library: { n: 'Библиотека', t: 'люди спокойнее, +2 золота', c: [20, 30, 40, 40], from: -650, m: 2, y: [0, 0, 0, 2], calm: 0.35, pic: 'library' },
  windmill: { n: 'Ветряная мельница', t: '+5 еды', c: [0, 45, 25, 35], from: 1150, m: 3, y: [5, 0, 0, 0], pic: 'windmill' },
  bank: { n: 'Банк', t: '+6 золота', c: [20, 20, 60, 80], from: 1400, m: 2, y: [0, 0, 0, 6], pic: 'bank' },
  school: { n: 'Школа', t: 'люди спокойнее, +3 золота', c: [30, 40, 40, 60], from: 1760, m: 2, y: [0, 0, 0, 3], calm: 0.4, pic: 'school' },
  factory: { n: 'Завод', t: '+6 дерева и +6 камня', c: [60, 60, 80, 100], from: 1790, m: 3, y: [0, 6, 6, 0], pic: 'plant' },
  rail: { n: 'Железная дорога', t: '+4 золота, войска едут без отдыха', c: [60, 80, 70, 80], from: 1830, m: 1, y: [0, 0, 0, 4], pic: 'rails' },
  station: { n: 'Вокзал', t: '+6 золота, +3 к набору', c: [50, 60, 80, 100], from: 1840, m: 1, y: [0, 0, 0, 6], rec: 3, need: 'rail', pic: 'station' },
  hospital: { n: 'Больница', t: 'людей больше, болезни редки', c: [50, 40, 70, 90], from: 1850, m: 2, pic: 'hospital' },
  oil: { n: 'Нефтяная вышка', t: '+9 золота', c: [50, 50, 60, 130], from: 1865, m: 2, y: [0, 0, 0, 9], land: ['desert', 'tundra', 'swamp'], pic: 'oil' },
  power: { n: 'Электростанция', t: '+3 всех запасов', c: [60, 50, 110, 140], from: 1885, m: 2, y: [3, 3, 3, 3], pic: 'power' },
  airfield: { n: 'Аэродром', t: 'место для 4 самолётов', c: [0, 70, 90, 100], from: 1912, m: 1, war: 1, pic: 'airfield' },
  bunker: { n: 'Бункер', t: '+25% к защите', c: [0, 20, 130, 50], from: 1915, m: 2, def: 0.25, war: 1, pic: 'bunker' },
  airport: { n: 'Аэропорт', t: '+10 золота', c: [80, 80, 130, 180], from: 1925, m: 1, y: [0, 0, 0, 10], pic: 'airport' },
  road: { n: 'Шоссе', t: '+2 всех запасов', c: [60, 30, 100, 100], from: 1930, m: 1, y: [2, 2, 2, 2], pic: 'road' },
  radar: { n: 'Радар', t: 'удары с воздуха вдвое слабее', c: [0, 30, 80, 110], from: 1938, m: 1, war: 1, pic: 'radar' },
  base: { n: 'Военная база', t: '+8 к набору, +15% к защите', c: [0, 90, 150, 120], from: 1945, m: 1, rec: 8, def: 0.15, war: 1, pic: 'base' },
  lab: { n: 'Научный центр', t: '+6 золота, открывает ракеты и атом', c: [80, 60, 130, 220], from: 1945, m: 1, y: [0, 0, 0, 6], pic: 'lab' },
  silo: { n: 'Ракетная база', t: 'место для 2 ракет', c: [0, 60, 200, 180], from: 1955, m: 1, war: 1, pic: 'silo' }
});
const BASE_B = ['farm', 'mill', 'quarry', 'market', 'barracks', 'wall'];

/* роды войск: до какого года, имя, рисунок */
const FOOT = [[900, 'Копейщики', 'hoplite'], [1400, 'Мечники', 'knight'], [1680, 'Пикинёры', 'knight'], [1916, 'Пехота', 'musket'], [1955, 'Пехота', 'soldier'], [1e5, 'Мотопехота', 'soldier']];
const SHOT = [[1480, 'Лучники', 'archer'], [1680, 'Мушкетёры', 'musket'], [1900, 'Пушки', 'cannon'], [1960, 'Артиллерия', 'howitzer'], [1e5, 'Ракетные установки', 'launcher']];
const RIDE = [[-1899, 'Налётчики', 'hoplite'], [-799, 'Колесницы', 'chariot'], [1000, 'Конница', 'hussar'], [1520, 'Рыцари', 'rider'], [1700, 'Конница', 'rider'], [1916, 'Гусары', 'hussar'], [1e5, 'Танки', 'tank']];
const PLANES = [[1935, 'Биплан', 'biplane', 1], [1950, 'Истребитель', 'fighter', 1.4], [1e5, 'Реактивный самолёт', 'jet', 1.9]];
/* корабли: k — вид, p — сила, names — до какого года, имя, рисунок */
const SHIPS = {
  ship: { from: -6000, p: 1, c: [0, 50, 0, 25], t: 'Быстрый и дешёвый', names: [[800, 'Галера', 'galley'], [1500, 'Парусный корабль', 'cog'], [1830, 'Фрегат', 'galleon'], [1900, 'Пароход', 'steamer'], [1e5, 'Эсминец', 'warship']] },
  big: { from: -600, p: 2.5, c: [0, 95, 30, 60], t: 'Сильный в бою и при высадке', names: [[1100, 'Большая галера', 'galley'], [1450, 'Неф', 'cog'], [1860, 'Галеон', 'galleon'], [1906, 'Броненосец', 'ironclad'], [1960, 'Линкор', 'ironclad'], [1e5, 'Ракетный крейсер', 'warship']] },
  sub: { from: 1905, p: 2, c: [0, 40, 60, 75], t: 'Легко перекрывает врагу торговлю', names: [[1e5, 'Подводная лодка', 'sub']] },
  car: { from: 1922, p: 5, c: [0, 120, 160, 190], t: 'Самый сильный. Несёт 2 самолёта', names: [[1e5, 'Авианосец', 'carrier']] }
};
const atAge = (L, y) => L.find((x) => y < x[0]) || L[L.length - 1];
const AIR_COST = [0, 25, 25, 50], ROCK_COST = [0, 30, 60, 90], ATOM_COST = [0, 100, 150, 400], ATOM_TURNS = 12, MAX_ATOM = 3;

{
  const P = Game.prototype, old = { yieldOf: P.yieldOf, build: P.build, recruitMax: P.recruitMax, defenceMul: P.defenceMul, move: P.move, capture: P.capture, unrest: P.unrest, room: P.room, shield: P.shield, upkeep: P.upkeep, think: P.think, serve: P.serve, courtTurn: P.courtTurn, create: P.setAge, like: P.like, landing: P.landing };
  Object.assign(P, {
    /* ---------- Постройки ---------- */
    lvl(p, k) { return this.s.prov[p].b[k] || 0; },
    maxOf(k) { return RULES.BUILD[k].m || RULES.MAX_LVL; },
    /* почему здесь нельзя: null — можно, 'рано' — ещё не придумали */
    buildNo(p, k) {
      const B = RULES.BUILD[k];
      if (B.from && this.year() < B.from) return 'рано';
      if (B.sea && !this.isShore(p)) return 'нужен берег моря';
      if (B.land && !B.land.includes(this.P[p].land)) return 'нет нефти';
      if (B.need && !this.lvl(p, B.need)) return `сначала ${RULES.BUILD[B.need].n.toLowerCase()}`;
      return null;
    },
    isShore(p) { this.seaPair('', ''); return this.shore.has(p); },
    /* что уже можно строить в этом году */
    buildKeys() { const y = this.year(); return Object.keys(RULES.BUILD).filter((k) => !(RULES.BUILD[k].from > y)); },
    nextBuild() { const y = this.year(); return Object.keys(RULES.BUILD).filter((k) => RULES.BUILD[k].from > y).sort((a, b) => RULES.BUILD[a].from - RULES.BUILD[b].from).slice(0, 2); },
    buildCost(p, k) {
      const x = this.s.prov[p], m = RULES.STEP[x.b[k] || 0] * (x.o && this.s.c[x.o].tr === 'b' ? 0.8 : 1) * (x.o && this.ruler(x.o, 'build') ? 0.9 : 1) * (x.o ? 1 - 0.05 * Math.min(5, this.great(x.o, 'arch')) : 1);
      return RULES.BUILD[k].c.map((v) => Math.round(v * m));
    },
    build(p, k) {
      const x = this.s.prov[p]; if (x.q || (x.b[k] || 0) >= this.maxOf(k) || this.buildNo(p, k)) return false;
      const c = this.buildCost(p, k); if (!this.can(x.o, c)) return false;
      this.pay(x.o, c); x.b[k] = x.b[k] || 0; x.q = { k, left: x.b[k] + (RULES.BUILD[k].from >= 1800 ? 3 : 1) }; return true;
    },
    yieldOf(p) {
      const x = this.s.prov[p], y = old.yieldOf.call(this, p); let add = null;
      for (const k in x.b) { const B = RULES.BUILD[k]; if (B.y && x.b[k]) { add = add || [0, 0, 0, 0]; for (let i = 0; i < 4; i++) add[i] += B.y[i] * x.b[k]; } }
      if (add) { const h = x.f > this.s.turn ? 0.5 : 1; for (let i = 0; i < 4; i++) y[i] += Math.round(add[i] * h); }
      if (x.rad > this.s.turn) for (let i = 0; i < 4; i++) y[i] = Math.floor(y[i] * 0.3);
      return y;
    },
    sumOf(p, key) { const b = this.s.prov[p].b; let n = 0; for (const k in b) if (b[k] && RULES.BUILD[k][key]) n += RULES.BUILD[k][key] * b[k]; return n; },
    recruitMax(p) { const x = this.s.prov[p]; if (x.rad > this.s.turn) return 0; return Math.max(0, old.recruitMax.call(this, p) + (x.r > 50 ? 0 : this.sumOf(p, 'rec'))); },
    defenceMul(p, breach) { return old.defenceMul.call(this, p, breach) * (1 + this.sumOf(p, 'def')); },
    unrest(p) { return old.unrest.call(this, p) - this.sumOf(p, 'calm'); },
    room(p) { return old.room.call(this, p) * (1 + 0.08 * this.lvl(p, 'well') + 0.12 * this.lvl(p, 'hospital')); },
    shield(p) { return old.shield.call(this, p) * Math.max(0.2, 1 - 0.12 * this.lvl(p, 'well') - 0.3 * this.lvl(p, 'hospital')); },
    /* железная дорога: между своими землями с рельсами войска не тратят ход на отдых */
    move(from, to, army) {
      const B = this.s.prov[to], own = B.o === this.s.prov[from].o, r = old.move.call(this, from, to, army);
      if (r && r.moved && own && this.lvl(from, 'rail') && this.lvl(to, 'rail')) { army.forEach((v, i) => { B.t[i] -= v; B.a[i] += v; }); r.rail = 1; }
      return r;
    },
    capture(p, c, army) { const b = this.s.prov[p].b; for (const k of ['tower', 'bunker', 'silo', 'airfield']) if (b[k]) b[k] = 0; old.capture.call(this, p, c, army); this.own = null; },
    upkeep(c) { const C = this.court(c); return old.upkeep.call(this, c) + ((C.big || 0) * 1.6 + (C.sub || 0) * 1.6 + (C.car || 0) * 4 + (C.air || 0) * 1.2 + (C.rock || 0) * 1.5 + (C.atom || 0) * 4); },

    /* ---------- Роды войск ---------- */
    unitKinds() {
      const y = this.year(), k = this.s.c[this.s.me], m = this.regOf(k ? k.cap : this.map.provinces[0].id), wild = m === 'oc' || ((m === 'na' || m === 'sa') && y < 1520);
      const f = atAge(FOOT, y).slice(1), s = atAge(SHOT, y).slice(1); let r = atAge(RIDE, y).slice(1);
      if (wild && y < 1860) return [y < 1600 ? ['Копейщики', 'hoplite'] : f, m === 'oc' && y < 1600 ? ['Метатели', 'archer'] : y < 1600 ? ['Лучники', 'archer'] : s, ['Налётчики', 'hoplite']];
      if (r[0] === 'Рыцари' && m !== 'eu') r = ['Конница', 'rider'];
      if (r[0] === 'Гусары' && m !== 'eu') r = ['Конница', 'hussar'];
      if (f[0] === 'Мечники' && m === 'as') f[0] = 'Копейщики';
      return [f, s, r];
    },
    unitNames() { return this.unitKinds().map((x) => x[0]); },

    /* ---------- Флот по видам ---------- */
    shipKind(k) { return atAge(SHIPS[k].names, this.year()).slice(1); },
    shipsOf(c) { const C = this.s.c[c].court || {}; return Object.keys(SHIPS).map((k) => [k, C[k] || 0]); },
    ships(c) { return this.shipsOf(c).reduce((n, x) => n + x[1], 0); },
    docks(c) { return this.owned(c).reduce((n, p) => n + this.lvl(p, 'dock'), 0); },
    shipCost(c, k) { const m = 1 - 0.1 * Math.min(3, this.docks(c)); return SHIPS[k].c.map((v) => Math.round(v * m)); },
    buyShip(c, k) {
      k = k || 'ship'; const C = this.court(c), cost = this.shipCost(c, k);
      if (this.ships(c) >= MAX_SHIP || SHIPS[k].from > this.year() || !this.coast(c) || !this.can(c, cost)) return false;
      this.pay(c, cost); C[k] = (C[k] || 0) + 1; return true;
    },
    fleet(c) { let n = 0; for (const [k, v] of this.shipsOf(c)) n += v * SHIPS[k].p; return n ? n + this.boon(c, 'ship') : 0; },
    /* подводные лодки перекрывают торговлю даже более сильному флоту */
    blockade(c) { if (!this.coast(c)) return null; const n = this.fleet(c); return this.foesOf(c).find((o) => { const C = this.s.c[o].court || {}; return (this.ships(o) >= 3 && this.fleet(o) > n * 1.5) || ((C.sub || 0) >= 3 && this.fleet(o) > n * 0.8); }) || null; },

    /* ---------- Самолёты ---------- */
    airAge() { return this.year() >= 1912; },
    planeKind() { return atAge(PLANES, this.year()).slice(1); },
    air(c) { const C = this.s.c[c].court; return (C && C.air) || 0; },
    airMax(c) { const C = this.court(c); return Math.min(16, 4 * this.owned(c).reduce((n, p) => n + this.lvl(p, 'airfield'), 0) + 2 * (C.car || 0)); },
    airReady(c) { const C = this.court(c); return Math.min(this.air(c), this.airMax(c)) - (C.airAt === this.s.turn ? C.airOut : 0); },
    buyPlane(c) { const C = this.court(c); if (!this.airAge() || this.air(c) >= this.airMax(c) || !this.can(c, AIR_COST)) return false; this.pay(c, AIR_COST); C.air = (C.air || 0) + 1; return true; },
    /* сколько земель от нашей границы до цели; дальше R не считаем */
    reach(c, p, R) {
      let L = [p]; const seen = new Set(L);
      for (let d = 1; d <= R; d++) { const N = []; for (const a of L) for (const q of this.P[a].adj) if (!seen.has(q)) { if (this.s.prov[q].o === c) return d; seen.add(q); N.push(q); } L = N; }
      return 99;
    },
    airRange() { return [2, 3, 5][PLANES.findIndex((x) => this.year() < x[0])]; },
    canAir(c, p) { const o = this.s.prov[p].o; return !!o && this.atWar(c, o) && this.airReady(c) > 0 && this.reach(c, p, this.airRange()) < 99; },
    /* удар: до трёх самолётов, часть могут сбить */
    airStrike(c, p) {
      if (!this.canAir(c, p)) return null;
      const C = this.court(c), x = this.s.prov[p], o = x.o, n = Math.min(3, this.airReady(c)), D = this.court(o), foe = Math.min(this.air(o), this.airMax(o)), rad = this.lvl(p, 'radar');
      if (C.airAt !== this.s.turn) { C.airAt = this.s.turn; C.airOut = 0; } C.airOut += n;
      const risk = 0.07 + 0.22 * Math.min(1, foe / (n * 2)) + 0.12 * rad; let lost = 0, down = 0;
      for (let i = 0; i < n; i++) { if (this.rnd() < risk) lost++; if (foe && this.rnd() < 0.16) down++; }
      down = Math.min(down, foe); C.air -= lost; C.airOut = Math.max(0, C.airOut - lost); D.air = (D.air || 0) - down;
      const out = this.shell(p, 0.075 * (n - lost) * this.planeKind()[2] * (rad ? 0.5 : 1) * (this.lvl(p, 'bunker') ? 0.65 : 1), n - lost > 0 && this.rnd() < 0.35 ? 1 : 0);
      return { ...out, n, lost, down, o };
    },
    /* урон с воздуха: доля войск и сколько построек задело */
    shell(p, part, hits) {
      const x = this.s.prov[p], before = this.sum(this.troops(p)), cut = (a) => a.map((v) => { const k = v * (1 - Math.min(0.9, part)); return Math.floor(k) + (this.rnd() < k % 1 ? 1 : 0); });
      x.a = cut(x.a); x.t = cut(x.t); const hurt = [];
      for (let i = 0; i < hits; i++) { const L = Object.keys(x.b).filter((k) => x.b[k] > 0); if (!L.length) break; const k = L[this.int(L.length)]; x.b[k]--; hurt.push(RULES.BUILD[k].n.toLowerCase()); }
      return { killed: before - this.sum(this.troops(p)), hurt };
    },

    /* ---------- Ракеты ---------- */
    rockMax(c) { return Math.min(8, 2 * this.owned(c).reduce((n, p) => n + this.lvl(p, 'silo'), 0)); },
    rocks(c) { const C = this.s.c[c].court; return (C && C.rock) || 0; },
    buyRock(c) { const C = this.court(c); if (this.year() < 1955 || this.rocks(c) >= this.rockMax(c) || !this.can(c, ROCK_COST)) return false; this.pay(c, ROCK_COST); C.rock = (C.rock || 0) + 1; return true; },
    canRock(c, p) { const o = this.s.prov[p].o; return !!o && this.atWar(c, o) && this.rocks(c) > 0; },
    rocket(c, p) {
      if (!this.canRock(c, p)) return null; const o = this.s.prov[p].o; this.court(c).rock--;
      if (this.lvl(p, 'radar') && this.rnd() < 0.45) return { o, shot: 1, killed: 0, hurt: [] };
      return { o, ...this.shell(p, 0.32 * (this.lvl(p, 'bunker') ? 0.6 : 1), 2) };
    },

    /* ---------- Ядерное оружие: очень дорогое, и после удара проигрывают все ---------- */
    atoms(c) { const C = this.s.c[c].court; return (C && C.atom) || 0; },
    atomNo(c) {
      const C = this.court(c); if (this.year() < 1945) return 'рано'; if (C.prog) return `ещё ${turns(C.prog)}`;
      if (!this.owned(c).some((p) => this.lvl(p, 'lab'))) return 'нужен научный центр'; if (this.year() >= 1955 && !this.owned(c).some((p) => this.lvl(p, 'silo'))) return 'нужна ракетная база';
      return this.atoms(c) >= MAX_ATOM ? 'больше нельзя' : null;
    },
    atomStart(c) { if (this.atomNo(c) || !this.can(c, ATOM_COST)) return false; this.pay(c, ATOM_COST); this.court(c).prog = ATOM_TURNS; return true; },
    canAtom(c, p) { const o = this.s.prov[p].o; return !!o && this.atWar(c, o) && this.atoms(c) > 0; },
    atomHit(c, p) {
      if (!this.canAtom(c, p)) return null; const s = this.s, x = s.prov[p], o = x.o; this.court(c).atom--;
      const out = this.shell(p, 0.9, 0); for (const k in x.b) x.b[k] = 0; x.q = null; x.pop = Math.max(1, +(this.people(p) * 0.3).toFixed(1)); x.rad = s.turn + 40;
      this.addSt(c, -30); this.addSt(o, -12); s.sin = s.sin || {}; s.sin[c] = s.turn + 80;
      for (const a of this.allies(c)) { delete s.ally[this.key(c, a)]; } for (const b of this.alive()) if (b !== c) delete s.trade[this.key(c, b)];
      const by = this.alive().filter((b) => b !== c && b !== o && !this.hero(b) && this.owned(b).length > 1).sort((a, b) => this.power(b) - this.power(a)).slice(0, 6); s.ban[c] = { by, until: s.turn + 40 };
      s.blocs = this.blocs().map((b) => { if (!b.m.includes(c)) return b; const m = b.m.filter((q) => q !== c); return { ...b, m, l: b.l === c ? m[0] : b.l }; }).filter((b) => b.m.length > 1);
      this.note(`${s.c[c].n} применила ядерное оружие: ${this.P[p].name}. Мир в ужасе: союзы и торговля разорваны.`, true, p);
      return { o, ...out };
    },
    /* ответный удар: у кого есть чем, тот отвечает */
    atomBack(from, to) {
      if (!this.atoms(from) || !this.owned(to).length || !this.atWar(from, to)) return null;
      const L = this.owned(to).filter((p) => p !== this.s.c[to].cap).sort((a, b) => this.people(b) - this.people(a)), p = L[0]; return p ? { p, r: this.atomHit(from, p) } : null;
    },
    /* ядерного соседа боятся; того, кто ударил первым, не любит никто */
    like(a, b) { const s = this.s.sin; let n = old.like.call(this, a, b); if (s) for (const c of [a, b]) if (s[c] > this.s.turn) n -= 40; return Math.max(0, n); },

    /* ---------- Каждый ход ---------- */
    armsTurn() {
      const s = this.s, y = this.year();
      for (const c of this.alive()) {
        const C = this.court(c), mine = this.hero(c);
        if (C.prog && --C.prog === 0) { C.atom = (C.atom || 0) + 1; if (mine) this.note('Ядерная программа завершена. Лучше, чтобы это оружие никогда не пригодилось.', true); }
        if (this.air(c) > this.airMax(c)) { C.air = Math.max(this.airMax(c), C.air - 1); }
        if (C.rock > this.rockMax(c)) C.rock = this.rockMax(c);
        if (mine || !this.owned(c).length) continue;
        const war = this.foesOf(c), k = s.c[c];
        if (y >= 1912 && this.air(c) < this.airMax(c) && this.rnd() < (war.length ? 0.3 : 0.08) && k.res[3] > 90) this.buyPlane(c);
        if (y >= 1955 && this.rocks(c) < this.rockMax(c) && this.rnd() < 0.05 && k.res[3] > 160) this.buyRock(c);
        if (y >= -600 && this.rnd() < 0.015 && k.res[1] > 190 && k.res[3] > 130 && this.coast(c) && this.ships(c) < Math.min(MAX_SHIP, 1 + this.size(c) * 0.7)) { const L = Object.keys(SHIPS).filter((x) => SHIPS[x].from <= y); this.buyShip(c, L[this.int(L.length)]); }
        if (!war.length) continue;
        /* самолёты бьют по самому сильному отряду врага у границы */
        if (this.airReady(c) >= 2 && this.rnd() < 0.4) this.aiStrike(c, 'air'); else if (this.rocks(c) && this.rnd() < 0.12) this.aiStrike(c, 'rock');
      }
      if (s.sin) for (const c in s.sin) if (s.sin[c] <= s.turn) delete s.sin[c];
    },
    aiStrike(c, how) {
      const T = [...new Set(this.owned(c).flatMap((p) => this.P[p].adj))].filter((q) => { const o = this.s.prov[q].o; return o && o !== c && this.atWar(c, o); }).sort((a, b) => this.sum(this.troops(b)) - this.sum(this.troops(a)))[0];
      if (!T) return; const r = how === 'air' ? this.airStrike(c, T) : this.rocket(c, T); if (!r || !this.hero(r.o)) return;
      this.note(`${how === 'air' ? 'Удар с воздуха' : 'Ракетный удар'}! ${this.P[T].name}. Враг: ${this.s.c[c].n}. ${r.shot ? 'Ракету сбили благодаря радару.' : `Потеряно: ${units(r.killed)}${r.hurt.length ? `, разрушено: ${r.hurt.join(', ')}` : ''}.`}`, true, T);
    },
    courtTurn() { old.courtTurn.call(this); this.armsTurn(); },
    /* компьютер строит и новое, не только шесть старых зданий */
    think(c) {
      old.think.call(this, c); if (this.rnd() > 0.4) return; const L = this.owned(c).filter((p) => !this.s.prov[p].q); if (!L.length) return;
      const p = L[this.int(L.length)], K = this.buildKeys().filter((k) => !BASE_B.includes(k) && this.lvl(p, k) < this.maxOf(k) && !this.buildNo(p, k)); if (K.length && this.s.c[c].res[3] > 110) this.build(p, K[this.int(K.length)]);
    },
    serve() {
      old.serve.call(this); if (!this.auto('gold')) return; const k = this.s.c[this.s.me]; let n = 0;
      for (const p of this.owned(this.s.me)) { if (n >= 2) break; if (this.s.prov[p].q) continue; const w = this.buildKeys().find((b) => RULES.BUILD[b].y && !BASE_B.includes(b) && this.lvl(p, b) < this.maxOf(b) && !this.buildNo(p, b) && this.buildCost(p, b).every((v, i) => k.res[i] - v >= 90)); if (w && this.build(p, w)) n++; }
    },
    /* к началу поздних лет страны уже что-то построили */
    setAge() { old.create.call(this); this.oldBuild(); },
    oldBuild() {
      const s = this.s, y = s.start; if (y < 1100 || s.list) return;
      const K = Object.keys(RULES.BUILD).filter((k) => RULES.BUILD[k].from > 1000 && RULES.BUILD[k].from <= y - 25 && k !== 'silo');
      for (const c of this.alive()) {
        const L = this.owned(c), cap = s.c[c].cap, rich = Math.min(1, 0.35 + L.length / 14);
        for (const p of L) for (const k of K) if (!this.buildNo(p, k) && this.rnd() < (p === cap ? 0.75 : 0.22) * rich) s.prov[p].b[k] = 1;
        if (y >= 1850 && this.coast(c)) { const C = this.court(c); C.ship = Math.round(4 * rich * this.rnd()); C.big = Math.round(3 * rich * this.rnd()); if (y > 1920) C.sub = Math.round(2 * rich * this.rnd()); }
        if (y > 1930) { if (L.length > 2) s.prov[cap].b.airfield = 1; this.court(c).air = Math.min(this.airMax(c), Math.round(5 * rich)); }
      }
      /* у кого ядерное оружие было на самом деле: 1949, 1991 и 2026 годы */
      const N = y >= 2006 ? 'us ru cn fr gb in pk kp il' : y >= 1991 ? 'us ru cn fr gb' : y >= 1949 ? 'usa ussr' : '';
      for (const c of N.split(' ')) if (s.c[c]) { const C = this.court(c), p = s.c[c].cap; C.atom = 1; s.prov[p].b.lab = 1; if (y >= 1991) { s.prov[p].b.silo = 1; C.rock = 2; if ('us ru'.includes(c)) C.atom = 2; } if ('us usa'.includes(c)) C.car = 2; }
    }
  });
}
