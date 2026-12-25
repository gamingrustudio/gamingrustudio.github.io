/* English version of courtui.js. Built by a script: edit the Russian file instead. */
Object.assign(Windows.prototype, {
  court(tab) {
    const g = this.g, id = g.s.me, k = this.me, C = g.court(id);
    const t = this.courtTab = tab === undefined ? this.courtTab || 0 : tab;
    this.dlg.open("Court and army", `${seg('ct', ["Advisers", "Ruler", "Army and fleet"], t)}${[() => this.advisers(g, k, C), () => this.nature(g, k, C), () => this.forces(g, k, C)][t]()}`, (d) => {
      const A = this.app;
      if (d.ct) { A.sound.play('tap'); this.dlg.el.scrollTop = 0; return this.court(+d.ct); }
      if (d.adv && g.hireAdviser(d.adv)) A.did('adv', 'build');
      if (d.auto) { C.adv[d.auto].auto = C.adv[d.auto].auto ? 0 : 1; A.did('auto', 'tap'); }
      if (d.fire) { g.fireAdviser(d.fire); A.sound.play('tap'); }
      if ('eng' in d && g.buyEngine(id)) A.did('eng', 'build');
      if ('ship' in d && g.buyShip(id)) A.did('ship', 'build');
      if (d.gen) { this.dlg.close(); return A.select(d.gen); }
      if ('hero' in d && g.hireGeneral(k.cap)) A.did('gen', 'build');
      A.changed(); this.court();
    }, false, () => this.power());
  },
  advisers(g, k, C) {
    return `<p class="small">Hiring costs ${ADV_COST[3]} gold, the salary is 2 gold per turn. Turn the duty on, and the adviser will take care of the routine.</p><div class="two-col">${Object.keys(ADVISERS).map((a) => {
      const A = ADVISERS[a], x = C.adv[a];
      return `<div class="man"><b>${A.e} ${A.n}${x && x.n ? `: ${x.n}` : ''}</b><span>${A.t}</span><span class="small">Duty. ${A.auto}.</span><span class="go">${x ? btn(`data-auto="${a}" aria-pressed="${!!x.auto}"`, x.auto ? "✅ On duty" : "Put in charge", false, x.auto ? '' : 'act') + btn(`data-fire="${a}"`, "Release") : btn(`data-adv="${a}"`, `Hire: ${ADV_COST[3]} gold`, !g.can(g.s.me, ADV_COST))}</span></div>`;
    }).join('')}</div>`;
  },
  nature(g, k, C) {
    const have = C.tr.map((t) => `<div class="man"><b>${HABITS[t].n}</b><span>${HABITS[t].t}</span></div>`).join('');
    const way = Object.keys(HABITS).filter((t) => !C.tr.includes(t)).map((t) => `<div><span>${HABITS[t].n}: ${HABITS[t].t}<br><span class="small">How to get it: ${HABITS[t].how}</span></span><b>${Math.min(99, Math.floor((C.hab[t] || 0) / HABITS[t].need * 100))}%</b></div>`).join('');
    const gr = Object.keys(C.gr).map((x) => `<div class="man"><b>${GREATS[x].e} ${GREATS[x].n}${C.gr[x] > 1 ? ` ×${C.gr[x]}` : ''}</b><span>${GREATS[x].stay}</span></div>`).join('');
    return `<div class="two-col"><div><div class="man faced">${this.face(k.r, 1)}<b>${this.name(k.r, g.who(g.s.me))}</b><span>${ROLES[k.r.tr][0]}: ${ROLES[k.r.tr][1]}</span></div>${have || "<p class=\"small\">No new traits yet. They come from your decisions. With a new ruler everything starts again.</p>"}<h3>Great people</h3>${gr || "<p class=\"small\">They come rarely, once in 20–40 years. Schools and high order help.</p>"}</div><div><h3>How to get new traits</h3><div class="why">${way}</div></div></div>`;
  },
  forces(g, k, C) {
    const id = g.s.me, L = g.generals(id), sea = g.coast(id), shut = g.blockade(id), rivals = g.neighbours(id).filter((o) => g.ships(o)).sort((a, b) => g.ships(b) - g.ships(a)).slice(0, 4);
    return `<div class="two-col"><div><h3>Generals: ${L.length} of ${MAX_GEN}</h3><p class="small">Goes with the army if at least half of it leaves. Each level: strength +5%. Victories give experience.</p>${L.map((p) => { const x = g.s.prov[p].g; return row(`🎖️ ${g.genTitle(x)} ${pips(x.lv, 5)}`, `Province ${g.P[p].name}`, '', btn(`data-gen="${p}"`, "Show")); }).join('')}
${row("New general", "Will appear in the capital", costs(GEN_COST, k.res), btn('data-hero', "Hire", L.length >= MAX_GEN || g.s.prov[k.cap].g || !g.can(id, GEN_COST)))}
<h3>${g.eraNow() < 2 ? "Siege guns" : "Cannons"}: ${C.eng} of ${MAX_ENGINE}</h3>${row("Against walls", "Each removes one level of walls in an attack. Sometimes breaks", costs(ENGINE_COST, k.res), btn('data-eng', "Build them", C.eng >= MAX_ENGINE || !g.can(id, ENGINE_COST)))}</div>
<div><h3>Fleet: ${C.ship} of ${MAX_SHIP}</h3>${sea ? `<p class="small">Helps to land overseas and to repel landings. With three ships or more you can block enemy trade. Upkeep: less gold per turn.</p>${shut ? `<p class="down">Blockade! ${g.s.c[shut].n}: ships ${g.ships(shut)}. Sea trade is closed.</p>` : ''}${row("Ship", "Shared by the whole country", costs(SHIP_COST, k.res), btn('data-ship', "Build them", C.ship >= MAX_SHIP || !g.can(id, SHIP_COST)))}${rivals.length ? `<p class="small">Fleets of the neighbours: ${rivals.map((o) => `${g.s.c[o].n} ${g.ships(o)}`).join(', ')}.</p>` : ''}` : "<p class=\"small\">Your country has no access to the sea.</p>"}</div></div>`;
  },
  great(q) {
    const G = GREATS[q.g];
    this.app.sound.play('win');
    this.dlg.open(`${G.e} Great person: ${G.n.replace(/^[A-Z](?=[a-z\- ])/, (z) => z.toLowerCase())}`, `<p>${q.n ? `${q.n}: the whole country knows this name (it was invented for the game).` : "The whole country talks about this master."} What will your guest do?</p><div class="vote"><button data-v="0" class="act"><b>Help now</b><small>${G.now}</small></button><button data-v="1"><b>Open a school for students</b><small>${G.stay}</small></button></div>`, (d) => { if (!d.v) return; this.g.greatUse(q.g, d.v === '1'); this.app.did('great'); this.answered(); }, true);
  }
});
