/* English version of links.js. Built by a script: edit the Russian file instead. */
const TIE = { me: ['#c9a24a', "the country itself"], ally: ['#5f9a62', "allies"], lord: ['#4f9a94', "vassals and overlord"], trade: ['#5b83a6', "trade and peace"], war: ['#b5493a', "wars"], none: ['#77787a', "others"] };
const SORTS = [["Neighbours", 'near'], ["Lands", 'land'], ["Troops", 'army'], ["Attitude", 'like']];
const tieOf = (g, a, b) => (a === b ? 'me' : g.atWar(a, b) ? 'war' : g.allied(a, b) ? 'ally' : g.lordOf(a) === b || g.lordOf(b) === a ? 'lord' : g.hasPact(a, b) || g.s.trade[g.key(a, b)] ? 'trade' : 'none');
const plain = (t) => t.toLowerCase().replace(/ё/g, "е");
Object.assign(Windows.prototype, {
  stateList() {
    const g = this.g, me = g.s.me, w = !!g.s.watch, by = SORTS[this.sortBy || 0][1], q = plain(this.findBy || '');
    const near = (c) => (w ? 0 : g.near(c) ? 1 : 0), tie = (c) => (g.atWar(me, c) || g.bound(me, c) ? 1 : 0), land = (c) => g.owned(c).length;
    const V = { near: (a, b) => (b === me) - (a === me) || tie(b) - tie(a) || near(b) - near(a) || land(b) - land(a), land: (a, b) => land(b) - land(a), army: (a, b) => g.power(b) - g.power(a), like: (a, b) => (b === me) - (a === me) || g.like(me, b) - g.like(me, a) }[by];
    const L = g.alive().filter((c) => g.seenC(c) && (!q || plain(g.s.c[c].n).includes(q))).sort(V);
    return L.map((c) => `<button data-c="${c}">${flagOf(g, c)}<b>${g.s.c[c].n}</b><span>${provs(land(c))}, ${units(g.power(c))}${w || c === me ? '' : `, attitude ${g.like(me, c)}`}</span><i>${this.linkOf(c)}</i></button>`).join('') || "<p class=\"small\">There is no such country on the map.</p>";
  },
  states() {
    const g = this.g;
    this.dlg.open("Countries", `<div class="findrow"><input class="field" type="search" placeholder="Find a country" value="${(this.findBy || '').replace(/[^\p{L}\p{N} -]/gu, '')}" maxlength="24" autocomplete="off" aria-label="Find a country">${btn('data-map', "🗺️ Map of relations")}</div>${seg('sort', SORTS.map((x) => x[0]), this.sortBy || 0)}<div class="list" id="states">${art(this.stateList())}</div>`, (d) => {
      this.app.sound.play('tap');
      if (d.sort) { this.sortBy = +d.sort; this.dlg.el.scrollTop = 0; return this.states(); }
      if ('map' in d) { this.dlg.close(); return this.app.layers.ties(g.s.me); }
      if (d.c) this.country(d.c);
    });
    const f = this.dlg.el.querySelector('.field'); if (f) f.addEventListener('input', () => { this.findBy = f.value.trim(); $('states').innerHTML = art(this.stateList()); });
  }
});
Object.assign(MapView.prototype, {
  tie(G, o) { const m = this.tieAt && G.s.c[this.tieAt] && G.owned(this.tieAt).length ? this.tieAt : G.s.me; return TIE[tieOf(G, m, o)][0]; }
});
Object.assign(Layers.prototype, {
  ties(c) { const v = this.app.view, far = v.layer !== 'ties', g = this.app.g; if (far && !this.spot) this.spot = [v.x, v.y, v.z]; v.tieAt = c; this.set('ties'); if (!far) return; const p = g.s.c[c].cap; if (v.map.w > 1800 && g.owned(c).length) v.go(p, Math.max(v.minZ() * 1.7, 0.42)); else v.fit(); },
  tieBox(g) {
    const v = this.app.view; if (!v.tieAt || !g.s.c[v.tieAt] || !g.owned(v.tieAt).length) v.tieAt = g.s.me;
    const c = v.tieAt, k = g.s.c[c], n = { ally: 0, lord: 0, trade: 0, war: 0 }; for (const o of g.alive()) if (o !== c && g.seenC(o)) { const t = tieOf(g, c, o); if (t in n) n[t]++; }
    return `<div class="tiebox">${flagOf(g, c)}<b>${k.n}</b>${btn('data-open', "Open")}${c !== g.s.me && !g.s.watch ? btn('data-mine', "My country") : ''}${btn('data-layer="pop"', "All layers")}<button data-off aria-label="Normal map">${ico('x')}</button></div><p class="legend">${[['me', ''], ['ally', n.ally], ['lord', n.lord], ['trade', n.trade], ['war', n.war]].map(([t, v2]) => `<span>${dot(TIE[t][0])} ${TIE[t][1]}${v2 === '' ? '' : `: ${v2}`}</span>`).join('')}</p>`;
  }
});
const NEWS = [
  ["All", () => true], ["Important", (l) => l.b],
  ["My country", (l, g) => { const n = g.s.c[g.s.me].n; return l.m || l.t.includes(n) || /\b[Yy]ou(r|rs)?\b|^Built|^Researched|New trait|New government|^Elections|An heir is born|Goal reached|^Raid|^Siege/.test(l.t) || (l.p && g.s.prov[l.p] && g.s.prov[l.p].o === g.s.me); }],
  ["Wars", (l) => /\bwars?\b|captured|now ruled by|surrender|^Siege|^Raid|repelled|attack|no longer on the map|beaten|\b[Ee]nemy|defeated/.test(l.t)],
  ["Alliances and peace", (l) => /alliance|\bally\b|peace signed|trade treaty|vassal|sanctions|council of nations|independence|coalition/i.test(l.t)],
  ["History", (l) => l.h]
];
const newsIcon = (l) => (l.h ? 'scroll' : NEWS[3][1](l) ? 'swords' : NEWS[4][1](l) ? 'deal' : /ruler|reign|government|^Elections|heir/.test(l.t) ? 'crown' : /^Built|built|building/.test(l.t) ? 'compasses' : /Researched/.test(l.t) ? 'lens' : 'ledger');
Object.assign(Windows.prototype, {
  log() {
    if (this.logAt) return this.logPage(this.logAt);
    const g = this.g, k = this.newsAt || 0, A = g.s.log, L = A.filter((l) => NEWS[k][1](l, g));
    const none = k ? "No such news yet." : "Nothing has happened yet. Start a turn.";
    this.dlg.open("Chronicle", `${seg('lt', LOG_TABS, 0)}<div class="chips wrap">${NEWS.map((x, i) => `<button data-news="${i}" aria-pressed="${i === k}">${x[0]}${i ? ` <em>${A.filter((l) => x[1](l, g)).length}</em>` : ''}</button>`).join('')}</div><div class="log news">${L.map((l) => `<p class="${l.b ? 'big' : ''}">${pic(newsIcon(l))}<span><b>${yearTag(l.y)}</b> ${l.t}</span>${l.p && g.P[l.p] ? `<button data-see="${l.p}" aria-label="Show on the map: ${g.P[l.p].name}">${pic('map')}</button>` : ''}</p>`).join('') || `<p>${none}</p>`}</div>`, (d) => {
      if (d.lt) return this.logTab(+d.lt); this.app.sound.play('tap');
      if (d.news) { this.newsAt = +d.news; this.dlg.el.scrollTop = 0; return this.log(); }
      if (d.see) { this.dlg.close(); this.app.select(d.see); }
    });
  }
});
