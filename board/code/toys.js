/* Board 121.5 — toys.js: Toys — вещи, которые можно толкнуть: мячи, ящики, бочки, дорожные конусы. Пока вещь никто не трогает,
   она спит и ничего не стоит. Ногой толкаем, машиной сбиваем, мяч катится и прыгает */
'use strict';

const Toys = {
  /* радиус, трение, прыгучесть, как легко сдвинуть */
  K: {
    ball: [0.16, 0.55, 0.62, 1.7],
    crate: [0.36, 5, 0.12, 0.55],
    keg: [0.32, 1.5, 0.2, 0.6],
    cone: [0.2, 3, 0.25, 1.2]
  },
  L: [],
  model(k) {
    const S = Paint.soft,
      cyl = (a, b, h, n) => new THREE.CylinderGeometry(a, b, h, n || 12);
    if (k === 'ball') {
      const g = new THREE.IcosahedronGeometry(0.16, 2).toNonIndexed(),
        C = [],
        P = g.attributes.position;
      /* белый мяч с тёмными пятнами */
      const D = new THREE.IcosahedronGeometry(1, 0).attributes.position,
        v = new THREE.Vector3(),
        u = new THREE.Vector3();
      for (let i = 0; i < P.count; i += 3) {
        v.set(0, 0, 0);
        for (let j = 0; j < 3; j++) v.add(u.fromBufferAttribute(P, i + j));
        v.normalize();
        let m = 0;
        for (let j = 0; j < D.count; j++) m = Math.max(m, v.dot(u.fromBufferAttribute(D, j).normalize()));
        const c = m > 0.94 ? 0.03 : 0.8;
        for (let j = 0; j < 9; j++) C.push(c);
      }
      g.deleteAttribute('uv');
      g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
      return g;
    }
    if (k === 'crate') {
      const E = [[S(0.66, 0.6, 0.66, 0.02), '#8f6a3e', 0, 0, 0]];
      for (const y of [-0.27, 0.27])
        for (const s of [-1, 1]) E.push([S(0.72, 0.09, 0.05, 0.01), '#b98a52', 0, y, s * 0.34], [S(0.05, 0.09, 0.72, 0.01), '#b98a52', s * 0.34, y, 0]);
      for (const a of [-1, 1]) for (const b of [-1, 1]) E.push([S(0.07, 0.62, 0.07, 0.01), '#a87b46', a * 0.33, 0, b * 0.33]);
      return Forge.join(E);
    }
    if (k === 'keg')
      return Forge.join([
        [cyl(0.29, 0.29, 0.86, 14), '#2f6a8c', 0, 0, 0],
        ...[-0.4, -0.14, 0.14, 0.4].map((y) => [cyl(0.305, 0.305, 0.045, 14), '#24526c', 0, y, 0]),
        [cyl(0.05, 0.05, 0.03, 8), '#c9ced2', 0.12, 0.44, 0]
      ]);
    return Forge.join([
      [S(0.4, 0.04, 0.4, 0.01), '#d9541e', 0, -0.28, 0],
      [cyl(0.035, 0.15, 0.56, 12), '#e8601f', 0, 0, 0],
      [cyl(0.077, 0.105, 0.13, 12), '#f4f4ee', 0, 0.04, 0]
    ]);
  },
  half: { ball: 0.16, crate: 0.3, keg: 0.44, cone: 0.3 },
  /* раскладываем у остановок, дома и в деревнях */
  place() {
    const at = [],
      h = (a, b) => Kit.hash(a * 1.7 + Region.cur, b * 3.1);
    Bus.spots(app).forEach(([, x, z], i) => at.push([x, z, i]));
    VILLAGES.forEach(([x, z], i) => at.push([x + 14, z + 22, i + 40]));
    if (Home.here) at.push([Home.X + 12, Home.Z + 26, 70], [Home.X - 6, Home.Z + 24, 71]);
    this.L = [];
    for (const [x, z, i] of at) {
      const set = i % 3 === 0 ? ['ball', 'crate', 'crate', 'keg'] : i % 3 === 1 ? ['cone', 'cone', 'cone', 'keg', 'ball'] : ['crate', 'crate', 'crate', 'ball'];
      set.forEach((k, j) => {
        for (let q = 0; q < 6; q++) {
          const a = h(i, j + q * 7) * 6.28,
            d = 4 + h(j, i + q) * 9,
            X = x + Math.cos(a) * d,
            Z = z + Math.sin(a) * d;
          if (Kit.at(X, Z, 3) > 0.1 || Swim.depth(X, Z) > -2) continue;
          this.L.push({ k, x: X, z: Z, y: this.half[k], vx: 0, vz: 0, vy: 0, r: a, a: 0, ax: 0, az: 1, up: 1 });
          break;
        }
      });
    }
  },
  build() {
    const S = app.world.scene;
    this.scene = S;
    this.at = Region.cur;
    this.place();
    this.M = {};
    for (const k in this.K) {
      const m = new THREE.InstancedMesh(this.model(k), k === 'ball' || k === 'keg' ? Forge.gloss() : Kit.mat(), 40);
      m.frustumCulled = false;
      m.renderOrder = 10;
      m.count = 0;
      m.setColorAt(0, new THREE.Color('#ffffff'));
      m.instanceColor.array.fill(1);
      S.add(m);
      app.world.made.push(m);
      this.M[k] = m;
    }
  },
  /* толчок: направление, скорость, высота */
  kick(q, dx, dz, v, up) {
    q.vx += dx * v;
    q.vz += dz * v;
    if (up) q.vy = Math.max(q.vy, up);
    q.up = 1;
  },
  step(A, dt, p) {
    if (!A.world.towns || A.hold) return;
    if (this.at !== Region.cur || !this.M) this.build();
    const w = A.walk,
      R = w.on && w.ride,
      near = p.y < 90;
    for (const k in this.M) this.M[k].count = 0;
    if (!near) return;
    for (const q of this.L) {
      const dx = q.x - p.x,
        dz = q.z - p.z,
        d2 = dx * dx + dz * dz;
      if (d2 > 26000) continue;
      const [r, rub, hop, soft] = this.K[q.k],
        H = this.half[q.k];
      /* герой ногой */
      if (w.on && w.place === 'out' && !R && !w.air && d2 < 3 && Math.abs((w.h || 0) - (q.y - H)) < 1) {
        const X = q.x - w.x,
          Z = q.z - w.z,
          d = Math.hypot(X, Z) || 0.01,
          t = r + 0.34;
        if (d < t) {
          const v = w.moving ? w.pace : 0.4,
            s = Math.max(0, v * soft - Math.hypot(q.vx, q.vz));
          if (s > 0.2) {
            this.kick(q, X / d, Z / d, s, q.k === 'ball' && v > 6 ? 1.2 + v * 0.16 : 0);
            if (!(this.mute > w.t)) {
              this.mute = w.t + 0.25;
              A.sound.burst(q.k === 'keg' ? 420 : 700, 160, 0.12, 0.28);
              if (q.k === 'ball') A.purse.add('ball');
            }
          }
          q.x = w.x + (X / d) * t;
          q.z = w.z + (Z / d) * t;
        }
      }
      /* машина */
      if (R && R.k !== 'heli' && R.k !== 'boat' && d2 < 60) {
        const s = Math.sin(R.r),
          c = Math.cos(R.r),
          X = q.x - R.x,
          Z = q.z - R.z,
          a = -(X * s + Z * c),
          b = X * c - Z * s,
          [, , , L, W] = RIDES[R.k];
        if (Math.abs(a) < L / 2 + r && Math.abs(b) < W / 2 + r && Math.abs(q.y - H - (R.y || 0)) < 1.2) {
          const v = Math.abs(R.v),
            f = Math.sign(R.v) || 1;
          this.kick(q, -s * f + c * b * 0.5, -c * f - s * b * 0.5, v * 1.05 * Math.min(1, soft + 0.4), v > 5 ? 1.5 + v * 0.13 : 0);
          q.x += -s * f * (L / 2 + r - a * f);
          q.z += -c * f * (L / 2 + r - a * f);
          R.v *= q.k === 'keg' || q.k === 'crate' ? 0.95 : 0.99;
          A.sound.burst(900, 200, 0.16, Math.min(0.5, 0.1 + v * 0.02));
        }
      }
      if (q.up) {
        q.vy -= 9.8 * dt;
        q.y += q.vy * dt;
        const X = q.x + q.vx * dt,
          Z = q.z + q.vz * dt,
          low = q.y - H + 0.3;
        /* стены отбивают */
        if (Kit.at(X, q.z, low + 0.5) > low + 0.25) q.vx *= -0.55;
        else q.x = X;
        if (Kit.at(q.x, Z, low + 0.5) > low + 0.25) q.vz *= -0.55;
        else q.z = Z;
        const g = Roam.ground(q.x, q.z, q.y - H) + H,
          wet = Paint.u.uSnow.value < 0.5 && Swim.depth(q.x, q.z) > 0.4;
        if (q.y <= g) {
          q.y = g;
          if (q.vy < -1.2) {
            q.vy *= -hop;
            if (q.vy < 0.5) q.vy = 0;
          } else q.vy = 0;
          const v = Math.hypot(q.vx, q.vz),
            ice = Paint.u.uSnow.value > 0.5 ? 0.45 : 1,
            f = Math.max(0, 1 - ((rub * ice * (q.k === 'ball' ? 1 : 1 + 2 / (v + 0.4))) * dt));
          q.vx *= f;
          q.vz *= f;
        }
        if (wet) {
          q.y = Waves.at(q.x, q.z) + H * 0.3;
          q.vx *= 1 - dt * 1.5;
          q.vz *= 1 - dt * 1.5;
        }
        /* катится: поворот от пройденного пути */
        const v = Math.hypot(q.vx, q.vz);
        if (v > 0.05) {
          q.ax = q.vz / v;
          q.az = -q.vx / v;
          q.a += (v * dt) / (q.k === 'ball' ? r : q.k === 'keg' ? 0.5 : 1.6);
        } else if (!q.vy && !wet) {
          q.vx = q.vz = 0;
          q.up = 0;
        }
      }
      const m = this.M[q.k];
      if (m.count >= 40) continue;
      const o = this.o || (this.o = new THREE.Object3D()),
        t = this.t || (this.t = [new THREE.Vector3(), new THREE.Quaternion(), new THREE.Vector3(0, 1, 0)]);
      o.position.set(q.x, q.y, q.z);
      o.quaternion.setFromAxisAngle(t[0].set(q.ax, 0, q.az), q.k === 'crate' && !q.up ? Math.round(q.a / 1.5708) * 1.5708 : q.k === 'cone' && !q.up ? Math.min(q.a, 1.35) : q.k === 'keg' && !q.up && q.a ? 1.5708 : q.a);
      o.quaternion.multiply(t[1].setFromAxisAngle(t[2], q.r));
      if (q.k === 'keg' && q.a && !q.up) o.position.y -= 0.14;
      o.updateMatrix();
      m.setMatrixAt(m.count++, o.matrix);
      m.instanceMatrix.needsUpdate = true;
    }
  }
};
