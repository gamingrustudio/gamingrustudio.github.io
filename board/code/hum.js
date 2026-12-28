/* Board 121.5 — hum.js: Hum — звуки кабины: свист турбин, маленький двигатель в хвосте, поток воздуха, шасси, закрылки,
   стук колёс по полосе, щелчки разных тумблеров. Всё считает телефон, файлов нет */
'use strict';

class Hum {
  constructor(app) {
    this.app = app;
    this.on = false;
  }
  start() {
    const A = this.app.amb,
      c = this.app.sound.c,
      tone = (type, f) => {
        const o = c.createOscillator(),
          g = c.createGain();
        o.type = type;
        o.frequency.value = f;
        g.gain.value = 0;
        o.connect(g).connect(this.app.sound.out);
        o.start();
        return { g: g.gain, f: o.frequency, now: -1 };
      };
    this.wh = [tone('sine', 300), tone('sine', 303)];
    this.wh2 = [tone('triangle', 600), tone('triangle', 604)];
    this.core = [A.loop('bandpass', 500, 1.6, 1), A.loop('bandpass', 520, 1.6, 0.93)];
    this.apu = tone('sine', 420);
    this.apuN = A.loop('bandpass', 1400, 2.2, 1);
    this.air = A.loop('highpass', 900, 0.3, 1);
    this.pack = A.loop('lowpass', 420, 0.4, 0.8);
    this.gear = A.loop('bandpass', 210, 0.7, 0.8);
    this.motor = tone('sawtooth', 92);
    this.roll = A.loop('lowpass', 130, 0.8, 0.7);
    this.on = true;
  }
  put(q, v, f) {
    this.app.amb.set(q, v, f);
  }
  hush() {
    if (!this.on) return;
    for (const q of [...this.wh, ...this.wh2, ...this.core, this.apu, this.apuN, this.air, this.pack, this.gear, this.motor, this.roll]) this.put(q, 0);
  }
  step(dt, p) {
    const A = this.app;
    if (!A.sound.c || A.cfg.mute) return;
    const live = A.state === 'fly' && p.free && !A.walk.on && !p.gone && !p.k.old && !p.k.old;
    if (!live) {
      if (this.was) this.hush();
      this.was = 0;
      return;
    }
    if (!this.on) this.start();
    this.was = 1;
    const S = A.sys,
      e = A.view.ext ? 1.25 : 0.7;
    for (let i = 0; i < 2; i++) {
      const n = S.n2[i],
        r = S.run[i] ? 1 : 0.55;
      this.put(this.wh[i], n > 0.02 ? 0.014 * e * r * Math.min(1, n * 1.8) : 0, 180 + n * 1500 + i * 5);
      this.put(this.wh2[i], n > 0.3 ? 0.005 * e * n : 0, 420 + n * 2300 + i * 7);
      this.put(this.core[i], n > 0.04 ? (0.05 + S.n1[i] * 0.16) * e * r : 0, 260 + n * 700);
    }
    this.put(this.apu, S.apu > 0.02 ? 0.01 * S.apu : 0, 160 + S.apu * 520);
    this.put(this.apuN, S.apu > 0.05 ? 0.03 * S.apu : 0, 500 + S.apu * 1100);
    const q = clamp(Math.abs(p.v) / 200, 0, 1.2);
    this.put(this.air, p.gnd ? 0 : q * q * (A.view.ext ? 0.1 : 0.16) * (1 + (p.gear || 0) * 0.7 + (p.flap || 0) * 0.12), 700 + q * 900);
    this.put(this.pack, p.power && S.on.pack && !A.view.ext ? 0.05 : 0);
    const moving = p.gear > 0.01 && p.gear < 0.99 && !p.gnd;
    this.put(this.gear, moving ? 0.34 : 0);
    if (this.gw && !moving) A.sound.burst(140, 60, 0.2, 0.5);
    this.gw = moving;
    /* мотор закрылков гудит, пока они едут */
    this.fl = this.fl === undefined ? p.flap : this.fl + clamp(p.flap - this.fl, -dt * 0.45, dt * 0.45);
    this.put(this.motor, Math.abs(this.fl - p.flap) > 0.01 ? 0.016 : 0);
    this.put(this.roll, p.gnd && Math.abs(p.v) > 1 ? Math.min(0.5, 0.08 + Math.abs(p.v) * 0.006) : 0, 90 + Math.abs(p.v) * 1.6);
    /* стыки плит под колёсами */
    if (p.gnd && Math.abs(p.v) > 2) {
      this.d = (this.d || 0) + Math.abs(p.v) * dt;
      if (this.d > 15) {
        this.d = 0;
        A.sound.burst(110, 55, 0.05, Math.min(0.28, 0.08 + Math.abs(p.v) * 0.003));
      }
    }
  }
  /* щелчок: крупный тумблер глуше, кнопка звонче, рычаг тяжёлый */
  click(k) {
    const S = this.app.sound,
      r = 0.92 + Math.random() * 0.16;
    if (/^(cut|fire|park|gear|flap|spoil)/.test(k)) {
      S.burst(420 * r, 120, 0.05, 0.4);
      S.burst(1900 * r, 700, 0.02, 0.22, 0.03);
    } else if (/(Up|Dn)$/.test(k)) S.burst(3600 * r, 2100, 0.012, 0.2);
    else if (['ap', 'at', 'hdg', 'lnav', 'althold', 'vsm', 'app', 'fd', 'tab'].includes(k)) S.burst(2600 * r, 1300, 0.018, 0.22);
    else {
      S.burst(1500 * r, 500, 0.022, 0.32);
      S.burst(700 * r, 260, 0.03, 0.2, 0.02);
    }
    if (k === 'belts') {
      S.beep(784, 0.18, 0.05, 0.06);
      S.beep(622, 0.34, 0.05, 0.22);
    }
  }
}
