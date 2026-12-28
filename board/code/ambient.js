/* Board 121.5 — ambient.js: Ambient — звуки мира вокруг: гул города, ветер, дождь, волны, шаги по разной земле, моторы машин.
   Всё считает телефон, файлов нет. Каждый шаг чуть другой по тону, поэтому звук не надоедает */
'use strict';

class Ambient {
  constructor(app) {
    this.app = app;
    this.t = 0;
    this.scan = 0;
    this.near = 0;
  }
  /* постоянный шум через фильтр */
  loop(type, f, q, rate) {
    const S = this.app.sound,
      c = S.c,
      s = c.createBufferSource(),
      k = c.createBiquadFilter(),
      g = c.createGain();
    s.buffer = S.nb;
    s.loop = true;
    s.playbackRate.value = rate || 1;
    k.type = type;
    k.frequency.value = f;
    k.Q.value = q;
    g.gain.value = 0;
    s.connect(k).connect(g).connect(S.out);
    s.start(0, Math.random());
    return { g: g.gain, f: k.frequency, now: -1 };
  }
  start() {
    const S = this.app.sound,
      c = S.c;
    this.city = this.loop('bandpass', 420, 0.35, 0.7);
    this.wind = this.loop('bandpass', 380, 0.9, 0.9);
    this.rain = this.loop('highpass', 2400, 0.3, 1);
    this.roof = this.loop('bandpass', 620, 0.8, 0.8);
    this.wave = this.loop('bandpass', 520, 0.5, 0.75);
    this.tyre = this.loop('bandpass', 760, 0.5, 1);
    /* мотор: две пилы с небольшим расхождением через мягкий фильтр */
    const g = c.createGain(),
      k = c.createBiquadFilter();
    g.gain.value = 0;
    k.type = 'lowpass';
    k.frequency.value = 300;
    this.osc = [1, 1.5, 0.503].map((m) => {
      const o = c.createOscillator();
      o.type = m === 1 ? 'sawtooth' : 'triangle';
      o.frequency.value = 40;
      o.connect(k);
      o.start();
      return [o, m];
    });
    k.connect(g).connect(S.out);
    this.motor = { g: g.gain, f: k.frequency, now: -1 };
    this.on = true;
  }
  set(q, v, f) {
    const c = this.app.sound.c,
      t = c.currentTime;
    if (Math.abs(v - q.now) > 0.002) {
      q.now = v;
      q.g.setTargetAtTime(v, t, 0.25);
    }
    if (f) q.f.setTargetAtTime(f, t, 0.12);
  }
  hush() {
    if (this.on) for (const k of ['city', 'wind', 'rain', 'roof', 'wave', 'tyre', 'motor']) this.set(this[k], 0);
  }
  /* что под ногами */
  floor(w) {
    if (w.place !== 'out') return 'hall';
    if (w.wade > 0.1) return 'water';
    if (Paint.u.uSnow.value > 0.5) return 'snow';
    if ((w.h || 0) > 0.6 && Alps.at(w.x, w.z) < w.h - 0.5) return 'hall';
    const g = this.app.world.grass,
      i = Math.floor((w.x - g.X0) / 4),
      j = Math.floor((w.z - g.Z0) / 4);
    return g.A && i >= 0 && j >= 0 && i < g.W && j < g.H && g.A[j * g.W + i] ? 'grass' : 'road';
  }
  step1(w, hard) {
    const S = this.app.sound,
      r = 0.86 + Math.random() * 0.28,
      v = (0.6 + 0.4 * Math.random()) * (hard ? 2.6 : 1.7);
    switch (this.floor(w)) {
      case 'snow':
        S.burst(2600 * r, 700, 0.09, 0.13 * v);
        S.burst(1700 * r, 420, 0.12, 0.12 * v, 0.045);
        break;
      case 'grass':
        S.burst(3200 * r, 900, 0.11, 0.055 * v);
        S.burst(420 * r, 120, 0.08, 0.09 * v);
        break;
      case 'hall':
        S.burst(1500 * r, 260, 0.06, 0.13 * v);
        S.burst(5200 * r, 2600, 0.025, 0.05 * v);
        break;
      case 'road':
        S.burst(900 * r, 150, 0.07, 0.15 * v);
        S.burst(4200 * r, 1800, 0.03, 0.045 * v);
    }
  }
  /* мимо проехала машина: шум растёт, проходит из уха в ухо и затихает */
  whoosh(x, z, v, big) {
    const S = this.app.sound,
      c = S.c,
      t = c.currentTime,
      s = c.createBufferSource(),
      k = c.createBiquadFilter(),
      g = c.createGain(),
      p = c.createStereoPanner && c.createStereoPanner(),
      len = clamp(26 / Math.max(5, v), 0.9, 2.6);
    s.buffer = S.nb;
    s.loop = true;
    k.type = 'bandpass';
    k.Q.value = 0.7;
    const f = (big ? 260 : 480) * (0.85 + Math.random() * 0.3);
    k.frequency.setValueAtTime(f, t);
    k.frequency.linearRampToValueAtTime(f * 1.7, t + len * 0.45);
    k.frequency.exponentialRampToValueAtTime(f * 0.6, t + len);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(clamp(v / 60, 0.05, 0.26) * (big ? 1.5 : 1), t + len * 0.45);
    g.gain.exponentialRampToValueAtTime(0.0004, t + len);
    s.connect(k).connect(g);
    if (p) {
      p.pan.setValueAtTime(-0.8 * x, t);
      p.pan.linearRampToValueAtTime(0.8 * x, t + len);
      g.connect(p).connect(S.out);
    } else g.connect(S.out);
    s.start(t, Math.random());
    s.stop(t + len + 0.05);
  }
  /* считаем машины рядом и слушаем, кто проезжает мимо */
  listen(p) {
    const T = this.app.world.cars;
    let n = 0,
      best = null;
    for (const [q] of T.around || [])
      for (const c of q.sim || []) {
        const x = q.x + q.ux * c.u,
          z = q.z + q.uz * c.u;
        if (Math.abs(x - p.x) + Math.abs(z - p.z) > 260) continue;
        const a = Bend.at(x, z),
          dx = p.x - a[0],
          dz = p.z - a[1],
          d = Math.hypot(dx, dz);
        if (d < 130) n++;
        if (d < 24 && c.v > 5 && !(c.ear > this.t) && dx * q.ux + dz * q.uz > 0 && (!best || d < best[1])) best = [c, d, q, dx, dz];
      }
    this.near = mix(this.near, Math.min(1, n / 12), 0.35);
    if (best) {
      const [c, , q] = best,
        w = this.app.walk,
        yaw = w.on ? w.yaw : 0,
        /* едет слева направо или наоборот */
        s = Math.sign(q.ux * Math.cos(yaw) - q.uz * Math.sin(yaw)) || 1;
      c.ear = this.t + 9;
      this.whoosh(s, 0, c.v, Kit.hash(c.k, q.id) > 0.9);
    }
  }
  step(dt) {
    const A = this.app,
      S = A.sound;
    if (!S.c || S.c.state !== 'running') return;
    if (!this.on) this.start();
    this.t += dt;
    if (S.cfg.mute || A.state !== 'fly') return this.hush();
    const w = A.walk,
      out = w.on && w.place === 'out',
      room = w.on && !out,
      R = out && w.ride,
      p = w.on && w.far ? w.far : A.p,
      T = A.cfg.trouble || {},
      high = clamp((p.y || 0) / 260, 0, 1),
      air = !w.on,
      U = Paint.u;
    if ((this.scan -= dt) < 0) {
      this.scan = 0.22;
      if ((p.y || 0) < 40 && !air) this.listen(p);
      else this.near *= 0.6;
      this.town = A.world.busy(p.x, p.z, 0) || this.near > 0.1 ? 1 : 0.25;
      this.shore = U.uSnow.value < 0.5 && !air ? clamp(1 - Math.abs(Swim.depth(p.x, p.z)) / 60, 0, 1) : 0;
    }
    const close = room ? 0.28 : 1,
      gust = 0.6 + 0.4 * Math.sin(this.t * 0.43) * Math.sin(this.t * 0.19 + 1),
      storm = A.p.w.wind ? 1 : 0;
    this.set(this.city, air ? 0 : (0.07 + this.near * 0.2) * this.town * (A.world.night ? 0.6 : 1) * (1 - high) * close, room ? 240 : 420);
    this.set(this.wind, air ? 0 : (0.02 + storm * 0.16 + high * 0.14 + (w.run && w.moving ? 0.03 : 0)) * gust * close, 300 + gust * 260 + storm * 160);
    const wet = U.uWet.value > 0.5 ? 1 : 0;
    this.set(this.rain, wet * (air ? 0.05 : room ? 0.03 : 0.12));
    this.set(this.roof, wet * (R && R.k !== 'bike' && R.k !== 'scoot' && !Village.seat[R.k] ? 0.13 : room ? 0.1 : 0));
    this.set(this.wave, this.shore * (0.05 + 0.09 * Math.pow(0.5 + 0.5 * Math.sin(this.t * 0.9), 3)) * close, 430 + 200 * Math.sin(this.t * 0.9));
    /* мотор своей машины: обороты растут, потом передача, и снова вниз */
    const car = R && !['bike', 'scoot', 'heli', 'horse', 'donk'].includes(R.k);
    if (car) {
      const v = Math.abs(R.v),
        max = RIDES[R.k][1],
        G = [0, 0.16, 0.32, 0.52, 0.76, 1.01].map((x) => x * max);
      let i = 1;
      while (i < 5 && v > G[i]) i++;
      const r = 0.32 + 0.68 * clamp((v - G[i - 1] * 0.55) / (G[i] - G[i - 1] * 0.55), 0, 1),
        big = RIDES[R.k][3] > 6 ? 0.62 : R.k === 'sport' ? 1.35 : 1,
        f = (34 + 92 * r) * big,
        t = S.c.currentTime,
        gas = A.input.sy > 0.12 ? 1 : 0.55;
      for (const [o, m] of this.osc) o.frequency.setTargetAtTime(f * m, t, 0.07);
      this.set(this.motor, (0.05 + 0.055 * r) * gas, 190 + r * 620 * gas);
      this.set(this.tyre, clamp(v / max, 0, 1) * 0.1 * (R.fly ? 0 : 1) + (R.slip > 0.2 ? 0.05 : 0), 500 + v * 14);
    } else {
      this.set(this.motor, 0);
      this.set(this.tyre, R && (R.k === 'bike' || R.k === 'scoot') ? clamp(Math.abs(R.v) / 14, 0, 1) * 0.05 : 0, 1400);
    }
    /* копыта */
    if (R && Village.seat[R.k] && Math.abs(R.v) > 0.6) {
      this.hoof = (this.hoof || 0) - dt * (1.4 + Math.abs(R.v) * 0.62);
      if (this.hoof < 0) {
        this.hoof += 0.5 + (this.odd ? 0.22 : -0.22);
        this.odd = !this.odd;
        const r = 0.85 + Math.random() * 0.3;
        S.burst((this.floor(w) === 'road' ? 1500 : 520) * r, 170, 0.075, 0.2);
      }
    }
    /* шаги: дважды за круг, когда ступня касается земли */
    if (w.on && !R && w.moving && !w.sit && !w.swim && w.place !== 'cab' && !w.fly && !w.air) {
      const h = Math.floor(((w.ph || 0) + 0.12) * 2) % 2;
      if (h !== this.foot) {
        this.foot = h;
        this.step1(w, w.run);
      }
    }
  }
}
