/* Board 121.5 — nature.js: Nature — физика погоды. Скользкая дорога, занос, ветер в борт, прыжок с горки,
   столкновения с машинами, снегоуборщики, метель и лавины в горах. Крови и поломок нет: стукнулись, встряхнулись, поехали дальше */
'use strict';

const Nature = {
  /* сцепление с дорогой: 1 сухо, 0.3 чистый лёд */
  grip(x, z) {
    const U = Paint.u;
    if (U.uSnow.value > 0.5) {
      if (this.clean > 0) return 0.8;
      /* местами голый лёд, местами снег */
      return Kit.hash(Math.floor(x / 28), Math.floor(z / 28)) > 0.72 ? 0.3 : 0.5;
    }
    return U.uWet.value > 0.5 ? 0.72 : 1;
  },
  /* занос: машина уже повернулась, а едет ещё по-старому. Возвращает направление движения */
  way(w, q, r, g, dt) {
    if (q.way === undefined || Math.abs(q.v) < 1.5) q.way = r;
    let d = (r - q.way) % 6.283;
    if (d > 3.1416) d -= 6.283;
    if (d < -3.1416) d += 6.283;
    q.way += d * Math.min(1, (dt * g * g * 26) / (1 + Math.abs(q.v) * 0.07));
    const s = Math.abs(d);
    q.slip = s;
    /* в заносе теряется скорость */
    if (s > 0.12) q.v *= 1 - Math.min(0.5, s) * dt * 0.7;
    if (s > 0.2 && Math.abs(q.v) > 7 && !(this.squeal > w.t)) {
      this.squeal = w.t + 0.35;
      w.app.sound.burst(g < 0.6 ? 900 : 2400, g < 0.6 ? 500 : 1700, 0.32, 0.18);
      if (g < 0.6 && !(this.told > w.t)) {
        this.told = w.t + 60;
        w.app.radio.say('Скользко. Отпусти газ и рули плавно', 3, 1, 'Дорога');
      }
    }
    return q.way;
  },
  /* сильный ветер толкает машину вбок */
  side(q, dt, wind) {
    if (!wind) return 0;
    this.gust = (this.gust || 0) + dt;
    const k = 0.6 + 0.4 * Math.sin(this.gust * 0.7) + 0.35 * Math.sin(this.gust * 1.9);
    return Math.max(0, k) * Math.min(1, Math.abs(q.v) / 22) * 0.85 * dt;
  },
  /* высота машины: на горке отрываемся от земли и летим по дуге */
  hop(w, q, g, dt) {
    const A = w.app;
    q.y = q.y || 0;
    q.vy = q.vy || 0;
    if (q.fly) {
      q.vy -= 9.8 * dt;
      q.y += q.vy * dt;
      q.air = (q.air || 0) + dt;
      if (q.y <= g) {
        const hit = -q.vy;
        if (q.air > 0.35) {
          A.sound.touch(0.6 + hit / 8);
          A.buzz(hit > 7 ? 45 : 20);
          w.jolt = Math.min(1, hit / 10);
          this.dust(q.x, g, q.z, 5);
          if (q.air > 0.8) A.purse.add('hop');
        }
        if (hit > 11) q.v *= 0.6;
        q.y = g;
        q.fly = 0;
        q.vy = 0;
      }
      return;
    }
    const up = clamp((g - q.y) / Math.max(dt, 0.004), -30, 30);
    if (g < q.y - 0.3 || (q.vy > 2.2 && up < q.vy - 3 && Math.abs(q.v) > 9)) {
      q.fly = 1;
      q.air = 0;
      q.vy = Math.max(0, q.vy);
      return;
    }
    q.vy = mix(q.vy, up, Math.min(1, dt * 12));
    q.y = g;
  },
  /* удар о машину из потока: её толкает и разворачивает, потом она едет дальше */
  bump(w, q, dt) {
    const T = w.app.world.cars,
      [, , , L, W] = RIDES[q.k];
    this.again = Math.max(0, (this.again || 0) - dt);
    if (this.again || (q.y || 0) > 2 || q.k === 'heli') return;
    for (const [s] of T.around || [])
      for (const c of s.sim || []) {
        const x0 = s.x + s.ux * c.u,
          z0 = s.z + s.uz * c.u;
        if (Math.abs(x0 - q.x) + Math.abs(z0 - q.z) > 60) continue;
        const [x, z, ux, uz] = Bend.car(x0, z0, s.ux, s.uz, Traffic.w),
          X = q.x - x - (c.hit ? c.hit.x : 0),
          Z = q.z - z - (c.hit ? c.hit.z : 0),
          big = Kit.hash(c.k, s.id) > 0.9,
          a = Math.abs(X * ux + Z * uz),
          b = Math.abs(X * uz - Z * ux),
          al = Math.abs(Math.sin(q.r) * ux + Math.cos(q.r) * uz),
          l = (L * al + W * (1 - al)) / 2 + (big ? 3.4 : 2.2),
          h = (W * al + L * (1 - al)) / 2 + (big ? 1.2 : 0.92);
        if (a > l || b > h) continue;
        const fx = -Math.sin(q.r) * q.v - ux * c.v,
          fz = -Math.cos(q.r) * q.v - uz * c.v,
          p = Math.hypot(fx, fz),
          m = big ? 0.25 : 0.55;
        this.again = 0.45;
        const d = Math.hypot(X, Z) || 1;
        /* расходимся, чтобы не застрять друг в друге */
        const nx = q.x + (X / d) * 0.5,
          nz = q.z + (Z / d) * 0.5;
        if (!w.stuck(nx, nz, q.r, L, W)) {
          q.x = nx;
          q.z = nz;
        }
        if (p < 1.5) {
          q.v *= 0.5;
          return;
        }
        c.hit = { t: 0, x: c.hit ? c.hit.x : 0, z: c.hit ? c.hit.z : 0, vx: fx * m, vz: fz * m, r: 0, w: ((X * uz - Z * ux) / d) * Math.min(1.6, p * 0.09) };
        c.v = 0;
        q.v *= big ? -0.25 : 0.3;
        w.jolt = Math.min(1, p / 16);
        Rig.dent(q, x, z, p);
        w.app.sound.touch(1 + p / 8);
        w.app.sound.burst(3200, 700, 0.22, Math.min(0.5, p / 40));
        w.app.buzz(p > 10 ? [60, 30, 50] : 30);
        this.dust((q.x + x) / 2, 0.6, (q.z + z) / 2, Math.min(9, 3 + p / 3));
        if (!(this.sorry > w.t)) {
          this.sorry = w.t + 12;
          w.app.radio.say(p > 14 ? 'Ого! Все целы. Езжай потише' : 'Осторожнее, вмятину выправят', 2.6, 1, 'Водитель');
        }
        return;
      }
  },
  /* машина после удара: скользит, стоит, возвращается в свой ряд */
  shove(c, dt) {
    const h = c.hit;
    h.t += dt;
    const f = Math.max(0, 1 - dt * 3.2);
    h.x += h.vx * dt;
    h.z += h.vz * dt;
    h.r += h.w * dt;
    h.vx *= f;
    h.vz *= f;
    h.w *= f;
    if (h.t < 3) {
      c.v = 0;
      return;
    }
    const b = Math.max(0, 1 - dt * 1.1);
    h.x *= b;
    h.z *= b;
    h.r *= b;
    if (Math.abs(h.x) + Math.abs(h.z) + Math.abs(h.r) < 0.05) c.hit = null;
  },
  /* ---------- пыль и снег из-под колёс: один набор мягких пятен на всё ---------- */
  N: 560,
  cloud() {
    if (this.m) return this.m;
    const n = this.N,
      g = new THREE.BufferGeometry();
    this.P = new Float32Array(n * 3).fill(-900);
    this.S = new Float32Array(n * 2);
    this.V = new Float32Array(n * 5);
    g.setAttribute('position', new THREE.BufferAttribute(this.P, 3));
    g.setAttribute('aS', new THREE.BufferAttribute(this.S, 2));
    this.col = { value: new THREE.Color('#ffffff') };
    this.m = new THREE.Points(
      g,
      new THREE.ShaderMaterial({
        uniforms: { uC: this.col, uH: { value: 500 } },
        transparent: true,
        depthWrite: false,
        vertexShader:
          'attribute vec2 aS; uniform float uH; varying float vA; varying float vF; void main() { vec4 v = viewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * v; gl_PointSize = aS.y > 0.003 ? clamp(aS.x * uH / max(0.5, -v.z), 1.0, 220.0) : 0.0; vA = aS.y; vF = clamp(-v.z / 9000.0, 0.0, 0.7); }',
        fragmentShader:
          'uniform vec3 uC; varying float vA; varying float vF; void main() { float r = length(gl_PointCoord - 0.5) * 2.0; float a = smoothstep(1.0, 0.1, r); gl_FragColor = vec4(uC * (1.0 - 0.16 * gl_PointCoord.y), a * vA * (1.0 - vF));' +
          Paint.end +
          '}'
      })
    );
    this.m.frustumCulled = false;
    this.m.renderOrder = 45;
    this.i = 0;
    return this.m;
  },
  /* одно пятно: место, скорость, размер, рост, сколько живёт */
  puff(x, y, z, vx, vy, vz, size, grow, life, a) {
    this.cloud();
    const i = (this.i = (this.i + 1) % this.N);
    this.P.set([x, y, z], i * 3);
    this.S.set([size, a], i * 2);
    this.V.set([vx, vy, vz, grow, a / life], i * 5);
    this.live = Math.max(this.live || 0, life);
  },
  /* брызги */
  splash(x, z, n) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * 6.28,
        v = 0.6 + Math.random() * 1.6;
      this.puff(x + Math.cos(a) * 0.35, 0.12, z + Math.sin(a) * 0.35, Math.cos(a) * v, 1 + Math.random() * 1.8, Math.sin(a) * v, 0.35, 0.9, 0.55, 0.55);
    }
  },
  dust(x, y, z, n) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * 6.28;
      this.puff(x + Math.cos(a) * 0.6, y + 0.2, z + Math.sin(a) * 0.6, Math.cos(a) * 1.6, 0.6 + Math.random(), Math.sin(a) * 1.6, 1, 1.6, 0.9, 0.4);
    }
  },
  /* ---------- лавина ---------- */
  slope(x, z) {
    const e = 14;
    return [(Alps.at(x + e, z) - Alps.at(x - e, z)) / (2 * e), (Alps.at(x, z + e) - Alps.at(x, z - e)) / (2 * e)];
  },
  sees(p, x, h, z) {
    const y = (p.y || 0) + 4;
    for (let i = 1; i < 16; i++) {
      const t = i / 17;
      if (Alps.at(p.x + (x - p.x) * t, p.z + (z - p.z) * t) > y + (h + 12 - y) * t) return false;
    }
    return true;
  },
  /* ищем снежный склон недалеко от игрока */
  start(p) {
    let best = null,
      s = 0;
    for (let i = 0; i < 160; i++) {
      const a = Math.random() * 6.28,
        d = 400 + Math.random() * Math.random() * 6500,
        x = p.x + Math.cos(a) * d,
        z = p.z + Math.sin(a) * d,
        h = Alps.at(x, z);
      if (h < 260 || h > 1300) continue;
      const g = this.slope(x, z),
        l = Math.hypot(...g);
      if (l < 0.42 || l > 1.8) continue;
      /* лучше та, что перед глазами и не закрыта соседней горой */
      const c = this.eye || (this.eye = new THREE.Vector3());
      app.view.out.getWorldDirection(c);
      const k = l * (1 + 2 * Math.max(0, (c.x * (x - p.x) + c.z * (z - p.z)) / d)) * (d < 2600 ? 1.3 : 1);
      if (k > s && this.sees(p, x, h, z)) {
        s = k;
        best = [x, z];
      }
    }
    if (!best) return false;
    const [x, z] = best,
      g = this.slope(x, z),
      l = Math.hypot(...g),
      L = [],
      /* далёкая лавина крупнее, иначе её не разглядеть */
      big = clamp(Math.hypot(x - p.x, z - p.z) / 1100, 1, 3.5);
    for (let i = 0; i < 9; i++) {
      const o = (i - 4) * 26 * big;
      L.push({ x: x + (-g[1] / l) * o, z: z + (g[0] / l) * o, v: 4 + Math.random() * 6, dx: -g[0] / l, dz: -g[1] / l });
    }
    this.A = { t: 0, L, n: 0, big };
    return true;
  },
  fall(app, dt, p) {
    const A = this.A;
    A.t += dt;
    A.n -= dt;
    let near = 1e9,
      go = 0;
    const out = A.n <= 0;
    if (out) A.n = 0.07;
    for (const q of A.L) {
      const g = this.slope(q.x, q.z),
        l = Math.hypot(...g);
      if (l > 0.02) {
        const k = Math.min(1, dt * 1.6);
        q.dx = mix(q.dx, -g[0] / l, k);
        q.dz = mix(q.dz, -g[1] / l, k);
      }
      /* разгоняется на крутом, встаёт на ровном */
      q.v = clamp(q.v + (l * 21 - 4.6 - q.v * 0.1) * dt, 0, 62);
      q.x += q.dx * q.v * dt;
      q.z += q.dz * q.v * dt;
      const h = Alps.at(q.x, q.z);
      if (q.v > 1.5) go++;
      near = Math.min(near, Math.hypot(q.x - p.x, h - p.y, q.z - p.z));
      if (out && q.v > 1.5) {
        const s = (9 + q.v * 0.24) * A.big * (0.7 + Math.random() * 0.6);
        this.puff(q.x + (Math.random() - 0.5) * 30 * A.big, h + 3 * A.big, q.z + (Math.random() - 0.5) * 30 * A.big, q.dx * q.v * 0.4, 2 + q.v * 0.12, q.dz * q.v * 0.4, s, 8 * A.big, 3 + Math.random() * 1.6, 0.6 + Math.random() * 0.35);
      }
      /* героя сносит вниз, но он выбирается сам */
      const w = app.walk;
      if (w.on && w.place === 'out' && !w.air && q.v > 6 && Math.hypot(q.x - w.x, q.z - w.z) < 15) {
        const t = w.ride || w;
        t.x += q.dx * q.v * 0.5 * dt;
        t.z += q.dz * q.v * 0.5 * dt;
        this.swept = 1;
      }
    }
    if (!(this.roar > A.t)) {
      this.roar = A.t + 0.5;
      const v = clamp(1 - near / 5000, 0, 1) * 0.5;
      if (v > 0.02) app.sound.burst(120, 55, 0.9, v);
    }
    app.p.shake = Math.max(app.p.shake, clamp(0.5 - near / 1400, 0, 0.35));
    if (!go || A.t > 40) {
      this.A = null;
      this.roar = 0;
      if (this.swept) {
        this.swept = 0;
        app.radio.say('Снег остановился. Отряхнись, ты цел', 3, 0, 'Спасатели');
        app.purse.add('snow');
      }
    }
  },
  /* каждый кадр */
  step(app, dt, p) {
    const m = this.cloud(),
      S = app.world.scene,
      snow = Paint.u.uSnow.value > 0.5,
      w = app.walk,
      q = w.on && w.ride;
    if (m.parent !== S) S.add(m);
    this.col.value.set((app.p.w || {}).night ? '#59636f' : snow || w.wade > 0 ? '#f4f8fc' : '#c9bfae');
    m.material.uniforms.uH.value = app.view.r.domElement.height;
    this.clean = Math.max(0, (this.clean || 0) - dt);
    Waves.step(p);
    /* снег или брызги летят из-под колёс */
    if (q && q.k !== 'heli' && q.k !== 'boat' && !q.fly && Math.abs(q.v) > 6 && (snow || Paint.u.uWet.value > 0.5 || q.slip > 0.2)) {
      this.spray = (this.spray || 0) - dt * Math.min(24, Math.abs(q.v));
      if (this.spray < 0) {
        this.spray = 1.6;
        const b = RIDES[q.k][3] * 0.42,
          s = Math.random() < 0.5 ? -0.8 : 0.8;
        this.puff(
          q.x + Math.sin(q.r) * b + Math.cos(q.r) * s,
          (q.y || 0) + 0.25,
          q.z + Math.cos(q.r) * b - Math.sin(q.r) * s,
          Math.sin(q.r) * 1.5,
          1,
          Math.cos(q.r) * 1.5,
          0.8,
          1.8,
          0.8,
          0.34
        );
      }
    }
    if (snow && this.plows) this.plough(app, dt, p);
    /* метель: ветер несёт снег над землёй полосами */
    if (snow && app.p.w.wind && p.y < 60 && (!w.on || w.place === 'out')) {
      this.drift = (this.drift || 0) - dt;
      while (this.drift < 0) {
        this.drift += 0.05;
        const a = Math.random() * 6.28,
          d = 7 + Math.random() * 34;
        this.puff(p.x + Math.cos(a) * d - 10, (p.y || 0) - 1 + Math.random() * 3.5, p.z + Math.sin(a) * d, 15 + Math.random() * 9, 0.2, 1.5, 2.2, 3.4, 1.8, 0.3);
      }
    }
    /* лавина: редко, и только зимой в горах */
    if (this.A) this.fall(app, dt, p);
    else if (snow && app.state === 'fly') {
      this.wait = (this.wait === undefined ? 45 : this.wait) - dt;
      if (this.wait < 0) {
        this.wait = 25;
        if ((!w.on || w.place === 'out') && !app.rail.on && this.start(p)) {
          this.wait = 110 + Math.random() * 120;
          app.radio.say('Смотри на горы: сошла лавина!', 3.4, 1, 'Спасатели');
        }
      }
    }
    if (this.live > 0) {
      this.live -= dt;
      const { P, V, S: Z } = this;
      for (let i = 0; i < this.N; i++) {
        const a = i * 2 + 1;
        if (Z[a] <= 0) continue;
        const v = i * 5,
          k = i * 3;
        P[k] += V[v] * dt;
        P[k + 1] += V[v + 1] * dt;
        P[k + 2] += V[v + 2] * dt;
        V[v] *= 1 - dt * 0.8;
        V[v + 2] *= 1 - dt * 0.8;
        Z[i * 2] += V[v + 3] * dt;
        Z[a] = Math.max(0, Z[a] - V[v + 4] * dt);
      }
      m.geometry.attributes.position.needsUpdate = m.geometry.attributes.aS.needsUpdate = true;
    }
    m.visible = this.live > 0;
  },
  /* ---------- снегоуборщики: ходят по главным дорогам, за ними чисто ---------- */
  plow() {
    if (this.truck) return this.truck;
    const S = Paint.soft,
      cyl = (r, h, x, y, z) => [new THREE.CylinderGeometry(r, r, h, 14), '#15181a', x, y, z, 0, 0, Math.PI / 2],
      E = [
        [S(2.3, 0.35, 6.6, 0.05), '#2a2e31', 0, 0.78, 0.3],
        [S(2.35, 1.75, 1.9, 0.16), '#e8720c', 0, 1.85, -1.95],
        [S(2.1, 0.75, 0.1, 0.04), '#0d141a', 0, 2.2, -2.9],
        [S(2.4, 0.62, 1.1, 0.05), '#0d141a', 0, 2.2, -2.1],
        [S(2.2, 1.35, 3.9, 0.12), '#d96509', 0, 1.65, 1.4],
        [S(2, 0.3, 3.6, 0.1), '#e9eef0', 0, 2.38, 1.4],
        [S(3.3, 1, 0.12, 0.04), '#f0b51e', 0, 0.62, -3.75, 0.22],
        [S(3.3, 0.14, 0.2, 0.03), '#15181a', 0, 0.1, -3.85],
        [S(0.2, 0.2, 0.8, 0.03), '#2a2e31', 0, 0.62, -3.3],
        [S(0.9, 0.14, 0.22, 0.04), '#ffb000', 0, 2.82, -2],
        [S(0.35, 0.18, 0.06, 0.03), '#fff6df', -0.8, 1.2, -2.93],
        [S(0.35, 0.18, 0.06, 0.03), '#fff6df', 0.8, 1.2, -2.93]
      ];
    for (const s of [-1, 1]) for (const z of [-1.9, 1.1, 2.4]) E.push(cyl(0.5, 0.4, s * 1.02, 0.5, z));
    const g = Forge.join(E);
    g.shiny = true;
    return (this.truck = g);
  },
  plough(app, dt, p) {
    const m = this.plows;
    for (let i = 0; i < m.count; i++) {
      const A = m.instanceMatrix.array,
        o = i * 16,
        x = A[o + 12],
        z = A[o + 14],
        d = Math.hypot(x - p.x, z - p.z);
      if (d > 160) continue;
      /* за снегоуборщиком дорога чистая */
      if (d < 45) this.clean = 4;
      this.ps = (this.ps || 0) - dt;
      if (this.ps < 0) {
        this.ps = 0.09;
        const fx = -A[o + 8],
          fz = -A[o + 10];
        this.puff(x + fx * 4 - fz * 1.8, 0.7, z + fz * 4 + fx * 1.8, -fz * 5, 2.4, fx * 5, 1.1, 2.6, 1.1, 0.6);
      }
    }
  }
};
