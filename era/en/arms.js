/* English version of arms.js. Built by a script: edit the Russian file instead. */
Object.assign(RULES.BUILD.farm, { pic: 'barn' }); Object.assign(RULES.BUILD.mill, { pic: 'hammer' }); Object.assign(RULES.BUILD.quarry, { pic: 'pick' });
Object.assign(RULES.BUILD.market, { pic: 'coins' }); Object.assign(RULES.BUILD.barracks, { pic: 'barracks', war: 1 }); Object.assign(RULES.BUILD.wall, { pic: 'castle', war: 1 });
Object.assign(RULES.BUILD, {
  well: { n: "Wells", t: "more people, fewer diseases", c: [0, 15, 25, 5], from: -6000, m: 2, pic: 'well' },
  port: { n: "Port", t: "+5 gold", c: [20, 45, 20, 30], from: -3000, m: 3, y: [0, 0, 0, 5], sea: 1, pic: 'port' },
  tower: { n: "Watchtower", t: "+10% defence", c: [10, 25, 20, 15], from: -3000, m: 2, def: 0.1, war: 1, pic: 'tower' },
  smith: { n: "Smithy", t: "+2 recruits and +2 stone", c: [10, 20, 35, 25], from: -2500, m: 2, rec: 2, y: [0, 0, 2, 0], war: 1, pic: 'smith' },
  dock: { n: "Shipyard", t: "all ships 10% cheaper", c: [20, 80, 20, 40], from: -1200, m: 1, sea: 1, war: 1, pic: 'dock' },
  library: { n: "Library", t: "people are calmer, +2 gold", c: [20, 30, 40, 40], from: -650, m: 2, y: [0, 0, 0, 2], calm: 0.35, pic: 'library' },
  windmill: { n: "Windmill", t: "+5 food", c: [0, 45, 25, 35], from: 1150, m: 3, y: [5, 0, 0, 0], pic: 'windmill' },
  bank: { n: "Bank", t: "+6 gold", c: [20, 20, 60, 80], from: 1400, m: 2, y: [0, 0, 0, 6], pic: 'bank' },
  school: { n: "School", t: "people are calmer, +3 gold", c: [30, 40, 40, 60], from: 1760, m: 2, y: [0, 0, 0, 3], calm: 0.4, pic: 'school' },
  factory: { n: "Factory", t: "+6 wood and +6 stone", c: [60, 60, 80, 100], from: 1790, m: 3, y: [0, 6, 6, 0], pic: 'plant' },
  rail: { n: "Railway", t: "+4 gold, troops travel without rest", c: [60, 80, 70, 80], from: 1830, m: 1, y: [0, 0, 0, 4], pic: 'rails' },
  station: { n: "Railway station", t: "+6 gold, +3 recruits", c: [50, 60, 80, 100], from: 1840, m: 1, y: [0, 0, 0, 6], rec: 3, need: 'rail', pic: 'station' },
  hospital: { n: "Hospital", t: "more people, diseases are rare", c: [50, 40, 70, 90], from: 1850, m: 2, pic: 'hospital' },
  oil: { n: "Oil rig", t: "+9 gold", c: [50, 50, 60, 130], from: 1865, m: 2, y: [0, 0, 0, 9], land: ['desert', 'tundra', 'swamp'], pic: 'oil' },
  power: { n: "Power plant", t: "+3 of every resource", c: [60, 50, 110, 140], from: 1885, m: 2, y: [3, 3, 3, 3], pic: 'power' },
  airfield: { n: "Airfield", t: "room for 4 aircraft", c: [0, 70, 90, 100], from: 1912, m: 1, war: 1, pic: 'airfield' },
  bunker: { n: "Bunker", t: "+25% defence", c: [0, 20, 130, 50], from: 1915, m: 2, def: 0.25, war: 1, pic: 'bunker' },
  airport: { n: "Airport", t: "+10 gold", c: [80, 80, 130, 180], from: 1925, m: 1, y: [0, 0, 0, 10], pic: 'airport' },
  road: { n: "Highway", t: "+2 of every resource", c: [60, 30, 100, 100], from: 1930, m: 1, y: [2, 2, 2, 2], pic: 'road' },
  radar: { n: "Radar", t: "air strikes are half as strong", c: [0, 30, 80, 110], from: 1938, m: 1, war: 1, pic: 'radar' },
  base: { n: "Military base", t: "+8 recruits, +15% defence", c: [0, 90, 150, 120], from: 1945, m: 1, rec: 8, def: 0.15, war: 1, pic: 'base' },
  lab: { n: "Research centre", t: "+6 gold, unlocks missiles and the atom", c: [80, 60, 130, 220], from: 1945, m: 1, y: [0, 0, 0, 6], pic: 'lab' },
  silo: { n: "Missile base", t: "room for 2 missiles", c: [0, 60, 200, 180], from: 1955, m: 1, war: 1, pic: 'silo' }
});
const BASE_B = ['farm', 'mill', 'quarry', 'market', 'barracks', 'wall'];
const FOOT = [[900, "Spearmen", 'hoplite'], [1400, "Swordsmen", 'knight'], [1680, "Pikemen", 'knight'], [1916, "Infantry", 'musket'], [1955, "Infantry", 'soldier'], [1e5, "Motorised infantry", 'soldier']];
const SHOT = [[1480, "Archers", 'archer'], [1680, "Musketeers", 'musket'], [1900, "Cannons", 'cannon'], [1960, "Artillery", 'howitzer'], [1e5, "Rocket launchers", 'launcher']];
const RIDE = [[-1899, "Raiders", 'hoplite'], [-799, "Chariots", 'chariot'], [1000, "Cavalry", 'hussar'], [1520, "Knights", 'rider'], [1700, "Cavalry", 'rider'], [1916, "Hussars", 'hussar'], [1e5, "Tanks", 'tank']];
const PLANES = [[1935, "Biplane", 'biplane', 1], [1950, "Fighter", 'fighter', 1.4], [1e5, "Jet", 'jet', 1.9]];
const SHIPS = {
  ship: { from: -6000, p: 1, c: [0, 50, 0, 25], t: "Fast and cheap", names: [[800, "Galley", 'galley'], [1500, "Sailing ship", 'cog'], [1830, "Frigate", 'galleon'], [1900, "Steamship", 'steamer'], [1e5, "Destroyer", 'warship']] },
  big: { from: -600, p: 2.5, c: [0, 95, 30, 60], t: "Strong in battle and when landing", names: [[1100, "Great galley", 'galley'], [1450, "Cog", 'cog'], [1860, "Galleon", 'galleon'], [1906, "Ironclad", 'ironclad'], [1960, "Battleship", 'ironclad'], [1e5, "Missile cruiser", 'warship']] },
  sub: { from: 1905, p: 2, c: [0, 40, 60, 75], t: "Good at blocking enemy trade", names: [[1e5, "Submarine", 'sub']] },
  car: { from: 1922, p: 5, c: [0, 120, 160, 190], t: "The strongest. Carries 2 aircraft", names: [[1e5, "Aircraft carrier", 'carrier']] }
};
const atAge = (L, y) => L.find((x) => y < x[0]) || L[L.length - 1];
const AIR_COST = [0, 25, 25, 50], ROCK_COST = [0, 30, 60, 90], ATOM_COST = [0, 100, 150, 400], ATOM_TURNS = 12, MAX_ATOM = 3;
{
  const P = Game.prototype, old = { yieldOf: P.yieldOf, build: P.build, recruitMax: P.recruitMax, defenceMul: P.defenceMul, move: P.move, capture: P.capture, unrest: P.unrest, room: P.room, shield: P.shield, upkeep: P.upkeep, think: P.think, serve: P.serve, courtTurn: P.courtTurn, create: P.setAge, like: P.like, landing: P.landing };
  Object.assign(P, {
    lvl(p, k) { return this.s.prov[p].b[k] || 0; },
    maxOf(k) { return RULES.BUILD[k].m || RULES.MAX_LVL; },
    buildNo(p, k) {
      const B = RULES.BUILD[k];
      if (B.from && this.year() < B.from) return "too early";
      if (B.sea && !this.isShore(p)) return "needs a sea coast";
      if (B.land && !B.land.includes(this.P[p].land)) return "no oil";
      if (B.need && !this.lvl(p, B.need)) return `first ${RULES.BUILD[B.need].n.replace(/^[A-Z](?=[a-z\- ])/, (z) => z.toLowerCase())}`;
      return null;
    },
    isShore(p) { this.seaPair('', ''); return this.shore.has(p); },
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
    move(from, to, army) {
      const B = this.s.prov[to], own = B.o === this.s.prov[from].o, r = old.move.call(this, from, to, army);
      if (r && r.moved && own && this.lvl(from, 'rail') && this.lvl(to, 'rail')) { army.forEach((v, i) => { B.t[i] -= v; B.a[i] += v; }); r.rail = 1; }
      return r;
    },
    capture(p, c, army) { const b = this.s.prov[p].b; for (const k of ['tower', 'bunker', 'silo', 'airfield']) if (b[k]) b[k] = 0; old.capture.call(this, p, c, army); this.own = null; },
    upkeep(c) { const C = this.court(c); return old.upkeep.call(this, c) + ((C.big || 0) * 1.6 + (C.sub || 0) * 1.6 + (C.car || 0) * 4 + (C.air || 0) * 1.2 + (C.rock || 0) * 1.5 + (C.atom || 0) * 4); },
    unitKinds() {
      const y = this.year(), k = this.s.c[this.s.me], m = this.regOf(k ? k.cap : this.map.provinces[0].id), wild = m === 'oc' || ((m === 'na' || m === 'sa') && y < 1520);
      const f = atAge(FOOT, y).slice(1), s = atAge(SHOT, y).slice(1); let r = atAge(RIDE, y).slice(1);
      if (wild && y < 1860) return [y < 1600 ? ["Spearmen", 'hoplite'] : f, m === 'oc' && y < 1600 ? ["Slingers", 'archer'] : y < 1600 ? ["Archers", 'archer'] : s, ["Raiders", 'hoplite']];
      if (r[0] === "Knights" && m !== 'eu') r = ["Cavalry", 'rider'];
      if (r[0] === "Hussars" && m !== 'eu') r = ["Cavalry", 'hussar'];
      if (f[0] === "Swordsmen" && m === 'as') f[0] = "Spearmen";
      return [f, s, r];
    },
    unitNames() { return this.unitKinds().map((x) => x[0]); },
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
    blockade(c) { if (!this.coast(c)) return null; const n = this.fleet(c); return this.foesOf(c).find((o) => { const C = this.s.c[o].court || {}; return (this.ships(o) >= 3 && this.fleet(o) > n * 1.5) || ((C.sub || 0) >= 3 && this.fleet(o) > n * 0.8); }) || null; },
    airAge() { return this.year() >= 1912; },
    planeKind() { return atAge(PLANES, this.year()).slice(1); },
    air(c) { const C = this.s.c[c].court; return (C && C.air) || 0; },
    airMax(c) { const C = this.court(c); return Math.min(16, 4 * this.owned(c).reduce((n, p) => n + this.lvl(p, 'airfield'), 0) + 2 * (C.car || 0)); },
    airReady(c) { const C = this.court(c); return Math.min(this.air(c), this.airMax(c)) - (C.airAt === this.s.turn ? C.airOut : 0); },
    buyPlane(c) { const C = this.court(c); if (!this.airAge() || this.air(c) >= this.airMax(c) || !this.can(c, AIR_COST)) return false; this.pay(c, AIR_COST); C.air = (C.air || 0) + 1; return true; },
    reach(c, p, R) {
      let L = [p]; const seen = new Set(L);
      for (let d = 1; d <= R; d++) { const N = []; for (const a of L) for (const q of this.P[a].adj) if (!seen.has(q)) { if (this.s.prov[q].o === c) return d; seen.add(q); N.push(q); } L = N; }
      return 99;
    },
    airRange() { return [2, 3, 5][PLANES.findIndex((x) => this.year() < x[0])]; },
    canAir(c, p) { const o = this.s.prov[p].o; return !!o && this.atWar(c, o) && this.airReady(c) > 0 && this.reach(c, p, this.airRange()) < 99; },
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
    shell(p, part, hits) {
      const x = this.s.prov[p], before = this.sum(this.troops(p)), cut = (a) => a.map((v) => { const k = v * (1 - Math.min(0.9, part)); return Math.floor(k) + (this.rnd() < k % 1 ? 1 : 0); });
      x.a = cut(x.a); x.t = cut(x.t); const hurt = [];
      for (let i = 0; i < hits; i++) { const L = Object.keys(x.b).filter((k) => x.b[k] > 0); if (!L.length) break; const k = L[this.int(L.length)]; x.b[k]--; hurt.push(RULES.BUILD[k].n.replace(/^[A-Z](?=[a-z\- ])/, (z) => z.toLowerCase())); }
      return { killed: before - this.sum(this.troops(p)), hurt };
    },
    rockMax(c) { return Math.min(8, 2 * this.owned(c).reduce((n, p) => n + this.lvl(p, 'silo'), 0)); },
    rocks(c) { const C = this.s.c[c].court; return (C && C.rock) || 0; },
    buyRock(c) { const C = this.court(c); if (this.year() < 1955 || this.rocks(c) >= this.rockMax(c) || !this.can(c, ROCK_COST)) return false; this.pay(c, ROCK_COST); C.rock = (C.rock || 0) + 1; return true; },
    canRock(c, p) { const o = this.s.prov[p].o; return !!o && this.atWar(c, o) && this.rocks(c) > 0; },
    rocket(c, p) {
      if (!this.canRock(c, p)) return null; const o = this.s.prov[p].o; this.court(c).rock--;
      if (this.lvl(p, 'radar') && this.rnd() < 0.45) return { o, shot: 1, killed: 0, hurt: [] };
      return { o, ...this.shell(p, 0.32 * (this.lvl(p, 'bunker') ? 0.6 : 1), 2) };
    },
    atoms(c) { const C = this.s.c[c].court; return (C && C.atom) || 0; },
    atomNo(c) {
      const C = this.court(c); if (this.year() < 1945) return "too early"; if (C.prog) return `${turns(C.prog)} left`;
      if (!this.owned(c).some((p) => this.lvl(p, 'lab'))) return "needs a research centre"; if (this.year() >= 1955 && !this.owned(c).some((p) => this.lvl(p, 'silo'))) return "needs a missile base";
      return this.atoms(c) >= MAX_ATOM ? "no more allowed" : null;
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
      this.note(`${s.c[c].n} used a nuclear weapon: ${this.P[p].name}. The world is horrified: alliances and trade are broken.`, true, p);
      return { o, ...out };
    },
    atomBack(from, to) {
      if (!this.atoms(from) || !this.owned(to).length || !this.atWar(from, to)) return null;
      const L = this.owned(to).filter((p) => p !== this.s.c[to].cap).sort((a, b) => this.people(b) - this.people(a)), p = L[0]; return p ? { p, r: this.atomHit(from, p) } : null;
    },
    like(a, b) { const s = this.s.sin; let n = old.like.call(this, a, b); if (s) for (const c of [a, b]) if (s[c] > this.s.turn) n -= 40; return Math.max(0, n); },
    armsTurn() {
      const s = this.s, y = this.year();
      for (const c of this.alive()) {
        const C = this.court(c), mine = this.hero(c);
        if (C.prog && --C.prog === 0) { C.atom = (C.atom || 0) + 1; if (mine) this.note("The nuclear programme is complete. It is better if this weapon is never needed.", true); }
        if (this.air(c) > this.airMax(c)) { C.air = Math.max(this.airMax(c), C.air - 1); }
        if (C.rock > this.rockMax(c)) C.rock = this.rockMax(c);
        if (mine || !this.owned(c).length) continue;
        const war = this.foesOf(c), k = s.c[c];
        if (y >= 1912 && this.air(c) < this.airMax(c) && this.rnd() < (war.length ? 0.3 : 0.08) && k.res[3] > 90) this.buyPlane(c);
        if (y >= 1955 && this.rocks(c) < this.rockMax(c) && this.rnd() < 0.05 && k.res[3] > 160) this.buyRock(c);
        if (y >= -600 && this.rnd() < 0.015 && k.res[1] > 190 && k.res[3] > 130 && this.coast(c) && this.ships(c) < Math.min(MAX_SHIP, 1 + this.size(c) * 0.7)) { const L = Object.keys(SHIPS).filter((x) => SHIPS[x].from <= y); this.buyShip(c, L[this.int(L.length)]); }
        if (!war.length) continue;
        if (this.airReady(c) >= 2 && this.rnd() < 0.4) this.aiStrike(c, 'air'); else if (this.rocks(c) && this.rnd() < 0.12) this.aiStrike(c, 'rock');
      }
      if (s.sin) for (const c in s.sin) if (s.sin[c] <= s.turn) delete s.sin[c];
    },
    aiStrike(c, how) {
      const T = [...new Set(this.owned(c).flatMap((p) => this.P[p].adj))].filter((q) => { const o = this.s.prov[q].o; return o && o !== c && this.atWar(c, o); }).sort((a, b) => this.sum(this.troops(b)) - this.sum(this.troops(a)))[0];
      if (!T) return; const r = how === 'air' ? this.airStrike(c, T) : this.rocket(c, T); if (!r || !this.hero(r.o)) return;
      this.note(`${how === 'air' ? "Air strike" : "Missile strike"}! ${this.P[T].name}. Enemy: ${this.s.c[c].n}. ${r.shot ? "Radar helped to shoot the missile down." : `Lost: ${units(r.killed)}${r.hurt.length ? `, destroyed: ${r.hurt.join(', ')}` : ''}.`}`, true, T);
    },
    courtTurn() { old.courtTurn.call(this); this.armsTurn(); },
    think(c) {
      old.think.call(this, c); if (this.rnd() > 0.4) return; const L = this.owned(c).filter((p) => !this.s.prov[p].q); if (!L.length) return;
      const p = L[this.int(L.length)], K = this.buildKeys().filter((k) => !BASE_B.includes(k) && this.lvl(p, k) < this.maxOf(k) && !this.buildNo(p, k)); if (K.length && this.s.c[c].res[3] > 110) this.build(p, K[this.int(K.length)]);
    },
    serve() {
      old.serve.call(this); if (!this.auto('gold')) return; const k = this.s.c[this.s.me]; let n = 0;
      for (const p of this.owned(this.s.me)) { if (n >= 2) break; if (this.s.prov[p].q) continue; const w = this.buildKeys().find((b) => RULES.BUILD[b].y && !BASE_B.includes(b) && this.lvl(p, b) < this.maxOf(b) && !this.buildNo(p, b) && this.buildCost(p, b).every((v, i) => k.res[i] - v >= 90)); if (w && this.build(p, w)) n++; }
    },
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
      const N = y >= 2006 ? 'us ru cn fr gb in pk kp il' : y >= 1991 ? 'us ru cn fr gb' : y >= 1949 ? 'usa ussr' : '';
      for (const c of N.split(' ')) if (s.c[c]) { const C = this.court(c), p = s.c[c].cap; C.atom = 1; s.prov[p].b.lab = 1; if (y >= 1991) { s.prov[p].b.silo = 1; C.rock = 2; if ('us ru'.includes(c)) C.atom = 2; } if ('us usa'.includes(c)) C.car = 2; }
    }
  });
}
