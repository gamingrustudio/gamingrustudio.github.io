/* Word Hail — audio.js: звуки кодом (Web Audio) и вибрация */
'use strict';

class Sound {
  constructor(store) {
    this.store = store; this.c = null;
    document.addEventListener('visibilitychange', () => { if (this.c) document.hidden ? this.c.suspend() : this.c.resume(); });
  }
  ctx() {
    if (!this.store.d.sound && !this.store.d.music) return null;
    if (!this.c) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return null; this.c = new A(); this.out = this.c.createGain(); this.out.gain.value = 0.5; this.out.connect(this.c.destination); /* музыка через свою ручку: выключил — стихла сразу */ this.mg = this.c.createGain(); this.mg.connect(this.out); }
    if (this.c.state === 'suspended') this.c.resume(); return this.c;
  }
  /* одна мягкая нота, похожая на калимбу */
  note(f, at, len, vol, to) {
    const c = this.ctx(); if (!c) return; const t = c.currentTime + (at || 0);
    [[1, vol], [2.01, vol * 0.25], [3.98, vol * 0.08]].forEach(([k, v]) => {
      const o = c.createOscillator(), g = c.createGain(); o.type = 'sine'; o.frequency.value = f * k;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + len / Math.sqrt(k));
      o.connect(g).connect(to || this.out); o.start(t); o.stop(t + len + 0.05);
    });
  }
  /* тихая музыка: редкие мягкие ноты над двумя долгими, никогда не повторяется в точности */
  music(on) {
    clearTimeout(this.mt); this.on = on; if (this.c && this.mg) this.mg.gain.setTargetAtTime(on && this.store.d.music ? 1 : 0, this.c.currentTime, 0.08); if (!on || !this.store.d.music) return;
    const bar = [[0, 7], [-5, 2], [-3, 4], [-7, 0]], S = [0, 2, 4, 7, 9, 12, 14, 16]; let k = 0;
    const go = () => {
      if (!this.on || !this.store.d.music) return; if (!document.hidden && this.c && this.c.state === 'running') {
        for (const n of bar[k % 4]) this.pad(147 * Math.pow(2, n / 12), 7.5); let t = Math.random();
        for (let i = 0; i < 4; i++) { if (Math.random() < 0.62) this.note(294 * Math.pow(2, S[Math.random() * 8 | 0] / 12), t, 2.4, 0.05, this.mg); t += 1 + Math.random() * 1.1; } k++;
      }
      this.mt = setTimeout(go, 6000);
    }; go();
  }
  pad(f, len) { const c = this.c, t = c.currentTime, o = c.createOscillator(), g = c.createGain(); o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.045, t + 2.2); g.gain.linearRampToValueAtTime(0.0001, t + len); o.connect(g).connect(this.mg); o.start(t); o.stop(t + len + 0.1); }
  step(n) { if (this.store.d.sound) this.note(294 * Math.pow(2, [0, 2, 4, 7, 9, 12, 14, 16, 19][Math.min(n, 8)] / 12), 0, 0.35, 0.22); }
  /* up: серия слов поднимает звук всё выше */
  play(k, up) {
    if (!this.store.d.sound) return; if (this.feel) k = this.feel.sound(k || 'tap');
    const D = 294, S = (L, d, len, v) => L.forEach((n, i) => this.note(D * Math.pow(2, n / 12), i * d, len, v));
    const u = [0, 0, 2, 4, 7, 9, 12][Math.min(up || 0, 6)];
    if (k === 'good') S([7 + u, 12 + u, 16 + u], 0.07, 0.6, 0.24); else if (k === 'flip') S([14, 21], 0.05, 0.09, 0.13); else if (k === 'tick') S([14], 0, 0.1, 0.12); else if (k === 'thud') S([-5, 2], 0, 0.22, 0.2); else if (k === 'rare') S([12, 16, 19, 24], 0.07, 0.8, 0.22);
    else if (k === 'main') S([0, 7, 12, 16, 19], 0.1, 1.5, 0.26); else if (k === 'win') S([0, 4, 7, 12, 16, 19, 24], 0.12, 1.9, 0.24);
    else if (k === 'hail') S([24, 19, 21, 16, 12, 14], 0.055, 0.35, 0.2);
    else if (k === 'no') S([-5, -8], 0.09, 0.25, 0.18); else if (k === 'coin') S([19, 24], 0.06, 0.4, 0.2); else S([7], 0, 0.18, 0.16);
  }
}

class Haptic {
  constructor(store) { this.store = store; }
  buzz(p) { if (this.store.d.buzz && navigator.vibrate) try { navigator.vibrate(p); } catch (e) { /* не умеет */ } }
}
