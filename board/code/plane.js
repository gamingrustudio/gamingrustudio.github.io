/* Board 121.5 — plane.js: Plane — упрощённая физика без картинки, поэтому её может проверять программа.
   x — вправо от оси, y — высота колёс, z — до порога полосы. Углы в градусах */
'use strict';

class Plane {
  constructor(mode, trouble, from, rnd, kind) {
    this.kind = FLEET[kind] ? kind : 'liner';
    this.k = FLEET[this.kind];
    this.m = MODES[mode];
    this.w = Region.dry() && trouble && trouble.snow ? Object.assign({}, trouble, { snow: false }) : trouble || {};
    this.rnd = rnd || Math.random;
    const d = from || FLY.start,
      s = this.rnd() < 0.5 ? -1 : 1;
    this.x = this.m.side * s * Math.min(1, d / 6000);
    this.z = d;
    this.y = (d - RUNWAY.mark) * Math.tan(3 * RAD);
    this.v = FLY.speed;
    this.gam = -3;
    this.bank = 0;
    this.head = 0;
    this.flap = 1;
    this.gear = 0;
    this.gearOn = false;
    this.th = 0.42;
    this.rev = false;
    this.brake = false;
    this.pitch = this.gam + this.need();
    this.air = true;
    this.t = 0;
    this.land = null;
    this.end = '';
    this.shake = 0;
    this.wind = this.w.wind ? (this.rnd() < 0.5 ? -1 : 1) * 7 : 0;
    this.gx = this.gy = 0;
    this.on = () => {};
    if (this.wind) this.head = -Math.asin(this.wind / this.v) / RAD;
    if (d < FLY.start) {
      this.gearOn = true;
      this.gear = 1;
      this.flap = 3;
      this.v = 74;
      this.pitch = this.gam + this.need();
    }
  }
  /* в свободном полёте: самая малая и большая скорость, скорость отрыва */
  get range() {
    return this.k.v || [45, 280];
  }
  get up() {
    return this.k.up || 62;
  }
  need() {
    return FLY.lift / (this.v * this.v) / Math.cos(this.bank * RAD) - FLY.flap * this.flap;
  }
  get vs() {
    return this.v * Math.sin(this.gam * RAD);
  }
  /* угол, под которым видно место касания: по нему горят огни PAPI */
  get slope() {
    return Math.atan2(this.y + 1, Math.max(1, this.z - RUNWAY.mark)) / RAD;
  }
  get path() {
    const q = this.z - RUNWAY.mark,
      y = q * Math.tan(3 * RAD);
    return Math.max(0, this.dry ? Math.min(y + 260, q * Math.tan(6.2 * RAD)) : y);
  }
  /* c: sx, sy — ручка от -1 до 1, sy вверх поднимает нос; th — тяга от 0 до 1 */
  step(dt, c) {
    if (this.end) return;
    this.t += dt;
    const M = this.m,
      k = this.w.engine && this.t > 9;
    const G0 = this.hyd === false ? 0 : 1;
    this.gear = clamp(this.gear + ((this.gearOn ? 1 : -1) * G0 * dt) / (this.slowGear ? 14 : 3.2), 0, 1);
    if (k && !this.failed) {
      this.failed = true;
      this.on('engine');
    }
    if (this.free) this.roam(dt, c);
    else if (this.air) this.fly(dt, c, M, k);
    else this.roll(dt, c);
  }
  fly(dt, c, M, k) {
    /* порывы: медленный случайный ветер */
    const K = this.k,
      q =
        M.gust *
        K.gust *
        (this.w.wind ? 1.8 : 1) *
        (this.w.storm ? 1.6 : 1) *
        Math.min(1, this.y / 30 + 0.25);
    this.gx += ((this.rnd() - 0.5) * 9 * q - this.gx * 0.7) * dt * 2;
    this.gy += ((this.rnd() - 0.5) * 7 * q - this.gy * 0.9) * dt * 2;
    const want = this.ap
      ? clamp(0.3 + (78 - this.v) * 0.09, 0, 1)
      : M.auto
        ? clamp(
            0.34 +
              (FLY.best - this.v) * 0.09 -
              (this.y < 9 ? 1 : 0) +
              (k || this.dead ? 0.25 : 0) +
              (this.ice ? 0.2 : 0),
            0,
            1
          )
        : c.th;
    const empty = this.dry && this.z < 4200;
    if (empty && !this.out) {
      this.out = true;
      this.on('empty');
    }
    this.th += clamp((empty ? 0 : want) - this.th, -dt * 0.7, dt * 0.45);
    /* ручка вбок задаёт крен. Отпустил — крылья выравниваются, пилоту приходится делать это самому */
    if (this.ap)
      this.bank +=
        (clamp((-Math.asin(this.wind / this.v) / RAD - this.head) * 1.6, -14, 14) - this.bank) *
        Math.min(1, dt * 1.2);
    else if (M.gust < 1.2)
      this.bank += (c.sx * 28 - this.bank) * Math.min(1, dt * 1.7 * K.roll) + this.gx * dt;
    else
      this.bank = clamp(
        this.bank + (c.sx * 26 * K.roll - this.bank * 0.12) * dt + this.gx * dt * 1.4,
        -55,
        55
      );
    const need = this.need();
    if (this.ap) {
      const g = -3 + clamp((this.path - this.y) * 0.05, -2, 2);
      this.pitch += clamp(g + need - this.pitch, -4 * dt, 4 * dt);
    } else if (M.hold) {
      const g = (this.y < FLY.flare ? FLY.soft : -3) + c.sy * 5;
      this.pitch += clamp(g + need - this.pitch, -5 * dt, 5 * dt);
    } else this.pitch = clamp(this.pitch + c.sy * 5.5 * dt, -18, 22);
    this.pitch += this.gy * dt * 0.35;
    const lim = FLY.stall + FLY.flap * 0;
    let gt = this.pitch - need;
    this.stall = need > lim;
    if (this.stall) gt = Math.min(gt, -7 - (need - lim) * 1.5);
    this.gam += (gt - this.gam) * Math.min(1, dt * 1.1);
    const u = (this.v / FLY.best) ** 2,
      push = FLY.thrust * this.th * (k || this.dead || this.cut ? 0.56 : 1),
      pull = (FLY.drag + FLY.gear * this.gear + FLY.flapDrag * this.flap + (this.ice ? 0.75 : 0)) * u;
    this.v = clamp(this.v + (push - pull - G * Math.sin(this.gam * RAD)) * dt, 35, 130);
    this.head += ((G * Math.tan(this.bank * RAD)) / this.v / RAD + (k || this.dead ? 0.5 * this.th : 0)) * dt;
    const f = this.v * Math.cos(this.gam * RAD),
      h = this.head * RAD;
    this.x += (f * Math.sin(h) + this.wind) * dt;
    this.z -= f * Math.cos(h) * dt;
    this.y += this.vs * dt;
    this.shake = Math.max(0, this.shake - dt * 1.4, this.stall ? 0.5 : 0);
    if (this.y <= 0) this.touch();
    else if (Alps.at(this.x, this.z) > this.y) this.stop('hill');
    else if (this.y < 160 && Kit.at(this.x, this.z, this.y + 7) > Math.max(6, this.y - 2)) this.stop('house');
    else if (this.y > 1500 || Math.abs(this.x) > 4400 || this.z < -RUNWAY.len) this.stop('far');
  }
  /* высота твёрдого под носом, серединой и концами крыльев */
  wall(x, z, h) {
    const s = Math.sin(h),
      c = Math.cos(h),
      L = 17 * this.k.L,
      W = 14 * this.k.wing[0];
    let m = 0;
    this.where = 'hull';
    for (const [a, b, n] of [
      [0, 0, 'belly'],
      [L, 0, 'hull'],
      [L / 2, 0, 'hull'],
      [-2, W, 'wr'],
      [-2, -W, 'wl']
    ]) {
      const q = Kit.at(x + s * a + c * b, z - c * a + s * b, this.y + 9);
      if (q > m) {
        m = q;
        this.where = n;
      }
    }
    return m;
  }
  /* свободный полёт: разбиться нельзя, но дома твёрдые — самолёт отбрасывает. На склоне он скользит вверх, на краю карты разворачивается */
  roam(dt, c) {
    if (this.gone) return;
    if (this.gnd) {
      this.taxi(dt, c);
      return;
    }
    this.bank += (this.drag || 0) * 16 * dt;
    /* в рейсе шасси выпускает и убирает сам пилот */
    if (!this.hand) this.gearOn =
      this.y < 320 &&
      this.v < mix(this.range[0], this.range[1], this.range[1] < 200 ? 0.62 : 0.38) &&
      ((Math.abs(this.x) < 700 && this.z < 5200 && this.z > -4200) ||
        (this.y < 140 && this.wet(400)) ||
        (Math.abs(this.x - SOUTH.x) < 600 && this.z > 7300 && this.z < 11600));
    const R = this.range,
      v = R[0] + c.th * (R[1] - R[0]),
      k = Math.min(1, dt * 1.8),
      hit = this.jolt > 0;
    this.jolt = Math.max(0, (this.jolt || 0) - dt);
    if (c.real) this.air3(dt, c, hit);
    else {
      this.stall = false;
      this.th = c.th;
      this.v += (v - this.v) * Math.min(1, dt * (hit ? 0 : 0.9));
      this.bank += (c.sx * 48 - this.bank) * k * this.k.roll;
      this.gam += (c.sy * 32 - this.gam) * k;
    }
    const X = this.x,
      Z = this.z,
      out =
        (X > 6300 && !Region.has(Region.cur + 1)) ||
        (X < -6300 && !Region.has(Region.cur - 1)) ||
        Z < -8300 ||
        Z > 11900;
    if (out) {
      const want = Math.atan2(-X, Z - 2000) / RAD,
        d = ((want - this.head + 540) % 360) - 180;
      this.bank += (clamp(d, -45, 45) - this.bank) * k;
    }
    this.edge = out;
    if (!c.real) {
      this.head += Math.tan(this.bank * RAD) * 21 * dt;
      this.pitch += (this.gam + 2 - this.pitch) * Math.min(1, dt * 6);
    }
    const h = this.head * RAD,
      sx = Math.sin(h),
      sz = -Math.cos(h),
      n = Math.max(1, Math.ceil((this.v * dt) / 4)),
      f = (this.v * Math.cos(this.gam * RAD) * dt) / n;
    for (let i = 0; i < n; i++) {
      const B = this.breeze || Plane.calm,
        nx = clamp(this.x + sx * f + (((this.kx || 0) + B[0]) * dt) / n, -6900, 6900),
        nz = clamp(this.z + sz * f + (((this.kz || 0) + B[1]) * dt) / n, -9000, 12200),
        w = this.wall(nx, nz, h),
        part = this.where,
        was = this.wall(this.x, this.z, h);
      if (w > this.y + 0.5 && w > was) {
        /* стена: назад и немного вверх */ const X1 = this.wall(nx, this.z, h) > this.y + 0.5,
          Z1 = this.wall(this.x, nz, h) > this.y + 0.5;
        const s = 26 + this.v * 0.25;
        this.kx = X1 || !Z1 ? -Math.sign(sx || 1) * s * Math.max(0.35, Math.abs(sx)) : 0;
        this.kz = Z1 || !X1 ? -Math.sign(sz || 1) * s * Math.max(0.35, Math.abs(sz)) : 0;
        if (!hit) {
          this.shake = 1.3;
          this.jolt = 0.9;
          this.bank += (this.rnd() < 0.5 ? -1 : 1) * 24;
          this.on('bump', { part, power: this.v * 0.36 });
        }
        this.v = Math.max(8, this.v * 0.25);
        break;
      }
      this.x = nx;
      this.z = nz;
    }
    this.kx = (this.kx || 0) * Math.exp(-dt * 2.6);
    this.kz = (this.kz || 0) * Math.exp(-dt * 2.6);
    this.y += this.vs * dt;
    const a = Math.max(Alps.at(this.x, this.z), Alps.at(this.x + sx * 60, this.z + sz * 60)),
      roof = this.wall(this.x, this.z, h),
      port = this.gear >= 1 && !roof && onPort(this.x, this.z),
      g = port ? 0 : Math.max(a > 0 ? a + 5 : onPort(this.x, this.z) ? 1.2 : 3.4, roof ? roof + 0.6 : 0);
    if (port && this.y <= 0.3 && this.vs <= 0.5 && !hit) {
      if (this.vs > -9 && Math.abs(this.bank) < 28) {
        const v = -this.vs;
        this.gnd = true;
        this.y = 0;
        this.gam = 0;
        this.kx = this.kz = 0;
        this.shake = clamp(v / 4, 0.25, 1.2);
        this.on('touch', v);
        this.on('down', v);
        return;
      }
    }
    if (g === 3.4 && this.wet(-14)) {
      /* озеро: гидроплан садится на воду, зимой на лёд может сесть любой */ const ice =
        Paint.u.uSnow.value > 0.5;
      if (ice ? this.gear >= 1 : this.k.float) {
        if (this.y <= 0.35 && this.vs <= 0.5 && !hit && this.vs > -9 && Math.abs(this.bank) < 28) {
          const v = -this.vs;
          this.gnd = true;
          this.lake = ice ? 'ice' : 'water';
          this.y = 0;
          this.gam = 0;
          this.kx = this.kz = 0;
          this.shake = clamp(v / 4, 0.25, 1.2);
          this.on('touch', v);
          this.on('lake', v);
          return;
        }
        if (this.y < 3.4 && this.vs > -9) {
          this.shake = Math.max(0, this.shake - dt * 1.5);
          return;
        }
      }
    }
    if (this.y < g) {
      if (roof && roof + 0.6 >= g && this.gam < -3 && !hit) {
        this.shake = 0.8;
        this.jolt = 0.5;
        this.gam = 9;
        this.on('bump', { part: 'belly', power: 14 });
      } else if (!hit && this.t > 0.5 && ((a > 0 && g - this.y > 1.2) || (!a && !roof && this.vs < -9))) {
        /* земля и склон тоже твёрдые */ this.shake = 0.9;
        this.jolt = 1.1;
        this.on('bump', { part: 'belly', power: clamp(a > 0 ? this.v * 0.16 : -this.vs * 0.55, 8, 60) });
        this.gam = Math.max(this.gam, 7);
        this.v *= 0.72;
      }
      this.y += (g - this.y) * Math.min(1, dt * 12);
      if (this.gam < 0) this.gam *= 1 - k;
    }
    if (this.y > 3400) {
      this.y = 3400;
      this.gam = Math.min(0, this.gam);
    }
    this.shake = Math.max(0, this.shake - dt * 1.5);
  }
  /* скорость, ниже которой крыло уже не держит: закрылки её снижают */
  get low() {
    return this.range[0] * (1.12 - 0.07 * this.flap);
  }
  /* настоящий полёт: вес, подъёмная сила, сопротивление и тяга спорят друг с другом.
     Ручка меняет перегрузку и скорость крена, отпустил — самолёт летит, как летел */
  air3(dt, c, hit) {
    const K = this.k,
      R = this.range,
      s = this.low,
      prop = K.T || K.old,
      /* двигатель набирает обороты не сразу, винт быстрее */
      up = prop ? 0.5 : 0.24,
      q = Math.min(1, this.v / (s * 1.25)),
      cb = Math.cos(this.bank * RAD),
      cg = Math.cos(this.gam * RAD),
      weak = this.push !== undefined ? this.push : this.failed || this.dead || this.cut ? 0.56 : 1;
    this.th += clamp(c.th - this.th, -dt * 0.4, dt * up);
    /* крен: ручка вбок крутит, больше 33 градусов самолёт понемногу выравнивается сам */
    const w = c.sx * 34 * K.roll * q;
    this.spin = (this.spin || 0) + (w - (this.spin || 0)) * Math.min(1, dt * 3.2);
    this.bank += this.spin * dt;
    if (Math.abs(c.sx) < 0.08) {
      const b = Math.abs(this.bank);
      if (b < 4) this.bank -= this.bank * Math.min(1, dt * 1.2);
      else if (b > 33) this.bank -= Math.sign(this.bank) * Math.min(b - 33, 9 * dt);
    }
    this.bank = clamp(this.bank, -66, 66);
    /* перегрузка: сама держит высоту до крена 33, дальше нужно тянуть ручку */
    const most = (this.v / s) ** 2,
      hold = cg / Math.max(0.84, cb),
      want = hold + ((this.tab || 0) * 0.012 + c.sy * (c.sy > 0 ? 0.9 : 0.8)) * q,
      n = Math.min(want, most, 2.6);
    this.stall = most < 1.04 * hold || want > most + 0.05;
    this.load = (this.load === undefined ? 1 : this.load) + (n - (this.load === undefined ? 1 : this.load)) * Math.min(1, dt * 3.4);
    this.gam += ((G * (this.load * cb - cg)) / Math.max(this.v, 30) / RAD) * dt;
    /* отпустил ручку: нос сам плавно успокаивается */
    if (Math.abs(c.sy) < 0.08 && Math.abs(this.gam) < 2) this.gam -= this.gam * Math.min(1, dt * 0.25);
    /* крутой подъём или спуск без ручки сам становится положе */
    if (Math.abs(c.sy) < 0.08 && Math.abs(this.gam) > 10) this.gam -= Math.sign(this.gam) * Math.min(Math.abs(this.gam) - 10, 3 * dt);
    this.gam = clamp(this.gam, -32, 28);
    this.head += ((G * this.load * Math.sin(this.bank * RAD)) / Math.max(this.v, 30) / Math.max(0.5, cg) / RAD) * dt;
    /* угол атаки: медленно летишь — нос выше */
    const alpha = clamp((11 * this.load) / Math.max(0.25, most) - 1.4 * this.flap + 1, -3, 15);
    this.pitch += (this.gam + alpha - this.pitch) * Math.min(1, dt * 3);
    /* тяга против сопротивления */
    const T = (prop ? 4.8 : 4.4) * (1 - this.y / 11000),
      form = 1 / (R[1] * R[1]),
      drag =
        (3.7 + this.gear * 5 + this.flap * 2.2 + (this.brake ? 4 : 0) + (this.ice ? 3 : 0)) * this.v * this.v * form +
        (0.85 * this.load * this.load) / Math.max(0.3, most) +
        (this.stall ? 1.2 : 0);
    if (!hit) this.v += (T * this.th * weak - drag - G * Math.sin(this.gam * RAD)) * dt;
    this.v = clamp(this.v, s * 0.55, R[1] * 1.12);
    /* у самой земли воздух под крылом мягко поддерживает */
    if (this.y < 14 && this.gam < -1 && !this.stall) this.gam += (-1 - this.gam) * (1 - this.y / 14) * Math.min(1, dt * 0.7);
    /* болтанка: сильнее у земли и в плохую погоду */
    const g = (c.gale || 0) * K.gust * (0.35 + 0.65 * Math.exp(-this.y / 700));
    this.gx += ((this.rnd() - 0.5) * 60 * g - this.gx * 1.3) * dt * 3;
    this.gy += ((this.rnd() - 0.5) * 34 * g - this.gy * 1.5) * dt * 3;
    this.bank += this.gx * dt;
    this.gam += this.gy * dt * 0.4;
    const over = this.v > R[1] * 1.03;
    if (this.stall) {
      this.shake = Math.max(this.shake, 0.45);
      this.bank += Math.sin(this.t * 2.3) * 7 * dt;
    } else if (over) this.shake = Math.max(this.shake, 0.3);
    else if (g > 0.4) this.shake = Math.max(this.shake, 0.07 * g);
  }
  wet(m) {
    return typeof Lake !== 'undefined' && Lake.wet(this.x, this.z, m);
  }
  /* по земле в аэропорту: тяга везёт, ручка вбок поворачивает, на скорости ручка вверх отрывает от полосы */
  taxi(dt, c) {
    const auto = this.want !== undefined,
      run = this.push === undefined ? 1 : this.push,
      w = auto ? this.want : this.park && run ? 0 : c.th * run < 0.04 ? (c.sy < -0.3 && run ? -4 : 0) : c.th * run * this.up * 1.95,
      h0 = this.head * RAD;
    this.th = auto ? clamp(Math.abs(w) / 110, 0, 1) : c.th;
    /* автотормоз и щитки решают, как быстро самолёт остановится */
    this.v += clamp(w - this.v, -(auto || this.v < 25 ? 9 : this.brk || 9) * dt, (w > 40 ? 7.5 : 5) * dt);
    this.gear = 1;
    this.gearOn = true;
    this.y = 0;
    const q = Math.min(1, dt * 3);
    this.bank += -this.bank * q;
    this.pitch += -this.pitch * q;
    this.gam = 0;
    this.head += ((c.sx * 40) / (1 + Math.abs(this.v) / 13)) * dt * Math.min(1, Math.abs(this.v) / 2);
    this.shake = Math.max(0.03 * Math.min(1, Math.abs(this.v) / 60), this.shake - dt * 1.5);
    const h = this.head * RAD,
      x = this.x + Math.sin(h) * this.v * dt,
      z = this.z - Math.cos(h) * this.v * dt;
    const hit = this.wall(x, z, h),
      part = this.where;
    /* над низкими щитами у полосы крыло проходит свободно */
    if (hit > (part[0] === 'w' ? 4.2 : 1) && hit >= this.wall(this.x, this.z, h0)) {
      if (Math.abs(this.v) > 16) this.on('bump', { part: this.where, power: Math.abs(this.v) * 0.5 });
      this.v = this.v > 1 ? -2 : 0;
    } else if (this.lake && !Lake.wet(x, z, -9)) {
      this.v = 0;
      this.head += (c.sx || 0.4) * 20 * dt;
      if (Math.abs(c.th) > 0.05) this.on('shore');
    } else if (!onPort(x, z) && onPort(this.x, this.z)) {
      this.v = 0;
      this.head += (c.sx || 0.4) * 20 * dt;
      this.on('fence');
    } else {
      this.x = x;
      this.z = z;
    }
    if (this.v > this.up && (c.sy > 0.15 || this.v > this.up * 1.8)) {
      this.gnd = false;
      this.lake = '';
      this.gam = 5;
      this.y = 0.6;
      this.jolt = 0;
      this.on('up');
    }
  }
  touch() {
    const vs = -this.vs,
      onRun = Math.abs(this.x) < RUNWAY.half && this.z < 20 && this.z > -RUNWAY.len + 300;
    this.y = 0;
    this.air = false;
    this.land = { vs, x: this.x, z: this.z, bank: this.bank, v: this.v };
    this.shake = clamp(vs / 3, 0.35, 1.6);
    this.gam = 0;
    this.on('touch', vs);
    if (this.gear < 1) this.stop('gear');
    else if (!onRun) this.stop('miss');
    else if (vs > 5.5 || Math.abs(this.bank) > 14) this.stop('hard');
  }
  /* пробег по полосе */
  roll(dt, c) {
    const slow =
      (0.5 +
        (this.brake ? 2.6 : 0) +
        (this.rev ? 1.7 : 0) +
        (this.spoil ? 0.7 : 0) +
        (this.m.auto ? 2.3 : 0)) *
        (0.6 + 0.4 * this.k.stop) *
        (this.w.rain || this.w.storm || this.w.snow ? 0.88 : 1) -
      this.th * 1.2;
    this.th = Math.max(
      0,
      this.th -
        dt * (this.m.auto || this.rev ? 0.8 : 0) +
        (this.m.auto || this.rev ? 0 : clamp(c.th - this.th, -dt, dt * 0.4))
    );
    this.v = Math.max(0, this.v - slow * dt);
    this.pitch += (0 - this.pitch) * Math.min(1, dt * 0.9);
    this.bank += (0 - this.bank) * Math.min(1, dt * 3);
    this.head += (c.sx * 5 - (this.m.auto ? this.head * 0.8 + this.x * 0.06 : this.head * 0.35)) * dt;
    const h = this.head * RAD;
    this.x += (this.v * Math.sin(h) + this.wind * 0.12) * dt;
    this.z -= this.v * Math.cos(h) * dt;
    this.shake = Math.max((0.05 * this.v) / 70, this.shake - dt * 1.6);
    if (Math.abs(this.x) > RUNWAY.half + 3) this.stop('side');
    else if (this.z < -RUNWAY.len) this.stop('long');
    else if (this.v < 6) this.stop('ok');
  }
  stop(k) {
    this.end = k;
    this.on('end', k);
  }
  /* оценка: мягкость, точность, ось — от 0 до 3 для испытаний и от 0 до 100 для карточки */
  score() {
    const L = this.land;
    if (!L || this.end !== 'ok') return null;
    const s = (v, a) => 3 - a.filter((q) => v > q).length,
      hun = (v, best, worst) => Math.round(clamp((worst - v) / (worst - best), 0, 1) * 100),
      P = { soft: hun(L.vs, 0.9, 6), spot: hun(Math.abs(L.z - RUNWAY.spot), 60, 1000), axis: hun(Math.abs(L.x), 2, 26) },
      soft = s(L.vs, [1.2, 2.2, 3.6]),
      spot = s(Math.abs(L.z - RUNWAY.spot), [130, 300, 600]),
      axis = s(Math.abs(L.x), [4, 9, 16]);
    return {
      soft,
      spot,
      axis,
      P,
      n: Math.max(10, Math.round(P.soft * 0.5 + P.spot * 0.25 + P.axis * 0.25))
    };
  }
}
Plane.calm = [0, 0];
