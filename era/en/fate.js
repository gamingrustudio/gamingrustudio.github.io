/* English version of fate.js. Built by a script: edit the Russian file instead. */
const GOALS = [
  ["Unite Italy", 'lombardy rome naples sicily', 'naples venice papal'], ["Unite Iberia", 'castile aragon andalus portugal', 'castile aragon leon cordoba spain portugal'],
  ["Lands from Paris to Burgundy", 'france aquitaine burgundy', 'france'], ["One island, one crown", 'england scotland', 'england scotland britain'],
  ["Union of three northern crowns", 'denmark norway sweden', 'denmark norway sweden'], ["The great Danube", 'austria hungary', 'austria hungary'], ["Shores of the Bosporus", 'thrace greece anatolia', 'byzantium ottoman'],
  ["Two great rivers", 'nchina cchina', 'song liao yuan ming mongol'], ["From the Indus to the Ganges", 'punjab ganges', 'delhi lodi mughal ghazni maratha'], ["Banks of the Mekong and Menam", 'khmer siam', 'khmer sukhothai ayutthaya'],
  ["Islands of the sea", 'java sumatra borneo', 'srivijaya majapahit malacca voc'], ["The golden road", 'ghana mali songhai', 'ghana gao mali songhai'], ["The upper Nile", 'ethiopia nubia', 'ethiopia makuria sennar'],
  ["The road of the Andes", 'cusco quito chimor tiwanaku', 'inca chimor sican wari tiwanaku aymara kitu peru'], ["Two lands of pyramids", 'tula yucatan', 'aztec nahua toltec maya newspain'], ["The whole Mississippi", 'cahokia delta', 'cahokia mounds france'],
  ["Islands of one sea", 'tonga samoa fiji', 'tonga samoa fiji']
];
const AIMS = {
  land: { t: (q) => q.n, how: (q, g) => `Own the provinces: ${q.p.map((p) => `${g.P[p].name}${g.s.prov[p].o === g.s.me ? ' ✓' : ''}`).join(', ')}`, ok: (q, g, c) => q.p.every((p) => g.s.prov[p].o === c) },
  grow: { t: () => "A great power", how: (q, g) => `Gather ${q.v} provinces, now ${g.owned(g.s.me).length}`, ok: (q, g, c) => g.owned(c).length >= q.v },
  wonder: { t: () => "A wonder at home", how: () => "Build any wonder", ok: (q, g, c) => Object.values(g.s.wond).some((x) => !x.left && x.by0 === c) },
  trade: { t: () => "Crossroads", how: (q, g) => `Trade with ${q.v} countries at once, now ${g.mates(g.s.me).length}`, ok: (q, g, c) => g.mates(c).length >= q.v },
  hero: { t: () => "School of generals", how: () => "Train a general to level 3", ok: (q, g, c) => g.generals(c).some((p) => g.s.prov[p].g.lv >= 3) },
  folk: { t: () => "Full cities", how: (q, g) => `Grow to ${bigMen(q.v)} people, now ${bigMen(g.folk(g.s.me))}`, ok: (q, g, c) => g.folk(c) >= q.v },
  years: { t: () => "A hundred years of history", how: () => "Last for 100 years", ok: (q, g) => g.s.turn >= 200 },
  inv: { t: () => "Land of masters", how: (q, g) => `Make ${q.v} discoveries, now ${Object.keys(g.s.c[g.s.me].inv || {}).length}`, ok: (q, g, c) => Object.keys(g.s.c[c].inv || {}).length >= q.v }
};
const FEATS = {
  y50: ["Half a century", "Last for 50 years", (g) => g.s.turn >= 100], y100: ["A century", "Last for 100 years", (g) => g.s.turn >= 200], y300: ["Three centuries", "Last for 300 years", (g) => g.s.turn >= 600], y500: ["Five hundred years", "Last for 500 years", (g) => g.s.turn >= 1000],
  end: ["Witness of history", "Reach the year 1900 or 2026", (g) => g.year() >= Math.max(1900, g.s.start + 100)], p5: ["Five provinces", "Gather 5 provinces", (g) => g.owned(g.s.me).length >= 5], p15: ["Empire", "Gather 15 provinces", (g) => g.owned(g.s.me).length >= 15],
  st90: ["Happy people", "Raise order to 90%", (g) => g.s.c[g.s.me].st >= 90], ally: ["True friend", "Have two allies", (g) => g.allies(g.s.me).length >= 2], lord: ["Overlord", "Have three vassals", (g) => g.vassals(g.s.me).length >= 3],
  free: ["Freedom", "Throw off foreign rule", (g) => g.s.did.free > 0], wond: ["Stonemason", "Build a wonder", (g) => Object.values(g.s.wond).some((x) => !x.left && x.by0 === g.s.me)], wond3: ["City of wonders", "Own three wonders", (g) => Object.values(g.s.wond).filter((x) => !x.left && g.s.prov[x.p].o === g.s.me).length >= 3],
  inv10: ["Inventor", "Make 10 discoveries", (g) => Object.keys(g.s.c[g.s.me].inv || {}).length >= 10], tree: ["All researched", "Make every discovery", (g) => Object.keys(g.s.c[g.s.me].inv || {}).length >= 20], gen5: ["Great general", "Train a general to level 5", (g) => g.generals(g.s.me).some((p) => g.s.prov[p].g.lv >= 5)],
  fleet: ["Lord of the seas", "Build 10 ships", (g) => g.ships(g.s.me) >= 10], silk: ["Merchant country", "Trade with five countries", (g) => g.mates(g.s.me).length >= 5], goods: ["Plenty of everything", "Have ore, horses, spices and silk", (g) => Object.keys(GOODS).every((k) => g.hasGood(g.s.me, k))],
  mercy: ["Mercy", "Release a captured ruler", (g) => g.s.did.mercy > 0], peace: ["Former enemy", "Make peace with a sworn enemy", (g) => g.s.did.nempeace > 0], sail: ["New shores", "Discover unknown lands", (g) => g.s.did.sail > 0], goal: ["Goal reached", "Complete your country's goal", (g) => (g.s.goals || []).some((q) => q.done)], all3: ["Destiny fulfilled", "Complete all three goals of your country", (g) => (g.s.goals || []).length > 0 && g.s.goals.every((q) => q.done)]
};
const TASKS = {
  mound: { n: "City by the great river", map: 'na', era: 0, me: 'cahokia', diff: 0, turns: 60, t: "Build Monks Mound within 30 years.", ok: (g) => g.s.wond.monks && !g.s.wond.monks.left && g.s.prov[g.s.wond.monks.p].o === g.s.me },
  sea: { n: "Islands of one sea", map: 'oc', era: 0, me: 'tonga', diff: 0, turns: 60, t: "Unite Tonga, Samoa and Fiji within 30 years.", ok: (g) => ['tonga', 'samoa', 'fiji'].every((p) => g.s.prov[p].o === g.s.me) },
  italy: { n: "Unite Italy", map: 'eu', era: 2, me: 'venice', diff: 1, turns: 100, t: "Take Lombardy, Rome, Naples and Sicily within 50 years.", ok: (g) => ['lombardy', 'rome', 'naples', 'sicily'].every((p) => g.s.prov[p].o === g.s.me) },
  andes: { n: "The road of the Andes", map: 'sa', era: 1, me: 'inca', diff: 0, turns: 100, t: "Join Cusco, Quito, Chimor and the Altiplano within 50 years.", ok: (g) => ['cusco', 'quito', 'chimor', 'tiwanaku'].every((p) => g.s.prov[p].o === g.s.me) },
  gold: { n: "Merchants of Mali", map: 'af', era: 1, me: 'mali', diff: 1, turns: 60, t: "Trade with six countries and build any wonder within 30 years.", ok: (g) => g.mates(g.s.me).length >= 6 && Object.values(g.s.wond).some((x) => !x.left && x.by0 === g.s.me) },
  wall: { n: "The last stronghold", map: 'eu', era: 1, me: 'byzantium', diff: 2, turns: 100, hold: 1, t: "Hold Thrace for 50 years on Hard.", ok: (g) => g.s.turn >= 100 && g.s.prov.thrace.o === g.s.me, fail: (g) => g.s.prov.thrace.o !== g.s.me },
  lakes: { need: 1, n: "Peoples of the five lakes", map: 'na', era: 0, me: 'iroquois', diff: 0, turns: 40, land: 'iroquois lakes dawn appal hudson cahokia florida nplains', t: "Gather 8 lands in the east of the continent within 20 years." },
  winds: { need: 2, n: "Land of winds", map: 'sa', era: 0, me: 'mapuche', diff: 0, turns: 50, land: 'mapuche chile patagonia pampa fuego uruguay chaco guarani', t: "Gather 8 southern lands within 25 years." },
  woods: { need: 3, n: "Forests and rivers", map: 'eu', era: 0, me: 'rus', diff: 1, turns: 60, land: 'kiev novgorod moscow lithuania pomor don galicia crimea volga baltic', t: "Gather 10 lands around Kyiv within 30 years." },
  peace: { need: 4, n: "Golden age", map: 'as', era: 2, me: 'joseon', diff: 1, turns: 100, t: "After 20 years or later, raise order to 80%. Time limit: 50 years.", ok: (g) => g.s.turn >= 40 && g.s.c[g.s.me].st >= 80 },
  steppe: { need: 5, n: "Wind of the steppe", map: 'as', era: 1, me: 'jochi', diff: 1, turns: 80, land: 'steppe khwarezm wsiberia sogdia semirech tarim esiberia', t: "Take Transoxiana, Zhetysu, Kashgaria and Eastern Siberia. Time limit: 40 years." },
  tenoch: { need: 6, n: "City on the lake", map: 'na', era: 2, me: 'aztec', diff: 2, turns: 100, hold: 1, t: "Hold the Aztec capital for 50 years on Hard.", ok: (g) => g.s.turn >= 100 && g.s.prov.tula.o === g.s.me, fail: (g) => g.s.prov.tula.o !== g.s.me }
};
for (const k in TASKS) if (TASKS[k].land) TASKS[k].ok = (g) => TASKS[k].land.split(' ').every((p) => g.s.prov[p].o === g.s.me);
const NICK = ["Iron Wolf", "Black Hawk", "Thunder", "Storm", "Old Fox", "Stone Leopard", "Lightning", "North Wind"];
const NEM_UP = [0, 0.03, 0.06];
const COUNCIL_EVERY = 50, OLD_WORLD = ['eu', 'as', 'af'];
Object.assign(Game.prototype, {
  goals() {
    const s = this.s, c = s.me; if (s.watch) return [];
    if (s.goals) { for (const q of s.goals) if (q.k === 'folk' && !q.h) { q.h = 1; q.v = +(this.folk(c) * 1.5).toFixed(2); } return s.goals; }
    const L = [], has = this.owned(c), row = GOALS.find((x) => x[2].split(' ').includes(c) && x[1].split(' ').every((p) => s.prov[p]) && !x[1].split(' ').every((p) => has.includes(p)));
    L.push(row ? { k: 'land', n: row[0], p: row[1].split(' ') } : { k: 'grow', v: Math.min(has.length + 4, this.map.provinces.length - 2) });
    const k = { t: 'trade', b: 'wonder', w: 'hero', f: 'folk', d: 'years' }[s.c[c].tr];
    L.push(k === 'trade' ? { k, v: Math.max(2, Math.min(4, this.alive().length - 2)) } : k === 'folk' ? { k, v: +(this.folk(c) * 1.8).toFixed(2), h: 1 } : { k });
    L.push({ k: 'inv', v: Math.max(3, Math.min(8, 4 + this.eraNow() * 2)) });
    return (s.goals = L);
  },
  goalTurn() {
    const c = this.s.me;
    for (const q of this.goals()) if (!q.done && AIMS[q.k].ok(q, this, c)) { q.done = this.year(); this.addSt(c, 12); for (let i = 0; i < 4; i++) this.give(c, i, 90); this.note(`Goal reached: ${AIMS[q.k].t(q)}! Order +12%, 90 of each resource.`, true); }
  },
  startFog() { const s = this.s; if (!this.world || s.watch || s.start >= 1780) return; const r = s.c[s.me].reg; s.known = {}; for (const x of OLD_WORLD.includes(r) ? OLD_WORLD : [r]) s.known[x] = 1; },
  seenP(p) { return !this.s.known || this.s.watch || !!this.s.known[this.P[p].reg]; },
  seenC(c) { return !this.s.known || this.s.watch || this.owned(c).some((p) => this.seenP(p)); },
  dark() { return this.s.known ? [...new Set(this.map.provinces.map((p) => p.reg))].filter((r) => !this.s.known[r]) : []; },
  reveal(r, how) { if (this.s.known[r]) return; this.s.known[r] = 1; if (!this.dark().length) delete this.s.known; this.note(`${how} ${MAPS[r].name}: these lands are now on the map.`, true); },
  tripCost: [80, 60, 0, 90],
  tripNo() { const me = this.s.me; return !this.dark().length ? "All lands are already known" : this.s.trip ? `The expedition returns in ${this.s.trip} turns` : this.year() < 1400 && !this.knows(me, 'compass') ? "You need the compass or the year 1400" : !this.ships(me) ? "You need at least one ship" : null; },
  sendTrip() { const me = this.s.me; if (this.tripNo() || !this.can(me, this.tripCost)) return false; this.pay(me, this.tripCost); this.s.trip = 6; return true; },
  fogTurn() {
    const s = this.s; if (!s.known) { s.trip = 0; return; }
    for (const p of this.owned(s.me)) for (const q of this.P[p].adj) if (s.known && !s.known[this.P[q].reg] && (s.prov[q].o || this.P[p].reg !== this.P[q].reg)) this.reveal(this.P[q].reg, "The neighbours told us about the far side.");
    if (s.known && this.year() >= 1550) { for (const r of this.dark()) if (s.known) this.reveal(r, "Sailors from all over the world brought maps."); return; }
    if (s.trip && --s.trip === 0 && s.known) {
      if (this.rnd() < 0.75) { const D = this.dark(); this.reveal(D[this.int(D.length)], "The expedition is back!"); this.give(s.me, 3, 70); this.addSt(s.me, 6); s.did.sail = 1; } else { const C = this.court(s.me), k = ['ship', 'big', 'sub', 'car'].find((x) => C[x] > 0); if (k) C[k]--; this.note("The expedition met a storm: one ship is lost. You can try again.", true); }
    }
  },
  joinCost() { return [40, 40, 0, Math.round(45 + 12 * this.size(this.s.me))]; },
  askJoin(p) {
    const s = this.s, me = s.me, x = s.prov[p];
    if (x.o || this.askedNow(p, 'j') || !this.can(me, this.joinCost()) || !this.P[p].adj.some((q) => s.prov[q].o === me)) return null;
    s.asked[p + 'j'] = s.turn; const cost = this.joinCost();
    if (this.rnd() > 0.35 + (s.c[me].st > 60 ? 0.25 : 0) + (x.rel === this.faithOf(me) ? 0.15 : 0)) { this.pay(me, cost.map((v) => Math.round(v / 4))); return false; }
    this.pay(me, cost); x.o = me; x.t = [2, 1, 0]; x.a = [0, 0, 0]; x.u = 15; x.r = 99; this.own = null;
    this.note(`${this.P[p].name}: the people agreed to live with you in one country.`, 2, p); return true;
  },
  councilTurn() {
    const s = this.s; if (!this.open('sly') || s.turn < COUNCIL_EVERY || s.turn % COUNCIL_EVERY || s.q.length) return;
    const L = this.alive().filter((c) => c !== s.me && this.seenC(c)).sort((a, b) => this.owned(b).length - this.owned(a).length).slice(0, 9); if (L.length < 3) return;
    const big = [s.me, ...L].sort((a, b) => this.greedy(b) - this.greedy(a) || this.owned(b).length - this.owned(a).length)[0], wars = Object.keys(s.war).length;
    const k = this.sick().length > 2 ? 'health' : this.greedy(big) > 0 && !this.banOn(big) ? 'ban' : wars > 2 ? 'peace' : 'fair';
    const q = { k: 'council', w: k, on: k === 'ban' ? big : null, v: L.map((c) => [c, this.weight(c), this.wish(c, k, big) ? 1 : 0]) };
    s.q.push(q); this.stop = true;
  },
  weight(c) { return 1 + Math.floor(this.size(c) / 4); },
  wish(c, k, on) { if (k === 'ban') return c !== on && !this.bound(c, on) && (this.like(c, on) < 40 || this.near2(c, on)); if (k === 'peace') return this.foesOf(c).length > 0 ? this.s.c[c].st < 55 : this.rnd() < 0.8; if (k === 'health') return this.rnd() < 0.8; return this.mates(c).length > 0 || this.rnd() < 0.5; },
  councilCost: [0, 0, 0, 45],
  vote(q, a) {
    const s = this.s, me = s.me; let yes = 0, no = 0, talk = a === 2 && this.can(me, this.councilCost) ? 3 : 0; if (talk) this.pay(me, this.councilCost);
    for (const [c, w, v] of q.v) { if (!this.owned(c).length) continue; if (v) yes += w; else if (talk > 0) { talk--; yes += w; } else no += w; }
    if (a === 1) no += this.weight(me); else yes += this.weight(me);
    const ok = yes > no, name = q.on && s.c[q.on] ? s.c[q.on].n : '';
    if (ok && q.w === 'ban' && q.on && this.owned(q.on).length) { const by = q.v.filter((x) => x[2] && x[0] !== q.on && this.owned(x[0]).length).map((x) => x[0]).slice(0, 5); if (a !== 1 && q.on !== me) by.unshift(me); for (const o of by) delete s.trade[this.key(o, q.on)]; s.ban[q.on] = { by, until: s.turn + 20 }; }
    if (ok && q.w === 'peace') for (const w in s.war) { const [x, y] = w.split('|'); if (s.gain[w]) delete s.gain[w]; delete s.war[w]; s.pact[w] = s.turn + 10; if (s.offer === x || s.offer === y) s.offer = null; }
    if (ok && q.w === 'fair') for (const [c] of [...q.v, [me]]) if (this.owned(c).length) this.give(c, 3, 45);
    if (ok && q.w === 'health') for (const p in s.prov) if (!s.prov[p].ill && s.prov[p].o) s.prov[p].imm = s.turn + 20;
    const what = { ban: `sanctions, ${name}`, peace: "general peace for 5 years", fair: "a great fair, 45 gold for everyone", health: "fighting the disease together" }[q.w];
    this.note(`Council of nations: ${what}. For ${yes}, against ${no}. ${ok ? "Passed." : "Not passed."}`, 2); return ok;
  },
  captive(q, a) {
    const s = this.s, me = s.me, c = q.c;
    if (!s.c[c] || !this.owned(c).length) return;
    if (a === 0) { s.did.mercy = 1; delete s.grudge[this.key(me, c)]; s.thanks[this.key(me, c)] = s.turn + 80; this.addSt(me, 4); if (this.atWar(me, c)) this.makePeace(me, c); if (s.nem && s.nem.c === c) this.nemEnd("gratitude was stronger than the grudge."); }
    if (a === 1) { const v = Math.min(140, 50 + 12 * this.owned(c).length); this.give(me, 3, v); this.give(c, 3, -Math.min(v, s.c[c].res[3])); }
    if (a === 2) { this.addSt(c, -18); this.addSt(me, -3); if (!s.nem) this.nemStart(c); }
  },
  nemStart(c) { const s = this.s; s.nemWas = 1; s.nem = { c, nick: NICK[this.int(NICK.length)], lv: 0, no: s.c[c].no, calm: 0 }; this.note(`A sworn enemy! ${s.c[c].n}: ${this.who(c)}, known as “${s.nem.nick}”, vowed to take revenge on you.`, true, s.c[c].cap); },
  nemEnd(t) { const n = this.s.nem; this.s.nem = null; this.s.aim = null; if (n) { this.s.did.nempeace = 1; this.note(`“${n.nick}” is no longer your enemy: ${t}`, 2); } },
  nemTurn() {
    const s = this.s, me = s.me;
    for (const o of this.alive()) { if (o === me) continue; const w = this.atWar(me, o), d = s.duel[o]; if (w && !(d && d.on)) s.duel[o] = { n: ((d && d.n) || 0) + 1, on: 1 }; else if (!w && d && d.on) d.on = 0; }
    const n = s.nem;
    if (!n) { const c = Object.keys(s.duel).find((o) => s.duel[o].on && s.duel[o].n >= (s.nemWas ? 3 : 2) && s.c[o] && this.owned(o).length); if (c) { this.nemStart(c); s.duel[c].n = 0; } return; }
    if (!s.c[n.c] || !this.owned(n.c).length) { s.nem = s.aim = null; this.note(`“${n.nick}” lost his country. The feud is over.`, 2); return; }
    if (this.allied(me, n.c)) return this.nemEnd("you are allies now.");
    if (s.c[n.c].no !== n.no) { n.no = s.c[n.c].no; n.calm = Math.floor(n.calm / 2); this.note(`The heir remembers everything: ${this.who(n.c)} will carry on the feud of “${n.nick}”.`, 2, s.c[n.c].cap); }
    if (this.atWar(me, n.c)) n.calm = 0; else { s.aim = null; if (++n.calm >= 50) this.nemEnd("the grudge cooled after 25 years."); }
    if (s.aim && (s.prov[s.aim.to].o !== me || s.prov[s.aim.from].o !== n.c)) s.aim = null;
  },
  isNem(c) { return !this.s.watch && !!this.s.nem && this.s.nem.c === c; },
  nemStrike(c) {
    const s = this.s, A = s.aim; if (!A || A.at >= s.turn) return false;
    s.aim = null; const x = s.prov[A.from]; if (!x || x.o !== c || s.prov[A.to].o !== s.me || this.sum(x.a) < 3) return false;
    const go = x.a.slice(); if (this.odds(c, go, A.to, A.from) < 1.05) { this.note(`“${s.nem.nick}” changed his mind: the defence is too strong.`, 2, A.to); return true; }
    this.strike(c, A.from, A.to, go); if (s.prov[A.to].o === c) s.nem.lv = Math.min(3, s.nem.lv + 1); return true;
  },
  buildAll(k) { let n = 0; for (const p of this.owned(this.s.me).sort((a, b) => (this.s.prov[a].b[k] || 0) - (this.s.prov[b].b[k] || 0))) if (this.build(p, k)) n++; return n; },
  fateTurn() { if (this.s.watch) return; this.fogTurn(); this.nemTurn(); this.goalTurn(); if (!this.s.over) this.councilTurn(); }
});
