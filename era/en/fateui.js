/* English version of fateui.js. Built by a script: edit the Russian file instead. */
const LOG_TABS = ["Chronicle", "Goals", "Achievements"];
Object.assign(Windows.prototype, {
  logPage(t) {
    const g = this.g;
    const body = t === 1 ? this.goalList(g) : this.featList();
    this.dlg.open("Chronicle", seg('lt', LOG_TABS, t) + body, (d) => { if (d.lt) return this.logTab(+d.lt); if ('trip' in d && g.sendTrip()) { this.app.sound.play('build'); this.app.changed(); this.log(); } }, false, this.logBack ? () => { this.logBack = 0; this.power(); } : null);
  },
  logTab(t) { this.logAt = t; this.app.sound.play('tap'); this.dlg.el.scrollTop = 0; this.log(); },
  goalList(g) {
    if (g.s.watch) return "<p>A spectator needs no goals: just watch how the world changes.</p>";
    const n = g.s.nem, task = g.s.task && TASKS[g.s.task], id = g.s.me;
    const L = g.goals().slice().sort((a, b) => !!a.done - !!b.done).map((q) => `<div class="man"><b class="${q.done ? 'up' : ''}">${q.done ? '✅' : '🎯'} ${AIMS[q.k].t(q)}</b><span class="small">${q.done ? `Reached, ${ad(q.done)}` : AIMS[q.k].how(q, g)}.</span></div>`).join('');
    const foe = n && g.owned(n.c).length ? `<div class="man"><b class="down">🔥 “${n.nick}”: ${g.who(n.c)}</b><span class="small">Country: ${g.s.c[n.c].n}. ${g.s.diff ? `His troops are ${Math.round(NEM_UP[g.s.diff] * 100) + 2 * n.lv}% stronger against you. ` : ''}Before a strike a red arrow will appear on the map. The grudge cools after 25 years of peace, and an alliance ends it at once.</span></div>` : "<p class=\"small\">There is no sworn enemy. One appears if you fight the same country twice.</p>";
    const dark = g.dark(), no = dark.length && g.tripNo();
    const trip = g.world ? `<h3>Unknown lands</h3>${dark.length ? row(`Still to discover: ${dark.length}`, no || "Six turns of travel. It succeeds three times out of four", no ? '' : costs(g.tripCost, this.me.res), btn('data-trip', g.s.trip ? "On the way" : "Send", !!no || !g.can(id, g.tripCost))) : "<p class=\"small\">The whole world is already on your map.</p>"}` : '';
    return `${task ? `<div class="hint"><b>${task.n}.</b> ${task.t} Left: ${years(Math.max(0, Math.ceil((task.turns - g.s.turn) / 2)))}.</div>` : ''}<div class="two-col"><div><h3>Country goals</h3><p class="small">Each gives order +12% and 90 of each resource.</p>${L}</div><div><h3>Sworn enemy</h3>${foe}${trip}<h3>Council of nations</h3><p class="small">Meets once in 25 years. Large countries have more votes.</p></div></div>`;
  },
  featList() {
    const have = this.app.feats, keys = Object.keys(FEATS), n = keys.filter((k) => have[k]).length, all = keys.filter((k) => !have[k]).concat(keys.filter((k) => have[k])); 
    return `<p>Unlocked: <b>${n} of ${all.length}</b>. Achievements are shared by all your games.</p><div class="feats">${all.map((k) => `<div class="man ${have[k] ? '' : 'off'}"><b>${have[k] ? '🏅' : '🔒'} ${FEATS[k][0]}</b><span class="small">${FEATS[k][1]}</span></div>`).join('')}</div>`;
  },
  council4(q) {
    const g = this.g, me = g.s.me, n = (c) => g.s.c[c].n, L = q.v.filter((x) => g.owned(x[0]).length), yes = L.filter((x) => x[2]), no = L.filter((x) => !x[2]), sum = (A) => A.reduce((s, x) => s + x[1], 0);
    if (q.on && !g.owned(q.on).length) return this.answered();
    const text = { ban: `Proposal: stop trading for 10 years. Country: ${q.on && n(q.on)}, it is conquering lands too fast.`, peace: "Proposal: stop all wars for 5 years.", fair: "Proposal: hold a great fair. Each member will get 45 gold.", health: "Proposal: fight the disease together. Healthy provinces will not catch it for 10 years." }[q.w];
    const list = (A) => A.map((x) => `${n(x[0])} (${x[1]})`).join(', ') || "nobody", mine = g.weight(me);
    this.app.sound.play('turn');
    this.dlg.open("🏛️ Great council of nations", `<p>${text}</p><div class="two-col"><div class="man"><b class="up">For: ${sum(yes)}</b><span class="small">${list(yes)}</span></div><div class="man"><b class="down">Against: ${sum(no)}</b><span class="small">${list(no)}</span></div></div><p class="small">Your votes: ${mine}.${q.on === me ? " This proposal is against you!" : ''}</p><div class="vote"><button data-v="0" class="act"><b>Vote for</b></button><button data-v="1"><b>Vote against</b></button><button data-v="2" ${g.can(me, g.councilCost) && no.length ? '' : 'disabled'}><b>For, and persuade others: ${g.councilCost[3]} gold</b><small>Up to three countries will change their vote</small></button></div>`, (d) => { if (!d.v) return; const ok = g.vote(q, +d.v); this.app.did('council'); this.app.toast.show(ok ? "The council passed the proposal." : "The proposal did not pass."); this.answered(); }, true);
  },
  captive(q) {
    const g = this.g; if (!g.s.c[q.c] || !g.owned(q.c).length) return this.answered();
    const gold = Math.min(140, 50 + 12 * g.owned(q.c).length);
    this.app.sound.play('win');
    this.dlg.open("👑 The ruler is captured", `<p>${g.s.c[q.c].n}: the capital is taken, and ${q.n} is your prisoner. What do you decide?</p><div class="vote"><button data-v="0" class="act"><b>Release in peace</b><small>The war will end, order +4%, they will be grateful for 40 years</small></button><button data-v="1"><b>Take a ransom: ${gold} gold</b><small>The war will go on</small></button><button data-v="2"><b>Keep as a prisoner</b><small>The enemy's order will fall, but he will become your sworn enemy</small></button></div>`, (d) => { if (!d.v) return; g.captive(q, +d.v); this.answered(); }, true);
  }
});
