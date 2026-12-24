/* 3.1. Чистая карта издалека, столицы по эпохам, движение на карте и советы проигравшему. */
{
  const V = MapView.prototype, label = V.label, FAR = 0.8;
  Object.assign(V, {
    /* издалека видны страны, столицы и свои войска; подробности появляются вблизи */
    farNow() { return this.z < FAR; },
    label(c, it, G) {
      const id = it.p.id, s = G.s.prov[id], me = G.s.me;
      if (!G.atWar || !this.farNow() || this.sel === id || this.targets.has(id) || G.s.watch) return label.call(this, c, it, G);
      const C = s.o && G.s.c[s.o], cap = C && C.cap === id, mine = s.o === me, foe = s.o && !mine && G.atWar(me, s.o);
      if (!cap && !mine && !foe) return undefined;
      const x = (it.p.x - this.x) * this.z, y = (it.p.y - this.y) * this.z;
      if (x < -40 || y < -30 || x > this.w + 40 || y > this.h + 30 || (this.z < 0.24 && !mine)) return undefined;
      const k = Math.max(0.62, Math.min(0.95, this.z * 0.6 + 0.42)), n = G.sum(s.a) + G.sum(s.t);
      c.save(); c.translate(x, y); c.scale(k, k); c.lineJoin = 'round'; c.lineWidth = 1.5; c.strokeStyle = '#22292b';
      if (cap) {
        const f = this.flagPic(C.id || s.o, C, G.year()); this.city(c, G);
        c.lineWidth = mine ? 3.4 : 2; c.strokeStyle = mine ? '#efc56c' : '#22292b'; c.beginPath(); c.rect(4, -8, 16, 11.5); c.stroke(); c.fillStyle = C.color; c.fill(); if (f) c.drawImage(f, 4, -8, 16, 11.5);
      }
      if (n && (mine || foe) && (!cap || mine)) {
        c.font = 'italic 700 15px "Golos Text",sans-serif'; c.textAlign = cap ? 'left' : 'center'; c.textBaseline = 'middle'; c.lineWidth = 3.4; c.strokeStyle = '#1b2123'; c.fillStyle = mine ? '#fff' : '#ffb3a1';
        const X = cap ? 23 : 0, Y = cap ? -2 : 0; c.strokeText(n, X, Y); c.fillText(n, X, Y);
      }
      c.restore(); return undefined;
    },
    /* столица выглядит по времени: храм, замок, дворец, город с трубами */
    city(c, G) {
      const y = G.year ? G.year() : G.y || 1000, L = (P) => { c.beginPath(); P.forEach(([a, b], i) => (i ? c.lineTo(a, b) : c.moveTo(a, b))); c.closePath(); c.fill(); c.stroke(); };
      c.fillStyle = '#efc56c'; c.strokeStyle = '#22292b'; c.lineWidth = 1.4;
      if (y < 476) { L([[-18, -1], [-8, -8], [2, -1]]); for (const a of [-16, -9.5, -3]) L([[a, -1], [a + 3, -1], [a + 3, 6], [a, 6]]); L([[-18, 6], [2, 6], [2, 9], [-18, 9]]); } else if (y < 1500) L([[-17, 9], [-17, 0], [-14, 0], [-14, 3], [-12, 3], [-12, -4], [-8, -7], [-4, -4], [-4, 3], [-2, 3], [-2, 0], [1, 0], [1, 9]]); else if (y < 1850) {
        L([[-18, 2], [2, 2], [2, 9], [-18, 9]]); c.beginPath(); c.moveTo(-13, 2); c.arc(-8, 0, 5, Math.PI, 0); c.lineTo(-3, 2); c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.moveTo(-8, -5); c.lineTo(-8, -10); c.stroke(); c.fillStyle = '#22292b'; for (const a of [-15.5, -9.3, -3]) c.fillRect(a, 4.5, 2.4, 4.5);
      } else {
        L([[-18, -1], [-12, -1], [-12, 9], [-18, 9]]); L([[-12, -9], [-5, -9], [-5, 9], [-12, 9]]); L([[-5, 1], [2, 1], [2, 9], [-5, 9]]); c.fillStyle = '#22292b'; for (const [a, b] of [[-10.5, -6], [-7.8, -6], [-10.5, -2], [-7.8, -2], [-10.5, 2], [-7.8, 2], [-16, 2], [-14, 2], [-3, 4], [0, 4]]) c.fillRect(a, b, 1.5, 2);
      }
    },
    /* где уже стоят войска и города: названия стран обходят эти места */
    busySpots(G) {
      const far = this.farNow(), R = [];
      for (const it of this.items) {
        const s = G.s.prov[it.p.id]; if (!s.o || this.hidden(it.p.id)) continue; const cap = G.s.c[s.o].cap === it.p.id; if (!cap && (far ? s.o !== G.s.me : this.z < 0.5)) continue;
        const x = (it.p.x - this.x) * this.z, y = (it.p.y - this.y) * this.z; if (x < -40 || y < -30 || x > this.w + 40 || y > this.h + 30) continue;
        const k = far ? 0.8 : Math.max(0.56, Math.min(1.2, this.z * 0.95 + 0.2)); R.push(far && !cap ? [x, y, 10 * k, 8 * k] : [x + 5 * k, y - 4 * k, 23 * k, 12 * k]);
      }
      return R;
    },
    /* движение без перерисовки карты: слой двигает видеокарта */
    fxFree() { return !document.hidden && this.fine !== false && !matchMedia('(prefers-reduced-motion:reduce)').matches && !$('fx').childElementCount; },
    /* корабль на морском пути или товар на своём торговом пути */
    stroll() {
      const G = this.game; if (!G || !G.mates || !this.map || !this.w || this.z < 0.4 || !this.fxFree()) return false;
      const inn = (p) => p[0] > 30 && p[1] > 50 && p[0] < this.w - 30 && p[1] < this.h - 70, L = [], put = (cls, F, ms, set) => { this.fxAt = [this.x, this.y, this.z].join(); this.fxPut(cls, 0, 0, F, ms, 0, set); };
      const curve = (a, b, k) => { const mx = (a.x + b.x) / 2 - (b.y - a.y) * k, my = (a.y + b.y) / 2 + (b.x - a.x) * k; return Array.from({ length: 13 }, (_, i) => { const t = i / 12, u = 1 - t; return [u * u * a.x + 2 * u * t * mx + t * t * b.x, u * u * a.y + 2 * u * t * my + t * t * b.y]; }); };
      const scr = (p) => [(p[0] - this.x) * this.z, (p[1] - this.y) * this.z], far = this.map.w * 0.4, near = (a, b) => Math.abs(a.x - b.x) < far;
      if (!this.layerOf(G)) {
        const me = G.s.me, cap = this.by[G.s.c[me].cap]; if (G.mates && !G.blockade(me)) for (const o of G.mates(me)) { const b = this.by[G.s.c[o].cap]; if (near(cap.p, b.p)) L.push(['gold', curve(cap.p, b.p, 0.16)]); }
        for (const [a, b] of this.map.sea) if (near(this.by[a].p, this.by[b].p) && !this.hidden(a) && !this.hidden(b)) L.push(['ship', curve(this.by[a].p, this.by[b].p, -0.12)]);
      }
      const ok = L.filter((l) => inn(scr(l[1][6]))); if (!ok.length) return false;
      const gold = ok.filter((l) => l[0] === 'gold'), T = gold.length && Math.random() < 0.5 ? gold : ok, [kind, P] = T[Math.floor(Math.random() * T.length)], S = P.map(scr);
      if (kind === 'gold') { put('fx-c', S.map((p, i) => ({ opacity: i && i < 12 ? 1 : 0, transform: `translate(${p[0]}px,${p[1]}px)` })), 3200); return true; }
      /* по суше корабль не плывёт: там он не виден */
      this.cx.save(); this.cx.setTransform(1, 0, 0, 1, 0, 0); const wet = P.map((p) => !this.items.some((i) => p[0] > i.box[0] && p[0] < i.box[2] && p[1] > i.box[1] && p[1] < i.box[3] && this.cx.isPointInPath(i.path, p[0], p[1]))); this.cx.restore();
      if (wet.filter(Boolean).length < 4) return false; const turn = S[12][0] < S[0][0] ? ' scaleX(-1)' : '';
      put('fx-p', S.map((p, i) => ({ opacity: wet[i] && i && i < 12 && wet[i - 1] && wet[i + 1] ? 0.95 : 0, transform: `translate(${p[0]}px,${p[1] + (i % 2 ? 1.5 : -1.5)}px)${turn}` })), 5200, this.fxPic(G.shipKind('ship')[1], 26)); return true;
    },
    /* бои после конца хода: видно, кто куда пошёл */
    clashes(G) {
      if (!this.fxFree() || !G.moves || this.layerOf(G)) return 0; let n = 0; const seen = new Set();
      for (const m of G.moves.slice().sort((a, b) => (G.s.prov[b.to].was === G.s.me) - (G.s.prov[a.to].was === G.s.me))) {
        if (n >= 4 || seen.has(m.to) || this.hidden(m.to) || this.hidden(m.from)) continue; const [ax, ay] = this.spotOf(m.from), [x, y] = this.spotOf(m.to);
        if (x < 10 || y < 50 || x > this.w - 10 || y > this.h - 60 || Math.abs(ax - x) > this.map.w * this.z * 0.5) continue;
        seen.add(m.to); this.fxAt = [this.x, this.y, this.z].join(); const d = n * 180, T = G.troops(m.to), who = G.unitKinds()[T.indexOf(Math.max(...T))][1], flip = x < ax ? ' scaleX(-1)' : ''; n++;
        this.fxPut('fx-p', ax, ay, [0, 0.25, 0.5, 0.75, 1].map((k, i) => ({ opacity: i === 4 ? 0 : 1, transform: `translate(${(x - ax) * k * 0.85}px,${(y - ay) * k * 0.85 - (i % 2 ? 4 : 0)}px)${flip}` })), 620, d, this.fxPic(who, 30));
        this.fxPut('fx-s', x, y - 6, [{ opacity: 0, transform: 'scale(.2) rotate(-25deg)' }, { opacity: 1, transform: 'scale(.75) rotate(8deg)', offset: 0.3 }, { opacity: 1, transform: 'scale(.62)', offset: 0.7 }, { opacity: 0, transform: 'scale(.5)' }], 700, d + 520, (e) => { e.innerHTML = art(':swords:'); });
        this.fxPut('fx-r ' + (m.win ? 'bad' : 'good'), x, y, [{ opacity: 0, transform: 'scale(.3)' }, { opacity: 0.9, transform: 'scale(1)', offset: 0.4 }, { opacity: 0, transform: 'scale(1.5)' }], 700, d + 900, (e) => { e.style.width = e.style.height = '54px'; e.style.margin = '-27px'; });
      }
      return n;
    }
  });
  /* задание «займите провинцию»: если серых земель рядом нет, советник показывает самого слабого соседа */
  const Q = Quests.prototype, now = Q.now, edge = Q.edge;
  Q.easyFoe = function () {
    const g = this.app.g, me = g.s.me, S = g.s.prov; if (g.owned(me).some((p) => g.P[p].adj.some((q) => !S[q].o))) return null;
    const L = g.neighbours(me).filter((o) => !g.hasPact(me, o) && !g.bound(me, o)), war = L.filter((o) => g.atWar(me, o)), o = (war.length ? war : L).sort((a, b) => g.power(a) - g.power(b))[0]; if (!o) return null;
    const p = g.owned(o).filter((q) => g.P[q].adj.some((r) => S[r].o === me)).sort((a, b) => g.sum(g.troops(a)) - g.sum(g.troops(b)))[0]; return p ? { o, p, war: war.length > 0 } : null;
  };
  Q.now = function () {
    const q = now.call(this); if (this.app.g.s.quest !== 2 || !q) return q; const f = this.easyFoe(); if (!f) return q;
    const n = this.app.g.s.c[f.o].n; return { ...q, t: 'Отвоюйте провинцию у соседа', how: `Серых земель рядом нет. Самый слабый сосед: ${n}. ${f.war ? 'Вы воюете, нападайте' : 'Наймите побольше войск, потом объявите войну'}` };
  };
  Q.edge = function () { const f = this.easyFoe(); return f ? f.p : edge.call(this); };
  /* задание «наймите»: в только что занятой земле нанять нельзя, поэтому показываем ту, где можно */
  $('quest').addEventListener('click', () => {
    const A = window.epoha, g = A && A.g; if (!g || g.s.quest !== 0 || g.s.task || g.s.watch || A.quests.hungry) return; const can = (p) => p && g.s.prov[p].o === g.s.me && g.recruitMax(p) > 0;
    if (!can(A.sel)) { const c = g.s.c[g.s.me].cap, p = can(c) ? c : g.owned(g.s.me).find(can); if (p) { A.panel.tab = 0; A.select(p); } }
  }, true);
  /* нужная кнопка в панели сама выезжает на экран */
  $('quest').addEventListener('click', () => setTimeout(() => {
    const A = window.epoha, at = A && A.g && !A.g.s.task && QUEST_AT[A.g.s.quest], e = at && at[0].startsWith('#sheet') && document.querySelector(at[0]), S = $('sheet'); if (!e || S.hidden) return;
    let y = 0; for (let x = e; x && x !== S; x = x.offsetParent) y += x.offsetTop; S.scrollTo({ top: Math.max(0, y - S.clientHeight / 2), behavior: 'smooth' });
  }, 320));
  setInterval(() => { const A = window.epoha; if (A && A.g && !A.dialog.isOpen && !A.coach.on && !A.march && !A.g.s.over && $('home').hidden) A.view.stroll(); }, 6000);
}
