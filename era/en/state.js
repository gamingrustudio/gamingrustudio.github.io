/* English version of state.js. Built by a script: edit the Russian file instead. */
const FORMS = {
  king: { mon: 1, n: "Kingdom", t: "Normal order. The heir takes the throne", b: {} },
  empire: { mon: 1, n: "Empire", t: "A large country is easier to rule, but order falls a little", b: { size: 0.012 }, m: -0.25, land: 8 },
  holy: { mon: 1, n: "Holy state", t: "Order grows, but research takes one turn longer", b: { study: -1 }, m: 0.35 },
  parl: { mon: 1, n: "Monarchy with a parliament", t: "Order grows, gold +5%, attack −5%", b: { gold: 0.05, att: -0.05 }, m: 0.2, y: 1650 },
  free: { n: "Elective state", t: "The ruler is elected. People are happy, there is no heir", b: {} },
  merch: { n: "Merchant republic", t: "The ruler is elected. Gold +10%, attack −5%", b: { gold: 0.1, att: -0.05 } },
  rep: { n: "People's republic", t: "The ruler is elected. Wood and stone +5%", b: { craft: 0.05 }, y: 1750 }
};
const IDEAS = {
  old: { n: "Ways of the ancestors", t: "All as before, no changes", b: {} },
  glory: { n: "Military glory", t: "Attack +5%, but order falls a little", b: { att: 0.05 }, m: -0.2 },
  trade: { n: "Trade", t: "Gold +8%, defence −5%", b: { gold: 0.08, def: -0.05 } },
  faith: { n: "Piety", t: "Order grows, but research takes one turn longer", b: { study: -1 }, m: 0.3 },
  learn: { n: "Research", t: "Research is one turn faster, food −5%", b: { study: 1, food: -0.05 } },
  build: { n: "Creation", t: "Architecture +2 per turn, attack −5%", b: { att: -0.05 }, arc: 2 },
  equal: { n: "Equality", t: "Order grows fast, gold −8%", b: { gold: -0.08 }, m: 0.45, y: 1780 }
};
const ARCH = {
  homes: { n: "Cities", t: "all income +2%" }, squares: { n: "Squares and markets", t: "gold +4%", b: 'gold', v: 0.04 }, works: { n: "Workshops", t: "wood and stone +5%", b: 'craft', v: 0.05 },
  shrine: { n: "Temples and cathedrals", t: "order +0.1 per turn", m: 0.12 }, forts: { n: "Fortresses", t: "defence +3%", b: 'def', v: 0.03 }, halls: { n: "Town halls", t: "a large country is easier to rule", b: 'size', v: 0.004 }
};
const ARCH_COST = [12, 40, 90, 150, 230], CHANGE_WAIT = 20;
Object.assign(Game.prototype, {
  form(c) { const k = this.s.c[c], f = FORMS[k.form], mon = k.gov === 'mon'; return f && !!f.mon === mon ? k.form : mon ? 'king' : k.gov === 'rep' ? 'rep' : 'free'; },
  idea(c) { const i = this.s.c[c].idea; return IDEAS[i] ? i : 'old'; },
  arch(c, k) { const a = this.s.c[c].arc; return (a && a.l[k]) || 0; },
  archAll(c) { return Object.keys(ARCH).reduce((n, k) => n + this.arch(c, k), 0); },
  archPts(c) { const a = this.s.c[c].arc; return a ? a.p : 0; },
  archPrice(c, k) { return ARCH_COST[this.arch(c, k)] || 0; },
  putOf(c, w) { const p = this.s.c[c].put; return (p && p[w]) || 0; },
  putPrice(c, v) { return v ? Math.round([0, 4, 10][v] + [0, 0.4, 0.8][v] * this.owned(c).length) : 0; },
  putCost(c) { return this.putPrice(c, this.putOf(c, 'a')) + this.putPrice(c, this.putOf(c, 's')); },
  archGain(c) {
    const n = this.owned(c).length, L = [["Masters of the country", 1]];
    if (n >= 4) L.push([`Lands: ${n}`, Math.min(4, Math.floor(n / 4))]);
    if (this.putOf(c, 'a')) L.push(["From the treasury", [0, 2, 4][this.putOf(c, 'a')]]);
    if (this.ruler(c, 'build')) L.push(["The ruler is a builder", 1]);
    if (this.great(c, 'arch')) L.push(["Great architects", Math.min(3, this.great(c, 'arch'))]);
    if (IDEAS[this.idea(c)].arc) L.push(["Ideology: creation", IDEAS[this.idea(c)].arc]);
    return L;
  },
  archUp(c, k) {
    if (!ARCH[k] || this.arch(c, k) >= ARCH_COST.length || this.archPts(c) < this.archPrice(c, k)) return false;
    const a = this.s.c[c].arc; a.p -= this.archPrice(c, k); a.l[k] = this.arch(c, k) + 1; return true;
  },
  archReady(c) { return Object.keys(ARCH).some((k) => this.arch(c, k) < ARCH_COST.length && this.archPts(c) >= this.archPrice(c, k)); },
  stateBoon(c, key) {
    let n = (FORMS[this.form(c)].b[key] || 0) + (IDEAS[this.idea(c)].b[key] || 0);
    if (this.s.c[c].arc) for (const k in ARCH) if (ARCH[k].b === key) n += ARCH[k].v * this.arch(c, k);
    return n;
  },
  stateMood(c) {
    const L = [], f = FORMS[this.form(c)], i = IDEAS[this.idea(c)], s = this.arch(c, 'shrine');
    if (f.m) L.push([f.n, f.m]); if (i.m) L.push([`Ideology: ${i.n.replace(/^[A-Z](?=[a-z\- ])/, (z) => z.toLowerCase())}`, i.m]); if (s) L.push(["Temples and cathedrals", ARCH.shrine.m * s]);
    return L;
  },
  formCost(c) { return [0, 0, 0, 100 + 8 * this.owned(c).length]; },
  ideaCost(c) { return [0, 0, 0, 60 + 4 * this.owned(c).length]; },
  waitOf(c, w) { const t = this.s.c[c][w + 'At']; return t === undefined ? 0 : Math.max(0, t + CHANGE_WAIT - this.s.turn); },
  whyNot(c, w, id) {
    const o = (w === 'form' ? FORMS : IDEAS)[id]; if (!o) return "no such option";
    if (o.y > this.year() && !(id === 'rep' && this.s.c[c].gov === 'rep')) return `from the year ${o.y}`;
    if (o.land && this.owned(c).length < o.land) return `needs ${o.land} provinces`;
    if (this.waitOf(c, w)) return "too early";
    return this.can(c, w === 'form' ? this.formCost(c) : this.ideaCost(c)) ? '' : "not enough gold";
  },
  setForm(c, id) {
    if (id === this.form(c) || this.whyNot(c, 'form', id)) return false;
    const k = this.s.c[c], f = FORMS[id]; this.pay(c, this.formCost(c)); this.addSt(c, -12);
    k.form = id; k.formAt = this.s.turn; k.gov = f.mon ? 'mon' : id === 'rep' ? 'rep' : 'el'; if (!f.mon) k.heir = null;
    if (this.hero(c)) this.note(`New form of government: ${f.n.replace(/^[A-Z](?=[a-z\- ])/, (z) => z.toLowerCase())}.`); return true;
  },
  setIdea(c, id) {
    if (id === this.idea(c) || this.whyNot(c, 'idea', id)) return false;
    const k = this.s.c[c]; this.pay(c, this.ideaCost(c)); this.addSt(c, -6); k.idea = id; k.ideaAt = this.s.turn;
    if (this.hero(c)) this.note(`New ideology: ${IDEAS[id].n.replace(/^[A-Z](?=[a-z\- ])/, (z) => z.toLowerCase())}.`); return true;
  },
  rename(t) {
    const k = this.s.c[this.s.me], n = String(t || '').replace(/[^\p{L}\p{N} -]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 22);
    if (n.length < 2) return "The name is too short.";
    if (this.alive().some((c) => c !== this.s.me && this.s.c[c].n.toLowerCase() === n.toLowerCase())) return "There is already such a country.";
    if (n !== k.n) { if (!k.n0) k.n0 = k.n; this.note(`The country changed its name: ${n}.`); k.n = n; }
    return '';
  },
  putStop(c) { const k = this.s.c[c]; if (!this.putCost(c)) return false; k.put = { a: 0, s: 0 }; if (this.hero(c)) this.note("The gold ran out: payments for architecture and science stopped.", true); return true; },
  stateTurn() {
    for (const c of this.alive()) { const k = this.s.c[c]; k.arc = k.arc || { p: 0, l: {} }; k.arc.p += this.archGain(c).reduce((n, x) => n + x[1], 0); }
  },
  stateThink(c) {
    if (this.s.turn % 4 || !this.archReady(c)) return;
    this.archUp(c, Object.keys(ARCH).sort((a, b) => this.archPrice(c, a) + (this.arch(c, a) > 4 ? 999 : 0) - this.archPrice(c, b) - (this.arch(c, b) > 4 ? 999 : 0))[0]);
  }
});
