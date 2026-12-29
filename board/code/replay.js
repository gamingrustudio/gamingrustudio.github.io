/* Board 121.5 — replay.js: Replay — посадка ещё раз со стороны: три камеры, в момент касания медленно */
'use strict';

class Replay {
  constructor(app) {
    this.app = app;
    this.F = [];
  }
  clear() {
    this.F.length = 0;
    this.tt = null;
    this.t = 0;
  }
  /* помним последние двадцать секунд, тридцать раз в секунду */
  note(dt) {
    const p = this.app.p;
    /* рейс закончился в этом же кадре: посадку не трогаем */
    if (this.app.state === 'end') return;
    this.t = (this.t || 0) + dt;
    /* в рейсе посадку храним до карточки, если только снова не взлетели */
    if (p.free && this.tt && (this.app.leg.on ? p.y > 60 : this.t - this.tt > 30)) this.clear();
    if (p.free && this.app.walk.on) return;
    if (this.tt === null || this.tt === undefined) {
      if (!p.free && !p.air && !p.end) this.tt = this.t;
    } else if (this.t - this.tt > 8) return;
    if (this.t - (this.at || 0) < 0.032 && this.t >= (this.at || 0)) return;
    this.at = this.t;
    this.F.push([this.t, p.x, p.y, p.z, p.head, p.pitch, p.bank, p.gear, p.v]);
    if (this.F.length > 700) this.F.shift();
  }
  /* свободный полёт: сам помечает касание */
  mark(v) {
    if (this.tt) return;
    this.tt = this.t;
    this.vs = v;
  }
  /* кнопка «Повтор» висит десять секунд после посадки */
  fresh() {
    const p = this.app.p,
      on = !!(
        p.free &&
        p.gnd &&
        this.tt &&
        this.t - this.tt > 3 &&
        this.t - this.tt < 16 &&
        !this.app.walk.on &&
        !this.seen
      ),
      b = $('#b-re');
    if (b.hidden === on) b.hidden = !on;
  }
  can() {
    return this.F.length > 90 && !!this.tt;
  }
  play() {
    const A = this.app,
      p = A.p;
    if (!this.can()) return;
    const V = A.view;
    this.keep = [p.x, p.y, p.z, p.head, p.pitch, p.bank, p.gear, p.v, V.ext, V.film];
    this.was = A.state;
    const b = this.tt;
    this.T0 = Math.max(this.F[0][0], b - 7);
    this.T1 = Math.min(this.F[this.F.length - 1][0], b + 6);
    this.now = this.T0;
    this.i = 0;
    this.hit = false;
    this.c = this.get(b);
    A.state = 'replay';
    V.ext = true;
    V.film = { p: new THREE.Vector3(), a: new THREE.Vector3(), f: 40 };
    $('#end').hidden = true;
    if (p.free) {
      $('#hud').hidden = true;
      A.input.stop();
    }
    $('#again').hidden = false;
    $('#stage').classList.add('playing');
    $('#dark').classList.remove('on');
  }
  get(t) {
    const F = this.F;
    let i = 0;
    while (i < F.length - 2 && F[i + 1][0] < t) i++;
    const a = F[i],
      b = F[i + 1],
      k = clamp((t - a[0]) / Math.max(0.001, b[0] - a[0]), 0, 1);
    return a.map((v, j) => mix(v, b[j], k));
  }
  stop() {
    const A = this.app,
      p = A.p,
      k = this.keep;
    if (!k) return;
    this.keep = null;
    [p.x, p.y, p.z, p.head, p.pitch, p.bank, p.gear, p.v] = k;
    A.view.ext = k[8];
    A.view.film = k[9];
    if (p.free && this.was !== 'end') {
      A.state = 'fly';
      $('#hud').hidden = false;
      A.input.start(A.input.th);
      this.clear();
    } else {
      A.state = 'end';
      $('#end').hidden = false;
    }
    $('#again').hidden = true;
    $('#stage').classList.remove('playing');
  }
  step(dt) {
    const A = this.app,
      p = A.p,
      f = A.view.film,
      b = this.tt,
      s = this.now - b;
    this.now += dt * (s > -1.2 && s < 1.6 ? 0.35 : 1);
    if (this.now >= this.T1) {
      this.stop();
      return;
    }
    const q = this.get(this.now),
      k = p.k.D ? p.k.D / 60 : p.k.L;
    [, p.x, p.y, p.z, p.head, p.pitch, p.bank, p.gear, p.v] = q;
    if (!this.hit && this.now >= b) {
      this.hit = true;
      A.sound.touch(p.land ? p.land.vs : this.vs || 1);
      const h = p.head * RAD;
      for (const e of [-1, 1])
        for (let i = 0; i < 5; i++)
          A.wreck.fx.add(
            1,
            p.x + e * 3,
            0.6,
            p.z + i * 0.8,
            e * 2 + Math.sin(h) * 6,
            1.6,
            -Math.cos(h) * 6,
            1.4,
            6,
            1.3
          );
    }
    const c = this.c;
    if (s < -1.2) {
      f.p.set(c[1] + 46, 3.2, c[3] - 40);
      f.a.set(p.x, p.y + 3, p.z);
      f.f = 34;
    } else if (s < 1.6) {
      f.p.set(p.x + 24 * k, 2.4 + p.y * 0.25, p.z - 17 * k);
      f.a.set(p.x, p.y + 2.6 * k, p.z + 1);
      f.f = 46;
    } else {
      f.p.set(p.x - 34 * k, 13 + 7 * k, p.z + 62 * k);
      f.a.set(p.x, 2, p.z - 24);
      f.f = 48;
    }
    A.wreck.step(dt);
    A.sound.fly(p.th * 0.5, p.v / 110);
    A.pit.idle = true;
    A.view.draw(dt, p, A.world, A.pit);
  }
}
