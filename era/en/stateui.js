/* English version of stateui.js. Built by a script: edit the Russian file instead. */
const STATE_TABS = ["Country", "Order", "Budget", "Architecture", "Lands"];
function skyline(l) {
  const R = (x, y, w, h, f) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"/>`, P = (d, f) => `<path d="${d}" fill="${f}"/>`, T = 74;
  let s = P('M-150 58l60-22 50 18 40 6 44-20 36 14 50-26 46 22 40-14 60 20 50-24 60 20 54-14L480 46V90H-150z', '#3b4b50') + [-120, -98, -80, -52, -30, -14, 336, 352, 378, 396, 420, 440].map((x, i) => P(`M${x} ${T + 5}l8-${20 + (i % 3) * 5} 8 ${20 + (i % 3) * 5}z`, i % 2 ? '#4f6a50' : '#456049')).join('');
  if (l.works) for (let i = 0; i < l.works; i++) s += R(226 + i * 17, T - 20, 15, 20, '#7c6a5b') + R(229 + i * 17, T - 32 - (i % 2) * 5, 4, 14, '#5d5047');
  if (l.halls) { const h = 12 + l.halls * 4; s += R(186, T - h, 32, h, '#b9ad93') + P(`M183 ${T - h}h38l-19-${7 + l.halls}z`, '#8a5a3a'); for (let i = 0; i < 4; i++) s += R(189 + i * 7.500, T - h + 4, 3, h - 4, '#847a66'); }
  if (l.shrine) { const h = 18 + l.shrine * 7; s += R(134, T - h * 0.6, 40, h * 0.6, '#c9bfa7') + R(147, T - h, 14, h, '#d8cfb8') + P(`M145 ${T - h}h18l-9-${8 + l.shrine * 2}z`, '#b8702a') + R(151, T - 11, 6, 11, '#4a4034'); if (l.shrine > 2) s += R(134, T - h * 0.85, 8, h * 0.85, '#d8cfb8') + P(`M133 ${T - h * 0.85}h10l-5-9z`, '#b8702a') + R(166, T - h * 0.85, 8, h * 0.85, '#d8cfb8') + P(`M165 ${T - h * 0.85}h10l-5-9z`, '#b8702a'); }
  const n = 3 + (l.homes || 0); for (let i = 0; i < n; i++) { const h = 10 + (l.homes || 0) * 2.400 + (i % 3) * 3, x = 14 + i * 14; s += R(x, T - h, 12, h, i % 2 ? '#a8937a' : '#97836d') + P(`M${x - 1} ${T - h}h14l-7-6z`, '#7d3f30') + R(x + 4, T - h + 4, 3, 4, '#efc56c'); }
  for (let i = 0; i < (l.squares || 0); i++) s += P(`M${124 + i * 13} ${T}v-8l-1-1 5-4 5 4-1 1v8z`, i % 2 ? '#c4553c' : '#efc56c');
  if (l.forts) { const h = 5 + l.forts * 2; s += R(4, T - h + 6, 312, h, '#6f7672'); for (let x = 4; x < 312; x += 10) s += R(x, T - h + 3, 5, 3, '#6f7672'); for (let i = 0; i <= l.forts; i++) s += R(4 + i * (296 / l.forts), T - h - 4, 16, h + 10, '#828a85'); }
  return `<svg class="skyline" viewBox="-135 4 590 80" preserveAspectRatio="xMidYMax slice" role="img" aria-label="Your capital">${s}${R(-150, T + 5, 620, 8, '#4f6247')}</svg>`;
}
const archRank = (n) => (n < 3 ? "Wooden villages" : n < 8 ? "Stone towns" : n < 15 ? "Large cities" : n < 24 ? "Great capital" : "Wonder of architecture");
Object.assign(Windows.prototype, {
  power(tab) {
    const g = this.g, id = g.s.me, k = this.me, A = this.app, t = this.stateTab = tab === undefined ? this.stateTab || 0 : tab; A.did('power');
    this.dlg.open("State", tabs('st', STATE_TABS, t) + [() => this.pageLand(g, id, k), () => this.pageOrder(g, id, k), () => this.pageMoney(g, id, k), () => this.pageArch(g, id, k), () => this.pageLands(g, id)][t](), (d) => {
      if (d.st) { A.sound.play('tap'); this.dlg.el.scrollTop = 0; return this.power(+d.st); }
      if (d.go) { A.sound.play('tap'); this.dlg.el.scrollTop = 0; return { name: () => this.myName(), flag: () => this.myFlag(), form: () => this.choose('form'), idea: () => this.choose('idea'), laws: () => this.laws(), court: () => this.court(), tech: () => { this.techBack = 1; this.tech(); }, vote: () => this.election(), aims: () => { this.logBack = 1; this.logTab(1); } }[d.go](); }
      if (d.who) { A.sound.play('tap'); this.dlg.el.scrollTop = 0; return this.country(d.who); }
      if (d.see) { this.dlg.close(); return A.select(d.see); }
      if (d.all) { const n = g.buildAll(d.all); A.toast.show(n ? `${RULES.BUILD[d.all].n}: buildings started: ${n}.` : "There is nowhere to build now, or not enough supplies."); if (n) A.did('build', 'build'); }
      if ('hurry' in d) { const n = g.rushAll(); A.toast.show(n ? `Buildings sped up: ${n}. They will finish at the end of the turn.` : "Not enough gold."); if (n) A.sound.play('build'); }
      if (d.tax) { k.tax = +d.tax; A.sound.play('tap'); }
      if (d.pa || d.ps) { k.put = { a: g.putOf(id, 'a'), s: g.putOf(id, 's') }; if (d.pa) k.put.a = +d.pa; else k.put.s = +d.ps; A.did('put', 'tap'); }
      if ('feast' in d && g.feast(id)) A.did('feast', 'build');
      if ('guard' in d && g.hireGuard(id)) A.sound.play('build');
      if (d.arc && g.archUp(id, d.arc)) A.did('arch', 'build');
      if (d.work && g.doWork(id, d.work)) A.did('work', 'build');
      A.changed(); this.power();
    });
  },
  pageLand(g, id, k) {
    const later = (w) => `🔒 Opens in ${years(g.waitFor(w))}`;
    const line = (e, title, note, go, open, gate) => `<button data-go="${go}" ${gate && !g.open(gate) ? 'disabled' : ''}>${pic(e)}<b>${title}</b><span>${gate && !g.open(gate) ? later(gate) : note}</span><i>${open}</i></button>`;
    const f = FORMS[g.form(id)], i = IDEAS[g.idea(id)], n = Object.values(k.tech).reduce((a, b) => a + b, 0) + Object.keys(k.inv || {}).length;
    return `<div class="flagbox"><div class="flagnow">${flagOf(g, id, 1)}<p><b>${k.n}</b></p><p class="small">${provs(g.owned(id).length)}, ${units(g.power(id))}</p>${btn('data-go="name"', "Change name")}${btn('data-go="flag" data-flag', "Change flag")}</div>
      <div>${this.ties()}<div class="list big">${line('crown', `Form of government: ${f.n}`, f.t, 'form', "Change", 'idea')}${line('flame', `Ideology: ${i.n}`, i.t, 'idea', "Change", 'idea')}${line('lens', "Research and technology", k.study ? `Being studied: ${g.studyName(k.study.k)}, ${turns(k.study.left)}` : `Researched: ${n}. Nothing is being studied now`, 'tech', "Open", 'tech')}${line('scroll', "Laws and religion", `State religion: ${FAITH[k.rel]}`, 'laws" data-laws="', "Open", 'laws')}${line('order', "Court and army", `Advisers: ${Object.keys(g.court(id).adv).length}. Generals: ${g.generals(id).length}`, 'court" data-court="', "Open", 'court')}${line('target', "Country goals", `Completed: ${g.goals().filter((q) => q.done).length} of ${g.goals().length}`, 'aims', "Open")}</div></div></div>`;
  },
  myName(bad) {
    const g = this.g, k = this.me, was = bad ? this.typed : k.n;
    this.dlg.open("Country name", `<p>Up to 22 letters. The name will appear on the map and in all windows.</p><input class="field" maxlength="22" autocomplete="off" aria-label="Country name" value="${String(was).replace(/[^\p{L}\p{N} -]/gu, '')}">${bad ? `<p class="down">${bad}</p>` : ''}<div class="go">${btn('data-ok', "Store it", false, 'act')}${k.n0 && k.n0 !== k.n ? btn('data-old', `Restore: ${k.n0}`) : ''}</div>`, (d) => {
      this.typed = 'old' in d ? k.n0 : this.dlg.el.querySelector('.field').value;
      const e = g.rename(this.typed); if (e) return this.myName(e);
      this.app.did('name', 'build'); this.app.changed(); this.power();
    }, false, () => this.power());
  },
  choose(w) {
    const g = this.g, id = g.s.me, A = this.app, S = w === 'form' ? FORMS : IDEAS, now = w === 'form' ? g.form(id) : g.idea(id), cost = (w === 'form' ? g.formCost(id) : g.ideaCost(id))[3], wait = g.waitOf(id, w), fall = w === 'form' ? 12 : 6;
    this.dlg.open(w === 'form' ? "Form of government" : "Ideology", `<p class="small">A change costs ${cost} gold and ${fall}% of order. ${wait ? `The next one is possible in ${turns(wait)}.` : "After that you cannot change it for 10 years."}</p><div class="law cards">${Object.keys(S).map((x) => { const no = x === now ? '' : g.whyNot(id, w, x); return `<button data-x="${x}" aria-pressed="${x === now}" ${no ? 'disabled' : ''}><b>${S[x].n}${x === now ? ' ✓' : ''}</b><small>${S[x].t}${no && no !== "too early" ? `. <em>${no}</em>` : ''}</small></button>`; }).join('')}</div>`, (d) => {
      if (!d.x || d.x === now) return;
      A.dialog.ask(`${S[d.x].n}?`, `${S[d.x].t}. Price: ${cost} gold and ${fall}% of order.${w === 'form' && !S[d.x].mon && S[now].mon ? " The heir will lose the right to the throne." : ''}`, "Change", () => { if (w === 'form' ? g.setForm(id, d.x) : g.setIdea(id, d.x)) A.did(w, 'win'); A.changed(); this.power(); });
    }, false, () => this.power());
  },
  pageOrder(g, id, k) {
    const mood = g.mood(id), dir = mood.reduce((a, x) => a + x[1], 0) + (55 - k.st) * 0.045, color = k.st < 25 ? '#c4553c' : k.st < 42 ? '#efc56c' : '#7fb87b', wait = 6 - g.s.turn + k.feast, fresh = g.s.turn - k.since < 10;
    const heir = k.gov !== 'mon' ? "There is no heir: the people will choose the next ruler" : k.heir ? `Heir: ${this.name(k.heir)}. ${ROLES[k.heir.tr][0]}` : "No heir yet";
    const why = mood.map(([t, v]) => `<div><span>${t}</span><b class="${v > 0 ? 'up' : 'down'}">${v > 0 ? '+' : '−'}${Math.abs(v).toFixed(1)}</b></div>`).join('');
    return `<div class="two-col"><div><h3 class="first">Order: ${Math.round(k.st)}%, ${dir > 0.15 ? "growing" : dir < -0.15 ? "falling" : "steady"}</h3><div class="gauge"><i style="width:${k.st}%;background:${color}"></i></div><p class="small">Below 40% uprisings begin, below 12% a revolution is possible.</p><h3>What affects it</h3><div class="why">${why}</div></div><div>
<div class="man faced">${this.face(k.r, 1)}<b>${this.name(k.r, g.who(id))}</b><span>${ROLES[k.r.tr][0]}: ${ROLES[k.r.tr][1]}</span><span class="small">In power: ${years(Math.floor((g.s.turn - k.since) / 2))}</span></div>
<div class="man${k.gov === 'mon' && k.heir && k.heir.age >= 16 ? ' faced' : ''}">${k.gov === 'mon' && k.heir ? this.face(k.heir) : ''}<span>${heir}</span></div>
${row("Festival", `Order +12%${wait > 0 ? `. Again in ${turns(wait)}` : ''}`, costs(g.feastCost, k.res), btn('data-feast', "Hold", wait > 0 || !g.can(id, g.feastCost)))}
${row(`Guard ${pips(k.guard, 3)}`, "Uncovers enemy plots more often", k.guard < 3 ? costs(g.guardCost(id), k.res) : '', btn('data-guard', "Strengthen", k.guard >= 3 || !g.can(id, g.guardCost(id))))}
${row("Election now", "The ruler leaves, you become the one you choose", '', btn('data-go="vote" data-vote', fresh ? "Too early" : "Call it", fresh))}</div></div>`;
  },
  pageMoney(g, id, k) {
    const all = g.income(id)[3], up = Math.round(g.upkeep(id)), debt = Math.round(g.debt(id)), pa = g.putPrice(id, g.putOf(id, 'a')), ps = g.putPrice(id, g.putOf(id, 's')), v = (t, n) => `<div><span>${t}</span><b class="${n < 0 ? 'down' : 'up'}">${n < 0 ? '−' : '+'}${Math.abs(n)}</b></div>`;
    const put = (w) => [0, 1, 2].map((i) => (i ? `${g.putPrice(id, i)} gold` : "No"));
    return `<div class="two-col"><div><h3 class="first">Taxes</h3>${seg('tax', ["Low", "Normal", "High"], k.tax)}<p class="small">${["Less gold, but order grows.", "Normal income, order does not change.", "More gold, but order falls."][k.tax]}</p>
<h3>Payment for architecture per turn</h3>${g.open('arch') ? `${seg('pa', put(), g.putOf(id, 'a'))}<p class="small">${["The city grows by itself, but slowly.", "Architecture +2 per turn.", "Architecture +4 per turn."][g.putOf(id, 'a')]}</p>` : `<p class="small">🔒 Opens in ${years(g.waitFor('arch'))}.</p>`}
<h3>Payment for science per turn</h3>${g.open('arch') ? `${seg('ps', put(), g.putOf(id, 's'))}<p class="small">${["Scientists work as usual.", "Research is a quarter faster.", "Research is one and a half times faster."][g.putOf(id, 's')]}</p>` : `<p class="small">🔒 Opens in ${years(g.waitFor('arch'))}.</p>`}</div>
<div><h3 class="first">Gold per turn</h3><div class="why">${v("Taxes, markets and trade", all + up + debt + pa + ps)}${v("Troops, buildings and court", -up)}${pa ? v("Payment for architecture", -pa) : ''}${ps ? v("Payment for science", -ps) : ''}${debt ? v("Loans", -debt) : ''}<div class="sum"><span>Total</span><b class="${all < 0 ? 'down' : 'up'}">${all < 0 ? '−' : '+'}${Math.abs(all)}</b></div></div><p class="small">The treasury holds ${k.res[3]} gold. Because of the size of the country, ${Math.round(g.order(id) * 100)}% of what is collected reaches it.</p></div></div>`;
  },
  pageArch(g, id, k) {
    if (!g.open('arch')) return `<p class="hint">🔒 Architecture opens in ${years(g.waitFor('arch'))}. Points are already growing: ${g.archPts(id)}.</p>`;
    const L = g.archGain(id), n = L.reduce((a, x) => a + x[1], 0), p = g.archPts(id), rows = Object.keys(ARCH).map((a) => { const l = g.arch(id, a), max = l >= ARCH_COST.length, c = g.archPrice(id, a), left = Math.ceil((c - p) / n); return row(`${ARCH[a].n} ${pips(l, 5)}`, `${ARCH[a].t[0].toUpperCase() + ARCH[a].t.slice(1)} per level${max || p >= c ? '' : `. ${turns(left)} left`}`, '', btn(`data-arc="${a}"`, max ? "Ready" : `Improve<small>${c} points</small>`, max || p < c, !max && p >= c ? 'act' : '')); });
    const works = Object.keys(WORKS).map((w) => { const l = g.work(id, w), max = l >= MAX_WORK, cost = g.workCost(id, w); return row(`${WORKS[w].n} ${l < WORK_BIG ? pips(l, WORK_BIG) : `<span class="pips">level ${l} of ${MAX_WORK}</span>`}`, WORKS[w].t[0].toUpperCase() + WORKS[w].t.slice(1), max ? '' : costs(cost, k.res), btn(`data-work="${w}"`, max ? "Ready" : "Build it", max || !g.can(id, cost))); });
    const half = (R) => `<div class="two-col"><div>${R.filter((x, i) => i % 2 === 0).join('')}</div><div>${R.filter((x, i) => i % 2).join('')}</div></div>`;
    return `${skyline((k.arc && k.arc.l) || {})}<div class="arcnow"><b>${archRank(g.archAll(id))}</b><span>Points: <b class="gold">${p}</b>, each turn <b class="up">+${n}</b></span><span class="small">${L.map((x) => `${x[0]} +${x[1]}`).join(', ')}</span></div>${half(rows)}<h3>Large projects for wood and stone</h3>${half(works)}`;
  }
});
