/* Змейка — view.js: рисует поле, ягоды и змей. Camera (камера), View (кадр). Правил игры здесь нет */
'use strict';

class View {
  constructor(el) {
    this.el = el; this.c = el.getContext('2d', { alpha: false, desynchronized: true }); this.x = 0; this.y = 0; this.z = 1; this.q = Math.min(2, window.devicePixelRatio || 1); this.slow = 0; this.fx = []; this.shake = 0; this.side = 0; this.pre = {}; this.moths = []; this.size(); this.grounds = []; this.glade(0);
  }
  size() { this.w = this.el.clientWidth || 360; this.h = this.el.clientHeight || 640; this.el.width = Math.round(this.w * this.q); this.el.height = Math.round(this.h * this.q); }
  /* телефон не успевает: рисуем чуть менее чётко, зато плавно */
  watch(ms) { this.slow = this.slow * 0.96 + (ms > 24 ? 1 : 0) * 0.04; if (this.slow > 0.5 && this.q > 1) { this.q = Math.max(1, this.q - 0.35); this.slow = 0; this.size(); } }
  static box(n) { const c = document.createElement('canvas'); c.width = c.height = n; return c; }

  /* солнечная поляна: трава пучками, клевер, ромашки и камешки. Рисуется один раз, потом повторяется плиткой */
  glade(i) { this.gl = GLADES[i]; this.ground = this.grounds[i] || (this.grounds[i] = this.makeGround(GLADES[i])); }
  makeGround(G) {
    const N = 1024, el = View.box(N), c = el.getContext('2d'); let s = 11; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const put = (n, r, f) => { for (let i = 0; i < n; i++) { const x = rnd() * N, y = rnd() * N, q = Array.from({ length: 12 }, rnd); for (const a of [-N, 0, N]) for (const b of [-N, 0, N]) if (x + a > -r && x + a < N + r && y + b > -r && y + b < N + r) { c.save(); c.translate(x + a, y + b); f(q); c.restore(); } } };
    const C = G.c, id = G.id; c.fillStyle = C[0]; c.fillRect(0, 0, N, N);
    put(26, 240, (q) => { const r = 110 + q[0] * 130, g = c.createRadialGradient(0, 0, 0, 0, 0, r), k = q[1] < 0.5 ? C[1] : C[2]; g.addColorStop(0, `rgba(${k},.75)`); g.addColorStop(1, `rgba(${k},0)`); c.fillStyle = g; c.fillRect(-r, -r, r * 2, r * 2); });
    c.lineCap = 'round'; if (id === 'swamp') { put(16, 90, (q) => { const r = 34 + q[0] * 44; c.rotate(q[1] * 7); c.fillStyle = '#5c8f8d'; c.beginPath(); c.ellipse(0, 0, r, r * 0.62, 0, 0, 7); c.fill(); c.fillStyle = '#7fb0a8'; c.beginPath(); c.ellipse(-r * 0.1, -r * 0.08, r * 0.8, r * 0.44, 0, 0, 7); c.fill(); if (q[2] < 0.7) { c.fillStyle = '#3f7d46'; c.beginPath(); c.moveTo(r * 0.2, 0); c.arc(r * 0.2, 0, 11, 0.4, 6); c.fill(); if (q[3] < 0.5) { c.fillStyle = '#f7b7d2'; for (let i = 0; i < 6; i++) { c.beginPath(); c.ellipse(r * 0.2 + Math.cos(i) * 4, Math.sin(i) * 4, 4.5, 2.4, i, 0, 7); c.fill(); } } } }); }
    if (id === 'desert') put(60, 80, (q) => { c.strokeStyle = 'rgba(190,146,84,.45)'; c.lineWidth = 3; const l = 30 + q[0] * 40; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-l, i * 11); c.quadraticCurveTo(-l * 0.4, i * 11 - 10, 0, i * 11); c.quadraticCurveTo(l * 0.4, i * 11 + 10, l, i * 11); c.stroke(); } });
    if (id === 'desert') put(9, 30, (q) => { c.fillStyle = 'rgba(120,84,40,.3)'; c.beginPath(); c.ellipse(5, 5, 14, 9, 0.4, 0, 7); c.fill(); c.fillStyle = '#5f9150'; for (const [x, y, r] of [[0, 0, 11], [11, -5, 7], [-10, 5, 6]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } c.strokeStyle = '#d8e8a8'; c.lineWidth = 1.6; for (let i = 0; i < 9; i++) { const a = i * 0.7; c.beginPath(); c.moveTo(Math.cos(a) * 6, Math.sin(a) * 6); c.lineTo(Math.cos(a) * 10, Math.sin(a) * 10); c.stroke(); } c.fillStyle = '#e8467c'; c.beginPath(); c.arc(0, 0, 3.4, 0, 7); c.fill(); });
    if (id === 'snow') { put(20, 60, (q) => { const l = 22 + q[0] * 26; c.rotate(q[1]); c.strokeStyle = 'rgba(150,182,198,.55)'; c.lineWidth = 4; c.beginPath(); c.moveTo(-l, 0); c.quadraticCurveTo(0, -12, l, 0); c.stroke(); }); put(26, 16, (q) => { c.rotate(q[0]); c.strokeStyle = '#fff'; c.lineWidth = 2; for (let i = 0; i < 6; i++) { c.rotate(Math.PI / 3); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -9); c.moveTo(-2.6, -6.6); c.lineTo(0, -4.4); c.lineTo(2.6, -6.6); c.stroke(); } }); }
    put(id === 'desert' ? 60 : id === 'snow' ? 70 : 230, 20, (q) => { c.strokeStyle = q[0] < 0.55 ? C[3] : C[4]; c.lineWidth = 2.2; for (let i = 0; i < 2 + q[1] * 3; i++) { const x = i * 5 - 6, l = 8 + q[i + 2] * 9; c.beginPath(); c.moveTo(x, 0); c.quadraticCurveTo(x + 1, -l * 0.6, x + (q[i + 5] - 0.5) * 11, -l); c.stroke(); } });
    if (id !== 'desert') put(id === 'snow' ? 8 : 34, 16, (q) => { c.rotate(q[0] * 7); c.fillStyle = C[5]; for (let i = 0; i < 3; i++) { c.rotate(Math.PI * 2 / 3); c.beginPath(); c.arc(0, -5.5, 5, 0, 7); c.fill(); } });
    if (id === 'meadow') put(17, 12, (q) => { c.rotate(q[0] * 7); c.fillStyle = '#fffdf2'; for (let i = 0; i < 8; i++) { c.rotate(Math.PI / 4); c.beginPath(); c.ellipse(0, -5.5, 2.1, 4, 0, 0, 7); c.fill(); } c.fillStyle = '#f6b91f'; c.beginPath(); c.arc(0, 0, 2.9, 0, 7); c.fill(); });
    put(13, 18, (q) => { const r = 6 + q[0] * 8; c.rotate(q[1] * 7); c.fillStyle = 'rgba(60,90,50,.35)'; c.beginPath(); c.ellipse(2, 3, r, r * 0.72, 0, 0, 7); c.fill(); c.fillStyle = '#c3c7b4'; c.beginPath(); c.ellipse(0, 0, r, r * 0.72, 0, 0, 7); c.fill(); c.fillStyle = '#dcdfd0'; c.beginPath(); c.ellipse(-r * 0.2, -r * 0.2, r * 0.55, r * 0.32, 0, 0, 7); c.fill(); });
    return this.c.createPattern(el, 'repeat');
  }
  /* картинка ягоды готовится один раз */
  berry(k) {
    if (this.pre[k]) return this.pre[k]; const N = 64, el = View.box(N), c = el.getContext('2d'), m = N / 2; c.translate(m, m);
    const ball = (x, y, r, col) => { c.fillStyle = '#17301f'; c.beginPath(); c.arc(x, y, r + 2.4, 0, 7); c.fill(); c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.ellipse(x - r * 0.32, y - r * 0.4, r * 0.34, r * 0.22, -0.6, 0, 7); c.fill(); }, leaf = (x, y, a) => { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = '#2d7a34'; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(6, -6, 13, 0); c.quadraticCurveTo(6, 5, 0, 0); c.fill(); c.restore(); };
    c.fillStyle = 'rgba(40,70,30,.28)'; c.beginPath(); c.ellipse(3, 14, 17, 8, 0, 0, 7); c.fill();
    if (k >= 10) { const s = SKINS[k - 10] || SKINS[0]; ball(0, 0, 16, s.base); c.fillStyle = s.mark; c.beginPath(); c.arc(3, 4, 5.5, 0, 7); c.fill(); }
    else { const q = BERRIES[k].c; if (k === 0) { leaf(0, -13, -0.5); leaf(0, -13, -2.6); [[0, 13], [-8, 5], [8, 5], [0, 4], [-6, -6], [6, -6]].forEach((p) => ball(p[0], p[1], 6.4, q)); } else if (k === 1) { ball(0, 1, 15, q); c.strokeStyle = '#141d5c'; c.lineWidth = 2.6; c.beginPath(); for (let i = 0; i < 5; i++) { const a = i * Math.PI * 0.4; c.moveTo(3, 2); c.lineTo(3 + Math.cos(a) * 5.5, 2 + Math.sin(a) * 5.5); } c.stroke(); } else if (k === 2) { c.strokeStyle = '#2d7a34'; c.lineWidth = 3; c.beginPath(); c.moveTo(-9, 4); c.quadraticCurveTo(-6, -12, 5, -19); c.quadraticCurveTo(10, -10, 9, 4); c.stroke(); leaf(5, -19, 0.2); ball(-9, 7, 9.5, q); ball(10, 8, 9.5, q); } else { leaf(-2, -16, -0.7); leaf(-2, -16, -2.4); ball(0, 2, 18, q); c.fillStyle = '#ffe27a'; for (const [x, y] of [[-6, 8], [3, 12], [9, 3], [0, 1], [-10, -1]]) { c.beginPath(); c.ellipse(x, y, 1.6, 2.6, 0.3, 0, 7); c.fill(); } } }
    return (this.pre[k] = el);
  }
  /* камера плавно идёт за головой и отъезжает, когда змея растёт */
  follow(s, dt, hard) {
    if (!s) return; const min = Math.min(this.w, this.h), z = TUNE.zoom * min / 500 * Math.pow(13.4 * TUNE.fat / s.r, 0.42) * (this.far || 1) * (s.me && s.fx.eye > 0 ? 0.7 : 1), k = hard ? 1 : Math.min(1, dt * 11), look = s.r * 0.8; this.z += (z - this.z) * (hard ? 1 : Math.min(1, dt * 2)); this.x += (s.x + Math.cos(s.a) * look - this.x) * k; this.y += (s.y + Math.sin(s.a) * look - this.y) * k;
  }
  burst(x, y, col, n, v) { for (let i = 0; i < n && this.fx.length < 140; i++) { const a = Math.random() * 7, q = v * (0.4 + Math.random()); this.fx.push({ x, y, vx: Math.cos(a) * q, vy: Math.sin(a) * q, t: 0, l: 0.4 + Math.random() * 0.4, col, r: 2 + Math.random() * 4 }); } }

  draw(world, dt, lead) {
    const c = this.c, q = this.q, z = this.z * q, W = this.el.width, H = this.el.height; this.shake = Math.max(0, this.shake - dt * 2); const sh = this.shake * 14 * q;
    c.setTransform(z, 0, 0, z, (W - this.side * q) / 2 - this.x * z + (Math.random() - 0.5) * sh, H / 2 - this.y * z + (Math.random() - 0.5) * sh); const vw = W / z / 2, vh = H / z / 2, ox = this.side / this.z / 2, x0 = this.x - vw + ox, x1 = this.x + vw + ox, y0 = this.y - vh, y1 = this.y + vh, see = (x, y, r) => x > x0 - r && x < x1 + r && y > y0 - r && y < y1 + r;
    c.fillStyle = this.ground; c.fillRect(x0 - 20, y0 - 20, vw * 2 + 40, vh * 2 + 40); this.hedge(c, vw + ox, vh);
    const F = world.food, t = world.t; F.near(this.x, this.y, Math.max(vw + ox, vh) + 30, (i) => { const x = F.x[i], y = F.y[i]; if (!see(x, y, 30)) return; const k = F.k[i], r = (k >= 10 ? 19 + Math.min(14, F.v[i]) : 18 + F.v[i] * 2.4) * (1 + Math.sin(t * 3 + i) * 0.06); c.drawImage(this.berry(k), x - r, y - r, r * 2, r * 2); });
    const boss = world.hunt && world.hunt.boss; if (boss && boss.brain.line) this.threat(c, boss.brain.line, boss.r, t); this.things(c, world, see, t); const S = world.snakes.filter((s) => s.alive).sort((a, b) => (a.me ? 1 : 0) - (b.me ? 1 : 0)); for (const s of S) this.shade(c, s, see); for (const s of S) this.snake(c, s, see, t);
    for (const s of S) { for (const f of s.fly) { const r = 13 * (1 - f.t * 0.5); c.drawImage(this.berry(f.k), f.x - r, f.y - r, r * 2, r * 2); } }
    this.fx = this.fx.filter((p) => { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.t > p.l) return false; c.globalAlpha = 1 - p.t / p.l; c.fillStyle = p.col; c.beginPath(); if (p.g) { c.strokeStyle = p.col; c.lineWidth = p.r; c.lineCap = 'round'; c.moveTo(p.x, p.y); c.lineTo(p.x - p.vx * 0.07, p.y - p.vy * 0.07); c.stroke(); } else { c.arc(p.x, p.y, p.r, 0, 7); c.fill(); } return true; }); c.globalAlpha = 1;
    this.fly(c, S, dt, t, vw + ox, vh); if (world.rain) this.drops(c, world.rain, t); if (boss && boss.brain.st === 'stun') this.stars(c, boss, t);
    /* имена над чужими головами, у первого корона */
    c.textAlign = 'center'; const f = 13 / this.z; c.font = `600 ${f}px Golos, sans-serif`; c.lineJoin = 'round'; for (const s of S) { if (!see(s.x, s.y, 80)) continue; const y = s.y - s.r * 1.9 - 4 / this.z; if (!s.me) { c.lineWidth = 3 / this.z; c.strokeStyle = 'rgba(255,255,255,.85)'; c.strokeText(s.name, s.x, y); c.fillStyle = s.foe || s.boss ? '#c4102f' : '#17301f'; c.fillText(s.name, s.x, y); } if (s === lead) this.crown(c, s.x, y - (s.me ? 0 : f * 1.1), 9 / this.z); }
    if (world.me && world.me.alive) { if (this.point !== null && this.point !== undefined) this.aim(c, world.me, this.point); if (world.rain) this.arrow(c, world.rain, '#ff9417', q); if (boss) this.arrow(c, boss, '#c4102f', q); const f = world.snakes.find((s) => s.foe); if (f) this.arrow(c, f, '#c4102f', q); }
  }
  /* бабочки: порхают рядом и улетают, когда змея близко */
  fly(c, S, dt, t, vw, vh) {
    const L = this.moths, C = ['#ffd23f', '#fff7e6', '#ff8fa3', '#8ecbff']; while (L.length < 6) L.push({ x: this.x + (Math.random() * 2 - 1) * vw * 1.2, y: this.y + (Math.random() * 2 - 1) * vh * 1.2, a: Math.random() * 7, v: 26, c: C[L.length % 4], p: Math.random() * 7 });
    for (const m of L) {
      m.a += Math.sin(t * 1.7 + m.p * 3) * dt * 2.4; for (const s of S) { const dx = m.x - s.x, dy = m.y - s.y; if (dx * dx + dy * dy < 14000) { m.a = Math.atan2(dy, dx); m.v = 250; } } m.v += (26 - m.v) * Math.min(1, dt * 1.2); m.x += Math.cos(m.a) * m.v * dt; m.y += Math.sin(m.a) * m.v * dt;
      if (Math.abs(m.x - this.x) > vw * 1.5 + 80 || Math.abs(m.y - this.y) > vh * 1.5 + 80) { const k = Math.random() < 0.5 ? 1 : -1; m.x = this.x + k * vw * 1.25; m.y = this.y + (Math.random() * 2 - 1) * vh; m.a = k > 0 ? 3.1 : 0; }
      const w = 0.25 + 0.75 * Math.abs(Math.sin(t * (m.v > 60 ? 26 : 12) + m.p)); c.save(); c.fillStyle = 'rgba(38,70,28,.2)'; c.beginPath(); c.ellipse(m.x + 5, m.y + 17, 6 * w, 3, 0, 0, 7); c.fill(); c.translate(m.x, m.y); c.rotate(m.a + Math.PI / 2); c.fillStyle = m.c; c.strokeStyle = '#17301f'; c.lineWidth = 1.2; for (const u of [-1, 1]) { c.beginPath(); c.ellipse(u * 5 * w, -2.5, 5.5 * w, 6, u * 0.5, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.ellipse(u * 4 * w, 4.5, 4 * w, 4.4, -u * 0.4, 0, 7); c.fill(); c.stroke(); } c.lineWidth = 2.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, -5); c.lineTo(0, 7); c.stroke(); c.restore();
    }
  }
  /* травинки из-под быстрой змеи */
  blades(s) { const p = s.at(s.r * 2, { x: 0, y: 0 }); for (const u of [-1, 1]) if (this.fx.length < 110) { const a = s.a + Math.PI + u * (0.6 + Math.random() * 0.6), v = 70 + Math.random() * 90; this.fx.push({ x: p.x - Math.sin(s.a) * u * s.r, y: p.y + Math.cos(s.a) * u * s.r, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, l: 0.35 + Math.random() * 0.25, col: Math.random() < 0.5 ? '#5f9a45' : '#cfe89a', r: 2 + Math.random() * 2, g: 1 }); } }
  /* красная дорожка: сюда хозяин сейчас кинется. Стала яркой — направление уже не изменится */
  threat(c, l, r, t) { c.save(); c.translate(l.x, l.y); c.rotate(l.a); c.fillStyle = l.hot ? 'rgba(221,36,71,.42)' : 'rgba(221,36,71,.2)'; c.beginPath(); c.moveTo(0, -r * 0.9); c.lineTo(l.l, -r * 0.9); c.lineTo(l.l + r * 1.1, 0); c.lineTo(l.l, r * 0.9); c.lineTo(0, r * 0.9); c.closePath(); c.fill(); if (l.hot) { c.strokeStyle = '#fff'; c.lineWidth = 7; c.lineJoin = 'round'; for (let i = 0; i < 4; i++) { const x = r * 1.6 + ((i * 0.25 + t * 1.6) % 1) * (l.l - r * 1.6); c.globalAlpha = 0.85; c.beginPath(); c.moveTo(x - 16, -22); c.lineTo(x + 6, 0); c.lineTo(x - 16, 22); c.stroke(); } } c.restore(); }
  stars(c, s, t) { for (let i = 0; i < 4; i++) { const a = t * 4 + i * Math.PI / 2, x = s.x + Math.cos(a) * s.r * 1.3, y = s.y - s.r * 0.5 + Math.sin(a) * s.r * 0.5; c.fillStyle = '#ffd34a'; c.strokeStyle = '#5c3a08'; c.lineWidth = 2; c.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 5.5 : 13, b = k * Math.PI / 5 - 1.57; c.lineTo(x + Math.cos(b) * r, y + Math.sin(b) * r); } c.closePath(); c.fill(); c.stroke(); } }
  /* стрелка у края экрана: там дождь или обидчик */
  arrow(c, o, col, q) {
    const x = (o.x - this.x) * this.z, y = (o.y - this.y) * this.z, W = this.w / 2 - 34, H = this.h / 2 - 26, k = Math.max(Math.abs(x) / W, Math.abs(y) / H); if (k < 1) return; c.setTransform(q, 0, 0, q, (this.w / 2 + x / k) * q, (this.h / 2 + y / k) * q); c.rotate(Math.atan2(y, x)); c.fillStyle = col; c.strokeStyle = '#fff'; c.lineWidth = 3; c.lineJoin = 'round'; c.beginPath(); c.moveTo(15, 0); c.lineTo(-9, -12); c.lineTo(-4, 0); c.lineTo(-9, 12); c.closePath(); c.stroke(); c.fill();
  }
  things(c, w, see, t) { for (const i of w.items) { if (!see(i.x, i.y, 40)) continue; const y = i.y + Math.sin(t * 3 + i.b) * 3, r = i.k === 'acorn' ? 19 : 25; c.fillStyle = 'rgba(38,70,28,.28)'; c.beginPath(); c.ellipse(i.x + 2, i.y + r * 0.95, r * 0.8, r * 0.32, 0, 0, 7); c.fill(); c.drawImage(this.token(i.k), i.x - r, y - r, r * 2, r * 2); } }
  /* усилитель — белая фишка с цветным ободком, жёлудь — просто жёлудь */
  token(k) {
    if (this.pre[k]) return this.pre[k]; const el = View.box(96), c = el.getContext('2d'); c.translate(48, 48); c.lineCap = c.lineJoin = 'round';
    if (k === 'acorn') { c.rotate(0.25); c.strokeStyle = '#3f2208'; c.lineWidth = 5; c.fillStyle = '#e8a33a'; c.beginPath(); c.moveTo(-22, -4); c.bezierCurveTo(-22, 22, -6, 32, 0, 38); c.bezierCurveTo(6, 32, 22, 22, 22, -4); c.closePath(); c.stroke(); c.fill(); c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(-9, 8, 4, 10, 0.2, 0, 7); c.fill(); c.fillStyle = '#8a5423'; c.beginPath(); c.moveTo(-28, -3); c.bezierCurveTo(-28, -28, 28, -28, 28, -3); c.closePath(); c.stroke(); c.fill(); c.beginPath(); c.moveTo(0, -22); c.lineTo(5, -36); c.stroke(); }
    else { const p = POWERS[k]; c.fillStyle = '#fff'; c.strokeStyle = p.c; c.lineWidth = 8; c.beginPath(); c.arc(0, 0, 40, 0, 7); c.fill(); c.stroke(); View.sign(c, k, p.c); } return (this.pre[k] = el);
  }
  static sign(c, k, col) {
    if (k === 'feast') { c.fillStyle = col; for (const [x, y, r] of [[-11, 8, 12], [11, 8, 12]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } c.strokeStyle = col; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(-11, 0); c.quadraticCurveTo(-6, -18, 6, -22); c.moveTo(11, 0); c.quadraticCurveTo(10, -14, 6, -22); c.stroke(); return; }
    if (k === 'eye') { c.fillStyle = col; c.beginPath(); c.moveTo(-28, 0); c.quadraticCurveTo(0, -30, 28, 0); c.quadraticCurveTo(0, 30, -28, 0); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(0, 0, 11, 0, 7); c.fill(); c.fillStyle = col; c.beginPath(); c.arc(0, 0, 5.5, 0, 7); c.fill(); return; }
    c.lineCap = 'butt'; c.lineJoin = 'round'; if (k === 'magnet') { c.strokeStyle = col; c.lineWidth = 12; c.beginPath(); c.moveTo(-14, 18); c.lineTo(-14, -3); c.arc(0, -3, 14, Math.PI, 0); c.lineTo(14, 18); c.stroke(); c.strokeStyle = '#5d6b78'; c.beginPath(); c.moveTo(-14, 11); c.lineTo(-14, 20); c.moveTo(14, 11); c.lineTo(14, 20); c.stroke(); }
    else if (k === 'speed') { c.fillStyle = col; c.beginPath(); c.moveTo(5, -26); c.lineTo(-17, 5); c.lineTo(-2, 5); c.lineTo(-6, 26); c.lineTo(17, -7); c.lineTo(2, -7); c.closePath(); c.fill(); } else { c.fillStyle = col; c.beginPath(); c.moveTo(0, -24); c.quadraticCurveTo(12, -16, 20, -16); c.bezierCurveTo(21, 6, 12, 18, 0, 25); c.bezierCurveTo(-12, 18, -21, 6, -20, -16); c.quadraticCurveTo(-12, -16, 0, -24); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(-8, 0); c.lineTo(-1, 7); c.lineTo(10, -7); c.stroke(); }
  }
  /* стрелка перед головой: куда змея поворачивает */
  aim(c, m, a) { const d = m.r * 3 + 34, x = m.x + Math.cos(a) * d, y = m.y + Math.sin(a) * d, k = 1 / this.z; c.save(); c.translate(x, y); c.rotate(a); c.scale(k, k); c.fillStyle = '#fff'; c.strokeStyle = '#17301f'; c.lineWidth = 3; c.lineJoin = 'round'; c.beginPath(); c.moveTo(15, 0); c.lineTo(-9, -12); c.lineTo(-4, 0); c.lineTo(-9, 12); c.closePath(); c.stroke(); c.fill(); c.restore(); }
  drops(c, R, t) { c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 4; c.setLineDash([18, 14]); c.lineDashOffset = -t * 30; c.beginPath(); c.arc(R.x, R.y, R.r + 14, 0, 7); c.stroke(); c.setLineDash([]); for (let i = 0; i < 14; i++) { const f = (t * 1.7 + i * 0.37) % 1, a = i * 2.4 + Math.floor(t * 1.7 + i * 0.37) * 1.3, d = Math.sqrt((i * 0.618) % 1) * R.r, x = R.x + Math.cos(a) * d, y = R.y + Math.sin(a) * d - (1 - f) * 260; c.globalAlpha = Math.min(1, f * 3); c.drawImage(this.berry(2 + i % 2), x - 17, y - 17, 34, 34); } c.globalAlpha = 1; }
  crown(c, x, y, r) { c.fillStyle = '#ffd34a'; c.strokeStyle = '#5c3a08'; c.lineWidth = r * 0.18; c.beginPath(); c.moveTo(x - r, y); c.lineTo(x - r * 1.15, y - r); c.lineTo(x - r * 0.45, y - r * 0.5); c.lineTo(x, y - r * 1.3); c.lineTo(x + r * 0.45, y - r * 0.5); c.lineTo(x + r * 1.15, y - r); c.lineTo(x + r, y); c.closePath(); c.fill(); c.stroke(); }
  /* край поляны: колючая изгородь */
  hedge(c, vw, vh) {
    const d = Math.hypot(this.x, this.y), v = Math.hypot(vw, vh); if (d + v < ARENA - 30) return; const a = Math.atan2(this.y, this.x), k = Math.min(Math.PI, Math.asin(Math.min(1, v / Math.max(v, d))) + 0.12);
    /* за краем густой лес: кроны кустов и колючие плети внутрь поляны */
    c.lineCap = 'butt'; const HC = this.gl.h; c.strokeStyle = HC[0]; c.lineWidth = 1500; c.beginPath(); c.arc(0, 0, ARENA + 780, a - k, a + k); c.stroke(); const g = 51.6 / ARENA, L = []; for (let n = Math.floor((a - k) / g); n * g < a + k; n++) L.push(n);
    c.fillStyle = HC[4]; c.beginPath(); for (const n of L) for (const u of [0.18, 0.5, 0.82]) { const w = 2400 / ARENA, b = (n + u) * g, h = 15 + ((n * 7 + u * 50) & 3) * 3, R = ARENA; c.moveTo(Math.cos(b - 0.0028 * w) * (R + 14), Math.sin(b - 0.0028 * w) * (R + 14)); c.lineTo(Math.cos(b + 0.0012 * w) * (R - h), Math.sin(b + 0.0012 * w) * (R - h)); c.lineTo(Math.cos(b + 0.0028 * w) * (R + 14), Math.sin(b + 0.0028 * w) * (R + 14)); } c.fill();
    for (const [o, r, col] of [[44, 40, HC[1]], [48, 36, HC[2]], [40, 20, HC[3]], [120, 46, HC[2] + 'b0'], [200, 52, HC[2] + '70']]) { c.fillStyle = col; c.beginPath(); for (const n of L) { const b = (n + (o > 100 ? 0.5 : 0)) * g, R = ARENA + o, x = Math.cos(b) * R, y = Math.sin(b) * R, q = r * (0.86 + ((n * 13) & 7) * 0.035); c.moveTo(x + q, y); c.arc(x, y, q, 0, 7); } c.fill(); }
  }

  /* мягкая тень на траве */
  shade(c, s, see) { const o = { x: 0, y: 0 }, r = s.r, g = Math.max(12, r * 0.8); let on = false; c.strokeStyle = 'rgba(38,70,28,.26)'; c.lineWidth = r * 1.9; c.lineCap = c.lineJoin = 'round'; c.beginPath(); for (let d = 0; d < s.len - r * 3; d += g) { s.at(d, o); if (see(o.x, o.y, r * 4)) { on ? c.lineTo(o.x + r * 0.25, o.y + r * 0.5) : c.moveTo(o.x + r * 0.25, o.y + r * 0.5); on = true; } else if (on) { c.stroke(); c.beginPath(); on = false; } } if (on) c.stroke(); }

  /* тело — сплошная лента: шея уже, к хвосту сходит на нет. Рисуется кусками от хвоста, поэтому кольца не слипаются */
  snake(c, s, see, t) {
    const sk = SKINS[s.skin], r = s.r, g = Math.max(8, r * 0.5), n = Math.max(6, Math.ceil(s.len / g)), p = { x: 0, y: 0 }, P = this.P || (this.P = { x: new Float32Array(1200), y: new Float32Array(1200), w: new Float32Array(1200), nx: new Float32Array(1200), ny: new Float32Array(1200) }), tail = Math.min(s.len * 0.45, r * 13);
    for (let i = 0; i <= n; i++) { const d = Math.min(s.len, i * g); s.at(d, p); P.x[i] = p.x; P.y[i] = p.y; const e = (s.len - d) / tail; const hood = s.stage >= 3 ? 1 + 0.42 * Math.exp(-Math.pow((d / r - 3) / 1.5, 2)) : 1; P.w[i] = r * hood * Math.min(d < r * 2.4 ? 0.84 + 0.16 * d / (r * 2.4) : 1, e < 1 ? 0.06 + 0.94 * Math.pow(e, 0.7) : 1); for (const u of s.gulps) { const v = (d - u) / (r * 0.75); if (v > -2.5 && v < 2.5) P.w[i] *= 1 + 0.26 * Math.exp(-v * v); } }
    for (let i = 0; i <= n; i++) { const a = Math.max(0, i - 1), b = Math.min(n, i + 1), dx = P.x[a] - P.x[b], dy = P.y[a] - P.y[b], q = Math.hypot(dx, dy) || 1; P.nx[i] = -dy / q; P.ny[i] = dx / q; }
    c.lineCap = 'round'; c.lineJoin = 'round'; const M = 9;
    for (let b = n; b > 0; b -= M) {
      const a = Math.max(0, b - M), f = Math.max(0, a - 1); let on = false; for (let i = a; i <= b; i += 3) if (see(P.x[i], P.y[i], r * 3)) { on = true; break; } if (!on) continue;
      c.beginPath(); for (let i = f; i <= b; i++) c.lineTo(P.x[i] + P.nx[i] * P.w[i], P.y[i] + P.ny[i] * P.w[i]); for (let i = b; i >= f; i--) c.lineTo(P.x[i] - P.nx[i] * P.w[i], P.y[i] - P.ny[i] * P.w[i]); c.closePath(); c.fillStyle = sk.base; c.fill();
      this.mark(c, s, sk, P, f, b, g);
      /* блик сверху и тень снизу: тело кажется круглым */
      for (const [o, w, col] of [[-0.42, 0.3, 'rgba(255,255,255,.34)'], [0.62, 0.34, 'rgba(0,10,20,.16)']]) { c.strokeStyle = col; c.lineWidth = r * w; c.beginPath(); for (let i = f; i <= b; i++) if (P.w[i] > r * 0.4) c.lineTo(P.x[i] + o * 0.55 * P.w[i], P.y[i] + o * P.w[i]); c.stroke(); }
      c.strokeStyle = sk.dark; c.lineWidth = Math.max(2.2, r * 0.17); for (const u of [1, -1]) { c.beginPath(); for (let i = f; i <= b; i++) c.lineTo(P.x[i] + u * P.nx[i] * P.w[i], P.y[i] + u * P.ny[i] * P.w[i]); c.stroke(); }
    }
    if (s.me && ((s.boost && s.canBoost) || s.fx.speed > 0)) { c.globalAlpha = 0.5; c.strokeStyle = '#fff'; c.lineWidth = 2.5; for (const u of [-1, 1]) { const o = u * r * 1.9; c.beginPath(); for (let i = 3; i < Math.min(n, 12); i++) c.lineTo(P.x[i] + P.nx[i] * o, P.y[i] + P.ny[i] * o); c.stroke(); } }
    if (s.stage >= 2) this.crest(c, s, sk, P, n, g); c.globalAlpha = 1; if (see(s.x, s.y, r * 4)) this.face(c, s, sk, t); if (s.fx.guard > 0) { c.strokeStyle = POWERS.guard.c; c.lineWidth = 4; c.globalAlpha = s.fx.guard > 2.5 || t * 8 % 2 < 1 ? 0.9 : 0.3; c.beginPath(); c.arc(s.x, s.y, r * 1.85, 0, 7); c.stroke(); c.globalAlpha = 1; } if (s.fx.magnet > 0) { c.strokeStyle = POWERS.magnet.c; c.lineWidth = 2.5; for (const k of [0, 0.5]) { const f = 1 - (t * 1.4 + k) % 1; c.globalAlpha = 0.5 * (1 - f) + 0.1; c.beginPath(); c.arc(s.x, s.y, r * 1.5 + f * r * 2.6, 0, 7); c.stroke(); } c.globalAlpha = 1; }
    /* защита в начале: виден пузырь вокруг головы, перед концом мигает */
    if (s.shield > 0 && !s.pet && (s.shield > 0.9 || t * 8 % 2 < 1)) { c.fillStyle = 'rgba(255,255,255,.28)'; c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = 2.5; c.beginPath(); c.arc(s.x, s.y, r * 2.1, 0, 7); c.fill(); c.stroke(); }
  }
  /* гребень: зубцы вдоль спины, у дракона крупнее */
  crest(c, s, sk, P, n, g) { const m = Math.min(n - 2, Math.round(s.len * 0.55 / g)), h = s.stage >= 4 ? 0.85 : 0.55; c.fillStyle = sk.dark; for (const [k, col] of [[1, sk.dark], [0.62, sk.eye]]) { c.fillStyle = col; c.beginPath(); for (let i = 4; i < m; i += 3) { const w = P.w[i] * h * k * (1 - 0.5 * i / m), x = P.x[i], y = P.y[i], nx = P.nx[i], ny = P.ny[i], tx = -ny, ty = nx; c.moveTo(x + nx * w * 0.5 + tx * w * 0.4, y + ny * w * 0.5 + ty * w * 0.4); c.lineTo(x - tx * w * 1.25, y - ty * w * 1.25); c.lineTo(x - nx * w * 0.5 + tx * w * 0.4, y - ny * w * 0.5 + ty * w * 0.4); c.closePath(); } c.fill(); } }
  mark(c, s, sk, P, a, b, g) {
    c.fillStyle = sk.mark; c.strokeStyle = sk.mark; const r = s.r, every = 4; if (sk.pat === 'stripe') { c.lineWidth = r * 0.34; c.beginPath(); for (let i = a; i <= b; i++) c.lineTo(P.x[i], P.y[i]); c.stroke(); return; } if (sk.pat === 'zig') { c.lineWidth = r * 0.36; c.beginPath(); for (let i = a; i <= b; i++) { const o = ((i >> 1) % 2 ? 0.42 : -0.42) * P.w[i]; c.lineTo(P.x[i] + P.nx[i] * o, P.y[i] + P.ny[i] * o); } c.stroke(); return; }
    for (let i = Math.ceil(Math.max(3, a) / every) * every; i < b; i += every) {
      const x = P.x[i], y = P.y[i], w = P.w[i], nx = P.nx[i], ny = P.ny[i], tx = -ny, ty = nx; c.beginPath();
      if (sk.pat === 'band') { c.lineWidth = Math.min(g * 1.1, w * 0.62); c.moveTo(x + nx * w * 0.92, y + ny * w * 0.92); c.lineTo(x - nx * w * 0.92, y - ny * w * 0.92); c.lineCap = 'butt'; c.stroke(); c.lineCap = 'round'; } else if (sk.pat === 'dots') { c.arc(x, y, w * 0.36, 0, 7); c.fill(); } else { const l = w * 0.72; c.moveTo(x + tx * l, y + ty * l); c.lineTo(x + nx * w * 0.62, y + ny * w * 0.62); c.lineTo(x - tx * l, y - ty * l); c.lineTo(x - nx * w * 0.62, y - ny * w * 0.62); c.closePath(); c.fill(); }
    }
  }
  /* голова крупнее тела и всегда поверх: её видно даже у огромной змеи */
  face(c, s, sk, t) {
    const r = s.r * 1.24, turn = Math.max(-1, Math.min(1, wrap(s.want - s.a))); c.save(); c.translate(s.x, s.y); c.rotate(s.a); c.scale(r, r);
    const lick = (t * 0.9 + s.name.length * 0.37) % 2.6; if (lick < 0.42) { const l = Math.sin(lick / 0.42 * Math.PI) * 0.95; c.strokeStyle = '#ff3d5e'; c.lineWidth = 0.13; c.beginPath(); c.moveTo(1, 0); c.lineTo(1.05 + l * 0.65, 0); c.moveTo(1.05 + l * 0.65, 0); c.lineTo(1.1 + l, 0.22 * l); c.moveTo(1.05 + l * 0.65, 0); c.lineTo(1.1 + l, -0.22 * l); c.stroke(); }
    /* рожки с размера 150, у дракона длиннее и ещё пара */
    if (s.stage >= 1) { const l = s.stage >= 4 ? 1.25 : 0.7 + s.stage * 0.12; c.strokeStyle = sk.dark; c.fillStyle = '#fff3d0'; c.lineWidth = 0.13; for (const u of [-1, 1]) for (const v of s.stage >= 4 ? [0, 1] : [0]) { c.beginPath(); c.moveTo(-0.18 - v * 0.4, u * (0.86 - v * 0.1)); c.quadraticCurveTo(-0.45 - l * 0.5 - v * 0.3, u * (1.25 + l * 0.12), -0.5 - l - v * 0.25, u * (0.95 + l * 0.3)); c.quadraticCurveTo(-0.6 - l * 0.3 - v * 0.3, u * 0.98, -0.6 - v * 0.35, u * (0.72 - v * 0.1)); c.closePath(); c.fill(); c.stroke(); } }
    c.beginPath(); c.moveTo(-0.95, -0.62); c.bezierCurveTo(-0.55, -1.2, 0.35, -1.12, 0.8, -0.62); c.bezierCurveTo(1.28, -0.3, 1.28, 0.3, 0.8, 0.62); c.bezierCurveTo(0.35, 1.12, -0.55, 1.2, -0.95, 0.62); c.fillStyle = sk.base; c.fill(); c.strokeStyle = sk.dark; c.lineWidth = 0.15; c.stroke();
    c.fillStyle = sk.mark; c.beginPath(); c.moveTo(-0.9, 0); c.quadraticCurveTo(-0.3, -0.42, 0.42, 0); c.quadraticCurveTo(-0.3, 0.42, -0.9, 0); c.fill(); c.fillStyle = sk.dark; for (const u of [-1, 1]) { c.beginPath(); c.ellipse(0.98, u * 0.2, 0.07, 0.045, 0, 0, 7); c.fill(); }
    /* раскрытая пасть: клин с двумя клыками */
    if (s.jaw > 0.05) { const j = s.jaw; c.fillStyle = '#7c1430'; c.beginPath(); c.moveTo(0.3, 0); c.lineTo(1.24, -0.52 * j); c.quadraticCurveTo(1.05, 0, 1.24, 0.52 * j); c.closePath(); c.fill(); c.strokeStyle = sk.dark; c.lineWidth = 0.1; c.beginPath(); c.moveTo(1.24, -0.52 * j); c.lineTo(0.3, 0); c.lineTo(1.24, 0.52 * j); c.stroke(); c.fillStyle = '#fff'; for (const u of [-1, 1]) { c.beginPath(); c.moveTo(1.0, u * 0.38 * j); c.lineTo(1.14, u * 0.46 * j); c.lineTo(1.0, u * 0.12 * j); c.closePath(); c.fill(); } }
    const nap = (t + s.name.length) % 4.3 < 0.12; for (const u of [-1, 1]) { c.fillStyle = sk.dark; c.beginPath(); c.arc(0.22, u * 0.66, 0.43, 0, 7); c.fill(); if (nap) continue; c.fillStyle = sk.eye; c.beginPath(); c.arc(0.24, u * 0.66, 0.34, 0, 7); c.fill(); c.fillStyle = '#10131c'; c.beginPath(); c.ellipse(0.32, u * 0.66 + turn * 0.12, 0.2, 0.13, 0, 0, 7); c.fill(); if (s.boost && s.canBoost) { c.fillStyle = sk.dark; c.beginPath(); c.arc(0.24, u * 0.66, 0.36, u > 0 ? 0.35 : -2.8, u > 0 ? 2.8 : -0.35); c.fill(); } c.fillStyle = '#fff'; c.beginPath(); c.arc(0.36, u * 0.66 - 0.1, 0.07, 0, 7); c.fill(); } c.restore();
  }
  /* карта поля в углу */
  map(el, world) { const c = el.getContext('2d'), n = el.width, k = n / 2 / ARENA; c.clearRect(0, 0, n, n); c.fillStyle = 'rgba(255,255,255,.88)'; c.beginPath(); c.arc(n / 2, n / 2, n / 2, 0, 7); c.fill(); if (world.rain) { c.fillStyle = '#ff9417'; c.beginPath(); c.arc(n / 2 + world.rain.x * k, n / 2 + world.rain.y * k, 13, 0, 7); c.fill(); } for (const s of world.snakes) { if (s.foe || s.boss) { c.strokeStyle = '#c4102f'; c.lineWidth = 3; c.beginPath(); c.arc(n / 2 + s.x * k, n / 2 + s.y * k, 9, 0, 7); c.stroke(); } c.fillStyle = s.me ? '#17301f' : SKINS[s.skin].base; c.beginPath(); c.arc(n / 2 + s.x * k, n / 2 + s.y * k, s.me ? 5 : Math.min(7, 2 + s.r / 11), 0, 7); c.fill(); } }
  /* заглавная «S» — это сама змея, нарисованная той же кистью */
  letter(skin) {
    /* след считаем вчетверо крупнее и уменьшаем: так тело гладкое, без углов */
    const K = 4, L = []; for (let i = 0; i <= 90; i++) { const u = i / 90, a = u < 0.5 ? -0.5 - u * 8.42 : -1.57 + (u - 0.5) * 8.3; L.push(u < 0.5 ? [(41 + Math.cos(a) * 24) * K, (33 + Math.sin(a) * 19) * K] : [(41 + Math.cos(a) * 26) * K, (74 + Math.sin(a) * 21) * K]); }
    const D = [0]; for (let i = 1; i < L.length; i++) D.push(D[i - 1] + Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1])); const s = new Snake({ skin, x: L[0][0], y: L[0][1], name: 'logo' }); Object.defineProperty(s, 'r', { value: 9.2 * K }); s.len = D[90]; s.a = s.want = Math.atan2(L[0][1] - L[1][1], L[0][0] - L[1][0]);
    s.at = (d, o) => { let i = 1; while (i < 90 && D[i] < d) i++; const t = Math.min(1, (d - D[i - 1]) / (D[i] - D[i - 1])); o.x = L[i - 1][0] + (L[i][0] - L[i - 1][0]) * t; o.y = L[i - 1][1] + (L[i][1] - L[i - 1][1]) * t; return o; };
    return { s, L, K };
  }
  logo(el, skin, big) {
    const q = big || 3, H = 136, W = 274, c = el.getContext('2d'), { s, K } = this.letter(skin);
    /* змея отдельно, чтобы обвести её той же светлой каймой, что и буквы */
    const A = document.createElement('canvas'), B = document.createElement('canvas'); A.width = B.width = el.width = W * q; A.height = B.height = el.height = H * q; const a = A.getContext('2d'), b = B.getContext('2d'); a.setTransform(q / K, 0, 0, q / K, 0, 0); this.snake(a, s, () => true, 0.2); b.drawImage(A, 0, 0); b.globalCompositeOperation = 'source-in'; b.fillStyle = '#fffdf2'; b.fillRect(0, 0, B.width, B.height);
    for (let i = 0; i < 24; i++) c.drawImage(B, Math.cos(i * Math.PI / 12) * 4 * q, Math.sin(i * Math.PI / 12) * 4 * q); c.setTransform(q, 0, 0, q, 0, 0); c.textBaseline = 'alphabetic'; c.lineJoin = 'round'; c.strokeStyle = '#fffdf2';
    const T = [['nake', 104, 76, 94, 9, '#17301f'], ['Glade Masters', 37, 78, 128, 8, '#dd2447']]; for (const [t, z, x, y, w] of T) { c.font = `900 ${z}px Sofia, sans-serif`; c.lineWidth = w; c.strokeText(t, x, y); } for (const [t, z, x, y, , f] of T) { c.font = `900 ${z}px Sofia, sans-serif`; c.fillStyle = f; c.fillText(t, x, y); } c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(A, 0, 0);
  }
}
