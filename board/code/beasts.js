/* Board 121.5 — beasts.js: Beasts — модели животных с движениями. Zoo — кто где живёт: дворы, стада у озера, телега, трактор, питомцы в городе.
   Место каждого зверя считается по часам, поэтому жизнь идёт и без игрока. Рисуем только тех, кто рядом */
'use strict';

const Beasts = {
  /* имя: модель, другая краска: было -> стало. spot — пятна, как у молочной коровы */
  K: {
    cow: ['cow'],
    cowh: ['cow', { Main: [0.82, 0.8, 0.75], Main_Light: [0.85, 0.83, 0.78] }, 1],
    cowb: ['cow', { Main: [0.05, 0.035, 0.028], Main_Light: [0.12, 0.09, 0.07] }],
    horse: ['horse'],
    horsew: [
      'horse',
      {
        Main: [0.62, 0.6, 0.56],
        Main_Light: [0.75, 0.73, 0.7],
        Main_Dark: [0.4, 0.39, 0.37],
        Hair: [0.5, 0.48, 0.44]
      }
    ],
    horseb: [
      'horse',
      {
        Main: [0.03, 0.026, 0.024],
        Main_Light: [0.06, 0.05, 0.05],
        Main_Dark: [0.015, 0.014, 0.014],
        Hair: [0.008, 0.008, 0.008]
      }
    ],
    horser: ['horse', { Main: [0.33, 0.13, 0.045], Main_Light: [0.45, 0.22, 0.1], Hair: [0.55, 0.36, 0.17] }],
    donk: ['donk'],
    alp: ['alp', { Main: [0.72, 0.62, 0.48], Main_Light: [0.85, 0.77, 0.64], Main_Dark: [0.5, 0.4, 0.28] }],
    alpb: ['alp'],
    husky: ['husky'],
    shiba: ['shiba'],
    shibab: ['shiba', { Main: [0.03, 0.026, 0.024] }],
    fox: ['fox'],
    deer: ['deer'],
    cat: ['cat', { Grey: [0.2, 0.2, 0.21], White: [0.75, 0.74, 0.72], Pink: [0.7, 0.35, 0.33] }],
    catr: ['cat', { Grey: [0.56, 0.24, 0.07], White: [0.8, 0.66, 0.5], Pink: [0.7, 0.35, 0.33] }]
  },
  step: { cat: 0.46 },
  G: {},
  B: {},
  M: {},
  geo(k) {
    if (this.G[k]) return this.G[k];
    const [a, paint, spot] = this.K[k],
      d = BEASTS[a],
      Y = PeopleBox.bytes,
      p = new Int16Array(Y(d.p)),
      c = new Uint8Array(Y(d.c)),
      j = new Uint8Array(Y(d.j)),
      w = new Uint8Array(Y(d.w)),
      n = c.length,
      P = new Float32Array(n * 3),
      C = new Float32Array(n * 3),
      J = new Float32Array(n * 4),
      W = new Float32Array(n * 4),
      pal = d.k.map(([m, ...v]) => (paint && paint[m]) || (/Eye.*W/.test(m) ? [0.5, 0.5, 0.5] : v));
    for (let i = 0; i < n; i++) {
      for (let q = 0; q < 3; q++) P[i * 3 + q] = p[i * 3 + q] * d.u;
      let v = pal[c[i]];
      if (spot && /^Main/.test(d.k[c[i]][0])) {
        const x = P[i * 3],
          y = P[i * 3 + 1],
          z = P[i * 3 + 2];
        if (Math.sin(x * 5.1 + 1) * Math.sin(y * 4.3 + 2.2) + Math.sin(z * 4.6 + y * 2) * 0.75 > 0.3)
          v = [0.035, 0.03, 0.03];
      }
      C.set(v, i * 3);
      J[i * 4] = j[i * 2];
      J[i * 4 + 1] = j[i * 2 + 1];
      W[i * 4] = w[i] / 255;
      W[i * 4 + 1] = 1 - w[i] / 255;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(P, 3));
    g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n * 3).fill(0.577), 3));
    g.setAttribute('color', new THREE.BufferAttribute(C, 3));
    g.setAttribute('aJ', new THREE.BufferAttribute(J, 4));
    g.setAttribute('aW', new THREE.BufferAttribute(W, 4));
    g.setIndex(new THREE.BufferAttribute(new Uint16Array(Y(d.i)), 1));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.8, 0), 1.6);
    return (this.G[k] = g);
  },
  bones(a, an) {
    const q = a + an;
    if (this.B[q]) return this.B[q];
    const d = BEASTS[a],
      A = d.a[an],
      m = d.m,
      D = new Int16Array(PeopleBox.bytes(A.d)),
      T = new Float32Array(m * A.n * 12),
      M = new THREE.Matrix4(),
      r = new THREE.Quaternion();
    for (let i = 0; i < m * A.n; i++) {
      r.set(D[i * 7] / 32767, D[i * 7 + 1] / 32767, D[i * 7 + 2] / 32767, D[i * 7 + 3] / 32767).normalize();
      const e = M.makeRotationFromQuaternion(r).elements,
        t = i * 12;
      for (let k = 0; k < 3; k++) {
        T[t + k * 4] = e[k];
        T[t + k * 4 + 1] = e[4 + k];
        T[t + k * 4 + 2] = e[8 + k];
        T[t + k * 4 + 3] = D[i * 7 + 4 + k] / 2000;
      }
    }
    const t = new THREE.DataTexture(T, m * 3, A.n, THREE.RGBAFormat, THREE.FloatType);
    t.needsUpdate = true;
    return (this.B[q] = t);
  },
  mat(k, an) {
    const a = this.K[k][0],
      q = a + an;
    if (this.M[q]) return this.M[q];
    const A = BEASTS[a].a[an],
      m = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
    return (this.M[q] = Crew.wear(
      m,
      this.bones(a, an),
      an === 'walk' ? { n: A.n, t: A.t, s: this.step[a] || BEASTS[a].s } : { n: A.n, t: A.t, s: 0, loop: 1 },
      'beast'
    ));
  }
};

class Zoo {
  constructor(world) {
    this.w = world;
    this.scene = world.scene;
    this.T = (Date.now() / 1000) % 100000;
    this.M = {};
    this.H = [];
    this.P = {};
    this.yards();
    this.herds();
    this.props();
    for (const k in Beasts.K) for (const an in BEASTS[Beasts.K[k][0]].a) this.pool(k, an);
    for (const k of ['pig', 'sheep', 'goose', 'hen', 'rooster', 'turtle', 'leash', 'trac', 'trail', 'comb'])
      this.pool(k, '');
  }
  h(a, b) {
    return Kit.hash(a, b);
  }
  /* список одинаковых зверей: имя и движение */
  pool(k, an) {
    const q = k + '_' + an;
    if (this.M[q]) return this.M[q];
    const R = Zoo.solid[k],
      m = R
        ? new THREE.InstancedMesh(R(), Kit.mat(), 60)
        : new THREE.InstancedMesh(Beasts.geo(k), Beasts.mat(k, an), 40);
    m.count = 0;
    m.frustumCulled = false;
    m.renderOrder = 10;
    if (R) (m.setColorAt(0, new THREE.Color(1, 1, 1)), m.instanceColor.array.fill(1));
    this.scene.add(m);
    if (this.w.made && !this.w.made.includes(m)) this.w.made.push(m);
    return (this.M[q] = m);
  }
  put(k, an, x, y, z, sx, cz, s, roll) {
    const m = this.pool(k, an),
      i = m.count;
    if (i >= m.instanceMatrix.count) return;
    m.count++;
    if (this.hill) y += Alps.at(x, z);
    const A = m.instanceMatrix.array,
      o = i * 16,
      l = s || 1,
      r = roll || 0;
    A[o] = cz * l;
    A[o + 1] = r * l;
    A[o + 2] = -sx * l;
    A[o + 3] = 0;
    A[o + 4] = -cz * r * l;
    A[o + 5] = l;
    A[o + 6] = sx * r * l;
    A[o + 7] = 0;
    A[o + 8] = sx * l;
    A[o + 9] = 0;
    A[o + 10] = cz * l;
    A[o + 11] = 0;
    A[o + 12] = x;
    A[o + 13] = y;
    A[o + 14] = z;
    A[o + 15] = 1;
  }
  add(x, z, r, f) {
    this.H.push({ x, z, r, f });
  }
  /* пасутся: постоял, поел, прошёл немного дальше */
  graze(L, x, z, R, id, v) {
    this.add(x, z, R, (T, p, eco) => {
      L.forEach((k, i) => {
        if (eco > 1.9 && i % 2) return;
        const P = 34 + this.h(i, id) * 26,
          u = T / P + this.h(id, i + 3) * 9,
          n = Math.floor(u),
          f = (u - n) * P,
          at = (q) => {
            const a = i * 2.4 + this.h(id + 5, i) * 2 + Math.sin(q * 0.9 + i) * 0.35,
              r = R * (0.22 + 0.78 * Math.sqrt(this.h(i + 9, id))) + Math.sin(q * 1.7 + i * 3) * 5;
            return [x + Math.cos(a) * r, z + Math.sin(a) * r];
          },
          A = at(n),
          B = at(n + 1),
          dx = B[0] - A[0],
          dz = B[1] - A[1],
          l = Math.hypot(dx, dz) || 1,
          w = l / (v || 0.95);
        if (f < w) this.go(k, A[0] + (dx * f) / w, A[1] + (dz * f) / w, dx / l, dz / l, 1, T, i);
        else this.rest(k, B[0], B[1], dx / l, dz / l, T, i, (n + i) % 3);
      });
    });
  }
  /* идёт */
  go(k, x, z, sx, cz, s, T, i) {
    if (Zoo.solid[k])
      this.put(k, '', x, Math.abs(Math.sin(T * 7 + i)) * 0.03, z, sx, cz, s, Math.sin(T * 7 + i) * 0.07);
    else this.put(k, 'walk', x, 0, z, sx, cz, s);
  }
  /* стоит: ест или смотрит по сторонам */
  rest(k, x, z, sx, cz, T, i, m) {
    if (Zoo.solid[k]) {
      const a = Math.sin(T * 0.7 + i * 2) > 0.3 ? 0.05 * Math.sin(T * 9 + i) : 0;
      this.put(k, '', x, 0, z, sx, cz, 1, a * 0.5);
    } else this.put(k, m && BEASTS[Beasts.K[k][0]].a.eat ? 'eat' : 'idle', x, 0, z, sx, cz, 1);
  }
  /* гуськом: первый ведёт, остальные за ним */
  file(L, x, z, R, id) {
    const at = (q) => {
      const a = q * 0.045 + id,
        r = R * (0.75 + 0.25 * Math.sin(q * 0.021 + id * 2));
      return [x + Math.cos(a) * r, z + Math.sin(a * 1.3) * r * 0.7];
    };
    this.add(x, z, R, (T) =>
      L.forEach((k, i) => {
        const q = ((T * 0.55) / (R * 0.045)) * 1 - (i * 0.75) / (R * 0.045),
          A = at(q),
          B = at(q + 0.3),
          dx = B[0] - A[0],
          dz = B[1] - A[1],
          l = Math.hypot(dx, dz) || 1;
        this.go(k, A[0], A[1], dx / l, dz / l, 1, T, i);
      })
    );
  }
  /* путь с двумя прямыми и двумя разворотами */
  track(x, z, L, r, s) {
    const a = Math.PI * r,
      all = 2 * L + 2 * a;
    s = ((s % all) + all) % all;
    if (s < L) return [x + r, z - L / 2 + s, 0, 1];
    s -= L;
    if (s < a) {
      const q = s / r;
      return [x + Math.cos(q) * r, z + L / 2 + Math.sin(q) * r, -Math.sin(q), Math.cos(q)];
    }
    s -= a;
    if (s < L) return [x - r, z + L / 2 - s, 0, -1];
    s -= L;
    const q = Math.PI + s / r;
    return [x + Math.cos(q) * r, z - L / 2 + Math.sin(q) * r, -Math.sin(q), Math.cos(q)];
  }
  yards() {
    for (const T of this.w.towns)
      if (T.pens)
        T.pens.forEach(([x, z, r], i) =>
          this.graze(
            [
              ['horse', 'horsew'],
              ['shiba', 'husky', 'shibab'],
              ['cow', 'cowb'],
              ['sheep', 'sheep', 'sheep'],
              ['goose', 'goose', 'goose', 'goose'],
              ['pig', 'pig'],
              ['horseb', 'horser'],
              ['cat', 'cat', 'cat']
            ][i % 8],
            x,
            z,
            r,
            i + 700,
            0.7
          )
        );
    const Y = this.w.villages.yards,
      D = (this.D = {
        kennel: [],
        hay: [],
        well: [],
        wood: [],
        fence: [],
        bed: [],
        coop: [],
        silo: [],
        mill: [],
        trac: [],
        trail: [],
        green: [],
        line: [],
        hive: [],
        trough: []
      }),
      E = Math.PI / 2;
    Y.forEach(([x, z, a], i) => {
      const r = this.h(i, 17),
        X = x + a * 13;
      D.fence.push(
        [X - a * 1, 0, z - 13, E],
        [X + a * 11, 0, z - 13, E],
        [X + a * 17, 0, z - 7, 0],
        [X + a * 17, 0, z + 5, 0]
      );
      if (r < 0.62) {
        const dx = x - a * 7,
          dz = z + 8;
        D.kennel.push([dx, 0, dz, a > 0 ? E : -E]);
        this.graze([['husky', 'shiba', 'shibab'][i % 3]], dx - a * 3, dz, 3, i + 40, 0.9);
      }
      if (r > 0.5) {
        D.coop.push([X + a * 5, 0, z + 2, a > 0 ? -E : E]);
        this.graze(['hen', 'hen', 'rooster', 'hen', 'hen'], X + a * 9, z - 4, 5, i + 90, 0.5);
      } else if (r < 0.2) {
        D.trough.push([X + a * 6, 0, z - 8, 0]);
        this.graze([['cowh', 'cow', 'cowb'][i % 3], 'pig'], X + a * 8, z - 4, 5, i + 90, 0.7);
      } else if (r < 0.34) this.graze(['pig', 'pig', 'pig'], X + a * 8, z - 4, 5, i + 90, 0.5);
      else this.graze(['sheep', 'sheep', 'goose', 'goose'], X + a * 8, z - 4, 5, i + 90, 0.5);
      if (i % 2) D.hay.push([X + a * 13, 0, z + 9, r * 6]);
      if (i % 3 === 0) D.wood.push([x + a * 9, 0, z + 8, 0]);
      if (i % 4 === 1) D.bed.push([X + a * 6, 0, z + 9, 0]);
      if (i % 9 === 4) D.well.push([X + a * 2, 0, z - 9, 0]);
      if (i % 11 === 3) D.trac.push([x - a * 8, 0, z - 9, 0.4]);
      if (i % 13 === 6) D.trail.push([x - a * 8, 0, z - 9, 0.5]);
      if (i % 6 === 3) D.green.push([X + a * 7, 0, z + 8, 0]);
      if (i % 4 === 2) D.line.push([x - a * 5, 0, z - 9, E]);
      if (i % 10 === 5) D.hive.push([X + a * 14, 0, z + 5, 0]);
      if (i % 5 === 2) this.graze(['cat'], x - a * 7, z - 6, 3, i + 200, 0.6);
    });
    Home.beasts(this);
  }
  herds() {
    const w = this.w,
      free = (x, z, m) => !w.busy(x, z, m) && !Lake.wet(x, z, m) && Alps.at(x, z) <= 0,
      C = ['cowh', 'cow', 'cowh', 'cowb', 'cow', 'cowh', 'cowh', 'cow', 'cowb'],
      S = ['horse', 'horser', 'horseb', 'horsew', 'horse', 'horser', 'horse', 'horseb', 'horser'];
    /* посёлки: стадо за околицей, гуси у дороги, телега по улице, трактор в поле */
    VILLAGES.forEach(([x, z], v) => {
      const s = Math.sign(x),
        side = [s, -s].find((q) => free(x + q * 215, z + 30, 30));
      if (side) {
        this.graze(
          v % 3 === 2
            ? ['sheep', 'sheep', 'sheep', 'sheep', 'sheep', 'sheep', 'sheep', 'donk', 'sheep', 'sheep']
            : C.slice(0, 7),
          x + side * 200,
          z + 40,
          22,
          v * 7
        );
        this.tractor(x + side * 225, z - 90, 90, 16, v);
        this.D.silo.push([x + side * 128, 0, z - 40, 0]);
      }
      if (v % 2) this.D.mill.push([x - s * 126, 0, z + 120, s > 0 ? 0.6 : -0.6]);
      this.file(['goose', 'goose', 'goose', 'goose', 'goose', 'goose'], x + 10, z + 60, 16, v + 3);
      Village.haul(this, x, z, v);
      Village.rider(this, x, z, v % 2 ? 'donk' : 'horse', v % 2 ? 'jock2' : 'jock', v % 2 ? 1.1 : 1.6, v + 1);
      Village.lead(this, x, z, v % 2 ? 'horser' : 'donk', v % 2 ? 'lead' : 'lead2', v + 5);
      if (side) {
        Village.guard(this, x + side * 200, z + 40, 24, v + 1);
        Village.reap(this, x + side * 190, z + 130, v);
      }
    });
    /* берег озера: лошади и коровы */
    [
      [2.15, S],
      [2.8, C],
      [3.5, S],
      [4.15, C],
      [1.25, C],
      [5.1, S]
    ].forEach(([a, L], i) => {
      for (let m = 45; m < 130; m += 20) {
        const [x, z] = Lake.edge(a, m);
        if (!free(x, z, 22)) continue;
        this.graze(L, x, z, 14, i * 11 + 60);
        Village.guard(this, x, z, 17, i + 11);
        this.file(['goose', 'goose', 'goose', 'goose', 'goose'], ...Lake.edge(a + 0.05, 12), 7, i);
        return;
      }
    });
    /* ферма, лес и поля между посёлками */
    this.graze(['cowh', 'cowh', 'cowb', 'cow', 'cowh', 'cow'], -390, 660, 24, 301);
    this.graze(['alp', 'alp', 'alpb', 'donk'], -390, 400, 14, 302);
    for (const [i, x, z] of [
      [0, 1180, 5600],
      [1, -1240, 6100],
      [2, 1050, 8800],
      [3, -1150, 3900]
    ])
      if (free(x, z, 10))
        this.graze(i % 2 ? ['deer', 'deer', 'deer', 'deer', 'deer'] : S.slice(0, 6), x, z, 30, 320 + i);
  }
  man(k, n) {
    const m = Crew.mesh(k, n);
    this.scene.add(m);
    if (this.w.made) this.w.made.push(m);
    return m;
  }
  tractor(x, z, L, r, v) {
    this.add(x, z, L, (T) => {
      const q = this.track(x, z, L, r, T * 2.6 + v * 90);
      this.put('trac', '', q[0], Math.sin(T * 9) * 0.02, q[1], q[2], q[3]);
    });
  }
  /* питомец на поводке: хозяин в точке x, z идёт в сторону sx, cz */
  pet(i, x, z, sx, cz, T) {
    const L = Zoo.pets,
      [k, s, hold] = L[Math.floor(this.h(i, 71) * L.length)],
      a = 0.75,
      b = 0.75 + Math.sin(T * 0.6 + i) * 0.35,
      X = x + cz * a + sx * b,
      Z = z - sx * a + cz * b;
    this.go(k, X, Z, sx, cz, s, T, i);
    if (!hold) return;
    const m = this.pool('leash', ''),
      n = m.count;
    if (n >= m.instanceMatrix.count) return;
    m.count++;
    const hx = x + cz * 0.3 + sx * 0.12,
      hz = z - sx * 0.3 + cz * 0.12,
      dx = X + sx * hold[1] - hx,
      dy = hold[0] - 0.86,
      dz = Z + cz * hold[1] - hz,
      l = Math.hypot(dx, dy, dz),
      A = m.instanceMatrix.array,
      o = n * 16,
      u = Math.hypot(dx, dz) || 1;
    A[o] = dz / u;
    A[o + 1] = 0;
    A[o + 2] = -dx / u;
    A[o + 3] = 0;
    A[o + 4] = (-dx * dy) / (u * l);
    A[o + 5] = u / l;
    A[o + 6] = (-dz * dy) / (u * l);
    A[o + 7] = 0;
    A[o + 8] = dx;
    A[o + 9] = dy;
    A[o + 10] = dz;
    A[o + 11] = 0;
    A[o + 12] = hx;
    A[o + 13] = 0.86;
    A[o + 14] = hz;
    A[o + 15] = 1;
  }
  props() {
    for (const k in this.D) {
      const L = this.D[k];
      if (!L.length) continue;
      const m = Kit.put(
        Zoo.solid[k](),
        L.map((q) => (k === 'silo' || k === 'mill' ? q : k === 'trac' ? [q[0], 0, q[2], q[3] + Math.PI] : q))
      );
      this.scene.add(m);
    }
  }
  begin(dt) {
    this.T += dt;
    for (const k in this.M) this.M[k].count = 0;
    Village.begin(this);
  }
  step(dt, p) {
    if (this.also) {
      this.also();
      this.also = null;
    }
    {
      const e = 1 + Kit.eco,
        D = 520 / (0.7 + 0.3 * e);
      for (const q of this.H)
        if (p.y - (q.up || 0) < 380 && Math.abs(q.x - p.x) + Math.abs(q.z - p.z) < D + q.r) {
          this.hill = q.up;
          q.f(this.T, p, e);
        }
      this.hill = 0;
    }
    for (const k in this.M) {
      const m = this.M[k];
      m.visible = m.count > 0;
      if (m.visible) m.instanceMatrix.needsUpdate = true;
    }
    Village.end(this);
  }
}
/* в городе только домашние: собаки и кошки. Кого водят гулять: зверь, размер, высота ошейника и вынос вперёд. Без поводка — идёт рядом сам */
Zoo.pets = [
  ['husky', 1, [0.52, 0.28]],
  ['shiba', 1, [0.36, 0.2]],
  ['shibab', 1, [0.36, 0.2]],
  ['shiba', 0.8, [0.29, 0.16]],
  ['husky', 1.05, [0.54, 0.3]],
  ['cat', 1, [0.24, 0.16]],
  ['catr', 1, [0.24, 0.16]],
  ['catr', 0.95, [0.24, 0.16]],
  ['shibab', 0.8, [0.29, 0.16]],
  ['husky', 0.9, [0.47, 0.25]]
];
Zoo.solid = (() => {
  const G = {},
    once = (k, f) => () => G[k] || (G[k] = f()),
    S = (w, h, d, r) => Paint.soft(w, h, d, r === undefined ? 0.03 : r),
    ball = (r) => new THREE.IcosahedronGeometry(r, 1),
    cone = (r, h, n) => new THREE.ConeGeometry(r, h, n || 6),
    cyl = (a, b, h, n) => new THREE.CylinderGeometry(a, b, h, n || 8),
    W = '#8a6544',
    D = '#5f4330',
    L = '#a9835a';
  const bird = (w, body, neck, head, tail, comb) => {
    const E = [
      [ball(1), body, 0, w.y, 0, -0.18, 0, 0, w.b * 0.62, w.b * 0.62, w.b],
      [cyl(w.n * 0.8, w.n * 1.3, w.h, 6), neck, 0, w.y + w.h * 0.45, w.b * 0.78, 0.28],
      [ball(w.n * 1.35), head, 0, w.y + w.h * 0.95, w.b * 0.95],
      [cone(w.n * 0.7, w.n * 2.4, 5), '#e8871e', 0, w.y + w.h * 0.93, w.b * 0.95 + w.n * 2.1, Math.PI / 2],
      [cone(w.b * 0.42, w.b * 0.9, 5), tail, 0, w.y + w.b * 0.34, -w.b * 0.98, -1.05]
    ];
    for (const s of [-1, 1])
      E.push(
        [cyl(0.012, 0.012, w.y, 4), '#e8871e', s * w.b * 0.28, w.y / 2, 0],
        [S(0.07, 0.015, 0.1, 0.005), '#e8871e', s * w.b * 0.28, 0.01, 0.03],
        [ball(1), tail, s * w.b * 0.55, w.y + 0.02, -w.b * 0.12, 0, 0, 0, w.b * 0.16, w.b * 0.4, w.b * 0.72],
        [ball(w.n * 0.28), '#111111', s * w.n * 1.0, w.y + w.h * 1.0, w.b * 0.95 + w.n * 0.7]
      );
    if (comb)
      E.push(
        [S(0.02, 0.07 * comb, 0.1, 0.008), '#c4241c', 0, w.y + w.h * 0.95 + w.n * 1.6, w.b * 0.95],
        [S(0.02, 0.06, 0.03, 0.008), '#c4241c', 0, w.y + w.h * 0.95 - w.n * 1.6, w.b * 0.95 + w.n]
      );
    return Forge.join(E);
  };
  const tyre = (x, z) => [
    [cyl(0.42, 0.42, 0.26, 14), '#15181a', x, 0.42, z, 0, 0, Math.PI / 2],
    [cyl(0.2, 0.2, 0.28, 10), '#c9b05a', x, 0.42, z, 0, 0, Math.PI / 2]
  ];
  const O = {
    goose: () => bird({ y: 0.4, b: 0.3, n: 0.045, h: 0.44 }, '#f3f1ea', '#f7f5ef', '#f7f5ef', '#dcd8cd'),
    hen: () => bird({ y: 0.23, b: 0.19, n: 0.045, h: 0.17 }, '#a8602c', '#b9743a', '#b9743a', '#6e3a1c', 0.6),
    rooster: () =>
      bird({ y: 0.29, b: 0.21, n: 0.05, h: 0.24 }, '#8c2f1a', '#d08a2a', '#d08a2a', '#143c2e', 1.3),
    turtle: () => {
      const E = [
        [ball(1), '#6d6b36', 0, 0.13, 0, 0, 0, 0, 0.17, 0.12, 0.21],
        [ball(1), '#a39a58', 0, 0.07, 0, 0, 0, 0, 0.18, 0.05, 0.22],
        [ball(0.05), '#8d9a4c', 0, 0.13, 0.26]
      ];
      for (const a of [-1, 1])
        for (const b of [-1, 1]) E.push([ball(0.045), '#8d9a4c', a * 0.14, 0.045, b * 0.13]);
      return Forge.join(E);
    },
    leash: () => {
      const g = S(0.018, 0.018, 1, 0.002);
      g.translate(0, 0, 0.5);
      return Forge.join([[g, '#c4342c', 0, 0, 0]]);
    },
    pig: () => Forge.model('pig'),
    sheep: () => Forge.model('sheep'),
    trac: () => {
      const g = Forge.model('trac').clone();
      g.rotateY(Math.PI);
      return g;
    },
    coop: () => Forge.model('coop'),
    silo: () => Forge.model('silo'),
    mill: () => Forge.model('mill'),
    kennel: () =>
      Forge.join([
        [S(0.95, 0.75, 1.1), W, 0, 0.42, 0],
        [S(0.42, 0.52, 0.06, 0.02), '#1c1511', 0, 0.34, 0.54],
        [S(0.72, 0.06, 1.3), '#9b3b2c', -0.27, 0.95, 0, 0, 0, 0.62],
        [S(0.72, 0.06, 1.3), '#9b3b2c', 0.27, 0.95, 0, 0, 0, -0.62],
        [cyl(0.14, 0.11, 0.09, 10), '#9aa3aa', 0.75, 0.05, 0.75]
      ]),
    hay: () =>
      Forge.join([
        [ball(1), '#c9a24a', 0, 0.75, 0, 0, 0, 0, 1.55, 1.35, 1.55],
        [cone(1.1, 1.3, 9), '#d6b35c', 0, 1.95, 0],
        [cyl(0.04, 0.05, 1, 5), D, 0, 2.8, 0],
        [cyl(0.03, 0.03, 1.8, 5), L, 1.6, 0.9, 0.4, 0, 0, 0.35]
      ]),
    well: () => {
      const E = [
        [cyl(0.75, 0.8, 0.8, 10), '#8f9291', 0, 0.4, 0],
        [cyl(0.6, 0.6, 0.02, 10), '#17242c', 0, 0.81, 0],
        [cyl(0.09, 0.09, 1.7, 7), L, 0, 1.45, 0, 0, 0, Math.PI / 2],
        [cyl(0.13, 0.1, 0.24, 8), '#7d8890', 0.3, 0.95, 0],
        [cyl(0.01, 0.01, 0.4, 4), '#cfc3a6', 0.3, 1.25, 0]
      ];
      for (const s of [-1, 1])
        E.push(
          [S(0.12, 2.1, 0.12), D, s * 0.85, 1.05, 0],
          [S(2.3, 0.06, 0.95), '#7a3b2a', 0, 2.2, s * 0.36, s * 0.6]
        );
      return Forge.join(E);
    },
    wood: () => {
      const E = [];
      for (let r = 0; r < 4; r++)
        for (let i = 0; i < 7 - (r % 2); i++)
          E.push([
            cyl(0.13, 0.13, 0.8, 7),
            r % 2 ? L : W,
            0,
            0.14 + r * 0.23,
            (i - 3 + (r % 2) * 0.5) * 0.28,
            0,
            0,
            Math.PI / 2
          ]);
      return Forge.join(E);
    },
    fence: () => {
      const E = [
        [S(12, 0.1, 0.04, 0.01), L, 0, 0.45, 0.05],
        [S(12, 0.1, 0.04, 0.01), L, 0, 0.9, 0.05]
      ];
      for (let i = 0; i < 17; i++)
        E.push([
          new THREE.BoxGeometry(0.16, 1.15 + (i % 3) * 0.04, 0.03),
          i % 4 ? W : L,
          -5.8 + i * 0.725,
          0.6,
          0
        ]);
      return Forge.join(E);
    },
    bed: () => {
      const E = [];
      for (let r = 0; r < 4; r++) {
        E.push([S(6, 0.14, 0.7, 0.06), '#5a4130', 0, 0.06, r * 1.1 - 1.6]);
        for (let i = 0; i < 8; i++)
          E.push([
            new THREE.IcosahedronGeometry(0.2 + (r % 2) * 0.06, 0),
            ['#4f8a35', '#7aa83c', '#3f7a3a', '#9c3f2c'][r],
            i * 0.72 - 2.5,
            0.24,
            r * 1.1 - 1.6
          ]);
      }
      return Forge.join(E);
    },
    trough: () =>
      Forge.join([
        [S(2.2, 0.1, 0.6), W, 0, 0.35, 0],
        [S(2.2, 0.3, 0.07), L, 0, 0.52, 0.3],
        [S(2.2, 0.3, 0.07), L, 0, 0.52, -0.3],
        [S(2.0, 0.05, 0.5, 0.01), '#5f93ad', 0, 0.58, 0],
        [S(0.12, 0.35, 0.5), D, -0.9, 0.17, 0],
        [S(0.12, 0.35, 0.5), D, 0.9, 0.17, 0]
      ]),
    /* теплица */
    green: () => {
      const E = [[S(3, 0.2, 5, 0.02), W, 0, 0.1, 0]];
      for (let i = 0; i < 6; i++) E.push([new THREE.TorusGeometry(1.45, 0.035, 4, 10, Math.PI), '#e9eef0', 0, 0.2, i - 2.5]);
      E.push([new THREE.CylinderGeometry(1.42, 1.42, 4.9, 12, 1, true, -Math.PI / 2, Math.PI), '#c4e0e2', 0, 0.2, 0, Math.PI / 2]);
      E.push([new THREE.CircleGeometry(1.42, 12, 0, Math.PI), '#b4d4d8', 0, 0.2, 2.46]);
      E.push([new THREE.CircleGeometry(1.42, 12, 0, Math.PI), '#b4d4d8', 0, 0.2, -2.46, 0, Math.PI]);
      E.push([S(0.8, 1.25, 0.05, 0.01), '#8fb4ba', 0, 0.8, 2.49]);
      return Forge.join(E);
    },
    /* бельё на верёвке */
    line: () => {
      const E = [
        [cyl(0.05, 0.06, 2, 6), D, -2.2, 1, 0],
        [cyl(0.05, 0.06, 2, 6), D, 2.2, 1, 0],
        [S(4.4, 0.015, 0.015, 0.002), '#e8e6df', 0, 1.9, 0]
      ];
      ['#f4f3ee', '#c4453d', '#4f7ea8', '#f0d9a0', '#f4f3ee', '#7fa36a'].forEach((c, i) =>
        E.push([S(0.5, 0.55 + (i % 3) * 0.16, 0.025, 0.008), c, i * 0.66 - 1.65, 1.6 - (i % 3) * 0.08, 0])
      );
      return Forge.join(E);
    },
    /* ульи */
    hive: () => {
      const E = [];
      ['#e0b23a', '#5f94b4', '#e8e2d2'].forEach((c, i) =>
        E.push(
          [S(0.55, 0.6, 0.55, 0.02), c, i * 1.1 - 1.1, 0.5, 0],
          [S(0.68, 0.07, 0.68, 0.02), '#8c959b', i * 1.1 - 1.1, 0.84, 0],
          [S(0.3, 0.04, 0.05, 0.01), D, i * 1.1 - 1.1, 0.3, 0.28],
          [S(0.5, 0.2, 0.5, 0.01), W, i * 1.1 - 1.1, 0.1, 0]
        )
      );
      return Forge.join(E);
    },
    /* комбайн: жатка впереди, кабина, бункер */
    comb: () => {
      const E = [
        [S(2.3, 1.7, 4.6, 0.18), '#d8a01e', 0, 1.75, -0.7],
        [S(2.1, 0.5, 2.6, 0.1), '#b98312', 0, 2.75, -1.3],
        [S(1.7, 1.35, 1.35, 0.12), '#0d141a', 0, 2.75, 1.05],
        [S(1.85, 0.12, 1.5, 0.05), '#d8a01e', 0, 3.48, 1.05],
        [S(1, 0.5, 1.6, 0.06), '#b98312', 0, 0.95, 2.2, -0.35],
        [S(4.4, 0.65, 0.85, 0.08), '#a8322a', 0, 0.55, 3.2],
        [cyl(0.42, 0.42, 4.2, 8), '#d9c06a', 0, 0.95, 3.6, 0, 0, Math.PI / 2],
        [cyl(0.08, 0.08, 0.9, 6), '#2a2e31', 0.7, 3.3, -1.4]
      ];
      for (const s of [-1, 1]) {
        E.push([cyl(0.85, 0.85, 0.55, 16), '#15181a', s * 1.25, 0.86, 1.1, 0, 0, Math.PI / 2]);
        E.push([cyl(0.4, 0.4, 0.57, 10), '#d9c06a', s * 1.26, 0.86, 1.1, 0, 0, Math.PI / 2]);
        E.push([cyl(0.5, 0.5, 0.4, 12), '#15181a', s * 0.95, 0.5, -2.4, 0, 0, Math.PI / 2]);
      }
      return Forge.join(E);
    },
    /* прицеп с сеном */
    trail: () => {
      const E = [
        [S(1.5, 0.09, 2.9), W, 0, 0.72, 0],
        [S(1.5, 0.3, 0.06), L, 0, 0.92, -1.42],
        [S(1.4, 0.1, 0.42), D, 0, 1.02, 0.62],
        [ball(1), '#d0ab52', 0, 0.98, -0.5, 0, 0, 0, 0.66, 0.42, 0.85],
        ...tyre(0.86, 0.95),
        ...tyre(-0.86, 0.95),
        ...tyre(0.86, -0.9),
        ...tyre(-0.86, -0.9),
        [S(1.8, 0.09, 0.09), D, 0, 0.46, 0.95],
        [S(1.8, 0.09, 0.09), D, 0, 0.54, -0.9]
      ];
      for (const s of [-1, 1])
        E.push(
          [S(0.06, 0.34, 2.9), L, s * 0.76, 0.93, 0]
        );
      E.push([S(0.09, 0.09, 1.8, 0.02), '#3a4045', 0, 0.6, 2.2]);
      return Forge.join(E);
    }
  };
  for (const k in O) O[k] = once(k, O[k]);
  return O;
})();
