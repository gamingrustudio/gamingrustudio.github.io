/* Board 121.5 — cockpit.js: Cockpit — кабина из коробок. Всё, что трогают, двигается: ручка, тяга, шасси, закрылки, тумблеры, стрелки */
'use strict';

class Cockpit {
  constructor() {
    this.scene = new THREE.Scene(); this.lamp = new THREE.HemisphereLight(0xffffff, 0x8890a0, 2.1); this.side = new THREE.DirectionalLight(0xffffff, 1.3); this.side.position.set(0.4, 1, 0.8); this.scene.add(this.lamp, this.side); this.mats = {}; this.build();
  }
  m(c) { return this.mats[c] || (this.mats[c] = Paint.trim(new THREE.MeshLambertMaterial({ color: c }))); }
  box(w, h, d, x, y, z, c, to) { const b = new THREE.Mesh(Paint.soft(w, h, d), typeof c === 'number' ? this.m(c) : c); b.position.set(x, y, z); (to || this.scene).add(b); return b; }
  pivot(x, y, z, to) { const g = new THREE.Group(); g.position.set(x, y, z); (to || this.scene).add(g); return g; }
  build() {
    const D = 0x5a6470, E = 0x3d4650, F = 0x77828d, S = 0x98a3ad;
    this.box(3, 0.1, 5, 0, -0.05, 0.6, E); this.box(3, 0.1, 5, 0, 2.05, 0.6, D); for (const s of [-1, 1]) { this.box(0.1, 0.92, 5, s * 1.45, 0.45, 0.6, D); this.box(0.1, 0.5, 5, s * 1.45, 1.82, 0.6, D); this.box(0.1, 2, 3.2, s * 1.45, 1, 1.6, D); }
    /* окно: стойки, козырёк снизу и потолочная панель сверху */
    for (const [x, w] of [[0, 0.07], [-1.38, 0.12], [1.38, 0.12]]) this.box(w, 1, 0.08, x, 1.3, -1.12, E); this.box(3, 0.05, 0.3, 0, 0.995, -1.0, E); this.box(3, 0.3, 0.05, 0, 0.86, -1.14, E); this.box(3, 0.36, 0.14, 0, 1.86, -1.08, D);
    /* панель приборов с двумя экранами */
    const P = this.pivot(0, 0.775, -0.87); P.rotation.x = -0.28; this.panel = P; this.box(2.8, 0.44, 0.08, 0, 0, 0, F, P);
    this.cv = document.createElement('canvas'); this.cv.width = 768; this.cv.height = 384; this.c = this.cv.getContext('2d'); this.tex = new THREE.CanvasTexture(this.cv); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.generateMipmaps = false; this.tex.minFilter = THREE.LinearFilter; const g = new THREE.Mesh(new THREE.PlaneGeometry(0.74, 0.37), new THREE.MeshBasicMaterial({ map: this.tex })); g.position.set(-0.5, 0.005, 0.046); P.add(g); this.box(0.78, 0.41, 0.01, -0.5, 0.005, 0.038, E, P); 
    /* стрелочные приборы справа: просто диски и палочки */
    this.needles = []; for (let i = 0; i < 4; i++) { const q = this.pivot(0.87 + (i % 2) * 0.2, 0.09 - (i >> 1) * 0.18, 0.05, P), d = new THREE.Mesh(new THREE.CircleGeometry(0.08, 20), this.m(0xe8ebee)); q.add(d); const n = this.pivot(0, 0, 0.004, q); this.box(0.008, 0.062, 0.003, 0, 0.026, 0, 0xc8203a, n); this.needles.push(n); }
    /* шасси: рычаг и три лампы */
    const q = this.pivot(0, 0.02, 0.05, P); this.box(0.17, 0.3, 0.01, 0.0, 0, 0, E, q); this.gear = this.pivot(0, 0.02, 0.01, q); this.box(0.018, 0.018, 0.09, 0, 0, 0.045, S, this.gear); this.box(0.055, 0.04, 0.03, 0, 0, 0.095, 0xf2f4f6, this.gear); this.bulbs = [-0.05, 0, 0.05].map((x) => this.box(0.026, 0.026, 0.012, x, 0.115, 0.01, new THREE.MeshBasicMaterial({ color: 0x3a1f1f }), q));
    /* между креслами: тяга и закрылки */
    this.box(0.36, 0.5, 1, 0, 0.25, -0.35, D); this.box(0.3, 0.02, 0.62, 0, 0.51, -0.42, E); this.th = this.pivot(0, 0.5, -0.42); for (const x of [-0.05, 0.05]) { this.box(0.02, 0.17, 0.025, x, 0.085, 0, S, this.th); this.box(0.075, 0.05, 0.05, x, 0.185, 0, 0xf2f4f6, this.th); } this.flap = this.pivot(0.13, 0.5, -0.4); this.box(0.015, 0.11, 0.02, 0, 0.055, 0, S, this.flap); this.box(0.03, 0.03, 0.06, 0, 0.12, 0, 0xe0a21a, this.flap);
    /* ручка слева и её двойник у второго кресла */
    this.sticks = [-0.97, 0.97].map((x) => { this.box(0.24, 0.06, 0.4, x, 0.7, -0.56, D); const s = this.pivot(x, 0.72, -0.6); this.box(0.05, 0.05, 0.05, 0, 0.02, 0, E, s); this.box(0.04, 0.17, 0.045, 0, 0.12, 0, 0x1c2025, s); this.box(0.052, 0.05, 0.06, 0, 0.215, -0.005, 0x1c2025, s); this.box(0.02, 0.014, 0.02, 0, 0.246, 0, 0xc8203a, s); return s; });
    /* кресла */
    for (const x of [-0.5, 0.5]) {
      const s = (w, h, d, X, y, z, c, r, rx) => { const m = new THREE.Mesh(Paint.soft(w, h, d, r), this.m(c)); m.position.set(x + X, y, z); m.rotation.x = rx || 0; this.scene.add(m); }; s(0.48, 0.15, 0.5, 0, 0.42, 0.12, 0x36506a, 0.06); s(0.4, 0.66, 0.12, 0, 0.84, 0.42, 0x36506a, 0.05, 0.05); for (const q of [-1, 1]) { s(0.09, 0.64, 0.17, q * 0.2, 0.82, 0.4, 0x2a3f54, 0.045, 0.05); s(0.06, 0.05, 0.36, q * 0.285, 0.66, 0.2, 0x23292f, 0.02); s(0.03, 0.2, 0.05, q * 0.285, 0.55, 0.36, 0x6d7780, 0.01); s(0.035, 0.02, 0.6, q * 0.16, 0.012, 0.14, 0x8f99a1, 0.006); } s(0.3, 0.22, 0.11, 0, 1.31, 0.44, 0x36506a, 0.05, 0.05); s(0.42, 0.6, 0.03, 0, 0.84, 0.495, 0x59646e, 0.014, 0.05); s(0.34, 0.2, 0.03, 0, 0.72, 0.52, 0x3f4a54, 0.013, 0.05); s(0.32, 0.3, 0.3, 0, 0.19, 0.12, E, 0.03); for (const q of [-1, 1]) s(0.045, 0.62, 0.012, q * 0.09, 0.83, 0.352, 0xb9c0c6, 0.004, 0.05); }
    this.rear();
    /* тумблеры на потолке */
    this.alarm = this.box(0.1, 0.03, 0.012, -0.05, 0.996, -0.845, new THREE.MeshBasicMaterial({ color: 0x4a1a1a }));
  }
  /* задняя часть кабины: обшивка, щит с предохранителями, откидное кресло, огнетушитель, свет */
  rear() {
    const s = (w, h, d, x, y, z, c, r) => { const m = new THREE.Mesh(Paint.soft(w, h, d, r === undefined ? 0.02 : r), this.m(c)); m.position.set(x, y, z); this.scene.add(m); return m; }; for (const q of [-1, 1]) { for (let i = 0; i < 3; i++) { s(0.03, 0.8, 0.72, q * 1.39, 0.52, 0.85 + i * 0.77, 0x8b959e, 0.014); s(0.03, 0.78, 0.72, q * 1.39, 1.4, 0.85 + i * 0.77, 0x9aa4ac, 0.014); } s(0.05, 0.06, 2.4, q * 1.38, 0.96, 1.6, 0x4a545d); s(0.06, 0.1, 2.4, q * 1.38, 0.06, 1.6, 0x3a434b); s(0.5, 0.05, 2.3, q * 0.98, 1.985, 1.65, 0x9aa4ac, 0.02); s(0.05, 1.95, 0.05, q * 0.5, 0.97, 2.98, 0x5d6871, 0.015); }
    s(0.36, 0.02, 1.5, 0, 1.99, 1.6, 0xc3cad0, 0.008); const l = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 1.3), new THREE.MeshBasicMaterial({ color: 0xdfe8ee })); l.rotation.x = Math.PI / 2; l.position.set(0, 1.976, 1.6); this.scene.add(l); s(0.8, 0.012, 2.3, 0, 0.006, 1.75, 0x2b333b, 0.004);
    /* предохранители: ряды чёрных кнопок на щите справа */
    s(0.035, 0.66, 0.66, 1.365, 1.4, 1.62, 0x2d353c, 0.012); const n = 9 * 8, m = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.011, 0.013, 0.02, 8), new THREE.MeshLambertMaterial({ color: 0xffffff }), n), o = new THREE.Object3D(), c = new THREE.Color(); o.rotation.z = Math.PI / 2; for (let i = 0; i < n; i++) { o.position.set(1.342, 1.14 + Math.floor(i / 9) * 0.073, 1.36 + (i % 9) * 0.064); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, c.set(i % 13 === 5 ? 0xe0a21a : i % 17 === 3 ? 0xc4242f : 0xd5dade)); } this.scene.add(m);
    /* огнетушитель и откидное кресло слева */
    const f = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.34, 16), this.m(0xc4242f)); f.position.set(-1.31, 0.42, 1.0); this.scene.add(f); s(0.05, 0.05, 0.05, -1.31, 0.62, 1.0, 0x20262c, 0.015); s(0.04, 0.03, 0.14, -1.33, 0.4, 1.0, 0x8f99a1, 0.008); s(0.1, 0.42, 0.42, -1.33, 0.62, 1.75, 0x36506a, 0.04); s(0.09, 0.4, 0.4, -1.335, 1.14, 1.75, 0x36506a, 0.04); s(0.05, 0.5, 0.3, 1.36, 0.55, 2.4, 0x5d6871, 0.02); s(0.03, 0.03, 0.1, 1.33, 0.7, 2.4, 0xd5dade, 0.01);
  }
  /* c — что нажал игрок, p — самолёт */
  step(dt, p, c, night) {
    const k = Math.min(1, dt * 12), S = this.sticks; for (const s of S) { s.rotation.z += (-c.sx * 0.42 - s.rotation.z) * k; s.rotation.x += (c.sy * 0.36 - s.rotation.x) * k; } this.th.rotation.x += (mix(0.55, -0.6, p.rev ? -0.25 : p.th) - this.th.rotation.x) * k; this.flap.rotation.x += (mix(-0.55, 0.6, p.flap / 3) - this.flap.rotation.x) * k; this.gear.rotation.x += ((p.gearOn ? 0.75 : -0.55) - this.gear.rotation.x) * Math.min(1, dt * 7);
    const N = p.power === false ? [0, 0, 0, 0] : [p.v / 130, p.y / 900, 0.5 + p.vs / 24, p.th * (p.failed ? 0.5 : 1)]; this.needles.forEach((n, i) => { n.rotation.z += (2.3 - clamp(N[i], 0, 1) * 4.6 - n.rotation.z) * Math.min(1, dt * 5); });
    this.t = (this.t || 0) + dt; const blink = this.t % 0.8 < 0.4; this.bulbs.forEach((b, i) => b.material.color.set(p.gear >= 1 ? 0x2fe06a : p.gear <= 0 ? 0x3a1f1f : p.gear > 0.55 + i * 0.15 ? 0x2fe06a : 0xff9a1f)); this.alarm.material.color.set(p.failed || p.stall || p.ice ? (blink ? 0xff2a2a : 0x4a1a1a) : 0x4a1a1a); const li = night ? 0.55 : 2.1; if (p.emer) { this.alarm.material.color.set(blink ? 0xff2a2a : 0x4a1a1a); this.lamp.intensity = blink ? 0.9 : 0.5; this.side.intensity = 0.3; } else this.lamp.intensity = p.failed && p.t < 11 && blink ? li * 0.5 : li; if (!p.emer) this.side.intensity = night ? 0.12 : 1.3;
    if (!this.idle && (this.nx = (this.nx || 0) - dt) <= 0) { this.nx = 0.1; this.screen(p); }
  }
  /* экран: горизонт, скорость и высота. Перерисовка 10 раз в секунду */
  screen(p) {
    const c = this.c, M = "'PT Mono', monospace", N = "'PT Narrow', sans-serif"; c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#080b0e'; c.fillRect(0, 0, 768, 384); if (p.power === false) { this.tex.needsUpdate = true; return; }
    /* горизонт */
    c.save(); c.beginPath(); c.roundRect(186, 18, 336, 348, 16); c.clip(); c.translate(354, 192); c.rotate(-p.bank * RAD); const y = p.pitch * 9.5; if (!this.gs) { const a = this.gs = c.createLinearGradient(0, -420, 0, 0), b = this.ge = c.createLinearGradient(0, 0, 0, 420); a.addColorStop(0, '#0d3f86'); a.addColorStop(0.55, '#1f6cc0'); a.addColorStop(1, '#62a9e4'); b.addColorStop(0, '#9a6a3c'); b.addColorStop(1, '#4a2f19'); } c.translate(0, y); c.fillStyle = this.gs; c.fillRect(-420, -640, 840, 640); c.fillStyle = this.ge; c.fillRect(-420, 0, 840, 640); c.fillStyle = '#fff'; c.fillRect(-420, -1.5, 840, 3); c.font = '400 17px ' + M; c.textAlign = 'center'; c.textBaseline = 'middle'; for (let a = -25; a <= 25; a += 5) if (a) { const w = a % 10 ? 26 : 52; c.fillRect(-w, -a * 9.5 - 1, w * 2, 2); if (a % 10 === 0) { c.fillText(Math.abs(a), -w - 17, -a * 9.5); c.fillText(Math.abs(a), w + 17, -a * 9.5); } } c.restore();
    /* дуга крена */
    c.save(); c.translate(354, 192); c.strokeStyle = '#fff'; c.lineWidth = 2; for (const a of [-45, -30, -20, -10, 10, 20, 30, 45]) { const q = a * RAD, r = a % 30 ? 8 : 14; c.beginPath(); c.moveTo(Math.sin(q) * 148, -Math.cos(q) * 148); c.lineTo(Math.sin(q) * (148 + r), -Math.cos(q) * (148 + r)); c.stroke(); } c.fillStyle = '#ffd400'; c.beginPath(); c.moveTo(0, -149); c.lineTo(-9, -165); c.lineTo(9, -165); c.fill(); c.rotate(-p.bank * RAD); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(0, -146); c.lineTo(-9, -130); c.lineTo(9, -130); c.fill(); c.restore();
    c.fillStyle = '#0a0d10'; c.strokeStyle = '#ffd400'; c.lineWidth = 3; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(354 + s * 112, 188); c.lineTo(354 + s * 44, 188); c.lineTo(354 + s * 44, 206); c.lineTo(354 + s * 52, 206); c.lineTo(354 + s * 52, 196); c.lineTo(354 + s * 112, 196); c.closePath(); c.fill(); c.stroke(); } c.fillRect(349, 187, 10, 10); c.strokeRect(349, 187, 10, 10);
    /* ленты скорости и высоты */
    const v = p.v * KMH, h = p.y, tape = (x, w, val, step, gap, side) => { c.save(); c.beginPath(); c.rect(x, 18, w, 348); c.clip(); c.fillStyle = '#1b232b'; c.fillRect(x, 18, w, 348); c.fillStyle = '#c9d3dc'; c.font = '400 21px ' + M; c.textAlign = side ? 'left' : 'right'; const b = Math.floor(val / step) * step; for (let k = -5; k <= 6; k++) { const q = b + k * step, Y = 192 + (val - q) / step * gap; if (q < 0) continue; c.fillRect(side ? x : x + w - 12, Y - 1, 12, 2); if (Math.abs(Y - 192) > 26) c.fillText(q, side ? x + 18 : x + w - 18, Y + 1); } c.restore(); };
    tape(22, 132, v, 20, 44, 0); tape(554, 146, h, h > 600 ? 100 : 50, 48, 1); c.fillStyle = '#d8452f'; if (v > 100) { const Y = 192 + (v - 215) / 20 * 44; if (Y < 366) c.fillRect(148, Math.max(18, Y), 7, 366 - Math.max(18, Y)); }
    const cell = (x, w, t, bad) => { c.fillStyle = '#05070a'; c.fillRect(x, 164, w, 56); c.strokeStyle = bad ? '#ff5a4a' : '#e8edf1'; c.lineWidth = 3; c.strokeRect(x, 164, w, 56); c.fillStyle = bad ? '#ff6a58' : '#fff'; c.font = '400 46px ' + M; c.textAlign = 'center'; c.fillText(t, x + w / 2, 194); }; cell(14, 140, Math.round(v), v < 215 && p.air !== false); cell(554, 154, Math.round(h));
    /* вертикальная скорость и подписи */
    c.fillStyle = '#1b232b'; c.fillRect(722, 60, 30, 264); const s = clamp(p.vs, -8, 8) * 15.5; c.fillStyle = p.vs < -5 && h < 60 ? '#ff5a4a' : '#49e07c'; c.fillRect(726, 192 - Math.max(0, s), 22, Math.max(3, Math.abs(s))); c.fillStyle = '#9fb0bd'; c.font = '400 19px ' + N; c.textAlign = 'center'; c.fillText('км/ч', 84, 242); c.fillText('м', 630, 242); if (p.ap) { c.fillStyle = '#49e07c'; c.font = '700 21px ' + N; c.fillText('АВТОПИЛОТ', 354, 348); } c.textBaseline = 'alphabetic'; this.tex.needsUpdate = true;
  }
}
