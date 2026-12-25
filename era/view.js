/* Карта на canvas: рисуется только когда что-то поменялось, поэтому не греет телефон. */
class MapView {
  constructor(canvas) {
    this.el = canvas; this.cx = canvas.getContext('2d');
    this.z = 1; this.x = 0; this.y = 0; this.pad = { t: 0, b: 0, r: 0 };
    this.sel = null; this.targets = new Set(); this.flash = {};
    this.onTap = () => {}; this.onSlow = () => {};
    const ro = new ResizeObserver(() => this.resize()); ro.observe(canvas);
    this.bind();
  }
  load(map) {
    if (this.map === map) return;
    this.map = map; this.items = map.provinces.map((p) => ({ p, path: new Path2D(p.d), box: this.boxOf(p.d) }));
    this.by = {}; this.items.forEach((i) => { this.by[i.p.id] = i; });
    this.lakes = new Path2D(map.lakes || '');
    this.decorate();
  }
  boxOf(d) {
    const b = [1e9, 1e9, -1e9, -1e9];
    for (const s of d.split(/[MLZ]/)) { if (!s) continue; const [x, y] = s.split(' ').map(Number); b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], y); b[2] = Math.max(b[2], x); b[3] = Math.max(b[3], y); }
    return b;
  }
  /* деревья, горы и барханы: места считаются один раз */
  decorate() {
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    this.cx.setTransform(1, 0, 0, 1, 0, 0);
    for (const it of this.items) {
      it.deco = [];
      const xy = it.p.d.split(/[MLZ]/).filter(Boolean).map((s) => s.split(' ').map(Number));
      const xs = xy.map((a) => a[0]), ys = xy.map((a) => a[1]);
      const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
      for (let n = 0; n < 70 && it.deco.length < 9; n++) {
        const x = x0 + rnd() * (x1 - x0), y = y0 + rnd() * (y1 - y0);
        if (Math.abs(x - it.p.x) < 34 && Math.abs(y - it.p.y - 4) < 26) continue;
        if (it.deco.some((d) => Math.hypot(d[0] - x, d[1] - y) < 17)) continue;
        if ([[0, 0], [-7, 3], [7, 3], [0, -9]].every(([a, b]) => this.cx.isPointInPath(it.path, x + a, y + b)) && !this.cx.isPointInPath(this.lakes, x, y)) it.deco.push([x, y, 0.8 + rnd() * 0.5]);
      }
      it.deco.sort((a, b) => a[1] - b[1]);
    }
  }
  clear() { this.sel = null; this.targets.clear(); }
  /* столица маленькой страны должна быть видна крупно */
  zoomFor(id) { const b = this.by[id].box; return Math.min(2.2, Math.max(0.95, 78 / Math.sqrt((b[2] - b[0]) * (b[3] - b[1])))); }
  resize() {
    const d = Math.min(this.fine === false ? 1 : 2, window.devicePixelRatio || 1), w = this.el.clientWidth, h = this.el.clientHeight;
    if (!w || !h) return;
    this.d = d; this.w = w; this.h = h; this.el.width = Math.round(w * d); this.el.height = Math.round(h * d);
    if (this.map) { this.clamp(); this.draw(); }
  }
  fit() {
    const w = this.w - this.pad.r, h = this.h - this.pad.t - this.pad.b;
    this.z = Math.min(w / this.map.w, h / this.map.h);
    this.x = this.map.w / 2 - w / 2 / this.z; this.y = this.map.h / 2 - (this.pad.t + h / 2) / this.z;
    this.draw();
  }
  minZ() { return Math.min((this.w - this.pad.r) / this.map.w, Math.max(120, this.h - 60) / this.map.h) * 0.9; }
  clamp() {
    this.z = Math.max(this.minZ(), Math.min(4, this.z));
    const cx = this.x + this.w / 2 / this.z, cy = this.y + this.h / 2 / this.z;
    this.x += Math.max(0, Math.min(this.map.w, cx)) - cx; this.y += Math.max(0, Math.min(this.map.h + 120, cy)) - cy;
  }
  go(id, z) {
    const p = this.by[id].p, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const Z = z || Math.max(this.z, 0.85), w = this.w - this.pad.r, h = this.h - this.pad.t - this.pad.b;
    const to = [p.x - w / 2 / Z, p.y - (this.pad.t + h / 2) / Z, Z], from = [this.x, this.y, this.z], t0 = performance.now();
    cancelAnimationFrame(this.anim);
    const step = (t) => {
      const k = calm ? 1 : Math.min(1, (t - t0) / 260), e = 1 - Math.pow(1 - k, 3);
      [this.x, this.y, this.z] = from.map((v, i) => v + (to[i] - v) * e);
      if (k < 1) this.quick(); else this.paint();
      if (k < 1) this.anim = requestAnimationFrame(step);
    };
    this.anim = requestAnimationFrame(step);
  }
  /* показать сразу несколько провинций между верхней и нижней панелями */
  frame(ids) {
    const P = ids.map((i) => this.by[i].p), x = P.map((p) => p.x), y = P.map((p) => p.y);
    const x0 = Math.min(...x) - 40, x1 = Math.max(...x) + 40, y0 = Math.min(...y) - 30, y1 = Math.max(...y) + 40;
    const w = this.w - this.pad.r, h = this.h - this.pad.t - this.pad.b;
    /* путь через край карты не показать целиком — остаёмся как есть */
    if (x1 - x0 > this.map.w * 0.55) return this.draw();
    this.z = Math.max(0.3, Math.min(this.z, w / (x1 - x0), h / (y1 - y0)));
    this.x = (x0 + x1) / 2 - w / 2 / this.z; this.y = (y0 + y1) / 2 - (this.pad.t + h / 2) / this.z; this.draw();
  }
  draw() { if (!this.raf) this.raf = requestAnimationFrame(() => { this.raf = 0; this.paint(); }); }

  hit(px, py) {
    const x = this.x + px / this.z, y = this.y + py / this.z;
    this.cx.setTransform(1, 0, 0, 1, 0, 0);
    const it = this.items.find((i) => this.cx.isPointInPath(i.path, x, y));
    if (it) return it.p.id;
    const near = this.items.map((i) => [i.p.id, Math.hypot(i.p.x - x, i.p.y - y) * this.z]).sort((a, b) => a[1] - b[1])[0];
    return near[1] < 30 ? near[0] : null;
  }
  bind() {
    const pts = new Map(); let moved = 0, dist = 0;
    const at = (e) => { const r = this.el.getBoundingClientRect(); return this.turned ? [e.clientY - r.top, r.right - e.clientX] : [e.clientX - r.left, e.clientY - r.top]; };
    this.el.addEventListener('pointerdown', (e) => { cancelAnimationFrame(this.anim); try { this.el.setPointerCapture(e.pointerId); } catch (x) { /* не страшно */ } pts.set(e.pointerId, at(e)); if (pts.size === 1) moved = 0; else moved = 99; dist = 0; });
    this.el.addEventListener('pointermove', (e) => {
      if (!pts.has(e.pointerId) || !this.map) return;
      const old = pts.get(e.pointerId), now = at(e); pts.set(e.pointerId, now);
      if (pts.size === 1) {
        moved += Math.hypot(now[0] - old[0], now[1] - old[1]);
        if (moved > 7) { this.x -= (now[0] - old[0]) / this.z; this.y -= (now[1] - old[1]) / this.z; this.clamp(); this.quick(); }
      } else {
        const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]);
        if (dist) this.zoom(d / dist, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
        dist = d;
      }
    });
    const up = (e) => { if (!pts.delete(e.pointerId)) return; dist = 0; if (!pts.size && moved <= 7 && e.type === 'pointerup' && this.map) this.onTap(this.hit(...at(e))); };
    this.el.addEventListener('pointerup', up); this.el.addEventListener('pointercancel', up);
    this.el.addEventListener('wheel', (e) => { e.preventDefault(); if (this.map) this.zoom(Math.exp(-e.deltaY * 0.0015), ...at(e)); }, { passive: false });
  }
  zoom(k, px, py) {
    const x = this.x + px / this.z, y = this.y + py / this.z;
    this.z = Math.max(this.minZ(), Math.min(4, this.z * k)); this.x = x - px / this.z; this.y = y - py / this.z; this.clamp(); this.quick();
  }

  /* зернистая «бумага»: пятна рисуются один раз и повторяются плиткой */
  grain(dark) {
    const t = document.createElement('canvas'); t.width = t.height = 640; const c = t.getContext('2d');
    let seed = dark ? 11 : 5; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 420; i++) {
      const x = rnd() * 640, y = rnd() * 640, r = 10 + rnd() * 62;
      c.fillStyle = rnd() < 0.5 ? 'rgba(18,24,26,.03)' : 'rgba(255,250,235,.022)';
      for (const [a, b] of [[0, 0], [640, 0], [-640, 0], [0, 640], [0, -640]]) { c.beginPath(); c.ellipse(x + a, y + b, r, r * (0.4 + rnd() * 0.5), rnd() * 3, 0, 7); c.fill(); }
    }
    for (let i = 0; i < 6500; i++) { c.fillStyle = rnd() < 0.6 ? 'rgba(15,20,22,.1)' : 'rgba(255,255,245,.08)'; c.fillRect(rnd() * 640, rnd() * 640, 1.2, 1.2); }
    return this.cx.createPattern(t, 'repeat');
  }

  /* пока палец двигает карту, показываем готовый снимок, а полностью рисуем реже: так плавно и на слабом телефоне */
  quick() {
    if (this.qf) return;
    this.qf = requestAnimationFrame(() => {
      this.qf = 0; const now = performance.now(), s = this.shot;
      clearTimeout(this.idle); this.idle = setTimeout(() => this.paint(), 90);
      if (!s || now - this.last > Math.max(140, this.cost * 5)) { this.paint(); return; }
      const c = this.cx, k = this.z / s.z;
      c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#536b75'; c.fillRect(0, 0, this.el.width, this.el.height);
      c.drawImage(s.el, (s.x - this.x) * this.z * this.d, (s.y - this.y) * this.z * this.d, s.el.width * k, s.el.height * k);
    });
  }
  paint() {
    clearTimeout(this.idle);
    const t = performance.now(); this.full(); this.last = performance.now(); this.cost = this.last - t;
    /* телефон не успевает: сами включаем лёгкую графику */
    if (this.fine !== false && this.cost > 110 && (this.slow = (this.slow || 0) + 1) === 4) this.onSlow();
    if (!this.w || !this.map) return;
    const s = this.shot = this.shot || { el: document.createElement('canvas') };
    if (s.el.width !== this.el.width || s.el.height !== this.el.height) { s.el.width = this.el.width; s.el.height = this.el.height; }
    const c = s.el.getContext('2d'); c.drawImage(this.el, 0, 0); s.x = this.x; s.y = this.y; s.z = this.z;
  }
  full() {
    const c = this.cx, z = this.z * this.d, G = this.game;
    if (!this.w || !this.map) return;
    this.pat = this.pat || this.grain();
    const R = [this.x - 30, this.y - 30, this.x + this.w / this.z + 30, this.y + this.h / this.z + 30];
    const vis = this.items.filter((i) => i.box[0] < R[2] && i.box[2] > R[0] && i.box[1] < R[3] && i.box[3] > R[1]);
    c.setTransform(1, 0, 0, 1, 0, 0); const paint = G ? this.layerOf(G) : null, data = paint && this.layer !== 'ties' && this.layer !== 'faith' && !LAYERS[this.layer].flat;
    c.fillStyle = data ? '#3d4346' : '#536b75'; c.fillRect(0, 0, this.el.width, this.el.height);
    c.setTransform(z, 0, 0, z, -this.x * z, -this.y * z);
    c.lineJoin = c.lineCap = 'round';
    if (this.fine !== false) { c.fillStyle = this.pat; c.fillRect(this.x, this.y, this.w / this.z, this.h / this.z); }
    /* мягкая тень воды у берега */
    c.strokeStyle = 'rgba(28,42,48,.13)'; for (const w of this.fine === false ? [12] : this.z < 0.45 ? [22, 9] : [34, 24, 15, 8]) { c.lineWidth = w; for (const it of vis) c.stroke(it.path); }
    c.setLineDash([1, 7]); c.lineWidth = 1.8; c.strokeStyle = 'rgba(225,232,230,.45)'; c.beginPath();
    const far = this.map.w * 0.55;
    for (const [a, b] of G && G.sails ? this.map.sea.concat(this.map.ocean) : this.map.sea) { const p = this.by[a].p, q = this.by[b].p; 
      /* путь через край карты: рисуем короткие хвосты к краям */
      if (Math.abs(p.x - q.x) > far) { const [l, r] = p.x < q.x ? [p, q] : [q, p]; c.moveTo(l.x, l.y); c.lineTo(l.x - 130, l.y); c.moveTo(r.x, r.y); c.lineTo(r.x + 130, r.y); continue; }
      c.moveTo(p.x, p.y); c.quadraticCurveTo((p.x + q.x) / 2 + (q.y - p.y) * 0.12, (p.y + q.y) / 2 - (q.x - p.x) * 0.12, q.x, q.y); }
    c.stroke(); c.setLineDash([]);
    const plain = !!(G && G.people && !paint), now = performance.now(); this.freshPaint(G, plain);
    for (const it of vis) { const o = G && G.s.prov[it.p.id].o; const col = paint ? paint(it) : G && this.hidden(it.p.id) ? '#3d4b51' : o ? G.s.c[o].color : '#8f918b'; if (plain) this.tint(c, it, G, col, now); else { c.fillStyle = col; c.fill(it.path); } }
    if (G && !paint && this.snow) this.snow(c, vis, G);
    if (data && this.layer === 'pop') this.crowd(c, vis, G);
    if (!data && this.z > 0.55 && this.fine !== false) for (const it of vis) this.scenery(c, it);
    if (!data && this.fine !== false) { c.fillStyle = this.pat; for (const it of vis) c.fill(it.path); }
    /* границы: мягкая тень и тонкая тёмная линия */
    c.strokeStyle = 'rgba(20,26,28,.13)'; c.lineWidth = 6; if (this.z > 0.45) for (const it of vis) c.stroke(it.path);
    c.strokeStyle = '#262d30'; c.lineWidth = Math.max(1.1, 1.1 / this.z); for (const it of vis) c.stroke(it.path);
    c.fillStyle = '#4b626c'; c.fill(this.lakes); c.strokeStyle = 'rgba(28,40,46,.8)'; c.lineWidth = 1.2; c.stroke(this.lakes);
    /* назревающее восстание у себя: красный отсвет */
    if (G) for (const it of vis) { const x = G.s.prov[it.p.id]; if (!data && x.o && x.o === G.s.me && x.u >= 50) { c.fillStyle = `rgba(190,40,25,${Math.min(0.5, (x.u - 40) / 120)})`; c.fill(it.path); } }
    for (const id of this.targets) {
      const it = this.by[id]; c.fillStyle = 'rgba(255,240,205,.22)'; c.fill(it.path); c.lineWidth = 2.4 / this.z; c.strokeStyle = '#f0c987'; c.setLineDash([7 / this.z, 5 / this.z]); c.stroke(it.path); c.setLineDash([]);
    }
    if (this.sel) { const it = this.by[this.sel]; c.lineWidth = 5 / this.z; c.strokeStyle = '#1c2224'; c.stroke(it.path); c.lineWidth = 2.4 / this.z; c.strokeStyle = '#f3efe2'; c.stroke(it.path); }
    if (G && G.mates && !data && !G.s.watch && !this.targets.size) this.routes(c, G);
    c.setTransform(this.d, 0, 0, this.d, 0, 0);
    if (this.moving && !this.mf) this.mf = requestAnimationFrame(() => { this.mf = 0; this.paint(); });
    if (G) { if (!data && G.s.log) this.navy(c, G); if (!data) for (const it of vis) if (!this.hidden(it.p.id)) this.label(c, it, G); this.names(c, G); this.arrow(c, G); this.marches(c, G); if (this.sel && !this.hidden(this.sel)) this.label(c, this.by[this.sel], G); if (G.s && this.aimed) this.aims(c); }
  }
  /* неизвестные земли на карте мира */
  hidden(id) { const G = this.game; return !!(G && G.s.known && G.seenP && !G.seenP(id)); }
  /* красная стрелка: сюда ударит заклятый враг */
  arrow(c, G) {
    const A = G.s.aim; if (!A) return; const a = this.by[A.from].p, b = this.by[A.to].p, x1 = (a.x - this.x) * this.z, y1 = (a.y - this.y) * this.z, x2 = (b.x - this.x) * this.z, y2 = (b.y - this.y) * this.z, t = Math.atan2(y2 - y1, x2 - x1), L = 16, ex = x2 - Math.cos(t) * 14, ey = y2 - Math.sin(t) * 14;
    for (const [w, col] of [[9, '#1b2123'], [5.5, '#e0503a']]) { c.lineWidth = w; c.strokeStyle = c.fillStyle = col; c.beginPath(); c.moveTo(x1, y1); c.lineTo(ex - Math.cos(t) * 8, ey - Math.sin(t) * 8); c.stroke(); const k = w > 6 ? 1.35 : 1; c.beginPath(); c.moveTo(ex + Math.cos(t) * 4 * k, ey + Math.sin(t) * 4 * k); c.lineTo(ex - Math.cos(t - 0.5) * L * k, ey - Math.sin(t - 0.5) * L * k); c.lineTo(ex - Math.cos(t + 0.5) * L * k, ey - Math.sin(t + 0.5) * L * k); c.closePath(); c.fill(); }
  }
  /* дальние походы: белый пунктир до цели и флажок на конце */
  marches(c, G) {
    if (!G.ways || !G.ways().length || G.s.watch) return;
    const X = (p) => (p.x - this.x) * this.z, Y = (p) => (p.y - this.y) * this.z;
    for (const w of G.ways()) {
      const key = `${G.s.turn}|${w.at}|${w.to}|${G.s.prov[w.to].o}`; if (w.key !== key) { Object.defineProperty(w, 'key', { value: key, writable: true, configurable: true }); Object.defineProperty(w, 'line', { value: G.wayFind(w.at, w.to), writable: true, configurable: true }); }
      if (!w.line) continue; const P = w.line.map((id) => this.by[id].p);
      c.beginPath(); P.forEach((p, i) => { if (!i || Math.abs(p.x - P[i - 1].x) > this.map.w * 0.55) c.moveTo(X(p), Y(p)); else c.lineTo(X(p), Y(p)); });
      c.lineJoin = 'round'; c.setLineDash([]); c.lineWidth = 6; c.strokeStyle = 'rgba(24,30,32,.6)'; c.stroke(); c.setLineDash([9, 7]); c.lineWidth = 3; c.strokeStyle = '#fff6dc'; c.stroke(); c.setLineDash([]);
      const e = P[P.length - 1], x = X(e), y = Y(e); c.lineWidth = 2; c.strokeStyle = '#1b2123'; c.fillStyle = '#e0503a'; c.beginPath(); c.arc(x, y, 8, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#fff6dc'; c.beginPath(); c.arc(x, y, 3, 0, 7); c.fill();
    }
  }
  /* торговые пути игрока: золотой пунктир от столицы к столице */
  routes(c, G) {
    const me = G.s.me, k = G.s.c[me], a = k && this.by[k.cap]; if (!a || G.blockade(me)) return;
    for (const o of G.mates(me)) {
      const b = this.by[G.s.c[o].cap].p, p = a.p; if (Math.abs(p.x - b.x) > this.map.w * 0.55) continue;
      const mx = (p.x + b.x) / 2 - (b.y - p.y) * 0.16, my = (p.y + b.y) / 2 + (b.x - p.x) * 0.16;
      c.beginPath(); c.moveTo(p.x, p.y); c.quadraticCurveTo(mx, my, b.x, b.y);
      c.setLineDash([]); c.lineWidth = 4 / this.z; c.strokeStyle = 'rgba(24,30,32,.45)'; c.stroke();
      c.setLineDash([7 / this.z, 6 / this.z]); c.lineWidth = 2.2 / this.z; c.strokeStyle = '#efc56c'; c.stroke(); c.setLineDash([]);
    }
  }
  /* рельеф еле заметен, чтобы не спорил с цветом державы */
  scenery(c, it) {
    const t = it.p.land; if (t === 'plain') return;
    c.strokeStyle = 'rgba(22,28,30,.26)'; c.fillStyle = 'rgba(22,28,30,.15)'; c.lineWidth = 1.1;
    for (const [x, y, k] of it.deco) {
      c.beginPath();
      if (t === 'mount') { c.moveTo(x - 8 * k, y + 4 * k); c.lineTo(x, y - 7 * k); c.lineTo(x + 8 * k, y + 4 * k); c.moveTo(x, y - 7 * k); c.lineTo(x + 1.5 * k, y + 1 * k); } else if (t === 'desert' || t === 'tundra' || t === 'ice') { c.moveTo(x - 7 * k, y); c.quadraticCurveTo(x - 3 * k, y - 4 * k, x, y); c.quadraticCurveTo(x + 3 * k, y - 3 * k, x + 6 * k, y); } else { c.arc(x, y - 3 * k, 3.4 * k, 0, 7); c.fill(); c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 3.5 * k); }
      c.stroke();
    }
  }
  label(c, it, G) {
    const x = (it.p.x - this.x) * this.z, y = (it.p.y - this.y) * this.z;
    if (x < -60 || y < -40 || x > this.w + 60 || y > this.h + 40) return;
    if (this.z < 0.24 && !(G.s.prov[it.p.id].o === G.s.me)) return;
    const s = G.s.prov[it.p.id], a = G.sum(s.a), n = a + G.sum(s.t), size = Math.sqrt((it.box[2] - it.box[0]) * (it.box[3] - it.box[1])) * this.z, k = Math.max(0.56, Math.min(1.2, this.z * 0.95 + 0.2, size / 48)), mine = s.o === G.s.me, C = s.o && G.s.c[s.o], cap = C && C.cap === it.p.id;
    if (!cap && !mine && (this.z < 0.5 || size < (s.o ? 26 : 34))) return;
    c.save(); c.translate(x, y); c.scale(k, k); c.lineJoin = 'round';
    /* город */
    c.fillStyle = '#e4e0d2'; c.strokeStyle = '#22292b'; c.lineWidth = 1.4;
    if (cap) this.city(c, G); else { c.beginPath(); c.ellipse(-8, 7, 4.6, 2.8, 0, 0, 7); c.fill(); c.stroke(); }
    /* фигурки только там, где для них просторно; иначе одно число, чтобы карта читалась */
    if (n && !cap && !mine && (size < (s.o ? 50 : 84) || this.calm(it.p.id, G))) {
      c.font = 'italic 700 15px "Golos Text",sans-serif'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.lineWidth = 3.4; c.strokeStyle = '#1b2123'; c.fillStyle = '#efe9d6'; c.strokeText(n, 0, 3); c.fillText(n, 0, 3);
    } else if (n) {
      /* солдат с флагом державы */
      const px = cap ? 9 : 2;
      c.fillStyle = mine ? '#fbf7ea' : '#d5d2c6'; c.lineWidth = 1.5;
      const T = G.unitKinds && G.troops(it.p.id), who = T && G.unitKinds()[T.indexOf(Math.max(...T))][1];
      if (!(who && k > 0.62 && this.sprite(c, who, px - 17, -14, 25))) { c.beginPath(); c.moveTo(px - 3.2, 9); c.lineTo(px - 2.6, 0); c.quadraticCurveTo(px, -3, px + 2.6, 0); c.lineTo(px + 3.2, 9); c.closePath(); c.stroke(); c.fill();
      c.beginPath(); c.arc(px, -5, 3, 0, 7); c.stroke(); c.fill(); }
      c.beginPath(); c.moveTo(px + 5, 9); c.lineTo(px + 5, -17); c.lineWidth = 3; c.stroke(); c.strokeStyle = '#d9d3c2'; c.lineWidth = 1.3; c.stroke();
      /* флаг державы; у своих войск золотая рамка */
      const pic = C && this.flagPic(C.id || s.o, C, G.year ? G.year() : G.y); c.lineWidth = mine ? 3.4 : 2.4; c.strokeStyle = mine ? '#efc56c' : '#22292b'; c.beginPath(); c.rect(px + 5.6, -19, 16, 11.500); c.stroke(); c.fillStyle = C ? C.color : '#8f918b'; c.fill();
      if (pic) c.drawImage(pic, px + 5.6, -19, 16, 11.500);
      c.font = 'italic 700 15px "Golos Text",sans-serif'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.lineWidth = 3.4; c.strokeStyle = '#1b2123'; c.fillStyle = mine ? (a ? '#fff' : '#a9b2b0') : '#efe9d6';
      c.strokeText(n, px + 9, 3); c.fillText(n, px + 9, 3);
    }
    if (size > 74 && s.b) { let n = 0; for (const w of ['silo', 'base', 'airfield', 'airport', 'factory', 'port', 'dock', 'station', 'windmill', 'bank', 'library']) if (s.b[w] && n < 3) { if (w === 'factory') continue; this.sprite(c, RULES.BUILD[w].pic, -24 + n * 17, 12, 17); n++; } }
    /* зелёный знак болезни и ромб чуда */
    if (s.ill && size > 18) { c.beginPath(); c.arc(-17, -9, 5, 0, 7); c.lineWidth = 2; c.strokeStyle = '#1b2123'; c.stroke(); c.fillStyle = '#9ccf5a'; c.fill(); c.fillStyle = '#1b2123'; c.fillRect(-17.900, -12, 1.8, 6); c.fillRect(-20, -9.900, 6, 1.8); }
    if (size > 26 && G.isWonder(it.p.id)) { c.beginPath(); c.moveTo(-8, -20); c.lineTo(-3, -14); c.lineTo(-8, -8); c.lineTo(-13, -14); c.closePath(); c.lineWidth = 2; c.strokeStyle = '#1b2123'; c.stroke(); c.fillStyle = '#e9e2ff'; c.fill(); }
    /* звезда полководца */
    if (s.g && (mine || size > 30)) { c.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 2.4 : 5.6, t = i * Math.PI / 5 - Math.PI / 2; c.lineTo((cap ? 9 : 2) + Math.cos(t) * r, -14 + Math.sin(t) * r); } c.closePath(); c.lineWidth = 2; c.strokeStyle = '#22292b'; c.stroke(); c.fillStyle = '#efc56c'; c.fill(); }
    c.textAlign = 'center'; c.textBaseline = 'middle';
    /* название региона видно только у выбранного */
    if (this.sel === it.p.id) { c.font = '700 13px "Golos Text",sans-serif'; c.lineWidth = 3.4; c.strokeStyle = 'rgba(24,30,32,.9)'; c.fillStyle = '#ffe2a6'; c.strokeText(it.p.name, 0, 21); c.fillText(it.p.name, 0, 21); }
    c.restore();
  }
  /* далёкая чужая земля: одно число без солдата и флага, чтобы вокруг своих границ было просторно */
  calm(id, G) {
    if (this.sel === id || this.targets.has(id) || G.s.watch || !G.s.me) return false; const key = `${G.s.turn}|${G.owned(G.s.me).length}`;
    if (this.nearK !== key || this.nearG !== G) { this.nearK = key; this.nearG = G; this.near = new Set(G.owned(G.s.me).flatMap((p) => G.P[p].adj)); }
    const o = G.s.prov[id].o; return !this.near.has(id) && !(o && G.atWar && G.atWar(G.s.me, o));
  }
  inside(it, x, y) { this.cx.save(); this.cx.setTransform(1, 0, 0, 1, 0, 0); const r = this.cx.isPointInPath(it.path, x, y); this.cx.restore(); return r; }
  static lines(t) {
    if (t.length < 15 || !t.includes(' ')) return [t];
    const W = t.split(' '); let best = [t], len = 99;
    for (let i = 1; i < W.length; i++) { const a = W.slice(0, i).join(' '), b = W.slice(i).join(' '), n = Math.max(a.length, b.length); if (n < len) { len = n; best = [a, b]; } }
    return best;
  }
  /* названия стран: посередине их земель, у больших держав крупнее */
  /* имена целей поверх флажков: видно, куда нажимать */
  aims(c) {
    c.save(); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.font = '700 13px "Golos Text",sans-serif'; c.lineWidth = 3.6; c.strokeStyle = 'rgba(24,30,32,.95)'; c.fillStyle = '#ffe2a6';
    for (const id of this.targets) { if (this.hidden(id)) continue; const p = this.by[id].p, k = Math.min(1.2, this.z * 0.95 + 0.2), x = (p.x - this.x) * this.z, y = (p.y - this.y) * this.z + 21 * k; c.strokeText(p.name, x, y); c.fillText(p.name, x, y);
      /* чья это земля: у чужой под именем стоит страна */
      const G = this.game, o = G.s.prov[id].o, C = o && o !== G.s.me && G.s.c[o]; if (!C || C.n === p.name) continue; c.save(); c.font = '700 11px "Golos Text",sans-serif'; c.fillStyle = '#dfe3dd'; c.strokeText(C.n, x, y + 13); c.fillText(C.n, x, y + 13); c.restore(); }
    c.restore();
  }
  /* выбираем цель: вместо стран подписаны сами земли, чтобы не путаться */
  get aimed() { return this.targets.size > 0 && this.targets.size < 10; }
  names(c, G) {
    if (this.aimed) return;
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; const put = [], busy = this.busySpots(G);
    if (this.sel) { const p = this.by[this.sel].p; put.push([(p.x - this.x) * this.z, (p.y - this.y) * this.z + 21, 48, 14]); }
    const all = G.alive().map((o) => ({ o, L: G.owned(o).filter((p) => !this.hidden(p)).map((p) => this.by[p]) })).filter((x) => x.L.length).sort((a, b) => (b.o === G.s.me) - (a.o === G.s.me) || b.L.length - a.L.length);
    for (const { o, L } of all) {
      /* имя уже написано у выбранной провинции */
      if (this.sel && G.s.prov[this.sel].o === o && this.by[this.sel].p.name === G.s.c[o].n) continue;
      let sx = 0, sy = 0, sw = 0;
      for (const i of L) { const w = (i.box[2] - i.box[0]) * (i.box[3] - i.box[1]); sx += i.p.x * w; sy += i.p.y * w; sw += w; }
      sx /= sw; sy /= sw;
      const mid = L.reduce((a, b) => (Math.hypot(a.p.x - sx, a.p.y - sy) <= Math.hypot(b.p.x - sx, b.p.y - sy) ? a : b)).p;
      const me = o === G.s.me, t = G.s.c[o].n, size = Math.max(me ? 13 : 11, Math.min(24, Math.sqrt(sw) * this.z / 13));
      const x = (mid.x - this.x) * this.z, y0 = (mid.y - this.y) * this.z + 14 * Math.min(1.2, this.z * 0.95 + 0.2) + size * 0.6;
      if (x < -80 || y0 < 0 || x > this.w + 80 || y0 > this.h + 10) continue;
      c.font = `italic 700 ${size.toFixed(1)}px "Golos Text",sans-serif`; 
      /* длинное название — в две строки, чтобы не залезать на соседей */
      const T = MapView.lines(t), w = Math.max(...T.map((v) => c.measureText(v).width)) / 2 + 3, tall = T.length > 1 ? size * 1.6 : size;
      /* тесно — пробуем ниже или выше */
      /* сдвинутая подпись не должна лечь на чужую землю */
      const home = (v) => { const X = this.x + x / this.z, Y = this.y + v / this.z; return L.some((i) => X > i.box[0] && X < i.box[2] && Y > i.box[1] && Y < i.box[3] && this.inside(i, X, Y)); };
      const Ys = [y0, y0 + size * 1.25, y0 - 34 - size].filter((v, n) => (!n || home(v)) && !put.some((r) => Math.abs(r[0] - x) < r[2] + w && Math.abs(r[1] - v) < (r[3] + tall) * 0.6));
      /* лучше там, где нет войск и городов */
      const y = Ys.find((v) => !busy.some((r) => Math.abs(r[0] - x) < r[2] + w - 4 && Math.abs(r[1] - v) < r[3] + tall * 0.42)) || Ys[0];
      if (y === undefined) continue;
      put.push([x, y, w, tall]); c.lineWidth = size > 15 ? 4 : 3; c.strokeStyle = 'rgba(24,30,32,.8)'; c.fillStyle = me ? '#fff' : '#e2dccb';
      T.forEach((v, n) => { const Y = y + (n - (T.length - 1) / 2) * size * 1.05; c.strokeText(v, x, Y); c.fillText(v, x, Y); });
    }
  }
}
