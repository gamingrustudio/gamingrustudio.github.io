/* Board 121.5 — rail.js: поезда на эстакаде. Линия — путь, станции и расписание; Rail — рельсы, вагоны и поездка.
   Поезда ходят по часам, даже когда игрок далеко. Рисуем только те, что рядом */
'use strict';

/* замкнутый маршрут: туда по одному пути, обратно по другому. S — места станций от начала линии */
class Line {
  constructor(o) {
    Object.assign(this, o);
    const legs = [],
      L = this.len;
    let t = 0;
    /* один проход: участки между остановками. Разгон и торможение плавные */
    const pass = (dir) => {
      const stops = dir > 0 ? this.S : this.S.map((s) => L - s + this.wag * this.size - 4).reverse();
      let at = 0;
      [...stops, L].forEach((s, i) => {
        const d = s - at,
          last = i === stops.length,
          T = Math.max(1, d / this.v + (this.v / this.a) * (d > 1 ? 1 : 0));
        if (d > 0.5) {
          legs.push({ t0: t, t1: t + T, a: at, b: s, dir, to: last ? -1 : dir > 0 ? i : stops.length - 1 - i });
          t += T;
        }
        if (!last) {
          const n = dir > 0 ? i : stops.length - 1 - i;
          legs.push({ t0: t, t1: t + this.dwell, a: s, b: s, dir, stop: n, to: n });
          t += this.dwell;
        }
        at = s;
      });
    };
    pass(1);
    pass(-1);
    this.legs = legs;
    this.T = t;
  }
  /* где поезд в момент t: s от начала прохода, направление, скорость, станция */
  at(t, o) {
    t = ((t % this.T) + this.T) % this.T;
    const g = this.legs.find((q) => t < q.t1) || this.legs[this.legs.length - 1],
      T = g.t1 - g.t0,
      u = t - g.t0;
    o.leg = g;
    o.dir = g.dir;
    o.left = T - u;
    o.gone = u;
    if (g.a === g.b) {
      o.s = g.a;
      o.v = 0;
      o.stop = g.stop;
      return o;
    }
    /* трапеция: разгон за r секунд, ровный ход, торможение */
    const d = g.b - g.a,
      r = Math.min(T / 2, this.v / this.a),
      V = d / (T - r);
    o.stop = -1;
    if (u < r) {
      o.v = (V * u) / r;
      o.s = g.a + (V * u * u) / (2 * r);
    } else if (u < T - r) {
      o.v = V;
      o.s = g.a + V * (u - r / 2);
    } else {
      const w = T - u;
      o.v = (V * w) / r;
      o.s = g.b - (V * w * w) / (2 * r);
    }
    return o;
  }
}

/* высота рельсов и платформы, расстояние от оси до пути */
const RAILS = { y: 8, floor: 9, gap: 4.6, price: { city: 5, far: 40 } };

class Rail {
  constructor(app) {
    this.app = app;
    this.t = 200;
    this.q = {};
    this.w = [0, 0, 0, 0];
    this.cars = {};
  }
  /* линии долины: городская над главной улицей и дальняя вдоль шоссе в тоннели */
  static plan(towns) {
    const T = towns[0],
      [c, lo, hi] = T.tram || [6, 0, T.nz],
      x = T.x0 + c * T.bx,
      z0 = T.z0 - lo * T.bz - 60,
      z1 = T.z0 - hi * T.bz + (T.tram ? -T.bz + 60 : 300),
      F = Roads.X + 420,
      name = (u, v) => {
        const j = (T.z0 - v) / T.bz;
        return j < 8 ? 'Южная' : j < 16 ? 'Парковая' : j < 23 ? 'Центр' : j < 32 ? 'Заводская' : 'Северная';
      };
    const S = [70, 0.25, 0.47, 0.72, 0].map((k, i) => {
      const L = z0 - z1;
      /* станция между перекрёстками: лестница не мешает машинам */
      const s = i === 0 ? 70 : i === 4 ? L - 90 : L * k;
      if (!i || i === 4) return s;
      const j = Math.round((T.z0 - (z0 - s)) / T.bz - 0.5) + 0.5;
      return z0 - (T.z0 - j * T.bz);
    });
    return [
      new Line({
        k: 'city',
        len: z0 - z1,
        S,
        v: 19,
        a: 1.1,
        dwell: 16,
        n: 6,
        wag: 3,
        size: 17.5,
        names: S.map((s) => name(x, z0 - s)),
        /* точка пути: u, v на чертеже города и направление */
        uv: (s, d) => [x + d * RAILS.gap, d > 0 ? z0 - s : z1 + s, 0, -d],
        mid: (s) => [x, z0 - s]
      }),
      new Line({
        k: 'far',
        len: 2 * F,
        S: [F - 2482, F + 1540],
        v: 46,
        a: 1.4,
        dwell: 26,
        n: 4,
        wag: 4,
        size: 19.5,
        names: ['Западный вокзал', 'Главный вокзал'],
        uv: (s, d) => [d > 0 ? -F + s : F - s, Roads.Z + d * RAILS.gap, d, 0],
        mid: (s) => [-F + s, Roads.Z]
      })
    ];
  }
  /* эстакада и станции: рисует простыми коробками вместе с городом */
  /* рисунок пути: щебень, шпалы, рельсы */
  static track() {
    if (this.trackM) return this.trackM;
    const c = document.createElement('canvas'),
      W = 128,
      H = 256;
    c.width = W;
    c.height = H;
    const x = c.getContext('2d');
    x.fillStyle = '#6f6a63';
    x.fillRect(0, 0, W, H);
    for (let i = 0; i < 2600; i++) {
      const v = 70 + ((i * 7919) % 90);
      x.fillStyle = `rgb(${v + 14},${v + 8},${v})`;
      x.fillRect((i * 5077) % W, (i * 3571) % H, 2, 2);
    }
    for (let i = 0; i < 8; i++) {
      const y = i * 32 + 9;
      x.fillStyle = '#3f3a36';
      x.fillRect(17, y + 11, 94, 3);
      x.fillStyle = i % 3 ? '#a39c91' : '#968f85';
      x.fillRect(17, y, 94, 12);
    }
    for (const p of [40, 88]) {
      x.fillStyle = '#3b3836';
      x.fillRect(p - 4, 0, 8, H);
      x.fillStyle = '#c9ced2';
      x.fillRect(p - 2, 0, 4, H);
    }
    const T = new THREE.CanvasTexture(c);
    T.colorSpace = THREE.SRGBColorSpace;
    T.wrapT = THREE.RepeatWrapping;
    T.anisotropy = 4;
    return (this.trackM = new THREE.MeshLambertMaterial({ map: T }));
  }
  /* эстакада одной плавной лентой: бетонный жёлоб и путь в нём повторяют изгиб улицы */
  static ribbon(scene, l, far) {
    const y = RAILS.y - 0.05,
      edge = Roads.X + 30,
      from = far ? Math.max(0, l.len / 2 - edge) : 0,
      to = l.len - from,
      n = Math.ceil((to - from) / 12),
      /* сечение жёлоба: x поперёк, y вверх, яркость грани */
      form = [
        [-2.15, 0.5],
        [-2.15, -1.05],
        [2.15, -1.05],
        [2.15, 0.5],
        [1.9, 0.5],
        [1.9, 0],
        [-1.9, 0],
        [-1.9, 0.5]
      ],
      skip = 5;
    for (const side of [-1, 1]) {
      const at = [];
      for (let i = 0; i <= n; i++) {
        const s = from + ((to - from) * i) / n,
          [u, v] = l.mid(s),
          [u2, v2] = l.mid(s + 1),
          d = Bend.way(u, v, u2 - u, v2 - v),
          nx = -d[1],
          nz = d[0],
          p = Bend.at(u + (far ? 0 : side * RAILS.gap), v + (far ? side * RAILS.gap : 0));
        at.push([p[0], p[1], nx, nz, s]);
      }
      for (let a = 0; a < n; a += 144) {
        const b = Math.min(n, a + 144),
          P = [],
          I = [],
          Q = [],
          U = [],
          J = [];
        for (let k = 0; k < form.length; k++) {
          if (k === skip) continue;
          const A = form[k],
            B = form[(k + 1) % form.length],
            s = P.length / 3;
          for (let i = a; i <= b; i++) {
            const [x, z, nx, nz] = at[i];
            P.push(x + nx * A[0], y + A[1], z + nz * A[0], x + nx * B[0], y + B[1], z + nz * B[0]);
            const q = s + (i - a) * 2;
            if (i < b) I.push(q, q + 1, q + 2, q + 1, q + 3, q + 2);
          }
        }
        for (let i = a; i <= b; i++) {
          const [x, z, nx, nz, s] = at[i],
            q = (i - a) * 2;
          Q.push(x - nx * 1.9, y + 0.01, z - nz * 1.9, x + nx * 1.9, y + 0.01, z + nz * 1.9);
          U.push(0, s / 5.2, 1, s / 5.2);
          if (i < b) J.push(q, q + 1, q + 2, q + 1, q + 3, q + 2);
        }
        const make = (P, I, m, uv) => {
          const g = new THREE.BufferGeometry();
          g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
          if (uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
          g.setIndex(I);
          g.computeVertexNormals();
          g.computeBoundingSphere();
          const q = new THREE.Mesh(g, m);
          q.renderOrder = 10;
          scene.add(q);
          return q;
        };
        const w = make(P, I, this.concrete || (this.concrete = new THREE.MeshLambertMaterial({ color: 0xbfc3c4, side: THREE.DoubleSide })));
        scene.add(Paint.cast(w));
        make(Q, J, this.track(), U);
      }
    }
  }
  static draw(towns, scene) {
    const K = Kit,
      L = this.plan(towns),
      C = '#b9bec2',
      D = '#8b9298',
      y = RAILS.y;
    for (const l of L) {
      const far = l.k === 'far',
        step = 32,
        n = Math.floor(l.len / step);
      for (let i = 0; i < n; i++) {
        const [x, z] = l.mid((i + 0.5) * step),
          rot = far ? Math.PI / 2 : 0;
        if (far && Math.abs(x) > Roads.X + 30) continue;
        /* опора и перекладина. Полотно с рельсами лежит на них одной лентой: см. ribbon */
        K.box(x, 0, z, 1.7, y - 2, 1.7, C, 9, 0);
        K.box(x, y - 2.1, z, 12, 1.05, 1.9, C, 9, rot, true);
      }
      this.ribbon(scene, l, far);
      l.S.forEach((s, i) => {
        const [x, z] = l.mid(s - (l.wag * l.size) / 2 + 2),
          len = l.wag * l.size + 14,
          rot = far ? Math.PI / 2 : 0,
          put = (a, h0, b, w, h, d, c, st, ghost) =>
            K.box(x + (far ? -b : a), h0, z + (far ? a : b), w, h, d, c, st, rot, ghost);
        /* островная платформа между путями, навес, скамейки, лестница вниз на тротуар */
        put(0, RAILS.floor - 0.5, 0, 5.7, 0.5, len, '#cdd1d4', 9);
        for (const q of [-2.62, 2.62]) put(q, RAILS.floor, 0, 0.34, 0.02, len, '#f0c419', 9, true);
        put(0, RAILS.floor + 4, 0, 6.4, 0.24, len * 0.8, far ? '#2f4a63' : '#3f7a68', 9, true);
        for (let b = -len * 0.32; b <= len * 0.33; b += len * 0.16) {
          put(0, RAILS.floor, b, 0.32, 4, 0.32, D, 9, true);
          put(0, RAILS.floor + 0.42, b + 3.4, 0.5, 0.1, 2.6, '#8a6242', 9, true);
          put(0, RAILS.floor, b + 3.4, 0.36, 0.42, 1.9, D, 9, true);
        }
        /* стеклянный лифт у тротуара и мостик к платформе */
        const e = len / 2 - 3;
        put(9.4, RAILS.floor - 0.4, e, 13.4, 0.4, 2.4, '#cdd1d4', 9);
        put(15.6, 0, e, 2.6, RAILS.floor + 3.2, 2.6, '#9cc4d8', 2, true);
        put(15.6, RAILS.floor + 3.2, e, 3, 0.3, 3, D, 9, true);
        put(15.6, 0, e - 1.36, 1.5, 2.4, 0.1, '#33404b', 9, true);
      });
      if (far)
        /* порталы в горе */
        for (const s of [-1, 1]) {
          const X = s * (Roads.X + 14);
          K.box(X, y - 1.5, Roads.Z, 34, 9.5, 18, '#7c8288', 9, 0, true);
          K.box(X - s * 17.1, y - 0.4, Roads.Z, 0.3, 6.4, 13, '#0c0f12', 9, 0, true);
        }
    }
  }
  /* места лифтов и платформ в настоящих координатах */
  spots() {
    if (this.at === Region.cur && this.P) return this.P;
    this.at = Region.cur;
    this.L = Rail.plan(this.app.world.towns);
    this.P = [];
    for (const l of this.L) {
      const far = l.k === 'far';
      l.S.forEach((s, i) => {
        const [u, v] = l.mid(s - (l.wag * l.size) / 2 + 2),
          e = (l.wag * l.size + 14) / 2 - 3,
          g = far ? Bend.at(u - e, v + 15.6) : Bend.at(u + 15.6, v + e),
          f = far ? Bend.at(u - e, v + 18.8) : Bend.at(u + 18.8, v + e),
          up = far ? Bend.at(u - e + 4, v) : Bend.at(u, v + e - 4),
          c = Bend.at(u, v);
        this.P.push({ l, i, n: l.names[i], lift: g, foot: f, up, c, r: (l.wag * l.size) / 2 + 9 });
      });
    }
    return this.P;
  }
  near(x, z) {
    let b = null,
      d = 1e9;
    for (const q of this.spots()) {
      const e = Math.hypot(q.c[0] - x, q.c[1] - z);
      if (e < d) {
        d = e;
        b = q;
      }
    }
    return [b, d];
  }
  /* точка и направление на пути в мире */
  pos(l, s, d, o) {
    const [u, v, a, b] = l.uv(s, d);
    return Bend.car(u, v, a, b, o);
  }

  /* ---------- вагоны снаружи ---------- */
  shell(k, head) {
    const id = k + (head || 0);
    if (this.cars[id]) return this.cars[id];
    const far = k === 'far',
      l = (far ? 19.5 : 17.5) - 0.5,
      A = far ? '#f3f5f6' : '#e9edef',
      B = far ? '#17406b' : '#1f8f6a',
      G = '#141b22',
      box = (w, h, d, r) => Paint.soft(w, h, d, r),
      P = [
        [box(2.9, 2.75, l, 0.32), A, 0, 2.35, 0],
        [box(2.95, 0.42, l - 0.1, 0.1), B, 0, 1.25, 0],
        [box(2.94, 0.95, l - 1.4, 0.06), G, 0, 2.62, 0],
        [box(2.2, 0.24, l - 2, 0.08), '#aeb5bb', 0, 3.8, 0],
        [box(2.3, 0.7, 3.2, 0.1), '#2a3036', 0, 0.55, -l * 0.33],
        [box(2.3, 0.7, 3.2, 0.1), '#2a3036', 0, 0.55, l * 0.33]
      ];
    /* двери */
    for (const z of far ? [-l * 0.42, l * 0.42] : [-l * 0.27, l * 0.27])
      for (const s of [-1, 1]) {
        P.push([box(0.06, 2.1, 1.5, 0.03), far ? '#dfe5ea' : '#c8d8d2', s * 1.46, 2.0, z]);
        P.push([box(0.07, 0.95, 0.5, 0.03), G, s * 1.465, 2.5, z - 0.36], [box(0.07, 0.95, 0.5, 0.03), G, s * 1.465, 2.5, z + 0.36]);
      }
    if (head) {
      /* кабина: скруглённый нос, стекло и фары */
      const s = head;
      P.push([box(2.7, 2.3, 1.5, 0.6), A, 0, 2.2, s * (l / 2 + 0.25), s * -0.12, 0, 0]);
      P.push([box(2.3, 1.05, 0.5, 0.2), G, 0, 2.75, s * (l / 2 + 0.82), s * -0.32, 0, 0]);
      P.push([box(2.72, 0.5, 1.5, 0.15), B, 0, 1.2, s * (l / 2 + 0.28)]);
      for (const x of [-0.95, 0.95])
        P.push([box(0.42, 0.16, 0.1, 0.03), s < 0 ? '#fff6d8' : '#ff3b30', x, 1.75, s * (l / 2 + 1.0)]);
    }
    const g = Forge.join(P);
    return (this.cars[id] = g);
  }
  train(k, wag) {
    const G = new THREE.Group();
    G.wag = [];
    for (let i = 0; i < wag; i++) {
      const m = new THREE.Mesh(this.shell(k, i === 0 ? -1 : i === wag - 1 ? 1 : 0), Kit.mat());
      m.renderOrder = 10;
      m.frustumCulled = false;
      G.add(m);
      G.wag.push(m);
    }
    G.k = k;
    this.app.world.scene.add(G);
    return G;
  }
  /* каждый кадр: часы идут, рядом с камерой видны поезда */
  step(dt) {
    if (!this.app.p || !this.app.p.free || !this.app.world.towns) return;
    /* пока герой спит на полке, время в поезде летит быстрее */
    const w = this.app.walk;
    this.t += dt * (this.on && w.sit && w.sit.lie ? 4 : 1);
    this.spots();
    const e = this.app.view.out.position,
      pool = this.pool || (this.pool = []);
    let n = 0;
    for (const l of this.L)
      for (let i = 0; i < l.n; i++) {
        const o = l.at(this.t + (i * l.T) / l.n, this.q),
          p = this.pos(l, o.s, o.dir, this.w),
          d = Math.hypot(p[0] - e.x, p[1] - e.z);
        if (d > 1700 || (this.on && this.me.l === l && this.me.i === i) || o.s < 20 || o.s > l.len - 8) continue;
        let g = pool[n];
        if (!g || g.k !== l.k) {
          const j = pool.findIndex((q, w) => w > n && q.k === l.k);
          if (j > 0) [pool[n], pool[j]] = [pool[j], pool[n]];
          else pool.splice(n, 0, this.train(l.k, l.wag));
          g = pool[n];
        }
        n++;
        g.visible = true;
        if (g.parent !== this.app.world.scene) this.app.world.scene.add(g);
        const s = o.s,
          dir = o.dir;
        for (let j = 0; j < l.wag; j++) {
          const q = this.pos(l, s - (j + 0.5) * l.size, dir, this.w),
            m = g.wag[j];
          m.position.set(q[0], RAILS.y - 0.1, q[1]);
          m.rotation.y = Math.atan2(-q[2], -q[3]);
        }
      }
    for (let i = n; i < pool.length; i++) pool[i].visible = false;
    if (this.on) this.drive(dt);
  }

  /* ---------- станция: что можно нажать ---------- */
  can(w) {
    if ((w.h || 0) > 5) {
      const [q, d] = this.near(w.x, w.z);
      if (!q || d > q.r + 8 || Math.abs(w.h - RAILS.floor) > 1.5) return [];
      const L = [],
        t = this.here(q);
      if (t) L.push(['train', `В поезд, ${RAILS.price[q.l.k]}`]);
      L.push(['down1', 'Лифт вниз']);
      this.spot = q;
      return L;
    }
    for (const q of this.spots())
      if (Math.hypot(q.foot[0] - w.x, q.foot[1] - w.z) < 7) {
        this.spot = q;
        return [['up1', q.l.k === 'far' ? 'На вокзал' : 'К поезду']];
      }
    return [];
  }
  /* какой поезд стоит у платформы с открытыми дверями */
  here(q) {
    let best = null;
    for (let i = 0; i < q.l.n; i++) {
      const o = q.l.at(this.t + (i * q.l.T) / q.l.n, {});
      if (o.stop === q.i && o.left > 2.5 && o.gone > 1) {
        /* два поезда сразу: берём тот, к которому ближе */
        const w = this.app.walk,
          p = this.pos(q.l, o.s - (q.l.wag * q.l.size) / 2, o.dir, [0, 0, 0, 0]),
          a = Math.abs((w.x - p[0]) * p[3] - (w.z - p[1]) * p[2]);
        if (!best || a < best.a) best = { a, l: q.l, i, o };
      }
    }
    return best;
  }
  /* когда придёт следующий: для табло */
  wait(q) {
    let b = [1e9, 0];
    for (let i = 0; i < q.l.n; i++) {
      const t = (((this.t + (i * q.l.T) / q.l.n) % q.l.T) + q.l.T) % q.l.T;
      for (const g of q.l.legs) if (g.stop === q.i) {
        const d = (g.t0 - t + q.l.T) % q.l.T;
        if (d < b[0]) b = [d, g.dir];
      }
    }
    return b;
  }
  act(k, w) {
    const A = this.app,
      q = this.spot;
    if (k === 'up1')
      w.fade(() => {
        w.x = q.up[0];
        w.z = q.up[1];
        w.h = RAILS.floor;
        w.hy = undefined;
        const [t, d] = this.wait(q),
          l = q.l,
          to = l.k === 'far' ? (d > 0 ? 'на восток' : 'на запад') : 'до станции «' + l.names[d > 0 ? l.names.length - 1 : 0] + '»';
        A.radio.say(t > l.T - 20 ? `Поезд ${to} уже стоит` : `Поезд ${to} через ${Math.max(1, Math.round(t))} с`, 4, 0, q.n);
      });
    else if (k === 'down1')
      w.fade(() => {
        w.x = q.foot[0];
        w.z = q.foot[1];
        w.h = 0;
        w.hy = undefined;
      });
    else if (k === 'train') {
      const t = this.here(q),
        c = RAILS.price[q.l.k];
      if (!t) return;
      if (A.purse.d.c < c) {
        A.radio.say(`Билет стоит ${c}. Монеты дают за посадки и работу`, 3, 1, 'Касса');
        return;
      }
      A.purse.d.c -= c;
      A.purse.show();
      A.purse.add('train');
      A.save();
      this.board(t, w);
    }
  }

  /* ---------- поездка ---------- */
  board(t, w) {
    this.me = { l: t.l, i: t.i };
    w.fade(() => {
      const l = t.l,
        A = this.app;
      this.on = true;
      this.room = Wagon.get(l.k, A);
      this.pose = Object.assign(Object.create(A.p), { pitch: 0, bank: 0, shake: 0, v: 0, y: RAILS.floor - 5 + 1.6, real: A.p });
      w.x = 0;
      w.z = 4;
      w.yaw = 0;
      w.pitch = 0;
      w.sit = null;
      w.go('train');
      this.said = -2;
      this.drive(0);
      A.radio.say(l.k === 'far' ? 'Билеты проверены. Вагон-кафе и душ дальше по поезду' : 'Осторожно, двери закрываются', 3.4, 0, l.k === 'far' ? 'Проводница' : 'Поезд');
    });
  }
  state() {
    const m = this.me;
    return m.l.at(this.t + (m.i * m.l.T) / m.l.n, this.mq || (this.mq = {}));
  }
  drive(dt) {
    const A = this.app,
      w = A.walk,
      l = this.me.l,
      o = this.state(),
      P = this.pose,
      z = w.sit ? w.sit.z : w.z,
      q = this.pos(l, o.s - Math.max(0, z), o.dir, this.w);
    P.x = q[0];
    P.z = q[1];
    P.head = Math.atan2(q[2], -q[3]) / RAD;
    P.v = o.v;
    P.shake = Math.min(0.16, o.v * 0.004);
    P.bank = Math.sin(this.t * 1.1) * 0.25 * Math.min(1, o.v / 15);
    /* пока едем, остальные части игры должны знать, где мы на самом деле */
    w.wx = q[0];
    w.wz = q[1];
    this.room.step(dt, o, this);
    const tag = o.stop >= 0 ? o.stop : 100 + o.leg.to;
    if (tag !== this.said) {
      this.said = tag;
      if (o.stop >= 0) {
        A.sound.beep(784, 0.12, 0.05);
        A.sound.beep(587, 0.2, 0.05, 0.14);
        A.radio.say(`Станция «${l.names[o.stop]}»`, 3, 0, 'Поезд');
      } else if (dt) {
        const to = o.leg.to;
        if (to >= 0) A.radio.say(`Следующая станция «${l.names[to]}»`, 3.4, 0, 'Поезд');
        else if (l.k === 'far') {
          const r = Region.cur + o.dir;
          A.radio.say(Region.has(r) ? `Следующая долина: ${REGIONS[r].a}` : 'Поезд дальше не идёт. Возвращаемся', 3.4, 0, 'Проводница');
        } else A.radio.say('Конечная. Поезд поворачивает обратно', 3.4, 0, 'Поезд');
      }
    }
    /* конец линии: дальний поезд уходит в соседнюю долину */
    if (l.k === 'far' && o.s > l.len - 60 && !A.hold && !A.passing) {
      if (Region.has(Region.cur + o.dir)) this.cross(o.dir);
    }
  }
  async cross(dir) {
    const A = this.app,
      w = A.walk,
      i = Region.cur + dir,
      e = $('#over'),
      k = (v) => e.style.setProperty('--k', v);
    A.passing = true;
    w.busy = true;
    k(0);
    e.querySelector('b').textContent = REGIONS[i].a;
    e.querySelector('span').textContent = 'Тоннель';
    e.classList.add('on', 'bore');
    await Ready.rest(600);
    A.hold = true;
    try {
      await A.world.move(i, (v) => {
        k(v * 0.7);
        return Ready.rest(40);
      });
      A.wreck.show();
      A.radar.map = null;
      A.radar.draw();
      this.P = null;
      this.spots();
      /* поезд выходит из тоннеля с другой стороны и едет туда же */
      const l = this.L.find((q) => q.k === 'far'),
        leg = l.legs.find((g) => g.dir === dir);
      this.me = { l, i: 0 };
      this.t = leg.t0 + 9;
      this.said = -2;
      this.drive(0);
      await Ready.draw(A, A.world.scene, A.view.out, 8, 0, 1, '', (v) => k(0.72 + v * 0.28));
    } catch (err) {
      console.error('поезд', err);
    }
    A.hold = false;
    A.last = performance.now();
    e.classList.remove('on', 'bore');
    w.busy = false;
    setTimeout(() => {
      A.passing = false;
    }, 1500);
    A.purse.uniq('cities2', Region.cur);
    A.radio.say(REGIONS[Region.cur].t, 4, 0, REGIONS[Region.cur].n);
  }
  /* выйти на платформу */
  leave() {
    const A = this.app,
      w = A.walk,
      o = this.state(),
      q = this.spots().find((s) => s.l === this.me.l && s.i === o.stop);
    if (!q) return;
    w.fade(() => {
      this.on = false;
      w.sit = null;
      const p = this.pos(this.me.l, o.s - w.z, o.dir, [0, 0, 0, 0]),
        s = RAILS.gap - 0.6;
      /* платформа слева по ходу поезда */
      w.go('out');
      w.x = p[0] + p[3] * s;
      w.z = p[1] - p[2] * s;
      w.h = RAILS.floor;
      w.hy = undefined;
      w.yaw = Math.atan2(-p[2], -p[3]);
      w.pitch = 0.2;
    });
  }
  /* игру закрыли или вышли в меню посреди пути */
  stop() {
    this.on = false;
  }
}
