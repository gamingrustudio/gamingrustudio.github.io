/* English version of realm.js. Built by a script: edit the Russian file instead. */
const ALARM = [0.7, 2, 3];
const WORKS = {
  roads: { n: "Roads", t: "all income +5%", c: [100, 150, 150, 150] },
  stores: { n: "Great granaries", t: "food, wood and stone +4%", c: [150, 180, 120, 120] },
  school: { n: "University", t: "research one turn faster", c: [100, 100, 140, 220] },
  palace: { n: "Palace", t: "order grows faster", c: [150, 120, 200, 200] },
  post: { n: "Post roads", t: "distant governors obey better", c: [100, 140, 100, 160] }
};
const MAX_WORK = 12, WORK_BIG = 5;
const HIRED = 8;
const SWAP = 40;
Object.assign(Game.prototype, {
  foes() { return this.foesOf(this.s.me); },
  neighbours(c) { return [...new Set(this.owned(c).flatMap((p) => this.P[p].adj.map((q) => this.s.prov[q].o)))].filter((o) => o && o !== c); },
  upkeep(c) {
    let lv = 0;
    for (const p of this.owned(c)) { const b = this.s.prov[p].b; for (const k in b) lv += b[k]; }
    return (this.power(c) * 0.13 + lv * 0.3) * (1 + 0.3 * this.eraNow()) * (this.law(c, 'army') === 0 ? 0.75 : 1) * (this.trait(c, 'thrift') ? 0.94 : 1) + this.court(c).ship * 0.8 + 2 * Object.keys(this.court(c).adv).length + this.generals(c).length + this.hostCost(c);
  },
  hostMax(c) { return Math.round((60 + 14 * Math.pow(this.owned(c).length, 0.85)) / 5) * 5; },
  hostCost(c) {
    const s = this.s; if (!this.hero(c) || s.watch || s.sand) return 0;
    const over = this.power(c) - this.hostMax(c), used = s.hostT === undefined ? 0 : Math.min(1, (s.turn - s.hostT) / 20);
    return over > 0 ? over * [0.25, 0.65, 0.6][s.diff] * (1 + 0.3 * this.eraNow()) * used : 0;
  },
  swapGain(c) {
    const shops = this.owned(c).reduce((n, p) => n + this.s.prov[p].b.market, 0);
    return Math.min(30, 18 + shops + this.tech(c, 'trade') * 2);
  },
  swap(c, from, to) {
    const r = this.s.c[c].res;
    if (from === to || r[from] < SWAP || (!this.hero(c) && r[to] >= this.cap(c))) return false;
    r[from] -= SWAP; this.give(c, to, this.swapGain(c)); return true;
  },
  work(c, k) { const w = this.s.c[c].work; return (w && w[k]) || 0; },
  workCost(c, k) { const l = this.work(c, k) + 1, m = l <= WORK_BIG ? l : WORK_BIG * Math.pow(2, l - WORK_BIG); return WORKS[k].c.map((v) => v * m); },
  workEff(c, k) { const l = this.work(c, k); return l <= WORK_BIG ? l : WORK_BIG + (l - WORK_BIG) * 0.4; },
  doWork(c, k) {
    const cost = this.workCost(c, k);
    if (this.work(c, k) >= MAX_WORK || !this.can(c, cost)) return false;
    this.pay(c, cost); const w = this.s.c[c].work = this.s.c[c].work || {}; w[k] = (w[k] || 0) + 1; return true;
  },
  price(v) { return [0, 0, 0, Math.round(v * (1 + [0.35, 0.8, 1.1][this.s.diff] * (this.s.heat || 0)) / 5) * 5]; },
  heat(v) { this.s.heat = (this.s.heat || 0) + v; },
  dear(v) { const me = this.s.me; return Math.min(v * (1 + [0, 0.6, 1.4][this.s.diff] * this.fear()), Math.max(v, this.cap(me) * 0.6)) + this.lavish(0.06); },
  lavish(k) { const me = this.s.me; return Math.max(0, this.s.c[me].res[3] - this.cap(me)) * k; },
  giftCost() { return this.price(this.dear(80 + 12 * this.size(this.s.me)) + 1.5 * this.fear() * Math.max(0, this.income(this.s.me)[3])); },
  gift(b) {
    const me = this.s.me;
    if (this.sinful(me) || this.atWar(me, b) || this.hasPact(me, b) || !this.can(me, this.giftCost())) return false;
    this.pay(me, this.giftCost()); this.heat(0.7); this.habit(me, 'kind', 1); this.s.pact[this.key(me, b)] = this.s.turn + 10;
    this.note(`${this.s.c[b].n}: gifts accepted, peace for 5 years.`); return true;
  },
  hireCost() { return this.price(110 + 30 * this.eraNow() + this.lavish(0.03)); },
  hireBand() {
    const me = this.s.me, a = this.s.prov[this.s.c[me].cap].t;
    if (!this.can(me, this.hireCost())) return false;
    this.pay(me, this.hireCost()); this.heat(0.35); a[0] += 3; a[1] += 3; a[2] += HIRED - 6; return true;
  },
  ransom(b) { return this.price(this.dear(100 + 14 * this.size(this.s.me) + Math.min(120, this.power(b)))); },
  payPeace(b) {
    const me = this.s.me, cost = this.ransom(b);
    if (!this.atWar(me, b) || !this.can(me, cost)) return false;
    this.pay(me, cost); this.heat(1); cost.forEach((v, i) => this.give(b, i, v)); this.addSt(me, -4); this.makePeace(me, b); return true;
  },
  canLose() { return (this.s.warLoss || 0) < this.lossLimit() && this.s.turn - (this.s.lastLoss || -9) >= [4, 2, 2][this.s.diff]; },
  lossLimit() { const n = this.s.peak || this.owned(this.s.me).length; return n <= [1, 2, 3][this.s.diff] ? 99 : Math.max(2, Math.ceil(n / 4)); },
  garrison(p) { const o = this.s.prov[p].o; return o ? 2 + 0.35 * Math.min(10, this.size(o)) + (this.law(o, 'army') === 0 ? 1 : 0) : 0; },
  dread(p) { return this.s.prov[p].o ? Math.round(([5, 24, 34][this.s.diff] * this.fear() + this.alarm()) * (1 + 0.35 * this.eraNow())) : 0; },
  alarm() { const s = this.s, n = (s.c[s.me].conq || []).filter((t) => s.turn - t < 24).length; return ALARM[s.diff] * Math.min(8, Math.max(0, n - 1)); },
  militia(p) { return this.garrison(p) + this.dread(p); },
  mine(p, c) { const x = this.s.prov[p]; return x.was === c && x.o !== c && x.back > this.s.turn; },
  greedy(c) { const s = this.s; return Math.max(0, (s.c[c].conq || []).filter((t) => s.turn - t < 12).length - (this.map.k > 1.3 ? 3 : 2)); },
  conquer(c, x, old) {
    const s = this.s, k = s.c[c];
    x.f = old && x.was !== c ? s.turn + 20 : 0; x.was = old; x.back = old ? s.turn + 20 : 0;
    if (!old) return;
    k.conq = (k.conq || []).filter((t) => s.turn - t < 24); k.conq.push(s.turn);
    if (c === s.me && k.conq.length === 3 && !s.alarmed) { s.alarmed = 1; this.note("The neighbours are alarmed: you take one land after another and people are arming. The longer the peace, the calmer they are.", 2); }
    if (c === s.me && s.calm >= 0) s.calm += 4;
  },
  enough() {
    const s = this.s, me = s.me;
    for (const o of this.foes()) { delete s.war[this.key(me, o)]; s.pact[this.key(me, o)] = s.turn + 16; }
    s.calm = -[40, 30, 24][s.diff]; s.warLoss = 0; s.offer = null;
    this.note("Your enemies are happy with their gains and are leaving. There is time to recover.", true);
  },
  siege(o) {
    const s = this.s, me = s.me, L = this.owned(me).filter((p) => this.P[p].adj.some((q) => s.prov[q].o === o && this.sum(this.troops(q)) > this.sum(this.troops(p)) * 0.7));
    if (!L.length) return;
    const p = L[this.int(L.length)], x = s.prov[p], b = Object.keys(x.b).filter((k) => x.b[k] > 0);
    x.u = Math.min(95, x.u + 12); this.addSt(me, -2);
    let hurt = "the townspeople are scared";
    if (b.length) { const k = b[this.int(b.length)]; x.b[k]--; hurt = `destroyed: ${RULES.BUILD[k].n.replace(/^[A-Z](?=[a-z\- ])/, (z) => z.toLowerCase())}`; }
    x.a = x.a.map((v) => Math.floor(v * 0.9));
    this.note(`Siege! ${this.P[p].name}, ${hurt}. Enemy: ${s.c[o].n}.`, true, p);
  },
  plunder() {
    const s = this.s, me = s.me;
    for (const o of this.foes()) {
      if (!this.near2(o, me)) continue;
      if (this.rnd() < [0.02, 0.045, 0.07][s.diff]) this.siege(o);
      const age = this.warAge(o), left = this.owned(me).length;
      if (age > 2 && this.rnd() < [0.05, 0.1, 0.15][s.diff]) {
        const i = this.int(4), v = Math.min(s.c[me].res[i], 12 + this.int(10) + left * 2);
        if (v > 0) { this.give(me, i, -v); this.give(o, i, v); this.addSt(me, -1); this.note(`Raid! ${s.c[o].n}: ${RULES.RES_NAME[RULES.RES[i]].replace(/^[A-Z](?=[a-z\- ])/, (z) => z.toLowerCase())} −${v}.`, 2); }
      }
      if (!s.offer && s.peak && left <= s.peak * 0.67 && this.rnd() < 0.35) { s.offer = o; this.stop = true; }
    }
  },
  threat() {
    const s = this.s, me = s.me, d = s.diff;
    if (s.heat) s.heat = Math.max(0, s.heat - 0.025);
    if (s.hostT === undefined) s.hostT = s.turn;
    if (!s.hostSaid && this.power(me) > this.hostMax(me)) { s.hostSaid = 1; this.note(`The army is larger than the country can easily feed (${this.hostMax(me)}). Extra units cost more. See “Treasury” for details.`, 2); }
    const near = this.neighbours(me), foes = this.foes(), mine = this.power(me), real = foes.filter((o) => this.power(o) > mine * (near.includes(o) ? 0.2 : 0.4));
    const arm = Math.round(this.fear() * [0, 8, 12][d]);
    if (arm && s.turn % 6 === 0) for (const o of near) if (!this.bound(me, o)) for (const p of this.owned(o).filter((q) => this.P[q].adj.some((z) => s.prov[z].o === me)).slice(0, 4)) { const a = s.prov[p].a; a[0] += Math.ceil(arm / 2); a[1] += Math.floor(arm / 4); a[2] += Math.floor(arm / 4); }
    if (foes.length && ((s.warLoss || 0) >= this.lossLimit() || real.length)) { if (s.calm > 0) s.calm = 0; if ((s.warLoss || 0) >= this.lossLimit()) this.enough(); else this.plunder(); return; }
    if (this.lordOf(me)) { s.calm = 0; return; }
    s.calm++; s.peak = this.owned(me).length; s.warLoss = 0;
    const last = s.hold > 0, big = this.fear() * [0.4, 1, 1][d], pause = last ? 8 : [56, 42, 28][d] * (1 - 0.6 * big);
    if (big > 0 && !s.feared) { s.feared = 1; this.note("Your power frightens the neighbours. The more land you hold, the larger the coalitions against you, and each new land resists harder. Trade, gifts and strong borders help.", true); }
    if (last && s.calm < 0) s.calm = 0;
    if (s.plan) { if (s.turn >= s.plan.at) { const T = s.plan.team; s.plan = null; this.strikeTeam(T); } return; }
    if (s.turn < (this.owned(me).length === 1 ? [60, 34, 30] : [46, 24, 20])[d] || s.calm < pause * 0.5 || this.rnd() > (s.unfair > s.turn ? 3 : 1.6) / pause) return;
    const next = near.filter((o) => !this.atWar(me, o) && !this.hasPact(me, o) && !this.lordOf(o) && (!s.trade[this.key(me, o)] || this.rnd() < 0.4)).sort((a, b) => this.isNem(b) - this.isNem(a) || this.power(b) - this.power(a));
    if (!next.length) return;
    const goal = this.power(me) * [0.6, 1.0, 1.15][d] * (1 + [0.2, 0.75, 1.1][d] * big), team = [next.shift()];
    let sum = this.power(team[0]);
    while (sum < goal && next.length && team.length < (last ? 5 : [2, 3, 4][d] + Math.round(2 * big))) { const o = next.shift(); team.push(o); sum += this.power(o); }
    if (!last && this.adviser(me, 'spy') && this.auto('spy')) { s.plan = { at: s.turn + 4, team }; this.note(`Scouts report: war against you is being prepared by ${team.map((o) => s.c[o].n).join(', ')}. You have 2 years: gifts, a treaty or troops.`, true, s.c[team[0]].cap); return; }
    this.strikeTeam(team);
  },
  strikeTeam(list) {
    const s = this.s, me = s.me, d = s.diff, team = list.filter((o) => this.owned(o).length && !this.hasPact(me, o) && !this.lordOf(o) && !this.atWar(me, o));
    if (!team.length) { s.calm = 0; return; }
    const big = this.fear(), goal = this.power(me) * [0.6, 1.0, 1.15][d] * (1 + [0.2, 0.75, 1.1][d] * big), sum = team.reduce((n, o) => n + this.power(o), 0);
    const a = team[0], spot = this.owned(a).find((p) => this.P[p].adj.some((q) => s.prov[q].o === me)), extra = Math.round(Math.min(Math.max(0, goal - sum), 4 + this.power(a) * (0.5 + [0.2, 0.8, 1.5][d] * big)));
    if (spot) { const x = s.prov[spot].a; x[0] += Math.ceil(extra * 0.5); x[1] += Math.floor(extra * 0.3); x[2] += Math.floor(extra * 0.2); }
    for (const o of team) for (const q of team) if (o !== q && this.atWar(o, q)) { delete s.war[this.key(o, q)]; s.pact[this.key(o, q)] = s.turn + 12; }
    team.forEach((o) => { s.war[this.key(me, o)] = s.turn + 1; delete s.trade[this.key(me, o)]; delete s.gain[this.key(me, o)]; });
    s.calm = 0;
    const names = team.map((o) => s.c[o].n).join(', ');
    this.note(team.length > 1 ? `A coalition against you! War declared by: ${names}.` : `${names}: this neighbour declared war on you.`, true, spot || null);
    team.forEach((o) => this.rally(me, o, 0.75));
  }
});
