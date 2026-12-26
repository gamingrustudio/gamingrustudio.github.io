/* Змейка — intro.js: Intro — заставка. Змея вползает и сворачивается в «S», буквы выпрыгивают, потом логотип улетает на своё место. Начинается по кнопке: до касания телефон не даёт включить звук */
'use strict';

class Intro {
  constructor(el, app) {
    this.el = el; this.app = app; this.t = 0; this.on = false; this.c = el.querySelector('canvas'); this.over = false; el.hidden = false; $('#stage').classList.add('hush');
    const go = (e) => { e.preventDefault(); e.stopPropagation(); this.touch(); }; el.addEventListener('click', go); this.key = (e) => { if (/Enter|Space/.test(e.code)) this.touch(); }; window.addEventListener('keydown', this.key);
    this.fit(); this.last = performance.now(); const step = (n) => { if (!this.el.isConnected) return; if (this.on) this.t += Math.min(0.05, (n - this.last) / 1000); this.last = n; if (!this.over) { if (this.on) { this.draw(this.t); if (this.t > 3.5) this.leave(); } requestAnimationFrame(step); } }; document.fonts.load('900 40px Sofia', 'nake').catch(() => {}).then(() => { this.fit(); requestAnimationFrame(step); });
  }
  fit() {
    const V = this.app.view, q = Math.min(2, window.devicePixelRatio || 1); this.w = Stage.w; this.h = Stage.h; this.c.width = this.w * q; this.c.height = this.h * q; this.q = q; this.z = Math.min(this.w * 0.56 / 274, this.h * 0.56 / 136); this.x = (this.w - 274 * this.z) / 2; this.y = this.h * 0.42 - 68 * this.z;
    /* путь: из-за левого края волной к хвосту буквы и дальше по самой букве */
    const S = this.S = V.letter(this.app.d.skin), K = S.K, T = S.L[S.L.length - 1], G = S.L[S.L.length - 2], a = Math.atan2(G[1] - T[1], G[0] - T[0]), P0 = [(-this.x / this.z - 260) * K, 60 * K], A = [P0[0] + 130 * K, 190 * K], B = [T[0] - Math.cos(a) * 110 * K, T[1] - Math.sin(a) * 110 * K], P = [];
    for (let i = 0; i < 160; i++) { const u = i / 160, v = 1 - u; P.push([0, 1].map((k) => v * v * v * P0[k] + 3 * v * v * u * A[k] + 3 * v * u * u * B[k] + u * u * u * T[k])); } for (let i = S.L.length - 1; i >= 0; i--) P.push(S.L[i]); this.P = P; const D = this.D = [0]; for (let i = 1; i < P.length; i++) D.push(D[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
    this.full = document.createElement('canvas'); V.logo(this.full, this.app.d.skin, Math.ceil(this.z * q));
  }
  at(d) { const D = this.D, P = this.P; if (d <= 0) return P[0]; let a = 0, b = D.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (D[m] <= d) a = m; else b = m; } const t = Math.min(1, (d - D[a]) / (D[b] - D[a] || 1)); return [P[a][0] + (P[b][0] - P[a][0]) * t, P[a][1] + (P[b][1] - P[a][1]) * t]; }
  /* t — секунды от начала: 0–1,5 змея ползёт, потом буквы */
  draw(t) {
    const c = this.c.getContext('2d'), q = this.q, z = this.z, S = this.S, E = this.D[this.D.length - 1], pop = (a, l) => { const u = Math.max(0, Math.min(1, (t - a) / l)) - 1; return t < a ? 0 : 1 + 2.4 * u * u * u + 1.4 * u * u; };
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, this.c.width, this.c.height); c.setTransform(q * z, 0, 0, q * z, q * this.x, q * this.y); const u = Math.min(1, t / 1.5), H = E * (1 - Math.pow(1 - u, 2.2)), s = S.s;
    const done = Math.max(0, Math.min(1, (t - 2.45) / 0.25));
    if (done < 1) {
      const T = [...'nake'].map((k, i) => [k, i]); c.textBaseline = 'alphabetic'; c.lineJoin = 'round'; c.strokeStyle = '#fffdf2'; c.font = '900 104px Sofia, sans-serif'; let x = 76; const L = T.map(([k, i]) => { const w = c.measureText(k).width, o = [k, x + w / 2, pop(1.35 + i * 0.12, 0.38)]; x += w; return o; });
      for (const pass of [0, 1]) for (const [k, m, p] of L) { if (!p) continue; c.save(); c.translate(m, 94); c.scale(p, p); c.textAlign = 'center'; if (pass) { c.fillStyle = '#17301f'; c.fillText(k, 0, 0); } else { c.lineWidth = 9; c.strokeText(k, 0, 0); } c.restore(); }
      const p = pop(1.95, 0.4); if (p) { c.save(); c.translate(78, 128); c.scale(p, p); c.font = '900 37px Sofia, sans-serif'; c.lineWidth = 8; c.strokeText('Glade Masters', 0, 0); c.fillStyle = '#dd2447'; c.fillText('Glade Masters', 0, 0); c.restore(); }
      const h = this.at(H), b = this.at(H - 14); s.x = h[0]; s.y = h[1]; s.a = s.want = Math.atan2(h[1] - b[1], h[0] - b[0]); s.jaw = u > 0.86 && u < 1 ? 1 : 0; s.at = (d, o) => { const r = this.at(H - d); o.x = r[0]; o.y = r[1]; return o; }; c.save(); c.scale(1 / S.K, 1 / S.K); this.app.view.snake(c, s, () => true, t); c.restore();
    }
    if (done > 0) { c.globalAlpha = done; c.drawImage(this.full, 0, 0, 274, 136); c.globalAlpha = 1; }
    /* звук под картинку: шипит, пока ползёт, и щёлкает на каждой букве */ if (this.on && !this.over) { const A = this.app.sound; [[0.05, () => A.hiss(0.12, 0.9, -0.5)], [1.38, () => A.note(392, 0.06)], [1.5, () => A.note(494, 0.06)], [1.62, () => A.note(587, 0.06)], [1.74, () => A.note(659, 0.06)], [2.0, () => A.start()]].forEach(([a, f], i) => { if (t >= a && i >= this.cue) { this.cue = i + 1; f(); } }); }
  }
  /* первое касание запускает заставку, второе её пропускает */
  touch() { if (this.over) return; if (this.on) return this.leave(); this.on = true; this.cue = 0; this.el.classList.add('run'); const A = this.app; A.sound.ctx(); A.sound.load(); A.sound.buzz(20); }
  leave() {
    if (this.over) return;
    this.over = true; window.removeEventListener('keydown', this.key); this.draw(9); if (this.cue < 6) this.app.sound.start();
    /* логотип летит точно туда, где он стоит в меню */
    const L = $('#logo'), k = L.offsetWidth / (274 * this.z); this.c.style.transform = `translate(${L.offsetLeft - this.x * k}px,${L.offsetTop - this.y * k}px) scale(${k})`; this.el.classList.add('out'); setTimeout(() => { $('#stage').classList.remove('hush'); $('#stage').classList.add('enter'); }, 330); setTimeout(() => this.el.remove(), 560); setTimeout(() => $('#stage').classList.remove('enter'), 1300);
  }
}
