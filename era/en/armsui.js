/* English version of armsui.js. Built by a script: edit the Russian file instead. */
Object.assign(AGAINST, { "Swordsmen": "swordsmen", "Cannons": "cannons", "Knights": "knights", "Hussars": "hussars", "Motorised infantry": "motorised infantry", 'Ракетные установки': "rocket launchers" });
const DO_PIC = { treaty: 'dove', ransom: 'purse', demand: 'crown', plot: 'mask', rebel: 'torch', annex: 'rings', calm: 'purse', free: 'dove', leave: 'crack', ally: 'shield', vassal: 'crown', trade: 'trade', gift: 'purse', claim: 'scroll', ban: 'shieldchain', war: 'swords', lie: 'horn', riot: 'torch', aidmen: 'helmet', aidgold: 'aid', bloc: 'table' };
const kindIcon = (g, i) => `:${g.unitKinds()[i][1]}:`;
Object.assign(Panel.prototype, {
  buildList(g, id, x) {
    const c = g.s.c[g.s.me], war = this.kind || 0, all = g.buildKeys().filter((k) => !!RULES.BUILD[k].war === !!war), yes = all.filter((k) => !g.buildNo(id, k) || (x.b[k] || 0)), next = g.nextBuild();
    const rows = yes.map((k) => {
      const b = RULES.BUILD[k], l = x.b[k] || 0, m = g.maxOf(k), max = l >= m, no = g.buildNo(id, k), cost = max ? null : g.buildCost(id, k), left = l + (b.from >= 1800 ? 3 : 1);
      return `<div class="row bld">${pic(b.pic)}<div><b>${b.n}</b> ${pips(l, m)}<span class="small">${max ? b.t : `${b.t}, ${turns(left)}`}</span>${max ? '' : costs(cost, c.res)}</div>${btn(`data-build="${k}"`, max ? "Ready" : "Build it", max || x.q || no || !g.can(g.s.me, cost))}</div>`;
    }).join('');
    const soon = next.map((k) => `${RULES.BUILD[k].n.replace(/^[A-Z](?=[a-z\- ])/, (z) => z.toLowerCase())} — ${ad(RULES.BUILD[k].from)}`).join(', ');
    const now = x.q ? `<div class="hint">Being built: ${RULES.BUILD[x.q.k].n}. Left: ${turns(x.q.left)}.</div>${!g.s.lesson && g.rushCost(id) ? `<div class="go">${btn('data-rush', `:purse: Finish in one turn: ${g.rushCost(id)} gold`, !g.can(g.s.me, [0, 0, 0, g.rushCost(id)]))}</div>` : ''}` : '';
    return `<p class="cost">Per turn: ${g.yieldOf(id).map((v, i) => `<span>${ico(RULES.RES[i])} ${v}</span>`).join('')}</p>${now}${seg('kind', ["Economy", "Military"], war)}${rows}${soon ? `<p class="small">:lock: Coming soon: ${soon}.</p>` : ''}<h3>Everywhere at once</h3><p class="small">In all free provinces, as many as supplies allow.</p><div class="go six">${all.filter((k) => !RULES.BUILD[k].need).map((k) => btn(`data-all="${k}"`, `${pic(RULES.BUILD[k].pic)}${RULES.BUILD[k].n}`)).join('')}</div>${c.cap === id && g.open('wond') && !war ? this.wonder(g, c) : ''}`;
  },
  place(g, id, x) {
    const no = g.capNo(id), c = g.s.c[g.s.me], L = Object.keys(x.b).filter((k) => x.b[k]);
    return `${L.length ? `<p class="blds">${L.map((k) => `<span title="${RULES.BUILD[k].n}">${pic(RULES.BUILD[k].pic)}${x.b[k]}</span>`).join('')}</p>` : ''}${c.cap === id ? '' : row(":capital: Make it the capital", no || "Order −6%. The capital gives +7 of each resource", no ? '' : costs(CAP_COST, c.res), btn('data-newcap', "Move", !!no || !g.can(g.s.me, CAP_COST)))}`;
  },
  strikes(g, id, x) {
    if (!x.o || !g.airAge()) return ''; const me = g.s.me, L = [], air = g.airReady(me), rk = g.rocks(me), at = g.atoms(me);
    if (g.air(me) || g.airMax(me)) { const far = g.reach(me, id, g.airRange()) > 90; L.push(row(`:${g.planeKind()[1]}: Air strike`, !air ? "The aircraft have already flown this turn, or you have none" : far ? "Too far for aircraft" : `${Math.min(3, air)} will fly. Part of the enemy troops will be lost, buildings may be damaged`, '', btn('data-air', "Strike", !g.canAir(me, id)))); }
    if (rk) L.push(row(`:launcher: Missile: ${rk}`, "It can reach any place. Radar may shoot it down", '', btn('data-rock', "Launch")));
    if (at) L.push(row(`:nuke: Nuclear weapon: ${at}`, "The last resort. The whole world will turn away from you", '', btn('data-atom', "More")));
    return L.join('');
  },
  sandbox(g, id, x) {
    if (!g.s.sand) return ''; const mine = x.o === g.s.me, B = (k, t, p) => btn(`data-sand="${k}"`, `:${p}: ${t}`);
    return `<h3>Sandbox</h3><div class="go six">${mine ? B('men', "+30 troops", 'helmet') + B('all', "Build everything", 'hammer') + B('free', "Set free", 'dove') : B('take', "Take", 'capital')}${B('res', "Full treasury", 'purse')}${B('calm', "Order", 'rings')}${B('peace', "Peace with all", 'deal')}${B('know', "All knowledge", 'lens')}${B('arms', "Fleet and guns", 'anchor')}</div>`;
  }
});
{
  const P = Panel.prototype, old = { own: P.own, foreign: P.foreign, click: P.click, head: P.head, recruitList: P.recruitList };
  Object.assign(P, {
    own(g, id, x) { return old.own.call(this, g, id, x) + (this.tab === 2 ? this.place(g, id, x) : '') + this.sandbox(g, id, x); },
    foreign(g, id, x) { const war = x.o && !g.s.watch && g.atWar(g.s.me, x.o); return old.foreign.call(this, g, id, x) + (war ? this.strikes(g, id, x) : '') + this.sandbox(g, id, x); },
    head(g, id, x) { return old.head.call(this, g, id, x).replace(/<svg aria-hidden="true"><use href="#i-u(\d)"\/><\/svg>/g, (a, i) => pic(g.unitKinds()[i][1])) + (x.rad > g.s.turn ? `<p class="down">:nuke: The land is contaminated: ${turns(x.rad - g.s.turn)} left</p>` : ''); },
    recruitList(g, id) { return old.recruitList.call(this, g, id).replace(/<svg aria-hidden="true"><use href="#i-u(\d)"\/><\/svg>/g, (a, i) => pic(g.unitKinds()[i][1])); },
    click(d) {
      const A = this.app, g = A.g, id = A.sel, me = g.s.me, T = (t, ms) => A.toast.show(t, ms || 5000);
      if (d.kind) { this.kind = +d.kind; A.sound.play('tab'); return this.draw(); }
      if (d.sand) { g.sand(d.sand, id); A.sound.play('build'); return A.changed(); }
      if ('newcap' in d) return A.dialog.ask("A new capital?", `${g.P[id].name} will become the capital. Order will fall by 6%, and you can move it again in 10 years.`, "Move", () => { if (g.moveCap(id)) { A.sound.play('bell'); T(`New capital: ${g.P[id].name}.`); } A.changed(); });
      if ('air' in d) { const r = g.airStrike(me, id); if (r) { A.sound.play('plane'); setTimeout(() => A.sound.play('boom'), 500); A.view.fly(g.s.c[me].cap, id, g.planeKind()[1], 'boom'); A.did('air'); T(`Strike: the enemy lost ${units(r.killed)}${r.hurt.length ? `, destroyed: ${r.hurt.join(', ')}` : ''}.${r.lost ? ` Your aircraft shot down: ${r.lost}.` : ''}${r.down ? ` Enemy aircraft shot down: ${r.down}.` : ''}`); } return A.changed(); }
      if ('rock' in d) { const r = g.rocket(me, id); if (r) { A.sound.play('rocket'); setTimeout(() => A.sound.play('boom'), 700); A.view.fly(g.s.c[me].cap, id, 'silo', 'boom'); T(r.shot ? "The missile was shot down: the enemy has radar." : `Hit: the enemy lost ${units(r.killed)}${r.hurt.length ? `, destroyed: ${r.hurt.join(', ')}` : ''}.`); } return A.changed(); }
      if ('atom' in d) return A.windows.atom(id);
      return old.click.call(this, d);
    }
  });
}
{
  const W = Windows.prototype, old = { deeds: W.deeds, deal: W.deal, states: W.states, forces: W.forces, court: W.court, reply: W.reply };
  Object.assign(W, {
    atom(p) {
      const g = this.g, me = g.s.me, o = g.s.prov[p].o, back = g.atoms(o);
      this.dlg.open("Nuclear weapon", `<div class="opened">${pic('nuke')}<p>${g.P[p].name}: almost everything will be lost, the land will be contaminated for 20 years.</p></div><p class="down"><b>What will happen to you.</b> Order −30%, all alliances and trade broken, sanctions against you for 20 years.${back ? ` ${g.s.c[o].n} will almost certainly answer with the same.` : ''}</p><p class="small">In such a war everybody loses. The matter can be settled by talks.</p><div class="go">${btn('data-treaty', ":dove: Peace talks", false, 'act')}${btn('data-close', "Cancel")}${btn('data-fire', "Use it")}</div>`, (d) => {
        if ('treaty' in d) return this.treaty(o); if (!('fire' in d)) return; const A = this.app; this.dlg.close();
        if (g.atomHit(me, p)) { A.sound.play('nuke'); A.view.fly(g.s.c[me].cap, p, 'silo', 'nuke'); A.buzz([200, 80, 300]); const b = g.atomBack(o, me); if (b) setTimeout(() => { A.view.fly(g.s.c[o] ? g.s.c[o].cap : p, b.p, 'silo', 'nuke'); A.sound.play('nuke'); A.toast.show(`Strike in return: ${g.P[b.p].name}.`, 7000); }, 1900); }
        A.changed(); A.queue();
      });
    },
    deeds(c) {
      const g = this.g, me = g.s.me, A = (k, t, off) => btn(`data-do="${k}"`, t, off), gold = (v) => !g.can(me, v), L = [], b = g.myBloc();
      if (!g.atWar(me, c) && b && !b.m.includes(c) && g.open('talks')) { const no = g.inviteNo(c, b); L.push(A('bloc', no ? `Into the bloc: ${no}` : `Invite to the bloc “${b.n}”`, !!no)); }
      if (g.open('talks') && g.foesOf(c).length && !g.atWar(me, c)) { const no = g.aidNo(c), n = Math.min(12, g.aidMen(c)); L.push(A('aidmen', no ? `Help: ${no}` : `Send volunteers: ${units(n)}`, !!no || n < 2), A('aidgold', `Help with gold and food: ${AID_COST[3]}`, !!no || gold(AID_COST))); }
      if (g.open('sly') && !g.allied(me, c) && g.lordOf(c) !== me && g.lordOf(me) !== c) { L.push(A('lie', `Propaganda: ${LIE_COST[3]} gold, their order −7%`, (g.lieWait(c) ? `in ${turns(g.lieWait(c))}` : 0) || gold(LIE_COST))); if (g.riotAt(c)) L.push(A('riot', `Support an uprising: ${RIOT_COST[3]} gold`, g.askedNow(c, 'r') || gold(RIOT_COST))); }
      return (old.deeds.call(this, c) + L.join('')).replace(/(data-do="(\w+)"[^>]*>)/g, (a, x, k) => (DO_PIC[k] ? `${x}:${DO_PIC[k]}: ` : x));
    },
    deal(c, d) {
      const A = this.app, g = this.g, T = (t) => A.toast.show(t, 4500), k = d.do, n = g.s.c[c].n;
      const go = { bloc: () => { const r = g.invite(c); A.sound.play(r ? 'peace' : 'no'); T(r ? `${n}: this country is in your bloc.` : `${n}: not interested yet. Better relations are needed.`); }, aidmen: () => { A.sound.play('march'); g.aid(c, 'men'); T("The volunteers left to help."); }, aidgold: () => { A.sound.play('coins'); g.aid(c, 'gold'); T("Help sent."); }, lie: () => { const r = g.lie(c); A.sound.play(r ? 'bell' : 'no'); T(r ? `${n}: people are arguing in the squares, order has fallen.` : "Your people were caught. Relations are spoiled."); }, riot: () => { const r = g.riot(c); if (!r) return; A.sound.play(r.ok ? 'bell' : 'no'); T(r.ok ? `${g.P[r.p].name}: an uprising is brewing there.` : "Your people were caught. Relations are spoiled."); } }[k];
      if (!go) return old.deal.call(this, c, d); go(); A.changed(); this.country(c);
    },
    states() {
      old.states.call(this); const r = this.dlg.el.querySelector('.findrow'); if (!r) return;
      r.insertAdjacentHTML('beforeend', `<button data-blocs>${pic('table')}Blocs</button>`); const f = this.dlg.onPick; this.dlg.onPick = (d) => ('blocs' in d ? (this.app.sound.play('tap'), this.dlg.el.scrollTop = 0, this.blocList()) : f(d));
    },
    blocList(bad) {
      const g = this.g, me = g.s.me, w = !!g.s.watch, my = g.myBloc(), n = (c) => g.s.c[c].n, no = w ? 'x' : g.lordOf(me) ? "A vassal cannot create a bloc." : g.open('talks') ? '' : `:lock: Blocs open in ${years(g.waitFor('talks'))}.`;
      const card = (b) => { const L = b.m.filter((c) => g.owned(c).length), in1 = L.includes(me); return `<div class="man bloc"><b>${pic(BLOC[b.k].pic)}${b.n}</b><span class="small">${BLOC[b.k].n}. ${BLOC[b.k].t}. Countries: ${L.length}</span><span class="fl">${L.slice(0, 16).map((c) => `<button data-c="${c}" aria-label="${n(c)}">${flagOf(g, c)}</button>`).join('')}${L.length > 16 ? `+${L.length - 16}` : ''}</span>${w ? '' : in1 ? btn(`data-out="${b.id}"`, "Quit") : btn(`data-in="${b.id}"`, "Join", !!no || g.askedNow(b.id, 'j'))}</div>`; };
      const make = no || my ? `<p class="small">${w ? '' : my ? `Your bloc “${my.n}”. To invite a country, open it in the list and press “Invite to the bloc”.` : no}</p>` : `<h3>Create your own bloc</h3><input class="field" id="bl-n" maxlength="22" placeholder="Name of the bloc" autocomplete="off" aria-label="Name of the bloc">${bad ? `<p class="down">${bad}</p>` : ''}${seg('bk', ["Defensive", "Trade"], this.blKind || 0)}<p class="small">${Object.values(BLOC)[this.blKind || 0].t}.</p><div class="go">${btn('data-new', `:table: Create: ${BLOC_COST[3]} gold`, !g.can(me, BLOC_COST), 'act')}</div>`;
      this.dlg.open("Blocs of countries", `<div class="two-col"><div>${g.blocs().map(card).join('') || "<p class=\"small\">There are no blocs yet. Countries in a bloc do not fight each other.</p>"}</div><div>${make}</div></div>`, (d) => {
        const A = this.app; if (d.c) return this.country(d.c); const f = $('bl-n'), name = f ? f.value : '';
        if (d.bk) { this.blKind = +d.bk; A.sound.play('tab'); this.blocList(); const q = $('bl-n'); if (q) q.value = name; return; }
        if (d.in) { const r = g.joinBloc(d.in); A.sound.play(r ? 'peace' : 'no'); A.toast.show(r ? "You were accepted into the bloc." : "Not accepted: you need peace and relations of at least 38 with the members."); }
        if (d.out) return this.dlg.ask("Leave the bloc?", "Your former friends will be offended.", "Quit", () => { g.leaveBloc(d.out); A.changed(); });
        if ('new' in d) { if (!g.foundBloc(name, ['def', 'eco'][this.blKind || 0])) return this.blocList("Write a name: 2 letters or more, not used before."); A.did('bloc', 'bell'); }
        A.changed(); this.blocList();
      }, false, () => this.states());
    },
    reply(q) {
      if (q.k === 'call' && q.bloc) {
        const g = this.g, me = g.s.me, n = (c) => g.s.c[c].n; if (!g.owned(q.by).length || !g.owned(q.foe).length || !g.sameBloc(me, q.by) || g.atWar(me, q.foe)) return this.answered(); this.app.sound.play('war');
        return this.dlg.open(":shield: The bloc calls for help", `<p>A member of the bloc was attacked: ${n(q.by)}. Enemy: ${n(q.foe)}, ${units(g.power(q.foe))}. You have: ${units(g.power(me))}.</p><div class="vote"><button data-v="1" class="act"><b>Help</b><small>You will join the war together with the bloc</small></button><button data-v="0"><b>Refuse</b><small>You will be expelled from the bloc</small></button></div>`, (d) => { if (!d.v) return; g.answerBloc(q, d.v === '1'); this.answered(); }, true);
      }
      return old.reply.call(this, q);
    },
    forces(g, k, C) {
      const id = g.s.me, y = g.year(), L = g.generals(id), sea = g.coast(id), shut = g.blockade(id), n = g.ships(id), out = [];
      out.push(`<div><h3>Generals: ${L.length} of ${MAX_GEN}</h3><p class="small">Goes with the army if at least half of it leaves. Each level: strength +5%.</p>${L.map((p) => { const x = g.s.prov[p].g; return row(`🎖️ ${g.genTitle(x)} ${pips(x.lv, 5)}`, `Province ${g.P[p].name}`, '', btn(`data-gen="${p}"`, "Show")); }).join('')}
${row("New general", "Will appear in the capital", costs(GEN_COST, k.res), btn('data-hero', "Hire", L.length >= MAX_GEN || g.s.prov[k.cap].g || !g.can(id, GEN_COST)))}
<h3>${y < 1480 ? ":catapult: Siege engines" : y < 1900 ? ":cannon: Siege cannons" : ":howitzer: Heavy guns"}: ${C.eng} of ${MAX_ENGINE}</h3>${row("Against walls", "Each removes one level of walls in an attack. Sometimes breaks", costs(ENGINE_COST, k.res), btn('data-eng', "Build them", C.eng >= MAX_ENGINE || !g.can(id, ENGINE_COST)))}</div>`);
      out.push(`<div><h3>:anchor: Fleet: ${n} of ${MAX_SHIP}, strength ${Math.round(g.fleet(id))}</h3>${sea ? `<p class="small">Helps to land overseas and to block enemy trade. Shipyards make ships cheaper.</p>${shut ? `<p class="down">Blockade! ${g.s.c[shut].n}. Sea trade is closed.</p>` : ''}${Object.keys(SHIPS).filter((s) => SHIPS[s].from <= y).map((s) => { const [nm, im] = g.shipKind(s); return row(`:${im}: ${nm}: ${C[s] || 0}`, `${SHIPS[s].t}. Strength ${String(SHIPS[s].p)}`, costs(g.shipCost(id, s), k.res), btn(`data-sh="${s}"`, "Build them", n >= MAX_SHIP || !g.can(id, g.shipCost(id, s)))); }).join('')}` : "<p class=\"small\">Your country has no access to the sea.</p>"}</div>`);
      if (y >= 1912) { const m = g.airMax(id), [nm, im] = g.planeKind(); out.push(`<div><h3>:${im}: Aircraft: ${g.air(id)} of ${m}</h3>${row(nm, m ? "Hits enemy troops and buildings during a war. One flight per turn" : "First build an airfield: land, “Building”, “Military”", costs(AIR_COST, k.res), btn('data-plane', "Build them", g.air(id) >= m || !g.can(id, AIR_COST)))}</div>`); }
      if (y >= 1945) { const m = g.rockMax(id), no = g.atomNo(id); out.push(`<div>${y >= 1955 ? `<h3>:launcher: Missiles: ${g.rocks(id)} of ${m}</h3>${row("Long-range missile", m ? "Reaches any enemy land" : "First build a missile base", costs(ROCK_COST, k.res), btn('data-rk', "Build them", g.rocks(id) >= m || !g.can(id, ROCK_COST)))}` : ''}<h3>:nuke: Nuclear weapons: ${g.atoms(id)}</h3>${row("Nuclear programme", no ? no[0].toUpperCase() + no.slice(1) : `Takes ${turns(ATOM_TURNS)}. The neighbours will become more careful`, costs(ATOM_COST, k.res), btn('data-at', C.prog ? "Under way" : "Start", !!no || !g.can(id, ATOM_COST)))}<p class="small">Whoever uses it first will be left alone against the whole world.</p></div>`); }
      return `<div class="two-col">${out.join('')}</div>`;
    },
    court(...a) {
      const r = old.court.apply(this, a), f = this.dlg.onPick, g = this.g, id = g.s.me, A = this.app;
      this.dlg.onPick = (d) => {
        const ok = d.sh ? g.buyShip(id, d.sh) && 'creak' : 'plane' in d ? g.buyPlane(id) && 'plane' : 'rk' in d ? g.buyRock(id) && 'latch' : 'at' in d ? g.atomStart(id) && 'know' : undefined;
        if (ok === undefined) return f(d); if (ok) A.did(d.sh ? 'ship' : 'arms', ok); A.changed(); this.court(...a);
      };
      return r;
    }
  });
}
const LAND_TINT = { plain: ['#8c9068', "plains"], forest: ['#4f7a4d', "forests"], mount: ['#8b7a6c', "mountains"], desert: ['#c2a565', "deserts"], jungle: ['#2f6b46', "jungle"], swamp: ['#5f8478', "lowlands"], tundra: ['#9fb0ac', "tundra"], ice: ['#dfe7e6', "glaciers"] };
const BLOC_TINT = ['#5b83a6', '#a5663c', '#5f9a62', '#c9a24a', '#8a6da0', '#4f9a94', '#b06a7c', '#8b9150', '#6d7fb8'];
Object.assign(LAYERS, {
  build: { n: "Buildings", lo: "empty", hi: "many", v: (g, p) => (g.s.prov[p].o ? g.levels(p) : 0) },
  fort: { n: "Fortresses", lo: "weak defence", hi: "strong", v: (g, p) => g.defenceMul(p, 0) - 0.8 },
  bloc: { n: "Blocs", flat: (g, p) => { const o = g.s.prov[p].o, i = o ? g.blocs().findIndex((b) => b.m.includes(o)) : -1; return i < 0 ? '#77787a' : BLOC_TINT[i % BLOC_TINT.length]; }, leg: (g) => g.blocs().slice(0, 9).map((b, i) => `<span>${dot(BLOC_TINT[i])} ${b.n}</span>`).join('') || "There are no blocs yet. You can create one in the “Countries” window" },
  land: { n: "Nature", flat: (g, p) => LAND_TINT[g.P[p].land][0], leg: () => Object.values(LAND_TINT).map((x) => `<span>${dot(x[0])} ${x[1]}</span>`).join('') }
});
Object.assign(MapView.prototype, {
  sheet2() { if (!this.s2) { this.s2 = new Image(); this.s2.onload = () => this.draw(); this.s2.src = 'assets/icons2.webp'; } return this.s2.complete && this.s2.naturalWidth ? this.s2 : null; },
  sprite(c, name, x, y, w) { const S = this.sheet2(), n = ART2_NO[name]; if (!S || n === undefined) return false; c.drawImage(S, n % 8 * 96, Math.floor(n / 8) * 96, 96, 96, x, y, w, w); return true; },
  navy(c, G) {
    if (this.z < 0.5 || !G.shipKind || !this.sheet2()) return; const done = new Set(), all = G.sails ? this.map.sea.concat(this.map.ocean) : this.map.sea, far = this.map.w * 0.5;
    for (const [a, b] of all) for (const [p, q] of [[a, b], [b, a]]) {
      const o = G.s.prov[p].o; if (!o || done.has(o) || !G.ships(o) || this.hidden(p)) continue; const A = this.by[p].p, B = this.by[q].p; if (Math.abs(A.x - B.x) > far) continue; done.add(o);
      const s = p === a ? 1 : -1, t = 0.42, mx = (A.x + B.x) / 2 + s * (B.y - A.y) * 0.12, my = (A.y + B.y) / 2 - s * (B.x - A.x) * 0.12, u = 1 - t, X = u * u * A.x + 2 * u * t * mx + t * t * B.x, Y = u * u * A.y + 2 * u * t * my + t * t * B.y, w = Math.max(20, Math.min(38, 30 * this.z));
      const best = G.shipsOf(o).filter((x) => x[1]).pop()[0]; this.sprite(c, G.shipKind(best)[1], (X - this.x) * this.z - w / 2, (Y - this.y) * this.z - w / 2, w);
    }
  }
});
