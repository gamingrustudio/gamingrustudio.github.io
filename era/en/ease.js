/* English version of ease.js. Built by a script: edit the Russian file instead. */
const STEPS = [
  { k: 'tech', at: 6, e: '🔬', n: "Research", t: "The “Research” button at the bottom. Study skills: they make your country stronger forever." },
  { k: 'arch', at: 10, e: ':temple:', n: "Architecture", t: "Points grow by themselves every turn. “State” button at the bottom, tab “Architecture”: improve cities, temples and fortresses." },
  { k: 'talks', at: 14, e: '🕊️', n: "Alliances and gifts", t: "Tap a neighbouring country and open talks. An ally will help in war, and gifts will buy peace." },
  { k: 'court', at: 22, e: '🎖️', n: "Court and army", t: "“State” button at the bottom. An adviser builds or leads troops by himself, and a general makes a unit stronger." },
  { k: 'idea', at: 26, e: ':flame:', n: "Form of government and ideology", t: "“State” button at the bottom. Decide what your country will be: an empire, a republic or a state of traders." },
  { k: 'eco', at: 30, e: '📊', n: "Booms and crises", t: "Trade and order can bring rich years, while a long war or disease leads to a crisis." },
  { k: 'laws', at: 38, e: '📜', n: "Laws and religion", t: "“State” button at the bottom. Reforms change the country, but no more than once in 5 years." },
  { k: 'inv', at: 46, e: '📐', n: "Discoveries", t: "A new tab in “Research”: from the three-field system to the railway." },
  { k: 'folk', at: 54, e: '🏠', n: "People and goods", t: "Tap the supplies at the top. You will see the people, special goods and diseases." },
  { k: 'wond', at: 62, e: '🏛️', n: "Wonders", t: "A new tab in “Treasury”. Each wonder is the only one in the world: only the first builder gets it." },
  { k: 'sly', at: 72, e: '🕵️', n: "Clever moves", t: "Loans in “Treasury”, sanctions, plots and looking for a cause for war in talks. Now everything is open!" }
];
const ECO = {
  fair: { up: 1, n: "Rich fairs", why: "lots of trade and order in the country" }, crop: { up: 1, n: "Years of plenty", why: "full granaries" }, craft: { up: 1, n: "Crafts flourish", why: "new discoveries and peace" },
  war: { up: 0, n: "Ruined by war", why: "the war has lasted too long" }, debt: { up: 0, n: "Debt trap", why: "the treasury is empty and debts are growing" }, ill: { up: 0, n: "Empty workshops", why: "people are ill" }, sea: { up: 0, n: "Closed ports", why: "the enemy has blocked the sea" }, mess: { up: 0, n: "Trouble on the roads", why: "there is little order in the country" }
};
const ECO_HELP = [60, 0, 0, 50];
Object.assign(Game.prototype, {
  open(k) { const s = this.s; if (!s.easy) return true; const S = STEPS.find((x) => x.k === k); return !S || s.turn >= S.at; },
  canStudy(c) { return !this.s.c[c].study && (Object.keys(RULES.TECH).some((k) => this.tech(c, k) < RULES.MAX_TECH && this.can(c, this.techCost(c, k))) || (this.open('inv') && this.invNext(c).some((i) => this.can(c, this.invCost(i))))); },
  eats(c) { return Math.round(this.power(c) * 0.6 * (1 - 0.12 * this.tech(c, 'supply'))); },
  waitFor(k) { const S = STEPS.find((x) => x.k === k); return S ? Math.max(1, Math.ceil((S.at - this.s.turn) / 2)) : 0; },
  openAll() { this.s.easy = 0; this.s.q = this.s.q.filter((q) => q.k !== 'new'); },
  easeTurn() {
    const s = this.s; if (s.watch || s.over) return;
    if (s.easy) { const S = STEPS.find((x) => x.at === s.turn); if (S) { s.q.push({ k: 'new', w: S.k }); this.stop = true; } if (s.turn > STEPS[STEPS.length - 1].at) s.easy = 0; }
  },
  ecoMul(c) { const e = this.s.c[c].eco; return e && e.left > 0 ? (ECO[e.k].up ? 1.18 : 0.82) : 1; },
  ecoCauses(c) {
    const s = this.s, k = s.c[c], war = this.foesOf(c).map((o) => s.turn - s.war[this.key(c, o)]), L = [];
    if (this.mates(c).length >= 3 && k.st > 58) L.push('fair');
    if (k.res[0] > this.cap(c) * 0.9 && !war.length && s.turn % 5 === 0) L.push('crop');
    if (Object.keys(k.inv || {}).length >= 3 && !war.length && k.st > 55) L.push('craft');
    if (war.some((t) => t > 24)) L.push('war', 'war');
    if ((k.loan || []).length && k.res[3] < 40) L.push('debt', 'debt');
    if (this.owned(c).some((p) => s.prov[p].ill)) L.push('ill');
    if (this.blockade(c)) L.push('sea');
    if (k.st < 32) L.push('mess');
    return L;
  },
  ecoTurn() {
    const s = this.s;
    for (const c of this.alive()) {
      const k = s.c[c], mine = this.hero(c);
      if (mine && !this.open('eco')) continue;
      if (k.eco) {
        if (k.eco.left > 0) { if (--k.eco.left === 0) { k.eco.rest = s.turn + 24; if (mine) this.note(ECO[k.eco.k].up ? `${ECO[k.eco.k].n}: the good years are over.` : `${ECO[k.eco.k].n}: the crisis is over!`, true); } continue; }
        if (k.eco.rest > s.turn) continue;
      }
      if (this.rnd() > 0.03) continue;
      const L = this.ecoCauses(c); if (!L.length) continue;
      const w = L[this.int(L.length)]; k.eco = { k: w, left: 8 + this.int(6) };
      if (mine) { s.q.push({ k: 'eco', w }); this.stop = true; } else if (this.near(c)) this.note(`${k.n}: ${ECO[w].up ? "the economy is booming" : "the economy is in crisis"}.`, false, k.cap);
    }
  },
  ecoAct(q, a) {
    const me = this.s.me, k = this.s.c[me], E = ECO[q.w]; if (!k.eco) return;
    if (E.up) { if (a === 0) { const L = this.owned(me).filter((p) => !this.s.prov[p].q).sort((x, y) => this.levels(x) - this.levels(y)).slice(0, 2); for (const p of L) { const b = this.s.prov[p].b, w = ['market', 'farm', 'mill', 'quarry'].sort((x, y) => b[x] - b[y])[0]; if (b[w] < RULES.MAX_LVL) b[w]++; } } else this.give(me, 3, 60); return; }
    if (a === 0 && this.can(me, ECO_HELP)) { this.pay(me, ECO_HELP); k.eco.left = Math.ceil(k.eco.left / 2); this.addSt(me, 4); }
  },
  sides(b) {
    const me = this.s.me, side = (c, foe, half) => { const L = [...this.vassals(c).map((o) => [o, "vassal, will join for certain"]), ...this.allies(c).map((o) => [o, half ? "ally, may help" : "ally, will almost certainly help"])], l = this.lordOf(c); if (l) L.push([l, "overlord, will join for certain"]); return L.filter((x) => x[0] !== foe && !this.atWar(x[0], foe) && !this.bound(x[0], foe)); };
    const foe = side(b, me, false), mine = side(me, b, true), used = new Set([b, ...foe.map((x) => x[0]), ...mine.map((x) => x[0])]);
    const risk = this.neighbours(me).filter((o) => !used.has(o) && !this.hasPact(me, o) && !this.atWar(me, o) && this.like(me, o) < 25 && this.power(o) > this.power(me) * 0.6).slice(0, 3);
    const sum = (c, L) => this.power(c) + L.reduce((n, x) => n + this.power(x[0]), 0);
    return { foe, mine, risk, a: sum(me, mine.filter((x) => x[1].includes("certain"))), b: sum(b, foe) };
  }
});
Object.assign(Windows.prototype, {
  askWar(o) {
    const g = this.g, me = g.s.me, S = g.sides(o), n = (c) => g.s.c[c].n, k = S.a / Math.max(1, S.b), why = g.reason(me, o), men = (c) => units(g.power(c));
    const list = (L) => L.map(([c, t]) => `<p>${flagOf(g, c)} <b>${n(c)}</b>, ${men(c)}<br><span class="small">${t}</span></p>`).join('');
    const say = k > 1.6 ? ['up', "You are much stronger"] : k > 1.1 ? ['up', "You are slightly stronger"] : k > 0.85 ? ['', "You are about equally strong"] : k > 0.5 ? ['down', "The enemy is stronger"] : ['down', "The enemy is much stronger. Think again"];
    this.dlg.open("Declare war?", `<div class="two-col"><div class="man"><b class="up">For you: ${units(S.a)}</b><p>${flagOf(g, me)} <b>${n(me)}</b>, ${men(me)}</p>${list(S.mine) || "<span class=\"small\">No allies.</span>"}</div><div class="man"><b class="down">Against: ${units(S.b)}</b><p>${flagOf(g, o)} <b>${n(o)}</b>, ${men(o)}</p>${list(S.foe) || "<span class=\"small\">Nobody will stand up for the enemy.</span>"}</div></div>
<div class="scale even"><i class="${k < 0.85 ? 'bad' : ''}" style="width:${Math.max(4, Math.min(96, S.a / (S.a + S.b || 1) * 100))}%"></i><b></b></div><p><b class="${say[0]}">${say[1]}.</b> ${why ? `Cause: ${why}.` : "There is no cause: order will fall by 8%, and the neighbours will become more dangerous."}</p>${S.risk.length ? `<p class="down">They may take advantage: ${S.risk.map(n).join(', ')}. They are strong and dislike you.</p>` : ''}
<div class="go">${btn('data-yes', "Declare war", false, 'act')}${btn('data-close', "Cancel")}</div>`, (d) => { if (!('yes' in d)) return; this.dlg.close(); g.declare(me, o); this.app.sound.play('war'); this.app.changed(); this.app.queue(); });
  },
  fresh(q) {
    const S = STEPS.find((x) => x.k === q.w); this.app.sound.play('win');
    this.dlg.open(`New: ${S.n}`, `<div class="opened">${lockAnim()}<p>${S.t}</p></div><div class="go">${btn('data-v="0"', "Got it", false, 'act')}${S.k === 'sly' ? '' : btn('data-v="1"', "Open everything at once")}</div>`, (d) => { if (!d.v) return; if (d.v === '1') this.g.openAll(); this.answered(); }, true);
  },
  economy(q) {
    const g = this.g, E = ECO[q.w], k = this.me, e = k.eco; if (!e || !e.left) return this.answered();
    this.app.sound.play(E.up ? 'win' : 'lose');
    const L = E.up ? [["Invest in buildings", "Two provinces will get a building each at once"], ["Fill the treasury", "Gold +60"]] : [[`Help the craftsmen: ${ECO_HELP[0]} food and ${ECO_HELP[3]} gold`, "The crisis will end twice as fast, order +4%", !g.can(g.s.me, ECO_HELP)], ["Wait", "Spend nothing"]];
    this.dlg.open(`${E.up ? ':wheat:' : ':hourglass:'} ${E.n}`, `<p>${E.up ? "Booming economy" : "The country is in crisis"}: all income ${E.up ? '+18%' : '−18%'}, ${turns(e.left)}. Reason: ${E.why}.</p><div class="vote">${L.map((x, i) => `<button data-v="${i}" class="${i ? '' : 'act'}" ${x[2] ? 'disabled' : ''}><b>${x[0]}</b><small>${x[1]}</small></button>`).join('')}</div>`, (d) => { if (!d.v) return; g.ecoAct(q, +d.v); this.answered(); }, true);
  },
  ecoLine() { const g = this.g, e = this.me.eco; if (!g.open('eco')) return ''; if (!e || !e.left) return "<p class=\"small\">Economy: ordinary years. Trade and order bring a boom, while a long war, diseases and debts bring a crisis.</p>"; const E = ECO[e.k]; return `<p class="${E.up ? 'up' : 'down'}">${E.n}: income ${E.up ? '+18%' : '−18%'}, ${turns(e.left)} left. Reason: ${E.why}.</p>`; }
});
Object.assign(MapView.prototype, {
  tint(c, it, G, color, now) {
    const id = it.p.id, F = this.fades, was = this.shown[id]; this.shown[id] = color;
    if (was && was !== color && this.smooth && Object.keys(F).length < 14) {
      const o = G.s.prov[id].o, from = it.p.adj.map((q) => this.by[q]).find((x) => x && x !== it && G.s.prov[x.p.id].o === o && this.shown[x.p.id] === color && !F[x.p.id]);
      let x = it.p.x, y = it.p.y; if (from) { const d = Math.hypot(from.p.x - x, from.p.y - y) || 1, r = Math.min(d / 2, 60); x += (from.p.x - x) / d * r; y += (from.p.y - y) / d * r; }
      F[id] = { was, t: now, x, y, r: Math.hypot(it.box[2] - it.box[0], it.box[3] - it.box[1]) };
    }
    const f = F[id]; if (!f) { c.fillStyle = color; c.fill(it.path); return; }
    const k = (now - f.t) / 750; if (k >= 1) { delete F[id]; c.fillStyle = color; c.fill(it.path); return; }
    c.fillStyle = f.was; c.fill(it.path); c.save(); c.clip(it.path); c.fillStyle = color; c.beginPath(); c.arc(f.x, f.y, f.r * (1 - Math.pow(1 - k, 2)), 0, 7); c.fill(); c.restore(); this.moving = true;
  },
  freshPaint(G, plain) {
    if (this.shownOf !== G || !plain) { this.shownOf = plain ? G : null; this.shown = {}; this.fades = {}; }
    this.moving = false; this.smooth = plain && this.fine !== false && (this.cost || 0) < 34 && !matchMedia('(prefers-reduced-motion:reduce)').matches;
  }
});
