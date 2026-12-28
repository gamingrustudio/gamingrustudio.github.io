/* Board 121.5 — sea.js: Sea — местности с морем. Острова: город режут широкие проливы, между островами мосты.
   Берег считаем один раз на сетке: в каждой точке хранится, сколько метров до воды. По этой сетке живут вода, пляжи, карта и плавание */
'use strict';

const Sea = {
  on: false,
  /* сетка расстояний: шаг и границы */
  S: 40,
  X0: -7400,
  Z0: -9600,
  NX: 371,
  NZ: 557,
  /* какая местность у долины */
  kind(i) {
    return REGIONS[i === undefined ? Region.cur : i].land || '';
  },

  /* ---------- какие кварталы стоят на суше ---------- */
  rule(T, r, k) {
    const land = this.kind(r);
    if (!land) return;
    if (land !== 'isle') return this.form(T, r, k, land);
    const was = T.has || ((i, j) => i >= 0 && j >= 0 && i < T.nx && j < T.nz),
      M = this.plan(T, r, k, land);
    T.isle = M;
    T.has = (i, j) => was(i, j) && !M.wet.has(i + '_' + j);
    /* большая улица идёт через пролив мостом, маленькая кончается на набережной */
    T.span = (up, i, j) => {
      const s = up ? i : j,
        t = up ? j : i,
        cols = up ? M.C : M.R,
        rows = up ? M.R : M.C;
      if (up ? i % 4 !== 2 : j % 6 !== 3) return false;
      if (cols.has(s) && cols.has(s - 1)) return false;
      if (rows.has(t)) {
        /* мост нужен, только если на обоих берегах есть земля */
        const a = rows.has(t - 1) ? t - 1 : t,
          dry = (q) => (up ? T.has(i, q) || T.has(i - 1, q) : T.has(q, j) || T.has(q, j - 1));
        return dry(a - 1) && dry(a + 2);
      }
      return (up && k < 2 && j < 3) || (!up && k === 0 && i < 3) || (!up && k === 1 && i > T.nx - 4);
    };
  },
  /* ---------- силуэт города: у каждой долины свой ---------- */
  /* X — метры от левого края города, Y — метры от южного */
  forms: {
    /* пустыня: круглый город с пустым кольцом, рядом золотой круг, на западе три оазиса */
    sand: {
      0: {
        core: [1500, 2700],
        lux: [2300, 4750],
        in: (X, Y) => {
          const a = X - 1500,
            b = Y - 2700,
            d = Math.hypot(a, b);
          return (d < 1440 && !(d > 850 && d < 1040 && Math.abs(a) > 160 && Math.abs(b) > 150)) || Math.hypot(X - 2300, Y - 4750) < 470;
        }
      },
      1: {
        core: [2150, 3900],
        in: (X, Y) => Math.hypot(X - 2150, Y - 3900) < 820 || Math.hypot(X - 800, Y - 2500) < 560 || Math.hypot(X - 2350, Y - 1150) < 660
      },
      low: { core: [1400, 520], in: (X, Y) => Math.hypot(X - 1400, (Y - 520) * 1.2) < 520 },
      bay: { core: [1000, 1100], in: (X, Y) => Math.hypot(X - 1000, Y - 1100) < 720 },
      air: {}
    },
    /* горы: два треугольника остриём в разные стороны и три маленьких */
    snow: {
      0: { core: [760, 1500], lux: [560, 3300], in: (X, Y) => X / 2980 + Y / 5350 < 1 },
      1: { core: [2450, 3900], in: (X, Y) => (3124 - X) / 3000 < Y / 5120 },
      low: { core: [1400, 400], in: (X, Y) => Math.abs(X - 1420) / 1300 + Y / 1024 < 1 },
      green: { core: [2100, 700], in: (X, Y) => (2698 - X) / 2500 + Y / 2560 < 1 },
      tech: { core: [600, 500], in: (X, Y) => X / 2700 + Y / 1664 < 1 },
      air: {}
    },
    /* море: полумесяц вокруг залива, напротив половина эллипса, вдоль берега узкая полоса */
    coast: {
      0: { core: [900, 2500], lux: [1750, 3600], in: (X, Y) => Math.hypot(X / 2750, (Y - 2690) / 2640) < 1 },
      1: {
        core: [2250, 3300],
        in: (X, Y) => {
          const d = Math.hypot(X - 502, Y - 2400);
          return d > 1640 && d < 2620;
        }
      },
      low: { core: [1900, 500], in: (X, Y) => Y > 380 + 260 * Math.sin(X / 420) - 200 && Y < 560 + 260 * Math.sin(X / 420) + 200 },
      bay: { core: [500, 1500], in: (X, Y) => X < 620 + 260 * Math.sin(Y / 380) },
      tech: { core: [1500, 300], in: (X, Y) => Math.hypot((X - 1500) / 1350, Y / 1300) < 1 },
      air: {}
    }
  },
  form(T, r, k, land) {
    const F = this.forms[land][T.q || (k > 1 ? 'low' : k)];
    if (!F) {
      T.gone = true;
      return;
    }
    if (!F.in) return;
    const id = 'f' + r + '_' + k + '_' + T.x0,
      save = this.saved || (this.saved = {}),
      bx = 142,
      bz = 128,
      { nx, nz } = T,
      was = T.has || ((i, j) => i >= 0 && j >= 0 && i < nx && j < nz);
    if (!save[id]) {
      let sd = 7001 + r * 977 + k * 131 + Math.abs(T.x0 % 97);
      const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647,
        at = ([X, Y]) => [clamp(Math.floor(X / bx), 1, nx - 2), clamp(Math.floor(Y / bz), 1, nz - 2)],
        core = at(F.core),
        lux = F.lux && at(F.lux),
        on = new Set(),
        used = new Set(),
        spots = [],
        key = (i, j) => i + '_' + j;
      for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) if (was(i, j) && F.in((i + 0.5) * bx, (j + 0.5) * bz)) on.add(key(i, j));
      if (lux) for (let a = -2; a < 3; a++) for (let b = -2; b < 3; b++) used.add(key(lux[0] + a, lux[1] + b));
      /* важные места расставляем заново: главные ближе к центру, остальные где придётся */
      const mid = ['square', 'bank', 'hall', 'museum', 'theatre', 'hotel', 'biz', 'uni', 'libr', 'planet', 'mall', 'market', 'church'];
      for (const [q, , , c, d] of T.spots.slice().sort((a, b) => b[3] * b[4] - a[3] * a[4])) {
        const L = [];
        for (let i = 0; i <= nx - c; i++)
          for (let j = 0; j <= nz - d; j++) {
            let ok = true;
            for (let a = 0; a < c && ok; a++) for (let b = 0; b < d && ok; b++) ok = on.has(key(i + a, j + b)) && !used.has(key(i + a, j + b));
            if (ok) L.push([i, j]);
          }
        if (!L.length) continue;
        let best = null,
          v = 1e9;
        for (let n = 0; n < (mid.includes(q) ? 5 : 1); n++) {
          const p = L[Math.floor(R() * L.length)],
            e = Math.hypot(p[0] - core[0], p[1] - core[1]);
          if (e < v) {
            v = e;
            best = p;
          }
        }
        spots.push([q, best[0], best[1], c, d]);
        for (let a = 0; a < c; a++) for (let b = 0; b < d; b++) used.add(key(best[0] + a, best[1] + b));
      }
      /* улицы с домами ведут от шоссе и от дальних кругов к центру: оторванных кварталов нет */
      const arm = (i, j, to) => {
        for (let n = 0; n < 70 && (i !== to[0] || j !== to[1]); n++) {
          if (was(i, j)) on.add(key(i, j));
          if (i !== to[0]) i += Math.sign(to[0] - i);
          else j += Math.sign(to[1] - j);
        }
      };
      if (k === 0) {
        arm(0, core[1], core);
        arm(core[0], 0, core);
        if (lux) arm(lux[0], lux[1], [lux[0], core[1]]);
      }
      if (k === 1) {
        arm(nx - 1, Math.floor((T.z0 - 1500) / bz), core);
        arm(land === 'coast' ? nx - 2 : core[0], 0, core);
        if (land === 'sand') {
          arm(5, 19, core);
          arm(16, 9, core);
        }
      }
      save[id] = { on, spots, core, lux };
    }
    const S = save[id];
    T.has = (i, j) => S.on.has(i + '_' + j);
    T.spots = S.spots;
    T.core0 = S.core;
    T.sub = T.east = T.west = undefined;
    T.lux = S.lux || undefined;
    /* городская железная дорога идёт над большой улицей рядом с центром */
    if (k === 0) {
      const c = Math.max(2, Math.round((S.core[0] - 2) / 4) * 4 + 2),
        dry = (j) => T.has(c, j) || T.has(c - 1, j);
      let a = S.core[1],
        b = S.core[1];
      while (a > 0 && dry(a - 1)) a--;
      while (b < nz - 1 && dry(b + 1)) b++;
      if (b - a > 14) T.tram = [c, a, b];
    }
  },
  plan(T, r, k, land) {
    const id = r + '_' + k,
      save = this.saved || (this.saved = {});
    if (save[id]) return save[id];
    const { nx, nz } = T,
      C = new Set(),
      R = new Set(),
      wet = new Set(),
      busy = new Set(),
      col = new Array(nx).fill(0),
      row = new Array(nz).fill(0);
    for (const [, a, b, c, d] of T.spots)
      for (let i = a; i < a + c; i++)
        for (let j = b; j < b + d; j++) {
          busy.add(i + '_' + j);
          if (i < nx) col[i]++;
          if (j < nz) row[j]++;
        }
    /* проливы там, где меньше больших мест. Посередине пролива не должно быть большой улицы */
    const pick = (n, gap, load, big, out) => {
      const cuts = [];
      const m = Math.round(n / gap);
      for (let q = 1; q < m; q++) {
        const at = (n * q) / m;
        let best = null;
        for (let c = Math.max(3, Math.floor(at - 3)); c <= Math.min(n - 5, at + 3); c++) {
          if (big(c + 1)) continue;
          const v = load[c] + load[c + 1] + Math.abs(c + 1 - at) * 0.4 + Kit.hash(r * 7 + k, q * 5 + c);
          if (!best || v < best[0]) best = [v, c];
        }
        if (best) {
          out.add(best[1]).add(best[1] + 1);
          cuts.push(best[1]);
        }
      }
      return cuts;
    };
    const cx = pick(nx, 10, col, (i) => i % 4 === 2, C),
      cz = pick(nz, 11, row, (j) => j % 6 === 3, R),
      X = [0, ...cx.flatMap((c) => [c, c + 2]), nx],
      Z = [0, ...cz.flatMap((c) => [c, c + 2]), nz],
      block = (A, i) => {
        for (let q = 0; q < A.length; q += 2) if (i >= A[q] && i < A[q + 1]) return q / 2;
        return -1;
      };
    for (let i = 0; i < nx; i++)
      for (let j = 0; j < nz; j++) {
        if (busy.has(i + '_' + j)) continue;
        const a = block(X, i),
          b = block(Z, j);
        if (a < 0 || b < 0) {
          wet.add(i + '_' + j);
          continue;
        }
        /* углы острова скруглены, у каждого по-своему */
        const w = (X[a * 2 + 1] - X[a * 2]) / 2,
          l = (Z[b * 2 + 1] - Z[b * 2]) / 2,
          u = Math.abs(i + 0.5 - X[a * 2] - w) / w,
          v = Math.abs(j + 0.5 - Z[b * 2] - l) / l,
          p = 1.9 + 1.3 * Kit.hash(a * 3 + k, b * 5 + r);
        if (Math.pow(u, p) + Math.pow(v, p) > 1.12) wet.add(i + '_' + j);
      }
    return (save[id] = { C, R, wet, name: (i, j) => Math.max(0, block(X, i)) * (cz.length + 1) + Math.max(0, block(Z, j)) });
  },

  /* ---------- сетка расстояний до берега ---------- */
  set(towns, other) {
    const land = other || this.kind();
    if (!other) this.now = Region.cur;
    this.on = land === 'isle' || land === 'coast';
    if (!this.on) return;
    const { S, NX, NZ, X0, Z0 } = this,
      n = NX * NZ,
      G = new Uint8Array(n),
      p = [0, 0],
      rect = [
        /* аэропорт, поля и дом героя, южный аэропорт, пляж, заправка, клуб */
        [-740, 830, -3560, 1450],
        [-700, 690, 1600, 2960],
        [-250, 830, 8560, 11640],
        [-10, 690, 5090, 5560],
        [1090, 1270, 3010, 3180],
        [-1390, -1210, 3040, 3190],
        /* вокзалы на своих островках у моста */
        [-2580, -2380, 2980, 3140],
        [1440, 1640, 2980, 3140]
      ];
    for (const [x, z] of VILLAGES) rect.push([x - 140, x + 140, z - 190, z + 190]);
    const box = towns.map((T) => [T, T.x0 - 60, T.x0 + T.nx * T.bx + 60, T.z0 - T.nz * T.bz - 60, T.z0 + 60]);
    for (let j = 0; j < NZ; j++)
      for (let i = 0; i < NX; i++) {
        const x = X0 + i * S,
          z = Z0 + j * S;
        let on = land === 'coast' ? x > -3270 + 280 * Math.sin(z / 900 + 1) + 140 * Math.sin(z / 370) && Math.hypot(x + 3300, z - 300) > 1560 : false;
        if (land === 'isle')
          for (const [a, b, c, d] of rect)
            if (x > a && x < b && z > c && z < d) {
              on = true;
              break;
            }
        if (!on)
          for (const [T, a, b, c, d] of box) {
            if (x < a || x > b || z < c || z > d) continue;
            Bend.back(x, z, p);
            if (T.has(Math.floor((p[0] - T.x0) / T.bx), Math.floor((T.z0 - p[1]) / T.bz))) {
              on = true;
              break;
            }
          }
        /* озеро у моря остаётся озером */
        if (on && land === 'coast' && Lake.pond(x, z, 10) && !(x > -14 && Math.abs(z - Lake.z) < 200)) on = false;
        G[j * NX + i] = on ? 1 : 0;
      }
    /* расстояние до другой стихии: два прохода туда и обратно */
    const far = (v) => {
        const D = new Float32Array(n).fill(1e6);
        for (let k = 0; k < n; k++) if (G[k] === v) D[k] = 0;
        const s = S,
          q = S * 1.4142;
        for (let j = 1; j < NZ; j++)
          for (let i = 1; i < NX - 1; i++) {
            const k = j * NX + i;
            D[k] = Math.min(D[k], D[k - 1] + s, D[k - NX] + s, D[k - NX - 1] + q, D[k - NX + 1] + q);
          }
        for (let j = NZ - 2; j >= 0; j--)
          for (let i = NX - 2; i > 0; i--) {
            const k = j * NX + i;
            D[k] = Math.min(D[k], D[k + 1] + s, D[k + NX] + s, D[k + NX + 1] + q, D[k + NX - 1] + q);
          }
        return D;
      },
      A = far(0),
      B = far(1),
      F = (this.F = new Float32Array(n));
    for (let j = 0; j < NZ; j++)
      for (let i = 0; i < NX; i++) {
        const k = j * NX + i,
          x = X0 + i * S,
          z = Z0 + j * S,
          m = (Alps.noise(x / 210 + 40, z / 210) - 0.35) * 62;
        F[k] = clamp((G[k] ? A[k] - S / 2 : S / 2 - B[k]) + 16 + Math.max(-7, m), -900, 900);
      }
    /* ступеньки кварталов сглаживаем: берег становится плавным */
    for (let q = 0; q < 2; q++) {
      const O = F.slice();
      for (let j = 1; j < NZ - 1; j++)
        for (let i = 1; i < NX - 1; i++) {
          const k = j * NX + i;
          if (Math.abs(O[k]) > 260) continue;
          F[k] = O[k] * 0.36 + (O[k - 1] + O[k + 1] + O[k - NX] + O[k + NX]) * 0.11 + (O[k - NX - 1] + O[k - NX + 1] + O[k + NX - 1] + O[k + NX + 1]) * 0.05;
        }
    }
  },
  /* берег любой долины для карты: чужую считаем один раз и запоминаем */
  of(i) {
    const land = this.kind(i);
    if (land !== 'isle' && land !== 'coast') return null;
    if (i === this.now) return (x, z) => this.d(x, z);
    const M = this.maps || (this.maps = {});
    if (!M[i]) {
      const was = [this.on, this.F],
        raw = Bend.back;
      this.on = true;
      const T = Region.towns(i),
        B = Bend.of(i);
      Bend.back = (x, z, o) => raw.call(B, x, z, o);
      this.set(T, land);
      Bend.back = raw;
      M[i] = this.F;
      [this.on, this.F] = was;
    }
    return (x, z) => {
      const was = [this.on, this.F];
      this.on = true;
      this.F = M[i];
      const d = this.d(x, z);
      [this.on, this.F] = was;
      return d;
    };
  },
  /* сколько метров до воды: на суше больше нуля, в море меньше */
  d(x, z) {
    if (!this.on) return 999;
    const u = (x - this.X0) / this.S,
      v = (z - this.Z0) / this.S;
    if (u < 0 || v < 0 || u >= this.NX - 1 || v >= this.NZ - 1) return -900;
    const i = Math.floor(u),
      j = Math.floor(v),
      a = u - i,
      b = v - j,
      k = j * this.NX + i,
      F = this.F;
    return (F[k] * (1 - a) + F[k + 1] * a) * (1 - b) + (F[k + this.NX] * (1 - a) + F[k + this.NX + 1] * a) * b;
  },

  /* ---------- вода и пляжи ---------- */
  build(scene, water, sand) {
    if (!this.on) return;
    const { S, NX, NZ, X0, Z0, F } = this;
    /* часть клетки, где f > 0: обрезаем квадрат по линии берега */
    const cut = (P, f) => {
      const O = [];
      for (let i = 0; i < P.length; i++) {
        const a = P[i],
          b = P[(i + 1) % P.length],
          u = f(a[2]),
          v = f(b[2]);
        if (u > 0) O.push(a);
        if (u > 0 !== v > 0) {
          const t = u / (u - v);
          O.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]);
        }
      }
      return O;
    };
    const mesh = (f, deep, mat, order, part) => {
      const V = [],
        D = [],
        I = [],
        poly = (P) => {
          if (P.length < 3) return;
          const s = V.length / 3;
          for (const q of P) {
            V.push(q[0], 0, q[1]);
            D.push(clamp(-q[2] / 110, 0, 1));
          }
          for (let i = 1; i < P.length - 1; i++) I.push(s, s + i + 1, s + i);
        },
        done = () => {
          if (!I.length) return;
          const g = new THREE.BufferGeometry();
          const N = new Float32Array(V.length);
          for (let i = 1; i < N.length; i += 3) N[i] = 1;
          g.setAttribute('normal', new THREE.BufferAttribute(N, 3));
          g.setAttribute('position', new THREE.Float32BufferAttribute(V.splice(0), 3));
          g.setAttribute('aD', new THREE.Float32BufferAttribute(D.splice(0), 1));
          g.setIndex(I.splice(0));
          g.computeBoundingSphere();
          const m = new THREE.Mesh(g, mat);
          m.renderOrder = order;
          scene.add(m);
        },
        K = 8;
      for (let J = 0; J < NZ - 1; J += K * 14)
        for (let L = 0; L < NX - 1; L += K * 16) {
          for (let j0 = J; j0 < Math.min(NZ - 1, J + K * 14); j0 += K)
            for (let i0 = L; i0 < Math.min(NX - 1, L + K * 16); i0 += K) {
              const i1 = Math.min(NX - 1, i0 + K),
                j1 = Math.min(NZ - 1, j0 + K);
              let hi = -1e9,
                lo = 1e9;
              for (let j = j0; j <= j1; j++)
                for (let i = i0; i <= i1; i++) {
                  const v = F[j * NX + i];
                  hi = Math.max(hi, v);
                  lo = Math.min(lo, v);
                }
              if (deep && hi < -112) {
                /* глубоко: одна большая клетка, чуть внахлёст, чтобы не было щелей */
                const a = X0 + i0 * S - 1,
                  b = X0 + i1 * S + 1,
                  c = Z0 + j0 * S - 1,
                  d = Z0 + j1 * S + 1;
                poly([
                  [a, c, -900],
                  [b, c, -900],
                  [b, d, -900],
                  [a, d, -900]
                ]);
                continue;
              }
              if (part(lo, hi)) continue;
              for (let j = j0; j < j1; j++)
                for (let i = i0; i < i1; i++) {
                  const k = j * NX + i,
                    x = X0 + i * S,
                    z = Z0 + j * S,
                    P = [
                      [x, z, F[k]],
                      [x + S, z, F[k + 1]],
                      [x + S, z + S, F[k + NX + 1]],
                      [x, z + S, F[k + NX]]
                    ];
                  if (part(Math.min(P[0][2], P[1][2], P[2][2], P[3][2]), Math.max(P[0][2], P[1][2], P[2][2], P[3][2]))) continue;
                  poly(cut(P, f));
                }
            }
          done();
        }
      if (deep) {
        /* открытое море до горизонта */
        const a = X0,
          b = X0 + (NX - 1) * S,
          c = Z0,
          d = Z0 + (NZ - 1) * S,
          E = 30000;
        for (const [x0, x1, z0, z1] of [
          [-E, E, -E, c + 1],
          [-E, E, d - 1, E],
          [-E, a + 1, c, d],
          [b - 1, E, c, d]
        ]) {
          const nx = Math.ceil((x1 - x0) / 5000),
            nz = Math.ceil((z1 - z0) / 5000);
          for (let i = 0; i < nx; i++)
            for (let j = 0; j < nz; j++) {
              const u0 = mix(x0, x1, i / nx),
                u1 = mix(x0, x1, (i + 1) / nx),
                v0 = mix(z0, z1, j / nz),
                v1 = mix(z0, z1, (j + 1) / nz);
              poly([
                [u0, v0, -900],
                [u1, v0, -900],
                [u1, v1, -900],
                [u0, v1, -900]
              ]);
            }
        }
        done();
      }
    };
    /* песок: полоса у воды, заходит под воду */
    mesh((v) => 17 - v, false, sand, 1, (lo, hi) => lo > 17 || hi < -8);
    mesh((v) => -v, true, water, 1.5, (lo) => lo > 0);
  },
  /* убрать из моря траву, клумбы и деревья: настилы, дорожки и пристани остаются */
  trim() {
    if (!this.on) return;
    const c = new THREE.Color(),
      green = {},
      soft = (k) => {
        if (green[k] === undefined) {
          c.set(k);
          green[k] = c.g > c.r * 1.04 && c.g > c.b * 1.04;
        }
        return green[k];
      };
    Kit.lands = Kit.lands.filter((q) => this.d(q[0], q[1]) > -2 || !(soft(q[4]) || q[3] < 1 || Math.abs(q[1] - Roads.Z) < 16));
    Grove.L = Grove.L.filter((q) => this.d(q[1], q[2]) > 3);
    Grove.S = Grove.S.filter((q) => this.d(q[0], q[2]) > 3);
    Grove.W = Grove.W.filter((q) => {
      const p = Bend.at(q[0], q[1]);
      return this.d(p[0], p[1]) > 3;
    });
  },

  /* ---------- мосты: перила по краям, у длинных пилоны с тросами ---------- */
  bridges(scene) {
    if (!this.on) return;
    const K = Kit,
      B = new THREE.BoxGeometry(1, 1, 1),
      parts = new Map(),
      put = (...q) => {
        const k = Math.floor(q[2] / 1800) + '_' + Math.floor(q[4] / 1800);
        if (!parts.has(k)) parts.set(k, []);
        parts.get(k).push(q);
      },
      tower = (x, z, up, W, H, len) => {
        const [ux, uz] = Bend.way(x, z, up ? 0 : 1, up ? 1 : 0).slice(),
          [X, Z] = Bend.at(x, z),
          px = -uz,
          pz = ux,
          r = Math.atan2(ux, uz),
          w = W + 1.6;
        for (const s of [-1, 1]) {
          const a = X + px * w * s,
            b = Z + pz * w * s;
          put(B, '#e9edf0', a, H / 2, b, 2.2, H, 2.8, 0, r, 0);
          put(B, '#c9553a', a, H - 3, b, 2.5, 6, 3.1, 0, r, 0);
          K.block(a, b, 3, 3, H);
          for (const e of [-1, 1])
            for (let i = 1; i < 6; i++) {
              const l = (len * i) / 5.4,
                h = H - 2 - (5 - i) * 2.4,
                L = Math.hypot(l, h - 1);
              put(B, '#dfe4e8', a + (ux * e * l) / 2, (h + 1) / 2, b + (uz * e * l) / 2, 0.24, 0.24, L, Math.atan2(h - 1, l) * e, r, 0);
            }
        }
        for (const h of [H * 0.42, H - 4]) put(B, '#e9edf0', X, h, Z, w * 2 + 2, 1.6, 2, 0, r, 0);
      };
    let runs = 0;
    for (const [L, up] of [
      [Ways.V, true],
      [Ways.H, false]
    ])
      for (const r of L) {
        const step = 12,
          W = r.h + r.z + 0.2,
          n = Math.floor((r.b - r.a) / step);
        let from = null;
        for (let i = 0; i <= n; i++) {
          const t = r.a + (i + 0.5) * step,
            x = up ? r.c : t,
            z = up ? t : r.c,
            [X, Z] = Bend.at(x, z),
            wet = i < n && this.d(X, Z) < -3;
          if (wet) {
            if (from === null) from = t;
            /* на перекрёстке перил нет */
            const cross = r.cut && r.cut.some((q) => Math.abs((up ? q.z : q.x) - t) < 24);
            if (!cross)
              for (const s of [-1, 1]) {
                K.box(up ? r.c + s * W : t, 0, up ? t : r.c + s * W, up ? 0.35 : 12.2, 1.05, up ? 12.2 : 0.35, '#e6eaec', 9);
                K.box(up ? r.c + s * W : t, 1.05, up ? t : r.c + s * W, up ? 0.5 : 12.2, 0.14, up ? 12.2 : 0.5, '#8d989f', 9, 0, 1);
              }
          } else if (from !== null) {
            const len = t - from;
            if (len > 110 && r.k > 0 && r.k < 3) {
              runs++;
              const m = Math.max(1, Math.round(len / 240)),
                q = len / m;
              for (let k = 0; k < m; k++) {
                const at = from + q * (k + 0.5);
                tower(up ? r.c : at, up ? at : r.c, up, W, clamp(q * 0.2, 22, 46), Math.min(q * 0.46, 105));
              }
            }
            from = null;
          }
        }
      }
    for (const L of parts.values()) {
      const g = K.merge(L);
      g.computeBoundingSphere();
      const m = new THREE.Mesh(g, K.mat());
      m.renderOrder = 10;
      scene.add(m);
    }
    this.count = runs;
  }
};
