/* Board 121.5 — drive.js: Drive — машины аэропорта. Герой подходит, садится и едет куда хочет по всей долине.
   Дома твёрдые, люди и машины уступают. Наказания нет. Выйти можно в аэропорту */
'use strict';

/* машина: название, скорость, разгон, длина, ширина, сирена */
const RIDES = {
  fire: ['Пожарная машина', 27, 5, 10, 2.8, 1],
  amb: ['Скорая', 36, 7, 6.6, 2.3, 1],
  police: ['Полиция', 55, 12, 4.8, 2, 1],
  coach: ['Автобус', 26, 4, 12, 2.7],
  van2: ['Фургон', 32, 6, 6, 2.2],
  cargo: ['Грузовик', 26, 5, 8, 2.6],
  trash: ['Мусоровоз', 22, 4.5, 8, 2.6],
  tug: ['Тягач', 13, 4, 5.4, 2.6],
  tractor: ['Багажный тягач', 14, 5, 3, 1.5],
  fuel: ['Заправщик', 22, 4, 10, 2.5],
  lift: ['Подъёмник', 14, 3, 9, 2.6],
  carts: ['Багажный поезд', 12, 3, 13, 1.7],
  car: ['Легковая машина', 48, 10, 4.6, 1.95]
};

const Drive = {
  /* все стоящие машины долины */
  list(P) {
    return P.rides || (P.rides = []);
  },
  /* ближайшая к герою */
  near(P, x, z) {
    let b = 1e9,
      r = null;
    for (const q of this.list(P)) {
      const [, , , L, W] = RIDES[q.k],
        dx = x - q.x,
        dz = z - q.z,
        c = Math.cos(q.r),
        s = Math.sin(q.r),
        a = Math.max(0, Math.abs(dx * s + dz * c) - L / 2),
        e = Math.max(0, Math.abs(dx * c - dz * s) - W / 2),
        d = Math.hypot(a, e) * (q.k === 'boat' ? 0.3 : 1);
      if (
        Math.abs((q.y || 0) - (app0().walk.h || 0)) < 3 &&
        d < (q.k === 'heli' ? 7.5 : GARAGE[q.k] ? 3.9 : 2.4) &&
        d < b
      ) {
        b = d;
        r = q;
      }
    }
    return r;
  },
  free(x, z) {
    const L = Kit.grid.get(Math.floor(x / 80) * 1000 + Math.floor(z / 80));
    const all = new Set(L || []);
    for (const [a, b] of [
      [80, 0],
      [-80, 0],
      [0, 80],
      [0, -80]
    ])
      for (const q of Kit.grid.get(Math.floor((x + a) / 80) * 1000 + Math.floor((z + b) / 80)) || [])
        all.add(q);
    for (const q of all)
      if (q[4] > 0 && q[4] <= 4 && Math.hypot((q[0] + q[1]) / 2 - x, (q[2] + q[3]) / 2 - z) < 2.5) q[4] = 0;
  }
};

Object.assign(Walk.prototype, {
  /* сесть за руль: стоящую машину прячем из общего списка и ставим свою */
  hop(q) {
    const A = this.app,
      S = A.world.scene,
      [n, , , , , sir] = RIDES[q.k],
      P = A.world.port;
    Drive.free(q.x, q.z);
    Kit.lift(q.x, q.z);
    if (!q.own) {
      const k = q.k === 'car' ? q.kind || 'sedan' : 0,
        g = k ? Forge.model(k) : Kit.geo[q.k],
        m = new THREE.InstancedMesh(g, k ? Forge.gloss() : q.m.material, 1);
      m.whole = true;
      m.frustumCulled = false;
      m.renderOrder = 11;
      m.setColorAt(0, new THREE.Color(q.c || '#ffffff'));
      S.add(m);
      A.world.made.push(m);
      const sh = Paint.cast({ geometry: g }, true);
      m.add(sh);
      if (k && Autos.is(k)) Rig.fit(m, k);
      Kit.set(q.m, q.i, 0, -90, 0, 0, 0.001);
      q.m.instanceMatrix.needsUpdate = true;
      P.gear = P.gear.filter((w) => w.m !== q.m || w.i !== q.i);
      q.own = m;
    }
    this.ride = q;
    q.y = q.y || 0;
    $('#hud').classList.toggle('heli', q.k === 'heli');
    q.v = 0;
    q.st = 0;
    this.man.visible = false;
    this.run = this.low = false;
    this.jt = 0;
    this.yaw = q.r;
    this.pitch = 0.12;
    this.look0 = 0;
    this.keys = '';
    $('#hud').classList.add('drive');
    $('#mv-horn b').textContent = Village.seat[q.k] ? 'Погладить' : sir ? 'Сирена' : 'Сигнал';
    A.sound.burst(700, 180, 0.7, 0.5);
    A.buzz(25);
    A.radio.say(
      q.k === 'heli' ? 'Кнопки справа поднимают и опускают' : 'Палец вверх едет, вниз тормозит',
      3.2,
      0,
      n
    );
    A.purse.uniq('rides', q.k);
    for (const t of this.tips) t.visible = false;
  },
  /* выйти: рядом с левой дверью, если там свободно */
  off(quiet) {
    const q = this.ride;
    if (!q) return true;
    const A = this.app,
      [, , , L, W] = RIDES[q.k],
      c = Math.cos(q.r),
      s = Math.sin(q.r);
    let spot = null;
    for (const [a, b] of [
      [-W / 2 - 0.9, -L * 0.25],
      [W / 2 + 0.9, -L * 0.25],
      [0, L / 2 + 1.2],
      [0, -L / 2 - 1.2],
      ...(q.k === 'boat'
        ? [6, 9, 12, 16].flatMap((d) =>
            [0, 1, 2, 3, 4, 5, 6, 7].map((i) => [Math.cos(i * 0.785) * d, Math.sin(i * 0.785) * d])
          )
        : [])
    ]) {
      const x = q.x + c * a + s * b,
        z = q.z - s * a + c * b;
      this.h = q.y || 0;
      this.x = q.x;
      this.z = q.z;
      if (!this.solid(x, z) && Math.abs(Roam.ground(x, z, this.h) - this.h) < 1.5) {
        spot = [x, z];
        break;
      }
    }
    this.edge = 0;
    if (!spot && !quiet) {
      A.radio.say(
        q.k === 'boat' ? 'Подплыви ближе к берегу' : 'Здесь дверь не открыть. Отъедь немного',
        2.6,
        1,
        'За рулём'
      );
      return false;
    }
    q.v = 0;
    this.ride = null;
    A.sound.siren(0);
    q.sir = 0;
    if (spot) {
      this.x = spot[0];
      this.z = spot[1];
    }
    this.face = q.r;
    this.man.rotation.y = q.r + Math.PI;
    this.man.visible = this.place !== 'cab' && this.place !== 'train';
    this.man.inner.rotation.set(0, 0, 0);
    this.hy = undefined;
    if (Village.seat[q.k]) Village.pose(q);
    if (!['bike', 'scoot', 'boat', 'heli', 'horse', 'donk'].includes(q.k) && (q.y || 0) < 1)
      Kit.block(q.x, q.z, Math.abs(c) * W + Math.abs(s) * L, Math.abs(s) * W + Math.abs(c) * L, 3);
    Object.assign(this.far, { v: 0, ride: 0 });
    this.film.f = 58;
    this.keys = '';
    $('#hud').classList.remove('drive', 'heli');
    this.shine(q, 0);
    return true;
  },
  /* далеко от аэропорта: вернуться сразу на стоянку */
  home() {
    this.fade(() => {
      const q = this.ride;
      if (!q) return;
      let x = 598,
        z = -1200;
      for (let i = 0; i < 40; i++) {
        z = -1200 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 9;
        if (!Drive.list(this.app.world.port).some((w) => w !== q && Math.hypot(w.x - x, w.z - z) < 8)) break;
      }
      Object.assign(q, { x, z, r: 0, v: 0 });
      this.yaw = 0;
    });
  },
  honk() {
    const q = this.ride,
      S = this.app.sound;
    if (!q) return;
    if (RIDES[q.k][5]) {
      q.sir = q.sir ? 0 : 1;
      S.siren(q.sir ? 1.4 : 0);
    } else if (Village.seat[q.k]) S.touch(0.6);
    else {
      const f = q.k === 'coach' || q.k === 'cargo' || q.k === 'trash' || q.k === 'fuel' ? 196 : 392;
      S.beep(f, 0.35, 0.16);
      S.beep(f * 1.26, 0.35, 0.12);
    }
    this.scared = 1.2;
  },
  /* свет фар на дороге */
  shine(q, on) {
    if (!this.lamp) {
      const c = document.createElement('canvas');
      c.width = c.height = 64;
      const x = c.getContext('2d'),
        g = x.createRadialGradient(32, 40, 2, 32, 32, 31);
      g.addColorStop(0, 'rgba(255,240,200,1)');
      g.addColorStop(0.5, 'rgba(255,225,160,0.35)');
      g.addColorStop(1, 'rgba(255,220,150,0)');
      x.fillStyle = g;
      x.fillRect(0, 0, 64, 64);
      const G = new THREE.PlaneGeometry(1, 1);
      G.rotateX(-Math.PI / 2);
      this.lamp = new THREE.Mesh(
        G,
        new THREE.MeshBasicMaterial({
          map: new THREE.CanvasTexture(c),
          transparent: true,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          fog: false,
          opacity: 0.55
        })
      );
      this.lamp.renderOrder = 9;
    }
    const m = this.lamp,
      S = this.app.world.scene;
    if (m.parent !== S) S.add(m);
    on = on && !Village.seat[q.k];
    m.visible = !!on;
    if (!on) return;
    const L = RIDES[q.k][3];
    m.scale.set(11, 1, 24);
    m.position.set(q.x - Math.sin(q.r) * (L / 2 + 11), 0.08 + (q.y || 0), q.z - Math.cos(q.r) * (L / 2 + 11));
    m.rotation.y = q.r;
  },
  /* упёрлись? дома, склоны, озеро и край долины */
  stuck(x, z, r, L, W, kind, y) {
    const k = kind || (this.ride && this.ride.k),
      h = y !== undefined ? y : (this.ride && this.ride.y) || 0,
      tun = Roam.bore(x, z);
    if (k === 'boat') {
      for (const e of [-1, 0, 1])
        if (!Roam.sea(x + Math.sin(r) * e * 2.4, z + Math.cos(r) * e * 2.4, -1)) return 1;
      return 0;
    }
    if (tun) return Math.abs(z - Roads.Z) > 8.6 ? 1 : 0;
    const s = Math.sin(r),
      c = Math.cos(r);
    for (const e of [-1, 0, 1])
      for (const w of [-1, 1]) {
        const a = (-e * L) / 2,
          X = x + s * a + (c * w * W) / 2,
          Z = z + c * a - (s * w * W) / 2;
        if (
          Kit.at(X, Z, h + 2.5) > h + 1 ||
          (h < 1 && Kit.soft(X, Z)) ||
          Alps.at(X, Z) - h > 0.6 + L * (k === 'jeep' || k === 'bike' || k === 'horse' || k === 'donk' ? 0.42 : 0.28) ||
          Math.abs(X) > 6250 ||
          Z > 11800 ||
          Z < -8200
        )
          return 1;
        if (Paint.u.uSnow.value < 0.5 && Roam.sea(X, Z, -4)) return 2;
      }
    return 0;
  },
  drive(dt) {
    if (this.ride.k === 'heli') {
      Roam.fly(this, dt);
      return;
    }
    const A = this.app,
      I = A.input,
      q = this.ride,
      [, max, acc, L, W] = RIDES[q.k],
      inv = A.cfg.pull ? -1 : 1,
      K = I.k || {},
      busy = this.busy,
      mx = busy ? 0 : I.sx,
      my = busy ? 0 : I.sy * inv,
      v0 = q.v;
    this.t += dt;
    this.scared = Math.max(0, (this.scared || 0) - dt);
    if (K.Space && !this.spc) this.honk();
    this.spc = K.Space;
    /* палец вверх — газ, вниз — тормоз, а стоя — задний ход */
    const want = my > 0.12 ? my * max : my < -0.12 ? (q.v > 0.6 ? 0 : my * 7) : 0,
      rate =
        my > 0.12
          ? q.v < 0
            ? 14
            : acc * (1.15 - (Math.max(0, q.v) / max) * 0.75)
          : my < -0.12
            ? q.v > 0.6
              ? 15
              : 4
            : 2.6;
    /* на льду и колёса буксуют, и тормоза хуже */
    const land = q.k !== 'boat' && !Village.seat[q.k],
      grip = land ? Nature.grip(q.x, q.z) : 1;
    if (!q.fly) q.v += clamp(want - q.v, -rate * (0.35 + 0.65 * grip) * dt, rate * (0.35 + 0.65 * grip) * dt);
    q.st += (mx - q.st) * Math.min(1, dt * 7);
    const turn = q.fly ? 0 : ((q.st * 0.6 * q.v) / (L * 0.62) / (1 + Math.abs(q.v) / 9)) * (0.55 + 0.45 * grip),
      r = q.r - turn * dt,
      go = land && !q.fly ? Nature.way(this, q, r, grip, dt) : q.way !== undefined && q.fly ? q.way : r,
      side = land ? Nature.side(q, dt, A.p.w.wind) : 0,
      x = q.x - Math.sin(go) * q.v * dt + side,
      z = q.z - Math.cos(go) * q.v * dt,
      /* быстрая машина за кадр проезжает метры: проверяем и середину пути, чтобы не проскочить стену */
      hit = (Math.abs(q.v) > 24 && this.stuck((x + q.x) / 2, (z + q.z) / 2, r, L, W)) || this.stuck(x, z, r, L, W);
    if (hit && !this.stuck(q.x, q.z, q.r, L, W)) {
      const p = Math.abs(q.v);
      if (p > 3) {
        A.sound.touch(1 + p / 9);
        A.buzz(p > 12 ? [50, 30, 50] : 20);
        this.jolt = Math.min(1, p / 25);
        /* какой угол упёрся: туда и вмятина */
        const f = q.v > 0 ? -1 : 1,
          side = this.stuck(q.x - Math.sin(r) * q.v * dt * 2 + Math.cos(r) * 0.8, q.z - Math.cos(r) * q.v * dt * 2 - Math.sin(r) * 0.8, r, L, W * 0.4) ? 0.55 : this.stuck(q.x - Math.sin(r) * q.v * dt * 2 - Math.cos(r) * 0.8, q.z - Math.cos(r) * q.v * dt * 2 + Math.sin(r) * 0.8, r, L, W * 0.4) ? -0.55 : 0;
        Rig.dent(q, q.x + (Math.sin(q.r) * f * L) / 2 + Math.cos(q.r) * side, q.z + (Math.cos(q.r) * f * L) / 2 - Math.sin(q.r) * side, p);
      }
      if (hit === 2 && !(this.wetT > 0)) {
        this.wetT = 5;
        A.radio.say('Там вода, машина не поплывёт', 2.4, 1, 'За рулём');
      }
      q.v = p < 2 ? 0 : -q.v * 0.28;
    } else {
      q.x = x;
      q.z = z;
      q.r = r;
      if (q.k !== 'boat') {
        const g = Roam.ground(x, z, q.y || 0);
        Nature.hop(this, q, g, dt);
      }
    }
    if (q.k !== 'boat') Nature.bump(this, q, dt);
    this.wetT = Math.max(0, (this.wetT || 0) - dt);
    this.jolt = Math.max(0, (this.jolt || 0) - dt * 1.8);
    if (Math.abs(q.v) > 2)
      for (const t of Grove.hit({
        x: q.x,
        y: 0,
        z: q.z,
        head: -q.r / RAD,
        v: Math.abs(q.v),
        k: { wing: [0.01], L: L / 34 }
      })) {
        A.sound.touch(1.2);
        A.buzz(20);
        q.v *= t.big ? 0.5 : 0.8;
        this.jolt = 0.6;
        A.purse.add('tree');
      }
    /* кузов кренится в повороте и клюёт на тормозе */
    const a = (q.v - v0) / Math.max(dt, 0.001);
    q.lean = mix(q.lean || 0, clamp(turn * q.v * 0.0085, -0.085, 0.085), Math.min(1, dt * 6));
    q.dive = mix(q.dive || 0, clamp(a * 0.0045, -0.06, 0.045), Math.min(1, dt * 6));
    const o = this.ro || (this.ro = new THREE.Object3D());
    o.rotation.order = 'YXZ';
    const sl =
      q.k === 'boat'
        ? Math.min(0.12, q.v * 0.005)
        : Math.atan(
            (Math.max(0, Alps.at(q.x - Math.sin(q.r) * 2, q.z - Math.cos(q.r) * 2)) -
              Math.max(0, Alps.at(q.x + Math.sin(q.r) * 2, q.z + Math.cos(q.r) * 2))) /
              4
          ) * (Roam.bore(q.x, q.z) || (q.y || 0) - Alps.at(q.x, q.z) > 1 ? 0 : 1);
    o.position.set(
      q.x,
      (q.y || 0) +
        (q.k === 'boat' ? Math.sin(this.t * 1.7) * 0.05 : 0) +
        Math.abs(Math.sin(this.t * 23)) * 0.012 * Math.min(1, Math.abs(q.v) / 9) +
        this.jolt * 0.08 * Math.abs(Math.sin(this.t * 40)),
      q.z
    );
    const beast = !!Village.seat[q.k];
    if (q.fly) q.tip = mix(q.tip || 0, clamp((q.vy || 0) * 0.03, -0.22, 0.2), Math.min(1, dt * 4));
    else q.tip = mix(q.tip || 0, sl, Math.min(1, dt * 12));
    o.rotation.set(beast ? -sl : q.dive + q.tip, q.r + (beast ? Math.PI : 0), beast ? 0 : q.k === 'bike' || q.k === 'scoot' ? -q.lean * 4 : q.lean);
    o.updateMatrix();
    q.own.setMatrixAt(0, o.matrix);
    q.own.instanceMatrix.needsUpdate = true;
    Rig.step(q, dt);
    Rig.smoke(q, dt);
    Roam.rider(this, dt);
    if (Math.abs(q.x) > Roads.X + Roads.bore - 66 && Roam.bore(q.x, q.z)) Roam.cross(this, Math.sign(q.x));
    /* камера сзади, палец справа осматривается, потом она возвращается */
    if (A.spin && Object.keys(A.spin).length) this.look0 = 1.6;
    else this.look0 = Math.max(0, this.look0 - dt);
    if (!this.look0) {
      let d = ((q.v < -1.5 ? q.r : q.r) - this.yaw) % 6.283;
      if (d > 3.1416) d -= 6.283;
      if (d < -3.1416) d += 6.283;
      this.yaw += d * Math.min(1, dt * (Math.abs(q.v) > 1 ? 3.2 : 1.2));
      this.pitch += (0.13 - this.pitch) * Math.min(1, dt * 1.5);
    }
    const f = this.film,
      D = 5.2 + L * 1.05,
      e = this.pitch + 0.1 + (1 - (this.dk || 1)) * 0.35,
      h = 1.6 + L * 0.13 + (q.y || 0),
      X = Math.sin(this.yaw) * Math.cos(e),
      Q = Math.cos(this.yaw) * Math.cos(e),
      Y = Math.sin(e);
    let k = 1;
    for (let i = 3; i <= 9; i++) {
      const w = (i / 9) * D;
      if (Kit.at(q.x + X * w, q.z + Q * w, h + Y * w) > h + Y * w) {
        k = Math.max(L > 7 ? 0.72 : 0.5, (i - 1) / 9);
        break;
      }
    }
    this.dk = mix(this.dk === undefined ? k : this.dk, k, Math.min(1, dt * (k < (this.dk || 1) ? 12 : 3)));
    const w = D * this.dk;
    f.p.set(q.x + X * w, Math.max(0.7, h + Y * w), q.z + Q * w);
    f.a.set(q.x - Math.sin(q.r) * 2, h + 0.2, q.z - Math.cos(q.r) * 2);
    f.f = 58 + Math.min(14, Math.abs(q.v) * 0.28);
    this.x = q.x;
    this.z = q.z;
    this.h = q.y || 0;
    this.moving = 0;
    Object.assign(this.far, {
      x: q.x,
      z: q.z,
      y: 2 + (q.y || 0),
      v: q.v,
      gnd: true,
      free: true,
      ride: 1 + this.scared,
      head: -q.r / RAD
    });
    this.shine(q, A.world.night);
    if (Math.abs(q.v) > 1) {
      this.km = (this.km || 0) + Math.abs(q.v) * dt;
      if (this.km > 100) {
        this.km -= 100;
        A.purse.add('road', 0.1);
      }
    }
    $('#speed').textContent = Math.round(Math.abs(q.v) * 3.6);
    const inn = !this.solid(q.x + W, q.z) || !this.solid(q.x - W, q.z),
      key = inn ? 'off' : 'far';
    this.edge = 0;
    if (key !== this.keys) {
      this.keys = key;
      $('#use').innerHTML = inn
        ? '<button data-do="use:off"><b>Выйти</b></button>'
        : q.k === 'boat'
          ? ''
          : '<button data-do="use:base"><b>В аэропорт</b></button>';
    }
  }
});
