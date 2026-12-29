/* Board 121.5 — hum.js: Hum — звуки кабины: свист турбин, маленький двигатель в хвосте, поток воздуха, шасси, закрылки,
   стук колёс по полосе, щелчки разных тумблеров. Гул, рёв, винты и ветер взяты из настоящих записей (audio.js), остальное считает телефон */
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
        o.connect(g).connect(this.app.sound.bed);
        o.start();
        return { g: g.gain, f: o.frequency, now: -1 };
      };
    this.wh = [tone('sine', 300), tone('sine', 303)];
    this.wh2 = [tone('triangle', 600), tone('triangle', 604)];
    this.core = [A.loop('bandpass', 500, 1.6, 1), A.loop('bandpass', 520, 1.6, 0.93)];
    this.apu = tone('sine', 420);
    this.apuN = A.loop('bandpass', 1400, 2.2, 1);
    this.air = this.app.sound.real('wind', 'lowpass', 900, 0.4, 1.25);
    this.hiss = A.loop('highpass', 1800, 0.3, 1);
    this.pack = this.app.sound.real('fan', 'lowpass', 420, 0.4, 0.7);
    this.gear = A.loop('bandpass', 210, 0.7, 0.8);
    this.motor = tone('sawtooth', 92);
    this.roll = A.loop('lowpass', 130, 0.8, 0.7);
    /* рёв струи: две записи пролёта, слева и справа, со своей скоростью, поэтому они не совпадают */
    this.roar = [-0.55, 0.55].map((x, i) => this.app.sound.real('jet', 'lowpass', 500, 0.5, 0.8 + i * 0.07, x));
    this.tear = this.app.sound.real('fan', 'bandpass', 1500, 0.4, 1);
    /* низ, который чувствуют грудью, и шипение струи наверху */
    this.low = A.loop('lowpass', 125, 0.8, 0.6);
    this.fizz = A.loop('bandpass', 2600, 0.35, 0.9);
    /* звон лопаток: узкий живой шум вместо чистой ноты */
    this.ring = [A.loop('bandpass', 500, 26, 1), A.loop('bandpass', 1100, 34, 0.9)];
    this.blade = this.app.sound.real('prop', 'lowpass', 900, 0.5, 0.8);
    /* на взлётном режиме лопатки вентилятора гудят пилой: этот звук слышно в салоне у крыла */
    const k = c.createBiquadFilter(),
      g = c.createGain();
    k.type = 'bandpass';
    k.frequency.value = 760;
    k.Q.value = 0.8;
    g.gain.value = 0;
    this.sawO = [1, 1.008, 2.003].map((m, i) => {
      const o = c.createOscillator();
      o.type = 'sawtooth';
      o.frequency.value = 90 * m;
      o.connect(k);
      o.start();
      return [o, m];
    });
    k.connect(g).connect(this.app.sound.bed);
    this.saw = { g: g.gain, f: k.frequency, now: -1 };
    /* винт: лопасти шлёпают по воздуху */
    const kp = c.createBiquadFilter(),
      gp = c.createGain();
    kp.type = 'lowpass';
    kp.frequency.value = 420;
    gp.gain.value = 0;
    this.propO = [1, 1.013, 0.5].map((m) => {
      const o = c.createOscillator();
      o.type = m === 0.5 ? 'square' : 'sawtooth';
      o.frequency.value = 80 * m;
      o.connect(kp);
      o.start();
      return [o, m];
    });
    kp.connect(gp).connect(this.app.sound.bed);
    this.prop = { g: gp.gain, f: kp.frequency, now: -1 };
    this.on = true;
  }
  /* самолёт с винтами или с турбинами */
  blades(p) {
    const c = this.app.world.craft;
    return !!(c && c.spin && c.spin.length) && !p.k.old;
  }
  /* тяга: рёв, гул пилой, винты, реверс */
  thrust(dt, p, S, e) {
    const n = Math.max(S.run[0] ? S.n1[0] : 0, S.run[1] ? S.n1[1] : 0),
      B = this.blades(p),
      t = this.app.sound.c.currentTime,
      rev = p.rev ? 1 : 0,
      up = clamp((n - 0.3) / 0.7, 0, 1);
    /* рёв дышит: медленная случайная волна */
    this.wob = (this.wob || 0) + (Math.random() - 0.5) * dt * 9;
    this.wob *= 1 - dt * 2.2;
    const w = 1 + clamp(this.wob, -0.28, 0.28);
    const out = this.app.view.ext;
    this.roar.forEach((q, i) => {
      this.put(q, n > 0.05 ? (0.06 + up * up * (B ? 0.2 : 1.5)) * (out ? 1.15 : 0.62) * (i ? w : 2 - w) : 0, out ? 520 + up * 3400 : 260 + up * 620);
      if (q.r) q.r.setTargetAtTime(0.72 + i * 0.07 + n * 0.42, t, 0.3);
    });
    this.put(this.tear, up > 0.1 ? up * (B ? 0.05 : 0.3) * (out ? 1.2 : 0.45) * w + rev * 0.3 * up : 0, rev ? 520 : 900 + up * 1500);
    this.put(this.low, n > 0.05 ? (0.05 + up * up * (B ? 0.5 : 1.3)) * (out ? 1 : 0.85) * w : 0, 90 + up * 60);
    this.put(this.fizz, up > 0.15 ? up * up * (B ? 0.035 : 0.15) * (out ? 1.3 : 0.28) * (2 - w) + rev * up * 0.05 : 0, 1700 + up * 1700);
    this.put(this.blade, B && n > 0.04 ? (0.14 + up * 0.5) * (out ? 1.1 : 0.75) : 0, out ? 700 + up * 2600 : 360 + up * 700);
    if (this.blade.r) this.blade.r.setTargetAtTime(0.55 + n * 0.6, t, 0.25);
    const s = B ? 0 : clamp((n - 0.72) / 0.28, 0, 1);
    this.put(this.saw, s * 0.075 * (this.app.view.ext ? 0.7 : 1), 520 + s * 520);
    if (s > 0) for (const [o, m] of this.sawO) o.frequency.setTargetAtTime((62 + n * 62) * m, t, 0.15);
    this.put(this.prop, B && n > 0.04 ? (0.02 + up * 0.035) * e : 0, 240 + up * 760);
    if (B) for (const [o, m] of this.propO) o.frequency.setTargetAtTime((34 + n * 62) * m, t, 0.12);
  }
  put(q, v, f) {
    this.app.amb.set(q, v, f);
  }
  hush() {
    if (!this.on) return;
    for (const q of [...this.roar, this.tear, this.saw, this.prop, ...this.wh, ...this.wh2, ...this.core, this.apu, this.apuN, this.air, this.hiss, this.low, this.fizz, this.blade, ...this.ring, this.pack, this.gear, this.motor, this.roll]) this.put(q, 0);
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
      this.put(this.wh[i], n > 0.02 ? 0.0035 * e * r * Math.min(1, n * 1.8) : 0, 180 + n * 1500 + i * 5);
      this.put(this.wh2[i], n > 0.3 ? 0.0012 * e * n : 0, 420 + n * 2300 + i * 7);
      this.put(this.ring[i], n > 0.05 ? (i ? 0.05 : 0.1) * e * r * Math.min(1, n * 1.5) : 0, (180 + n * 1500) * (i ? 1.98 : 1));
      this.put(this.core[i], n > 0.04 ? (0.03 + S.n1[i] * 0.07) * e * r : 0, 260 + n * 700);
    }
    this.thrust(dt, p, S, e);
    this.put(this.apu, S.apu > 0.02 ? 0.01 * S.apu : 0, 160 + S.apu * 520);
    this.put(this.apuN, S.apu > 0.05 ? 0.03 * S.apu : 0, 500 + S.apu * 1100);
    const q = clamp(Math.abs(p.v) / 200, 0, 1.2);
    const flow = p.gnd ? 0 : q * q * (1 + (p.gear || 0) * 0.7 + (p.flap || 0) * 0.12);
    this.put(this.air, flow * (A.view.ext ? 0.2 : 0.34), 500 + q * 1500);
    if (this.air.r) this.air.r.setTargetAtTime(0.9 + q * 0.7, A.sound.c.currentTime, 0.5);
    this.put(this.hiss, flow * 0.05);
    this.put(this.pack, p.power && S.on.pack && !A.view.ext ? 0.2 : 0);
    const moving = p.gear > 0.01 && p.gear < 0.99 && !p.gnd;
    this.put(this.gear, moving ? 0.34 : 0);
    if (this.gw && !moving) {
      /* стойка встала на замок */
      A.sound.thump(88, 0.24, 0.7);
      A.sound.burst(1500, 260, 0.06, 0.45, 0.02);
      A.sound.thump(80, 0.2, 0.5, 0.16);
      A.sound.burst(1300, 240, 0.05, 0.3, 0.18);
    } else if (!this.gw && moving) {
      /* створки открылись */
      A.sound.thump(110, 0.16, 0.5);
      A.sound.burst(900, 200, 0.12, 0.35);
    }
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
