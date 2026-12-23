/* Слои карты и статистика: плотность людей точками, экономика, богатство стран,
   войска, недовольство, вера, друзья и враги. Рисует поверх обычной карты. */
const LAYERS = {
  pop: { n: 'Люди', t: (k) => `Точка: ${k} тыс. человек` },
  eco: { n: 'Экономика', lo: 'бедные', hi: 'богатые', v: (g, p) => (g.s.prov[p].o ? g.yieldOf(p).reduce((a, b) => a + b, 0) : 0) },
  rich: { n: 'Доход стран', lo: 'маленький', hi: 'большой', v: (g, p, m) => { const o = g.s.prov[p].o; return o ? m[o] || 0 : 0; }, pre: (g) => { const m = {}; for (const c of g.alive()) m[c] = Stats.worth(g, c); return m; } },
  army: { n: 'Войска', lo: 'мало', hi: 'много', v: (g, p) => g.sum(g.troops(p)) },
  mood: { n: 'Бунты', lo: 'спокойно', hi: 'бунт', red: 1, max: 100, v: (g, p) => (g.s.prov[p].o ? g.s.prov[p].u : 0) },
  faith: { n: 'Вера' },
  ties: { n: 'Отношения' }
};
const FAITH_COLOR = ['#c9a24a', '#5b83a6', '#5f9a62', '#a5663c', '#8a6da0', '#4f9a94', '#b06a7c', '#8b9150', '#77787a', '#6d7fb8', '#d9d2b0', '#7f8c5a', '#5f6fa8', '#8f8f94'];
const DOT_MAX = 320;

/* сравнение стран */
class Stats {
  static worth(g, c) { return g.owned(c).reduce((n, p) => n + g.yieldOf(p).reduce((a, b) => a + b, 0), 0); }
}
Stats.ROWS = {
  land: { n: 'Земли', v: (g, c) => g.owned(c).length, f: (v) => provs(v) }, folk: { n: 'Люди', v: (g, c) => g.folk(c), f: (v) => bigMen(v) }, eco: { n: 'Экономика', v: Stats.worth, f: (v) => `${v} за ход` },
  army: { n: 'Войска', v: (g, c) => g.power(c), f: (v) => units(v) }, inv: { n: 'Знания', v: (g, c) => { const k = g.s.c[c]; return Object.values(k.tech).reduce((a, b) => a + b, 0) + Object.keys(k.inv || {}).length; }, f: (v) => plural(v, 'ступень', 'ступени', 'ступеней') }, st: { n: 'Порядок', v: (g, c) => Math.round(g.s.c[c].st), f: (v) => `${v}%` }
};

Object.assign(MapView.prototype, {
  /* цвет от тёмного к яркому: салатовый для богатства, красный для бунта */
  shade(k, red) { const a = [34, 38, 40], b = red ? [226, 74, 50] : [182, 227, 60], t = Math.pow(Math.max(0, Math.min(1, k)), 0.8); return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(',')})`; },
  /* подготовка слоя один раз за перерисовку */
  layerOf(G) {
    const k = this.layer; if (!k || !G.people) return null;
    const L = LAYERS[k]; if (k === 'pop') return (it) => (this.hidden(it.p.id) ? '#14181a' : '#22272a');
    if (L.flat) return (it) => (this.hidden(it.p.id) ? '#14181a' : L.flat(G, it.p.id));
    if (k === 'ties') return (it) => { const o = G.s.prov[it.p.id].o; return this.hidden(it.p.id) ? '#3d4b51' : o ? this.tie(G, o) : '#8f918b'; };
    if (k === 'faith') { const F = Object.keys(FAITH); return (it) => (this.hidden(it.p.id) ? '#14181a' : FAITH_COLOR[F.indexOf(G.s.prov[it.p.id].rel) % FAITH_COLOR.length] || '#777'); }
    const pre = L.pre && L.pre(G), v = {}; let max = L.max || 1;
    for (const it of this.items) if (!this.hidden(it.p.id)) { v[it.p.id] = L.v(G, it.p.id, pre); if (!L.max) max = Math.max(max, v[it.p.id]); }
    /* чтобы разница была видна, самый слабый цвет получает самое малое значение */
    const low = L.max ? 0 : Math.min(...Object.values(v)) * 0.8;
    return (it) => (it.p.id in v ? this.shade((v[it.p.id] - low) / (max - low || 1), L.red) : '#14181a');
  },
  /* точки внутри провинции: места считаются один раз и не прыгают */
  spots(it, need) {
    if (it.spots && it.spots.full >= need) return it.spots;
    const goal = Math.min(DOT_MAX, Math.ceil(need * 1.5));
    let seed = 1; for (const ch of it.p.id) seed = (seed * 31 + ch.charCodeAt(0)) % 2147483647;
    const rnd = () => (seed = (seed * 16807 + 11) % 2147483647) / 2147483647, L = it.spots = [], b = it.box; L.full = goal;
    this.cx.save(); this.cx.setTransform(1, 0, 0, 1, 0, 0);
    for (let n = 0; n < goal * 12 && L.length < goal * 2; n++) {
      /* половина точек ближе к городу: так люди и живут */
      let x = b[0] + rnd() * (b[2] - b[0]), y = b[1] + rnd() * (b[3] - b[1]); if (n % 2) { x = it.p.x + (x - it.p.x) * 0.55; y = it.p.y + (y - it.p.y) * 0.55; }
      if (this.cx.isPointInPath(it.path, x, y) && !this.cx.isPointInPath(this.lakes, x, y)) L.push(x, y);
    }
    this.cx.restore(); return L;
  },
  /* сколько жителей в одной точке: на карте мира точек меньше */
  perDot() { return this.map.id === 'now' ? 100 : this.map.id === 'world' ? 2 : 0.75; },
  crowd(c, vis, G) {
    const r = Math.max(1.5, 2.1 / this.z), per = this.perDot(); c.fillStyle = '#b6e33c'; c.beginPath();
    for (const it of vis) { if (this.hidden(it.p.id)) continue; const h = Math.min(DOT_MAX, Math.max(1, Math.round(G.heads(it.p.id) / per))), S = this.spots(it, h), n = Math.min(S.length, h * 2); for (let i = 0; i < n; i += 2) c.rect(S[i] - r / 2, S[i + 1] - r / 2, r, r); }
    c.fill();
  }
});

/* полоска выбора слоя над нижними кнопками */
class Layers {
  constructor(app) {
    this.app = app; this.el = $('layers');
    this.el.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b || !app.g) return; app.sound.play('tap'); if ('off' in b.dataset) return this.set(null); if ('table' in b.dataset) return app.windows.stats(); if ('open' in b.dataset) return app.windows.country(app.view.tieAt); if ('mine' in b.dataset) return this.ties(app.g.s.me); this.set(b.dataset.layer); });
  }
  toggle() { if (this.app.g) this.set(this.app.view.layer ? null : (this.last !== 'ties' && this.last) || 'pop'); }
  set(k) {
    const v = this.app.view; if (k) this.last = k; v.layer = k; v.ties = false; $('b-ties').setAttribute('aria-pressed', !!k);
    if (k && k !== this.was) this.app.did('layer'); this.was = k; this.app.toast.clear(); this.draw(); if (!k && this.spot) { [v.x, v.y, v.z] = this.spot; this.spot = null; v.clamp(); } v.draw(); if (k) this.app.coach.tour(k === 'ties' ? 'ties' : 'layers');
  }
  draw() {
    const k = this.app.view.layer, g = this.app.g; this.el.hidden = !k || !g; $('app').classList.toggle('layered', !!k); if (this.el.hidden) return;
    const y = this.el.querySelector('.chips'), x = y ? y.scrollLeft : 0, L = LAYERS[k];
    const list = Object.keys(LAYERS).filter(() => true).map((n) => `<button data-layer="${n}" aria-pressed="${n === k}">${LAYERS[n].n}</button>`).join('');
    if (k === 'ties') { this.el.innerHTML = art(this.tieBox(g)); return; }
    this.el.innerHTML = art(`${`<p class="legend">${this.legend(k, L, g)}</p>`}<div class="pickrow"><div class="chips">${list}</div><button data-table aria-label="Таблица стран">📊</button><button data-off aria-label="Обычная карта">${ico('x')}</button></div>`);
    this.el.querySelector('.chips').scrollLeft = x;
  }
  legend(k, L, g) {
    if (L.leg) return L.leg(g);
    if (k === 'pop') return `<i class="dotted"></i>${L.t(this.app.view.perDot() * MEN)}`;
    if (k === 'ties') return [['#c9a24a', 'вы'], ['#5f9a62', 'друзья'], ['#5b83a6', 'мир'], ['#a5493c', 'враги'], ['#77787a', 'остальные']].map((x) => `<span>${dot(x[0])} ${x[1]}</span>`).join('');
    if (k === 'faith') { const F = Object.keys(FAITH), on = new Set(g.map.provinces.filter((p) => g.seenP(p.id)).map((p) => g.s.prov[p.id].rel)); return F.filter((f) => on.has(f)).map((f) => `<span>${dot(FAITH_COLOR[F.indexOf(f) % FAITH_COLOR.length])} ${FAITH[f].toLowerCase()}</span>`).join(''); }
    return `${L.lo}<i class="ramp ${L.red ? 'red' : ''}"></i>${L.hi}`;
  }
}

Object.assign(Windows.prototype, {
  stats(by) {
    const g = this.g, K = Object.keys(Stats.ROWS), k = this.statBy = by || this.statBy || 'land', R = Stats.ROWS[k], me = g.s.watch ? null : g.s.me;
    const all = g.alive().filter((c) => g.seenC(c)).map((c) => [c, R.v(g, c)]).sort((a, b) => b[1] - a[1]), max = Math.max(1, all[0][1]), at = all.findIndex((x) => x[0] === me);
    const total = K.slice(0, 4).map((x) => { const v = all.reduce((n, y) => n + Stats.ROWS[x].v(g, y[0]), 0); return `${Stats.ROWS[x].n.toLowerCase()}: ${Stats.ROWS[x].f(v)}`; }).join(', ');
    this.dlg.open('Статистика', `${tabs('sk', K.map((x) => Stats.ROWS[x].n), K.indexOf(k))}<p class="small">${at >= 0 ? `Ваше место: <b>${at + 1} из ${all.length}</b>. ` : ''}Все страны вместе: ${total}.</p><div class="bars">${all.slice(0, 24).map(([c, v]) => `<button data-c="${c}" class="${c === me ? 'me' : ''}" aria-label="${g.s.c[c].n}: ${R.f(v)}">${flagOf(g, c)}<span>${k === 'folk' ? bigMen(v) : Math.round(v)}</span><i style="height:${Math.max(2, v / max * 62)}%;background:${g.s.c[c].color}"></i></button>`).join('')}</div><div class="table">${all.map(([c, v], i) => `<button data-c="${c}" class="${c === me ? 'mine' : ''}"><em>${i + 1}</em>${flagOf(g, c)}<b>${g.s.c[c].n}</b><span class="bar"><i style="width:${Math.max(2, v / max * 100)}%;background:${g.s.c[c].color}"></i></span><small>${R.f(v)}</small></button>`).join('')}</div>`, (d) => { this.app.sound.play('tap'); if (d.sk) { this.dlg.el.scrollTop = 0; return this.stats(K[+d.sk]); } if (d.c) this.country(d.c); });
  }
});
