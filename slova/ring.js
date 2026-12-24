/* Живые слова — ring.js: плитки по кругу. Можно вести пальцем или нажимать по одной */
'use strict';

class Ring {
  constructor(el, on) {
    this.el = el; this.on = on; this.sel = []; this.L = []; this.drag = false; this.tap = false;
    el.innerHTML = '<svg class="path"><polyline points=""/></svg><div class="tiles"></div><button class="mix" aria-label="Перемешать буквы"><svg viewBox="0 0 24 24"><path d="M4 7h3c4 0 6 10 10 10h3M4 17h3c1.6 0 2.8-1.6 4-3.6M13 9.6C14.1 8 15.300 7 17 7h3M18 4l3 3-3 3M18 14l3 3-3 3"/></svg></button>';
    this.box = el.querySelector('.tiles'); this.line = el.querySelector('polyline');
    el.querySelector('.mix').addEventListener('click', () => this.mix());
    el.addEventListener('pointerdown', (e) => this.down(e)); el.addEventListener('pointermove', (e) => this.move(e));
    el.addEventListener('pointerup', (e) => this.up(e)); el.addEventListener('pointercancel', () => { this.drag = false; this.clear(); });
    this.size = () => this.place(); window.addEventListener('resize', this.size); this.ro = window.ResizeObserver ? new ResizeObserver(this.size) : null; if (this.ro) this.ro.observe(el);
  }
  gone() { if (this.ro) this.ro.disconnect(); window.removeEventListener('resize', this.size); }
  set(letters) {
    this.L = letters.split(''); this.clear();
    this.box.innerHTML = this.L.map((c, i) => `<div class="tile ${c === '*' ? 'star' : ''}" data-i="${i}">${c === '*' ? '<svg viewBox="0 0 24 24"><path d="M12 2.6l2.9 6 6.5.9-4.7 4.6 1.1 6.5-5.8-3.1-5.8 3.1 1.1-6.5L2.6 9.5l6.5-.9z"/></svg>' : c.toUpperCase()}<small>${c === '*' ? '' : Letters.P[c]}</small></div>`).join('');
    this.t = [...this.box.children]; this.order = this.L.map((c, i) => i); this.place();
  }
  mix() { const o = this.order, was = o.join(); for (let k = 0; k < 9 && o.join() === was; k++) for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } this.clear(); this.place(); this.on.step(0); }
  place() {
    const w = this.el.clientWidth, h = this.el.clientHeight, n = this.L.length; if (!n || !h) return;
    const T = Math.min(70, h * 0.29, w * 0.18, h * 1.9 / n), ry = h / 2 - T * 0.58, rx = Math.min(w / 2 - T * 0.6, ry * (n > 6 ? 1.6 : 1.22)); this.T = T; this.P = [];
    this.order.forEach((i, k) => { const a = -Math.PI / 2 + k * 2 * Math.PI / n; this.P[i] = [w / 2 + Math.cos(a) * rx, h / 2 + Math.sin(a) * ry]; });
    this.t.forEach((t, i) => { t.style.setProperty('--t', T + 'px'); t.style.transform = `translate(${this.P[i][0]}px,${this.P[i][1]}px)`; }); this.safe();
  }
  /* палец по пути к нужной букве проходит мимо соседних. Сразу берём букву, только если попали почти в центр;
     если задели краем, ждём: остановился или повернул на ней — значит, она нужна, проехал прямо — нет */
  safe() {
    let m = 1e9; const P = this.P;
    for (let a = 0; a < P.length; a++) for (let b = a + 1; b < P.length; b++) for (let k = 0; k < P.length; k++) if (k !== a && k !== b) {
      const x = P[b][0] - P[a][0], y = P[b][1] - P[a][1], t = Math.max(0, Math.min(1, ((P[k][0] - P[a][0]) * x + (P[k][1] - P[a][1]) * y) / (x * x + y * y)));
      m = Math.min(m, Math.hypot(P[a][0] + x * t - P[k][0], P[a][1] + y * t - P[k][1]));
    }
    this.core = Math.min(this.T * 0.45, m * 0.62);
  }
  at(e, r) { const b = this.el.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top; this.x = x; this.y = y; let k = -1, d = r; this.P.forEach((p, i) => { const q = Math.hypot(p[0] - x, p[1] - y); if (q < d) { d = q; k = i; } }); this.near = d; return k; }
  get word() { return this.sel.map((i) => this.L[i]).join(''); }
  down(e) {
    if (e.target.closest('.mix') || !this.P || this.lock) return; const i = this.at(e, this.T * 0.68); if (i < 0) { if (this.tap) this.clear(); return; }
    try { this.el.setPointerCapture(e.pointerId); } catch (x) { /* поддельное касание */ } this.moved = false;
    if (this.tap) { if (this.sel[this.sel.length - 1] === i) { this.drag = 'end'; return; } this.add(i); this.drag = 'tap'; return; }
    this.clear(); this.drag = true; this.add(i);
  }
  take(i) { this.wait = null; clearTimeout(this.hold); if (i === this.sel[this.sel.length - 1]) return; this.moved = true; if (this.sel[this.sel.length - 2] === i) this.cut(); else this.add(i); }
  move(e) {
    if (this.drag !== true && this.drag !== 'tap') return; const w = this.wait, i = this.at(e, this.T * 0.6);
    /* ушли с буквы, которую задели краем: берём её, если палец на ней повернул */
    if (w && w.i !== i) { const a = Math.atan2(w.y - w.y0, w.x - w.x0), b = Math.atan2(this.y - w.y, this.x - w.x); let t = Math.abs(a - b); if (t > Math.PI) t = 2 * Math.PI - t; this.wait = null; clearTimeout(this.hold); if (t > 0.6) this.take(w.i); }
    if (i >= 0 && i !== this.sel[this.sel.length - 1]) {
      if (this.near < this.core) this.take(i);
      else if (!this.wait) { const s = this.sel.length ? this.P[this.sel[this.sel.length - 1]] : [this.x, this.y]; this.wait = { i, x0: s[0], y0: s[1], x: this.x, y: this.y, d: this.near }; this.hold = setTimeout(() => { if (this.wait && this.wait.i === i && this.drag) { this.take(i); this.draw(true); } }, 160); }
      else if (this.near < this.wait.d) Object.assign(this.wait, { x: this.x, y: this.y, d: this.near });
    }
    this.draw(true);
  }
  up() {
    if (this.wait && this.drag) this.take(this.wait.i); clearTimeout(this.hold); this.wait = null;
    const d = this.drag; this.drag = false; if (!d) return;
    /* одно нажатие: собираем по буквам, повторное нажатие на последнюю отправляет слово */
    if (d === 'end') return this.send(); if (this.moved) return this.send();
    this.tap = true; this.draw(); this.on.pick(this.word, true);
  }
  send() { const w = this.word; this.tap = false; this.draw(); if (w.length < 2) return this.clear(); this.on.word(w, this.sel.slice()); }
  add(i) { if (this.sel.includes(i)) return; this.sel.push(i); this.t[i].classList.add('on'); this.t[i].style.rotate = (this.sel.length % 2 ? -4 : 4) + 'deg'; this.draw(this.drag === true); this.on.step(this.sel.length - 1); this.on.pick(this.word, this.tap); }
  cut() { const i = this.sel.pop(); this.t[i].classList.remove('on'); this.t[i].style.rotate = ''; this.on.pick(this.word, this.tap); }
  clear() { this.sel.forEach((i) => { this.t[i].classList.remove('on'); this.t[i].style.rotate = ''; }); this.sel = []; this.tap = false; this.wait = null; clearTimeout(this.hold); this.line.setAttribute('points', ''); this.on.pick('', false); }
  draw(live) { const p = this.sel.map((i) => this.P[i].join()); if (live && p.length) p.push(this.x + ',' + this.y); this.line.setAttribute('points', p.join(' ')); }
}
