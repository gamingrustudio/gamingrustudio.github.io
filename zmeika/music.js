/* Змейка — music.js: Music — тихая музыка, которую телефон сочиняет сам. У каждой поляны свой лад, с хозяином добавляется пульс */
'use strict';

const TUNES = [
  { root: 262, beat: 0.42, scale: [0, 2, 4, 7, 9, 12, 14, 16], chords: [[0, 4, 7], [-3, 0, 4], [-7, -3, 0], [-5, -1, 2]] },
  { root: 220, beat: 0.5, scale: [0, 3, 5, 7, 10, 12, 15], chords: [[0, 3, 7], [-4, 0, 3], [-2, 2, 5], [0, 3, 7]] },
  { root: 247, beat: 0.4, scale: [0, 1, 4, 5, 7, 8, 12, 13], chords: [[0, 4, 7], [1, 5, 8], [0, 4, 7], [-2, 1, 5]] },
  { root: 294, beat: 0.52, scale: [0, 2, 4, 7, 11, 12, 14, 19], chords: [[0, 4, 7], [2, 6, 9], [-3, 0, 4], [0, 4, 11]] },
  { root: 233, beat: 0.46, scale: [0, 2, 3, 7, 9, 10, 12, 14], chords: [[0, 3, 7], [-2, 2, 5], [-4, 0, 3], [-5, -1, 2]] },
  { root: 196, beat: 0.38, scale: [0, 1, 3, 5, 7, 8, 12], chords: [[0, 3, 7], [1, 5, 8], [-2, 1, 5], [0, 3, 7]] },
  { root: 208, beat: 0.56, scale: [0, 2, 4, 6, 7, 11, 12, 14], chords: [[0, 4, 11], [2, 6, 9], [-5, -1, 2], [0, 4, 7]] },
  { root: 247, beat: 0.5, scale: [0, 2, 4, 7, 9, 12, 14, 16], chords: [[0, 4, 7], [-3, 0, 4], [-5, 0, 2], [2, 7, 9]] }
];

class Music {
  constructor(sound) { this.s = sound; this.k = 0; this.at = 0; this.i = 0; this.last = 3; this.fight = false; this.on = false; setInterval(() => this.tick(), 220); }
  set(k) { if (this.k !== k) { this.k = k; this.i = 0; } }
  /* ноты кладём на полсекунды вперёд: музыка не сбивается, даже если кадр задержался */
  tick() {
    const S = this.s, c = S.c; S.nature(this.k, this.on); const run = this.on && S.d.music && S.d.sound && S.d.vol > 0 && c && c.state === 'running' && !document.hidden; S.tune(!!(this.on && S.d.music && S.d.sound)); if (!run) { this.at = 0; return; }
    if (this.at < c.currentTime) this.at = c.currentTime + 0.1; const T = TUNES[this.k] || TUNES[0]; while (this.at < c.currentTime + 0.55) { this.step(T, this.at - c.currentTime); this.at += this.fight ? T.beat * 0.8 : T.beat; this.i++; }
  }
  step(T, at) {
    const S = this.s, b = this.i % 8, f = (n) => T.root * Math.pow(2, n / 12), ch = T.chords[Math.floor(this.i / 8) % T.chords.length];
    if (!b) ch.forEach((n, j) => S.pad(f(n) / 2, T.beat * 8.6, 0.026 - j * 0.004, at));
    if (this.fight) S.tone(b % 2 ? 73 : 65, 52, 0.16, b % 2 ? 0.07 : 0.11, 'sine', at);
    /* мелодия ходит по соседним ступеням и часто молчит */
    if (b === 0 || Math.random() < (b % 2 ? 0.22 : 0.5)) { this.last = Math.max(0, Math.min(T.scale.length - 1, this.last + Math.floor(Math.random() * 5) - 2)); const n = f(T.scale[this.last]); S.tone(n, n, 0.7, 0.03, 'sine', at, 1); S.tone(n * 2, n * 2, 0.35, 0.007, 'sine', at, 1); }
  }
}
