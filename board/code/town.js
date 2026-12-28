/* Board 121.5 — town.js: Town — город вокруг аэропорта: улицы, проспекты, дома разных видов, стадион, парк, завод и машины.
   Villages — посёлки под глиссадой и дороги между ними */
'use strict';

class Town {
  constructor(scene, o) {
    this.scene = scene;
    Object.assign(this, { bx: 142, bz: 128, t: 0, lamps: [], arcs: [] }, o);
    this.draw();
  }
  draw() {
    const K = Kit,
      { x0, z0, nx, nz, bx, bz } = this,
      W = '#eef0ea',
      X1 = x0 + nx * bx,
      Z1 = z0 - nz * bz;
    let sd = this.seed;
    const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647,
      pick = (a) => a[Math.floor(R() * a.length)];
    if (!this.has) K.land((x0 + X1) / 2, (z0 + Z1) / 2, X1 - x0 + 60, z0 - Z1 + 60, '#8a9378', 1.2);
    else
      for (let j = 0; j < nz; j++)
        for (let i = 0, a = -1; i <= nx; i++) {
          if (this.has(i, j)) {
            if (a < 0) a = i;
          } else if (a >= 0) {
            K.land(x0 + ((a + i) / 2) * bx, z0 - (j + 0.5) * bz, (i - a) * bx + 24, bz + 24, '#8a9378', 1.2);
            a = -1;
          }
        }
    if (this.main) {
      /* шоссе от аэропорта вдоль долины и въезд на вокзал */ const H = 770;
      K.land(H, 1900, 22, 14600, '#565b60', 2.5);
      K.land(H, 1900, 1, 14600, '#c9a83a', 3);
      for (const s of [-1, 1]) for (let z = 9100; z > -5300; z -= 40) K.land(H + s * 5.4, z, 0.4, 12, W, 3);
      for (const z of [-620, -1200, -1800]) K.land(680, z, 200, 12, '#565b60', 3.2);
    }
    /* улицы: каждая четвёртая широкая, с разметкой и фонарями */
    /* внутри стадионов, парков и других больших мест улиц нет: режем дороги на куски */
    const shutV = new Set(),
      shutH = new Set();
    for (const [, a, b, c, d] of this.spots) {
      for (let i = a + 1; i < a + c; i++) for (let j = b; j < b + d; j++) shutV.add(i + '_' + j);
      for (let j = b + 1; j < b + d; j++) for (let i = a; i < a + c; i++) shutH.add(i + '_' + j);
    }
    const has = this.has || (() => true);
    /* кое-где маленькой улицы нет: два квартала срослись, между ними аллея */
    this.alleys = [];
    if (!this.low)
      for (let i = 1; i < nx; i++)
        for (let j = 1; j < nz - 1; j++) {
          const near = this.spots.some(
            ([, a, b, c, d]) => i >= a - 1 && i <= a + c + 1 && j >= b - 1 && j <= b + d + 1
          );
          if (near) continue;
          const luck = K.hash(i + this.seed * 0.013, j * 1.7);
          if (i % 4 !== 2 && luck < 0.2 && !shutV.has(i + '_' + (j - 1))) {
            shutV.add(i + '_' + j);
            this.alleys.push([x0 + i * bx, z0 - (j + 0.5) * bz, 0]);
          } else if (j % 6 !== 3 && luck > 0.83 && !shutH.has(i - 1 + '_' + j)) {
            shutH.add(i + '_' + j);
            this.alleys.push([x0 + (i + 0.5) * bx, z0 - j * bz, 1]);
          }
        }
    if (this.has) {
      for (let j = 0; j < nz; j++)
        for (let i = 0; i <= nx; i++) if (!has(i - 1, j) && !has(i, j)) shutV.add(i + '_' + j);
      for (let j = 0; j <= nz; j++)
        for (let i = 0; i < nx; i++) if (!has(i, j - 1) && !has(i, j)) shutH.add(i + '_' + j);
    }
    const cutV = (i, f) => {
        let s = 0;
        for (let j = 0; j <= nz; j++)
          if (j === nz || shutV.has(i + '_' + j)) {
            if (j > s) f(z0 - s * bz, z0 - j * bz);
            s = j + 1;
          }
      },
      cutH = (j, f) => {
        let s = 0;
        for (let i = 0; i <= nx; i++)
          if (i === nx || shutH.has(i + '_' + j)) {
            if (i > s) f(x0 + s * bx, x0 + i * bx);
            s = i + 1;
          }
      },
      offV = (i, z) => shutV.has(i + '_' + Math.floor((z0 - z) / bz)),
      offH = (j, x) => shutH.has(Math.floor((x - x0) / bx) + '_' + j);
    this.shutV = shutV;
    this.shutH = shutH;
    const lamps = [];
    for (let i = 0; i <= nx; i++) {
      const x = x0 + i * bx,
        big = i % 4 === 2;
      if (!this.has && this.low) K.land(x, (z0 + Z1) / 2, big ? 24 : 13, z0 - Z1 + 13, big ? '#53585d' : '#646a6f', 2);
      else
        cutV(i, (A, B) => K.land(x, (A + B) / 2, big ? 24 : 13, A - B + 13, big ? '#53585d' : '#646a6f', 2));
      if (big) {
        for (let z = z0; z > Z1; z -= 30) if (!offV(i, z)) K.land(x, z, 0.5, 13, W, 3);
        /* на большой улице фонари с двух сторон через 48 метров */
        for (let z = z0 - 40; z > Z1; z -= 48) {
          if (offV(i, z) || offV(i, z - 24)) continue;
          lamps.push([x - 13.5, 0, z, 0], [x + 13.5, 0, z - 24, Math.PI]);
          this.lamps.push(Bend.at(x - 12, z), Bend.at(x + 12, z - 24));
          this.arcs.push([x, z]);
        }
        for (let z = z0 - 18; z > Z1 + 10; z -= 27) {
          const q = (z0 - z) % bz;
          if (q < 16 || q > bz - 16 || offV(i, z)) continue;
          for (const s of [-1, 1])
            if (R() < 0.8) Grove.add(i % 8 === 2 ? 'oak2' : 'oak3', x + s * 15.5, z, 0.8 + R() * 0.25);
        }
      }
      const T = this.cars,
        far = this.far ? 260 : this.low ? 150 : 84;
      const hub = z0 - (this.core0[1] + 0.5) * bz,
        mid = this.main && Math.abs(i - this.core0[0]) < 2.5;
      cutV(i, (A, B) => {
        if (big) {
          const jam = mid && A > hub && B < hub;
          for (const s of [1, -1]) {
            const go = (a, b, o, g, v, q) =>
              T.add(x + s * o, s > 0 ? a : b, x + s * o, s > 0 ? b : a, g, v, q);
            go(A, B, 7.6, this.far ? 130 : 62, 13, 0);
            if (jam) {
              go(A, hub + 190, 3.4, 40, 11, 0);
              go(hub + 190, hub - 190, 3.4, 13, 2.4, 1);
              go(hub - 190, B, 3.4, 40, 11, 0);
            } else go(A, B, 3.4, 42, 11, 0);
          }
        } else {
          T.add(x + 3, A, x + 3, B, far, 10);
          T.add(x - 3, B, x - 3, A, far, 10);
        }
      });
      if (!big) {
        if (!this.low)
          for (let j = 0; j < nz; j++)
            if (!shutV.has(i + '_' + j)) {
              for (const s of [-1, 1]) {
                const z = z0 - (j + 0.5 + s * 0.24) * bz;
                lamps.push([x + s * 7.6, 0, z, s > 0 ? Math.PI : 0]);
                this.lamps.push(Bend.at(x + s * 6, z));
              }
            }
        for (let j = 0; j < nz; j++)
          for (const s of [-1, 1])
            if (R() < 0.8 && !shutV.has(i + '_' + j))
              Grove.row(x + s * 9.2, z0 - (j + 0.5) * bz, 0, 0.72 + R() * 0.25);
      }
    }
    for (let j = 0; j <= nz; j++) {
      const z = z0 - j * bz,
        big = j % 6 === 3;
      if (!this.has && this.low) K.land((x0 + X1) / 2, z, X1 - x0 + 13, big ? 22 : 12, big ? '#53585d' : '#646a6f', 2.1);
      else
        cutH(j, (A, B) =>
          K.land((A + B) / 2, z, B - A + 13, big ? 22 : 12, big ? '#53585d' : '#646a6f', 2.1)
        );
      if (big) {
        if (this.main) K.land((770 + x0) / 2, z, x0 - 770, 14, '#565b60', 2.2);
        for (let x = x0; x < X1; x += 30) if (!offH(j, x)) K.land(x, z, 13, 0.5, W, 3);
        for (let i = 0; i <= nx; i++)
          if (!offH(j, x0 + i * bx - 5) && !offH(j, x0 + i * bx + 5))
            for (let k = 0; k < 5; k++)
              K.land(x0 + i * bx + (i % 4 === 2 ? 15 : 9), z - 8 + k * 4, 3, 1.8, W, 3.1);
      }
      /* поперечные улицы тоже освещены */
      if (!this.low)
        for (let i = 0; i < nx; i++) {
          if (shutH.has(i + '_' + j)) continue;
          for (const f of big ? [0.2, 0.4, 0.6, 0.8] : [0.28, 0.72]) {
            const X = x0 + (i + f) * bx,
              s = Math.round(f * 10) % 4 === 2 || f === 0.28 ? 1 : -1,
              o = big ? 12.6 : 7.4;
            lamps.push([X, 0, z + s * o, (s * Math.PI) / 2]);
            this.lamps.push(Bend.at(X, z + s * (o - 1.6)));
          }
        }
      const T = this.cars;
      cutH(j, (A, B) => {
        const g = this.far ? (big ? [120, 11, 0] : [260, 9, 0]) : big ? [76, 11, 0] : [120, 9, 0];
        T.add(A, z + 3, B, z + 3, ...g);
        T.add(B, z - 3, A, z - 3, ...g);
      });
      if (!big) {
        for (let i = 0; i < nx; i++)
          if (R() < 0.6 && !shutH.has(i + '_' + j))
            Grove.row(x0 + (i + 0.5) * bx, z + (R() < 0.5 ? 1 : -1) * 8.8, 1, 0.7 + R() * 0.25);
      }
    }
    if (!this.far) {
      const X = this.cars.X;
      for (let j = 0; j <= nz; j++)
        if (j % 6 === 3) {
          const z = z0 - j * bz;
          if (this.main) X.push([770, z, 10, 8, 'w']);
          for (let i = 2; i < nx; i += 4) {
            const x = x0 + i * bx;
            if (offV(i, z - 5) || offV(i, z + 5) || offH(j, x - 5) || offH(j, x + 5)) continue;
            X.push([x, z, 12.5, 11.5, 'ew']);
          }
        }
    }
    if (this.main)
      for (const [d, g, v] of [
        [2.7, 92, 25],
        [6.6, 76, 20]
      ]) {
        this.cars.add(770 + d, 9000, 770 + d, -5300, g, v);
        this.cars.add(770 - d, -5300, 770 - d, 9000, g, v);
      }
    /* кольцевые маршруты по улицам без тупиков: автобусы и велосипеды */
    this.open = (a, b, c, d) => {
      for (let j = b; j < d; j++) if (shutV.has(a + '_' + j) || shutV.has(c + '_' + j)) return false;
      for (let i = a; i < c; i++) if (shutH.has(i + '_' + b) || shutH.has(i + '_' + d)) return false;
      return true;
    };
    const ring = (a, b, c, d) =>
      Route.bend([
        [x0 + a * bx, z0 - b * bz],
        [x0 + c * bx, z0 - b * bz],
        [x0 + c * bx, z0 - d * bz],
        [x0 + a * bx, z0 - d * bz]
      ]);
    this.loops = [];
    for (
      let q = 0, big = 0, small = 0;
      q < 900 && (big < (this.low ? 1 : 4) || small < (this.low ? 1 : 4));
      q++
    ) {
      const w = R() < 0.5,
        a = Math.floor(R() * (nx - 3)),
        b = Math.floor(R() * (nz - 3)),
        c = Math.min(nx, a + (w ? 3 + Math.floor(R() * 5) : 1 + Math.floor(R() * 2))),
        d = Math.min(nz, b + (w ? 5 + Math.floor(R() * 12) : 1 + Math.floor(R() * 2)));
      if (!this.open(a, b, c, d)) continue;
      if (w && big < (this.low ? 1 : 4) && c - a > 2) {
        big++;
        this.loops.push(ring(a, b, c, d));
      } else if (!w && small < (this.low ? 1 : 4)) {
        small++;
        this.loops.push(ring(a, b, c, d));
      }
    }
    /* круг погони рядом с банком */
    this.loop = (x, z) => {
      const [u, v] = Bend.back(x, z),
        i = Math.floor((u - x0) / bx),
        j = Math.floor((z0 - v) / bz);
      let best = null;
      for (let w = 2; w < 6; w++)
        for (let h = 2; h < 7; h++)
          for (let s = 0; s < w; s++) {
            const a = i - s,
              b = j + 1 - h;
            if (a < 0 || b < 0 || a + w > nx || j + 1 > nz || !this.open(a, b, a + w, j + 1)) continue;
            if (!best || w * h > best[4]) best = [a, b, a + w, j + 1, w * h];
          }
      const r = best ? ring(...best) : this.loops[0];
      let m = 1e9;
      for (let q = 0; q < r.len; q += 5) {
        r.raw(q, Route.a);
        const e = Math.hypot(Route.a[0] - x, Route.a[1] - z);
        if (e < m) {
          m = e;
          r.start = q;
        }
      }
      return r;
    };
    /* кварталы */
    const taken = new Set(),
      key = (i, j) => i + '_' + j,
      C = this.core0;
    const own = (i, j, a, b) => {
      for (let p = 0; p < a; p++) for (let q = 0; q < b; q++) taken.add(key(i + p, j + q));
      return [x0 + (i + a / 2) * bx, z0 - (j + b / 2) * bz];
    };
    for (const [k, a, b, c, d] of this.spots) {
      const [x, z] = own(a, b, c, d),
        [X, Z] = Bend.at(x, z);
      /* большие места не гнутся, поэтому рисуем их сразу в мире */
      Bend.raw = true;
      this[k](X, Z, R, c, d);
      Bend.raw = false;
    }
    for (let i = 0; i < nx; i++)
      for (let j = 0; j < nz; j++) {
        if (taken.has(key(i, j)) || !has(i, j)) continue;
        const x = x0 + (i + 0.5) * bx,
          z = z0 - (j + 0.5) * bz,
          [kind, d] = Quarter(this, i, j),
          /* в перекошенном квартале дома стоят теснее, чтобы углы не вылезли на дорогу */
          fit = Bend.fit(x, z, bx - 26, bz - 24, bx, bz, [
            i % 4 === 2 ? 13 : 8,
            (i + 1) % 4 === 2 ? 13 : 8,
            (j + 1) % 6 === 3 ? 12 : 7.5,
            j % 6 === 3 ? 12 : 7.5
          ]),
          w = (bx - 26) * fit,
          l = (bz - 24) * fit;
        if (!this.low) {
          /* бордюр, газон и тротуар из плитки вдоль каждой улицы */ const L = i % 4 === 2 ? 12 : 6.5,
            Q = (i + 1) % 4 === 2 ? 12 : 6.5,
            U = j % 6 === 3 ? 11 : 6,
            D = (j + 1) % 6 === 3 ? 11 : 6,
            rect = (m, c, y) =>
              K.land(x + (L - Q) / 2, z + (D - U) / 2, bx - L - Q - m * 2, bz - U - D - m * 2, c, y);
          rect(0, '#d6d3ca', 2.5);
          rect(0.35, '#7fa35c', 2.52);
          rect(1.5, '#bdb8ac', 2.54);
        }
        K.land(x, z, bx - 22, bz - 20, d < 4 ? '#a5a7a4' : '#94a37c', 2.6);
        if (fit < 0.66) {
          /* слишком острый угол между улицами: вместо домов сквер */
          K.land(x, z, bx - 26, bz - 24, '#7f9a5c', 2.7);
          for (let q = 0; q < 9; q++)
            Grove.leaf(R, x + (R() - 0.5) * 84 * Bend.tight(x, z), z + (R() - 0.5) * 76 * Bend.tight(x, z), 0.8);
        } else {
          Bend.hold(x, z);
          this[kind](x, z, w, l, R, pick, d);
          Bend.free();
        }
        /* люди на тротуарах: в центре много, на окраине мало */ const N = this.low
            ? 2
            : d < 2.6
              ? 9
              : d < 5.2
                ? 6
                : d < 8.6
                  ? 4
                  : 1,
          F = { walk: (a0, b0, a1, b1, n) => this.folks.walk(...Bend.at(a0, b0), ...Bend.at(a1, b1), n) },
          a = bx / 2 - 11,
          b = bz / 2 - 10;
        for (const s of [-1, 1]) {
          F.walk(x + s * a, z - b, x + s * a, z + b, N);
          if (N > 1) F.walk(x - a, z + s * b, x + a, z + s * b, Math.ceil(N * 0.7));
        }
        if (d >= 2.6 && !this.low)
          for (let q = 0; q < 3; q++) Grove.leaf(R, x + (R() - 0.5) * 36, z + (R() - 0.5) * 34, 0.7);
      }
    for (const [x, z, flat] of this.alleys) {
      K.land(x, z, flat ? bx - 12 : 14, flat ? 14 : bz - 12, '#7fa35c', 2.56);
      K.land(x, z, flat ? bx - 12 : 3, flat ? 3 : bz - 12, '#cdbf9c', 2.58);
      for (let k = -2; k <= 2; k++) {
        const side = k % 2 ? 4.6 : -4.6;
        Grove.leaf(R, x + (flat ? k * 24 : side), z + (flat ? side : k * 21), 0.7);
      }
    }
    this.finish();
    this.posts = K.put(K.geo.lamp, lamps);
    this.scene.add(this.posts);
  }
  /* центр: стеклянные башни, ступенчатые высотки, банки */
  core(x, z, w, l, R, pick, d) {
    const K = Kit;
    for (const [a, b] of [
      [-0.25, -0.25],
      [0.25, -0.25],
      [-0.25, 0.25],
      [0.25, 0.25]
    ]) {
      const X = x + a * w,
        Z = z + b * l,
        r = R(),
        h = (66 + R() * 100) * (1.25 - d * 0.18),
        W = w * 0.4,
        L = l * 0.4,
        c = pick(['#dfe4e8', '#b9c4cc', '#8ea0ad', '#d8cdbb', '#a9917d']);
      if (r < 0.14) {
        K.land(X, Z, W, L, '#b9b5a8', 2.8);
        K.box(X, 0, Z, 5, 3, 5, '#7fb0c4', 9);
        continue;
      }
      if (R() < 0.46) {
        K.land(X, Z, W, L, '#a9a698', 2.8);
        Bld.add(
          d < 1.3 ? pick(['t6', 't5', 't4', 't2']) : pick(['t1', 't2', 't3', 't4', 't5', 't3']),
          X,
          Z,
          Math.floor(R() * 4),
          pick(['#e9e4d8', '#dfe4e8', '#e3cfa2', '#cfd8dd', '#d8b9a0']),
          1.25 + R() * 0.35
        );
        continue;
      }
      K.box(X, 0, Z, W, 6 + R() * 6, L, pick(['#c9c3b6', '#aab3b9', '#dcd6ca']), 4);
      if (r < 0.45) {
        K.box(X, 6, Z, W * 0.78, h, L * 0.78, c, 2);
        K.box(X, 6 + h, Z, W * 0.4, 5, L * 0.4, '#87929a');
        K.box(X + 3, 11 + h, Z, 0.6, 12, 0.6, '#c4342c', 9, 0, 1);
      } else if (r < 0.7) {
        K.box(X, 6, Z, W * 0.85, h * 0.45, L * 0.85, c, 1);
        K.box(X, 6 + h * 0.45, Z, W * 0.62, h * 0.35, L * 0.62, c, 1);
        K.box(X, 6 + h * 0.8, Z, W * 0.4, h * 0.3, L * 0.4, c, 2);
      } else if (r < 0.88) {
        K.box(X, 6, Z, W * 0.9, h * 0.6, L * 0.5, c, 0);
        K.box(X - W * 0.2, 6 + h * 0.6, Z, 8, 4, 6, '#77828a');
        K.box(X + W * 0.2, 6 + h * 0.6, Z, 5, 3, 5, '#949ea5');
      } else {
        K.box(X, 6, Z, W * 0.5, h * 1.1, L * 0.5, '#3d5666', 2);
        K.roof(X, 6 + h * 1.1, Z, W * 0.5, 14, L * 0.5, '#5d7c8c');
      }
    }
  }
  /* старые кварталы: дома по краю, двор внутри, черепица */
  mid(x, z, w, l, R, pick) {
    const K = Kit,
      c = () =>
        pick(['#e6cfa6', '#d9b08c', '#e8dcc6', '#c98f72', '#cdd6c6', '#d8c7d0', '#bcc9d4', '#efe3c0']),
      t = () => pick(['#a34e33', '#8c4530', '#b0603f', '#6b4a3c']);
    K.land(x, z, w - 34, l - 34, '#7f9a5c', 2.8);
    const yard = (n) => {
      for (let q = 0; q < n; q++) Grove.leaf(R, x + (R() - 0.5) * (w - 46), z + (R() - 0.5) * (l - 46), 0.85);
    };
    if (R() < 0.22) {
      for (const [a, b, q] of [
        [-0.36, -0.36, 0],
        [0, -0.36, 0],
        [0.36, -0.36, 0],
        [-0.38, 0, 3],
        [0.38, 0, 1],
        [-0.36, 0.36, 2],
        [0, 0.36, 2],
        [0.36, 0.36, 2]
      ])
        Bld.add(pick(['s1', 's2', 's2', 's3', 's4', 's5', 'b1']), x + a * w, z + b * l, q, pick(Bld.tone));
      for (let q = 0; q < 5; q++) Grove.leaf(R, x + (R() - 0.5) * 30, z + (R() - 0.5) * 24, 0.85);
      return;
    }
    if (R() < 0.3) {
      const h = 28 + R() * 22;
      K.box(x, 0, z, w * 0.8, h, l * 0.35, pick(['#d5dadd', '#c8bba4', '#aab7bf']), 1);
      K.box(x - w * 0.24, 0, z + l * 0.3, w * 0.28, h * 0.6, l * 0.25, '#b9a88f', 0);
      K.box(x, h, z, 14, 3, 8, '#8a949b');
      return;
    }
    yard(3);
    for (const s of [-1, 1])
      for (let i = 0; i < 4; i++) {
        const h = 17 + Math.floor(R() * 6) * 3.1,
          W = w / 4,
          X = x - w / 2 + W * (i + 0.5);
        K.box(X, 0, z + s * (l / 2 - 8), W, h, 15, c(), R() < 0.3 ? 4 : 0);
        K.roof(X, h, z + s * (l / 2 - 8), 17, 5 + R() * 2, W, t(), Math.PI / 2);
      }
    for (const s of [-1, 1])
      for (let i = 0; i < 2; i++) {
        const h = 17 + Math.floor(R() * 6) * 3.1,
          L = (l - 32) / 2,
          Z = z - l / 2 + 16 + L * (i + 0.5);
        K.box(x + s * (w / 2 - 8), 0, Z, 15, h, L, c(), 0);
        K.roof(x + s * (w / 2 - 8), h, Z, 17, 5 + R() * 2, L, t());
      }
  }
  /* спальный район: панельные блоки, угловые дома, свечки, гаражи и площадка */
  slabs(x, z, w, l, R, pick) {
    const K = Kit,
      c = pick(['#dcd9d0', '#c9d0d4', '#e3d3b4', '#d3bfae', '#b9c7c0']),
      c2 = pick(['#c98a5e', '#6f9bb0', '#a9b86f', '#b96a5a', '#8f86a8']),
      r = R(),
      top = (X, h, Z) => {
        K.box(X, h, Z, 6, 3, 5, '#8d969c');
        K.box(X + 9, h, Z, 3, 1.6, 3, '#a9b1b6', 9, 0, 1);
      };
    if (R() < 0.38) {
      const m = Math.floor(R() * 4),
        t = () => pick(Bld.tone);
      if (m === 0)
        for (const s of [-1, 1]) {
          Bld.add('b4', x - w * 0.24, z + s * l * 0.27, s > 0 ? 2 : 0, t());
          Bld.add('b4', x + w * 0.24, z + s * l * 0.27, s > 0 ? 2 : 0, t());
        }
      else if (m === 1)
        for (const [a, b] of [
          [-0.32, -0.3],
          [0.3, -0.3],
          [-0.3, 0.3],
          [0.32, 0.3]
        ])
          Bld.add(R() < 0.5 ? 'b2' : 'b1', x + a * w, z + b * l, Math.floor(R() * 4), t());
      else if (m === 2)
        for (const [a, b] of [
          [-0.34, -0.28],
          [0, -0.3],
          [0.34, -0.28],
          [-0.32, 0.3],
          [0.3, 0.3]
        ])
          Bld.add(R() < 0.5 ? 'b5' : 'b3', x + a * w, z + b * l, b < 0 ? 0 : 2, t());
      else {
        Bld.add('b4', x, z - l * 0.3, 0, t());
        Bld.add('b2', x - w * 0.32, z + l * 0.26, 1, t());
        Bld.add('b5', x + w * 0.32, z + l * 0.26, 3, t());
      }
    } else if (r < 0.4)
      for (const s of [-1, 0, 1]) {
        const h = [27, 36, 45, 54, 66][Math.floor(R() * 5)];
        K.box(x, 0, z + s * l * 0.36, w * 0.86, h, 13, c, 3);
        K.box(x, 0, z + s * l * 0.36, 6, h + 1, 13.6, c2, 0);
        top(x - 20, h, z + s * l * 0.36);
      }
    else if (r < 0.7) {
      const h = 27 + Math.floor(R() * 4) * 7;
      K.box(x - w * 0.36, 0, z, 14, h, l * 0.9, c, 3);
      K.box(x, 0, z - l * 0.38, w * 0.7, h, 14, c, 0);
      K.box(x + w * 0.25, 0, z + l * 0.2, 20, h * 1.8, 20, c2, 3);
      top(x - w * 0.36, h, z);
      top(x + w * 0.22, h * 1.8, z + l * 0.2);
    } else
      for (const [a, b] of [
        [-0.28, -0.28],
        [0.28, -0.22],
        [-0.24, 0.28],
        [0.28, 0.3]
      ]) {
        const h = 48 + Math.floor(R() * 7) * 6;
        K.box(x + a * w, 0, z + b * l, 19, h, 19, R() < 0.5 ? c : c2, 3);
        K.box(x + a * w, 0, z + b * l, 20, h, 5, '#eceae4', 0);
        top(x + a * w, h, z + b * l);
      }
    for (const [a, b] of [
      [-0.12, 0.17],
      [0.4, -0.17],
      [-0.2, -0.16],
      [0.44, 0.45],
      [-0.46, 0.47]
    ])
      if (R() < 0.75) Grove.leaf(R, x + a * w, z + b * l);
    K.land(x + 6, z + 4, 22, 14, '#c9a56b', 2.9);
    K.box(x + 4, 0, z + 2, 2, 3, 6, '#c4342c', 9, 0, 1);
    K.box(x + 12, 0, z + 6, 5, 2, 2, '#2f6a8c', 9, 0, 1);
  }
  /* окраина: домики с садами */
  homes(x, z, w, l, R, pick) {
    const K = Kit;
    for (let i = 0; i < 4; i++)
      for (const s of [-1, 1]) {
        if (R() < 0.12) continue;
        const X = x - w / 2 + ((i + 0.5) * w) / 4,
          Z = z + s * l * 0.3,
          q = 10 + R() * 4,
          h = 4.5 + Math.floor(R() * 2) * 3;
        K.land(X, Z, w / 4 - 3, l * 0.42, pick(['#7f9f57', '#8aa962', '#74934f']), 2.8);
        Bld.cottage(X, Z, s > 0 ? 2 : 0, R, pick);
        if (R() < 0.42)
          R() < 0.35 ? Grove.fir(R, X + 9, Z + s * 13, 0.6) : Grove.leaf(R, X - 9, Z + s * 13, 0.75);
      }
  }
  stadium(x, z) {
    const K = Kit;
    K.land(x, z, 250, 226, '#a9aca8', 2.6);
    K.land(x, z, 104, 68, '#4f9a45', 2.9);
    for (let i = 0; i < 5; i++) K.land(x - 41.6 + i * 20.8, z, 10.4, 68, '#5aa84f', 3);
    K.land(x, z, 0.8, 68, '#ffffff', 3.1);
    for (const s of [-1, 1]) {
      K.land(x + s * 52, z, 0.6, 68, '#ffffff', 3.1);
      K.land(x, z + s * 34, 104, 0.6, '#ffffff', 3.1);
      K.land(x + s * 36, z, 0.5, 40, '#ffffff', 3.1);
      K.land(x + s * 44, z - 20, 16, 0.5, '#ffffff', 3.1);
      K.land(x + s * 44, z + 20, 16, 0.5, '#ffffff', 3.1);
      for (const t of [-3.7, 3.7]) K.box(x + s * 52.3, 0, z + t, 0.18, 2.5, 0.18, '#ffffff', 9, 0, 1);
      K.box(x + s * 52.3, 2.45, z, 0.18, 0.18, 7.6, '#ffffff', 9, 0, 1);
      K.box(x + s * 54, 0, z, 0.1, 2.2, 7.4, '#dfe6ea', 9, 0, 1);
    }
    Arena.put(this.scene, x, z);
  }
  park(x, z, R) {
    const K = Kit;
    K.land(x, z, 262, 366, '#6fa04c', 2.6);
    K.land(x, z, 8, 366, '#d8c79c', 2.8);
    K.land(x, z, 262, 7, '#d8c79c', 2.8);
    K.land(x + 54, z + 94, 104, 104, '#3f7fa8', 2.8);
    K.box(x, 0, z, 9, 4, 9, '#cfd6d9');
    for (let i = 0; i < 150; i++) {
      const a = (R() - 0.5) * 246,
        b = (R() - 0.5) * 350;
      if (
        Math.abs(a) < 9 ||
        Math.abs(b) < 8 ||
        (a > -4 && a < 112 && b > 38 && b < 150) ||
        (Math.abs(a + 70) < 44 && Math.abs(b + 80) < 26) ||
        (a < -20 && a > -110 && b > 52)
      )
        continue;
      if (i % 4) Grove.leaf(R, x + a, z + b);
      else Grove.fir(R, x + a, z + b, 0.8);
      if (i % 6 === 0) Grove.add('bush', x + a + 6, z + b + 3, 1.3);
    }
    const B = new THREE.BoxGeometry(1, 1, 1),
      P = [];
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      P.push(
        [B, '#eef2f4', Math.cos(a) * 26, Math.sin(a) * 26, 0, 10.6, 0.9, 1.6, 0, 0, a + Math.PI / 2],
        [
          B,
          ['#c4342c', '#e0a21a', '#2f6a8c', '#4b8d4a'][i % 4],
          Math.cos(a) * 29,
          Math.sin(a) * 29,
          0,
          3,
          3,
          3
        ]
      );
      if (i < 8) P.push([B, '#aeb8bf', 0, 0, 0, 52, 0.5, 0.5, 0, 0, a]);
    }
    this.folks.walk(x, z - 175, x, z + 175, 18);
    this.folks.walk(x - 125, z, x + 125, z, 14);
    this.folks.stay(x - 60, z + 90, 90, 80, 34);
    this.folks.stay(x - 60, z - 60, 60, 40, 24);
    this.wheel = new THREE.Mesh(K.merge(P), K.mat());
    this.wheel.position.set(x - 70, 33, z - 80);
    this.wheel.rotation.y = 0.5;
    this.wheel.renderOrder = 10;
    this.scene.add(this.wheel);
    (this.wheels = this.wheels || []).push(this.wheel);
    for (const s of [-1, 1]) K.box(x - 70 + s * 4, 0, z - 80 + s * 7, 2, 33, 2, '#8d979e');
    K.block(x - 70, z - 80, 60, 40, 62);
    for (let i = 0; i < 9; i++)
      K.box(
        x - 100 + R() * 70,
        0,
        z + 60 + R() * 90,
        7,
        4,
        7,
        ['#c4342c', '#e0a21a', '#2f6a8c'][i % 3],
        9,
        R()
      );
  }
  works(x, z, R) {
    const K = Kit;
    K.land(x, z, 410, 500, '#94928a', 2.6);
    for (let i = 0; i < 3; i++)
      Bld.add('fabr', x - 95, z - 170 + i * 150, 0, ['#e6d3b8', '#c9d2d6', '#d8c0a8'][i], 1.12);
    for (let i = 0; i < 3; i++) {
      K.box(x + 80, 0, z - 150 + i * 44, 7, 62, 7, '#b0563f');
      K.box(x + 80, 50, z - 150 + i * 44, 7.4, 5, 7.4, '#f0efe9');
    }
    for (let i = 0; i < 5; i++) {
      K.box(x + 140, 0, z - 190 + i * 40, 24, 22, 24, '#dfe4e6');
      K.box(x + 140, 0, z - 190 + i * 40, 24, 22, 24, '#d3dadd', 9, Math.PI / 4, 1);
    }
    K.box(x + 90, 0, z + 120, 90, 24, 120, '#c4bba8', 0);
  }
  /* новые здания: музей, мэрия, библиотека, пожарная часть, полиция, заправка, университет, парк аттракционов */
  lot(x, z, k, q, c, s, g) {
    const K = Kit;
    K.land(x, z, 118, 104, g || '#a5a89f', 2.6);
    Bld.add(k, x, z, q, c, s);
    for (const a of [-1, 1])
      for (let i = 0; i < 6; i++)
        if (i !== 2 && i !== 3) Grove.add(i % 2 ? 'oak3' : 'birch', x + a * 55, z - 42 + i * 17, 0.8);
    this.folks.stay(x, z + 30, 90, 30, 14);
  }
  museum(x, z) {
    this.lot(x, z, 'museum', 2, '#efe4cc');
  }
  hall(x, z) {
    this.lot(x, z, 'hall', 2, '#f0dcb0');
  }
  libr(x, z) {
    this.lot(x, z, 'libr', 2, '#dfe4e8', 1.7);
  }
  fire(x, z) {
    this.lot(x, z, 'fire', 2, '#f2efe8', 1.6);
  }
  pol(x, z) {
    this.lot(x, z, 'pol', 2, '#e3e9ee', 1.7);
  }
  gas(x, z) {
    this.lot(x, z, 'gas', 2, '#f2efe8', 1.8, '#6d7378');
  }
  uni(x, z) {
    this.lot(x, z, 'uni', 2, '#ead0a8', 1.1, '#8fa86a');
  }
  fair(x, z) {
    this.lot(x, z, 'fair', 2, '#ffffff', 1.05, '#8fae62');
    this.folks.stay(x, z, 90, 80, 44);
  }
  mall(x, z, R) {
    const K = Kit;
    K.land(x, z, 262, 106, '#7c8287', 2.6);
    Bld.add('mall', x - 62, z + 4, 2, '#efeae0', 0.88);
    Mall.front(this.scene, x, z, R);
  }
  /* вокзал и поезд */
  station(x, z, R) {
    const K = Kit;
    K.land(x, z, 118, 490, '#8b8478', 2.6);
    for (const a of [-1, 0, 1]) {
      K.land(x + 20 + a * 13, z, 2.4, 5600, '#5d5850', 2.7);
      K.land(x + 26.5 + a * 13, z, 4, 260, '#c9c6bd', 2.8);
    }
    K.box(x - 34, 0, z, 26, 15, 120, '#e2c79a', 0);
    K.roof(x - 34, 15, z, 30, 8, 120, '#7a3a2c');
    K.box(x - 34, 0, z, 30, 26, 22, '#ecd9b4', 4);
    K.roof(x - 34, 26, z, 32, 12, 24, '#7a3a2c', Math.PI / 2);
    for (const a of [-1, 0, 1]) K.box(x + 26.5 + a * 13, 5, z, 7, 0.6, 200, '#aeb8bf', 9, 0, 1);
    this.rail = x + 20;
    const g = K.geo,
      L = (X, z0) => {
        const q = Array.from({ length: 7 }, (_, i) => [X, 0, z0 + i * 24.2, i === 6 ? Math.PI : 0]);
        return [
          [g.fast, [q[0], q[6]]],
          [g.wagon, q.slice(1, 6)]
        ];
      };
    this.train = L(this.rail, 0).map(([a, b]) => {
      const m = K.put(a, b, true);
      this.scene.add(m);
      return m;
    });
    for (const [a, b] of L(x + 33, z - 80)) this.scene.add(K.put(a, b));
  }
  /* площадь: фонтан, памятник, клумбы, кафе под зонтиками */
  square(x, z, R) {
    const K = Kit;
    K.land(x, z, 118, 104, '#b9b1a0', 2.6);
    for (let i = -2; i <= 2; i++) {
      K.land(x + i * 22, z, 1, 104, '#a29a89', 2.7);
      K.land(x, z + i * 22, 118, 1, '#a29a89', 2.7);
    }
    for (const [w, r] of [
      [22, 0],
      [22, Math.PI / 4]
    ])
      K.box(x, 0, z, w, 0.9, w, '#cfd3d2', 9, r, 1);
    K.land(x, z, 18, 18, '#4f9cc4', 2.9);
    K.box(x, 0, z, 17, 1, 17, '#58a6cd', 2, Math.PI / 4, 1);
    K.box(x, 1, z, 4, 1.6, 4, '#dfe2e0', 9, 0, 1);
    K.box(x, 2.6, z, 1.2, 4, 1.2, '#e8f4fa', 9, 0, 1);
    K.box(x, 0, z - 40, 5, 3, 5, '#8b7f70', 9);
    K.box(x, 3, z - 40, 1.6, 6, 1.6, '#5f8a7c', 9);
    for (const s of [-1, 1])
      for (const t of [-1, 1]) {
        K.land(x + s * 34, z + t * 27, 26, 15, '#6fa04c', 2.8);
        K.land(
          x + s * 34,
          z + t * 27,
          20,
          9,
          ['#c4425a', '#d9a127', '#b45ab0', '#d8702c'][s + 1 + (t + 1) / 2],
          2.9
        );
        for (let i = 0; i < 4; i++) {
          Grove.add('oak3', x + s * (20 + i * 11), z + t * 42, 0.8);
          if (i < 3) Grove.add('bush', x + s * (24 + i * 10), z + t * 19, 0.9);
        }
        for (let i = 0; i < 4; i++)
          K.roof(
            x + s * 52,
            2.4,
            z + t * (6 + i * 5),
            4,
            1.3,
            4,
            ['#c4342c', '#f0e6d2', '#2f6a8c', '#e0a21a'][i]
          );
      }
    this.folks.stay(x, z, 100, 86, 58);
  }
  /* банк: колонны, ступени, площадка перед входом */
  bank(x, z) {
    const K = Kit;
    K.land(x, z, 118, 104, '#b3ada0', 2.6);
    Bld.add('bank', x, z - 6, 2, '#f1ead8');
    for (const s of [-1, 1]) {
      K.land(x + s * 42, z + 6, 26, 60, '#6fa04c', 2.8);
      for (let i = 0; i < 4; i++) Grove.add('oak3', x + s * 42, z - 16 + i * 15, 0.8);
    }
    this.folks.stay(x, z + 32, 70, 18, 8);
  }
  /* рынок: ряды цветных палаток */
  market(x, z, R) {
    const K = Kit;
    K.land(x, z, 118, 104, '#a9a294', 2.6);
    for (let j = 0; j < 6; j++)
      for (let i = 0; i < 11; i++) {
        const X = x - 50 + i * 10,
          Z = z - 42 + j * 17;
        if (R() < 0.08) continue;
        K.box(X, 0, Z, 7, 1.1, 3, '#b58a5a', 9, 0, 1);
        K.roof(
          X,
          2.6,
          Z,
          8,
          1.7,
          5.4,
          ['#c4342c', '#e0a21a', '#2f6a8c', '#f2ead6', '#4b8d4a', '#d8702c'][Math.floor(R() * 6)],
          Math.PI / 2
        );
      }
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) Grove.add('oak1', x + s * 57, z - 45 + i * 18, 0.75);
    this.folks.stay(x, z, 108, 92, 66);
  }
  /* спортивный городок: дорожка, поля, корты, площадка */
  sport(x, z, R, a, b) {
    const K = Kit,
      w = a * this.bx - 24,
      l = b * this.bz - 22;
    K.land(x, z, w, l, '#7fa35c', 2.6);
    const X = x - w * 0.2;
    K.land(X, z, 92, 172, '#b5563c', 2.7);
    K.land(X, z, 76, 156, '#58a24c', 2.8);
    for (let i = 0; i < 6; i++) K.land(X, z - 45 + i * 18, 64, 9, '#66b058', 2.9);
    K.land(X, z, 64, 0.7, '#ffffff', 3);
    for (const s of [-1, 1]) {
      K.land(X + s * 32, z, 0.7, 108, '#ffffff', 3);
      K.land(X, z + s * 54, 64, 0.7, '#ffffff', 3);
      K.box(X, 0, z + s * 54.5, 7.4, 2.5, 0.3, '#ffffff', 9, 0, 1);
    }
    K.box(X - 58, 0, z, 9, 5, 90, '#dfe4e8', 1);
    for (let i = 0; i < 4; i++) {
      const Z = z - l / 2 + 34 + i * 48,
        Q = x + w * 0.32;
      K.land(Q, Z, 40, 38, i % 2 ? '#2f6f9c' : '#3f8a5a', 2.8);
      K.land(Q, Z, 26, 24, i % 2 ? '#3b86ba' : '#4fa46c', 2.9);
      for (const t of [-1, 1]) {
        K.land(Q + t * 11.9, Z, 0.16, 11, '#ffffff', 3);
        K.land(Q, Z + t * 5.5, 23.8, 0.16, '#ffffff', 3);
        K.land(Q, Z + t * 4.1, 23.8, 0.12, '#ffffff', 3);
        K.land(Q + t * 6.4, Z, 0.12, 8.2, '#ffffff', 3);
      }
      K.land(Q, Z, 12.8, 0.12, '#ffffff', 3);
      (this.courts = this.courts || []).push([Q, 0, Z, 0]);
    }
    {
      const m = K.put(this.cg || Arena.court(), this.courts);
      this.scene.add(m);
    }
    Bld.add('club', x + w * 0.02, z + l / 2 - 40, 0, '#efe6d2', 0.62);
    for (let i = 0; i < 40; i++)
      Grove.add(
        ['oak1', 'birch', 'oak3'][i % 3],
        x + (i % 2 ? 1 : -1) * (w / 2 - 3),
        z - l / 2 + 6 + (i >> 1) * (l / 20),
        0.85
      );
    this.folks.stay(X - 50, z, 5, 84, 12);
    this.folks.stay(x + w * 0.32 + 23, z, 4, l * 0.7, 9);
  }
  /* аквапарк */
  pool(x, z, R) {
    const K = Kit;
    K.land(x, z, 118, 104, '#d8cda9', 2.6);
    K.land(x - 10, z + 8, 70, 26, '#46b0d8', 2.8);
    K.land(x - 26, z - 22, 34, 22, '#5cc2e2', 2.8, 0.3);
    K.land(x + 34, z - 18, 26, 26, '#46b0d8', 2.8, 0.7);
    for (let i = 0; i < 5; i++) K.land(x - 10, z - 1 + i * 4.6, 68, 0.4, '#e9f6fb', 2.9);
    K.box(x + 48, 0, z + 28, 6, 13, 6, '#e6eaec', 9);
    for (const [k, c] of [
      [0, '#c4342c'],
      [1, '#e0a21a'],
      [2, '#4b8d4a']
    ])
      for (let i = 0; i < 6; i++) K.box(x + 44 - i * 5, 11 - i * 2, z + 22 + k * 4, 6, 0.7, 1.8, c, 9, 0, 1);
    for (let i = 0; i < 34; i++)
      K.roof(
        x - 54 + (i % 17) * 6.6,
        2.1,
        z + (i < 17 ? 30 : -42) + R() * 4,
        3.4,
        1,
        3.4,
        ['#f2ead6', '#c4342c', '#2f6a8c', '#e0a21a'][i % 4]
      );
    K.box(x - 44, 0, z + 44, 26, 5, 10, '#f3efe4', 4);
    for (let i = 0; i < 12; i++) Grove.add('oak2', x + (i % 2 ? 57 : -57), z - 46 + i * 8, 0.8);
    this.folks.stay(x, z + 30, 100, 26, 30);
    this.folks.stay(x - 20, z - 38, 70, 16, 18);
  }
  /* сквер: дорожки крест-накрест, пруд, беседка, площадка, цветники, много деревьев */
  garden(x, z, R, a, b) {
    const K = Kit,
      w = (a || 1) * this.bx - 24,
      l = (b || 1) * this.bz - 24;
    K.land(x, z, w, l, '#6fa04c', 2.6);
    const g = Math.atan2(w, l);
    for (const s of [-1, 1]) K.land(x, z, 5, Math.hypot(w, l) - 8, '#d8c79c', 2.7, s * g);
    K.land(x, z, 26, 26, '#cfc3a4', 2.75, 0.78);
    K.box(x, 0, z, 7, 3.4, 7, '#f0ece0', 9, 0, 1);
    K.roof(x, 3.4, z, 9, 3.4, 9, '#a34e33');
    K.land(x + w * 0.28, z, 30, 40, '#3f7fa8', 2.8, 0.4);
    K.land(x - w * 0.28, z, 26, 20, '#d3b27c', 2.8);
    K.box(x - w * 0.28 - 5, 0, z, 3, 3.4, 3, '#c4342c', 9, 0, 1);
    K.box(x - w * 0.28 + 6, 0, z + 3, 7, 2.2, 1.4, '#2f6a8c', 9, 0, 1);
    for (let i = 0; i < 6; i++) {
      const q = (i / 6) * 6.28;
      K.land(
        x + Math.cos(q) * 21,
        z + Math.sin(q) * 21,
        8,
        5,
        ['#c4425a', '#d9a127', '#b45ab0'][i % 3],
        2.85,
        q
      );
      Grove.add('bush', x + Math.cos(q + 0.4) * 24, z + Math.sin(q + 0.4) * 24, 1);
    }
    const n = Math.round((w * l) / 190);
    for (let i = 0; i < n; i++) {
      const X = (R() - 0.5) * (w - 8),
        Z = (R() - 0.5) * (l - 8),
        u = Math.abs(Math.abs(X / w) - Math.abs(Z / l)) * Math.min(w, l);
      if (
        u < 6 ||
        Math.hypot(X, Z) < 28 ||
        Math.hypot(X - w * 0.28, Z) < 27 ||
        Math.hypot(X + w * 0.28, Z) < 18
      )
        continue;
      i % 5 ? Grove.leaf(R, x + X, z + Z, 0.95) : Grove.fir(R, x + X, z + Z, 0.8);
      if (i % 4 === 0) Grove.add('bush', x + X + 5, z + Z + 3, 1.1);
    }
    this.folks.walk(x - w / 2, z - l / 2, x + w / 2, z + l / 2, 9);
    this.folks.walk(x + w / 2, z - l / 2, x - w / 2, z + l / 2, 9);
    this.folks.stay(x, z, 40, 40, 16);
  }
  church(x, z) {
    const K = Kit;
    for (const a of [-50, 50]) for (let b = -40; b <= 40; b += 16) Grove.add('fir3', x + a, z + b, 0.8);
    K.land(x, z, 118, 104, '#a9a594', 2.6);
    K.land(x, z + 34, 30, 34, '#c9c2b0', 2.7);
    Bld.add('church', x, z - 4, 2);
  }
  school(x, z) {
    const K = Kit;
    for (let b = -44; b <= 44; b += 14) Grove.add('oak3', x + 56, z + b, 0.9);
    K.land(x, z, 118, 104, '#86a35e', 2.6);
    K.land(x, z, 92, 92, '#a5a196', 2.7);
    Bld.add('school', x, z, 0, '#efe2c8');
  }
  clinic(x, z) {
    const K = Kit;
    K.land(x, z, 118, 104, '#a5a9a7', 2.6);
    Bld.add('hosp', x - 18, z + 4, 2, '#f4f6f6');
    K.land(x + 42, z - 26, 24, 24, '#5a5f64', 3);
    K.land(x + 42 - 4, z - 26, 2.4, 14, '#ffffff', 3.1);
    K.land(x + 42 + 4, z - 26, 2.4, 14, '#ffffff', 3.1);
    K.land(x + 42, z - 26, 8, 2.4, '#ffffff', 3.1);
  }
  step(dt, p) {
    this.t += dt;
    if (this.wheels) for (const m of this.wheels) m.rotation.z = this.t * 0.12;
    this.spin(dt, p);
    this.posts.visible = p.y < 75 && Kit.eco < 1;
    const L0 = p.z - this.z0 < 4200;
    if (this.train) for (const m of this.train) m.visible = L0;
    if (!L0) return;
    const s = 2800 - ((this.t * 26) % 5700);
    if (!this.train) return;
    const [a, b] = this.train;
    Kit.set(a, 0, this.rail, 0, s, 0);
    Kit.set(a, 1, this.rail, 0, s + 145.2, Math.PI);
    for (let i = 0; i < 5; i++) Kit.set(b, i, this.rail, 0, s + 24.2 * (i + 1), 0);
    a.instanceMatrix.needsUpdate = b.instanceMatrix.needsUpdate = true;
  }
}

/* посёлки вдоль пути к полосе: дома, церковь, улица и дорога до шоссе. Вблизи стоят готовые домики, они красивее */
const VILLAGES = [
  [-640, 8300],
  [560, 7500],
  [-880, 6950],
  [520, 5250],
  [-930, 4550],
  [400, 3800],
  [-520, 2500],
  [380, 3060]
];

class Villages {
  constructor(scene, cars, folks) {
    const K = Kit;
    let sd = 909;
    const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647,
      pick = (a) => a[Math.floor(R() * a.length)],
      M = {};
    this.lamps = [];
    this.fine = [];
    this.yards = [];
    /* левая дорога долины и переезды через неё к шоссе */
    K.land(-780, 3300, 12, 11400, '#646a6f', 2.4);
    K.land(-780, 3300, 0.5, 11400, '#eef0ea', 3);
    for (const z of [7900, 3600, 1500]) {
      K.land(0, z, 1560, 11, '#646a6f', 2.45);
      K.land(0, z, 1560, 0.4, '#eef0ea', 3);
    }
    cars.add(-777, 9000, -777, 2900, 210, 17);
    cars.add(-783, 2900, -783, 9000, 210, 17);
    for (const z of [7900, 3600]) {
      cars.add(-780, z + 2.6, 770, z + 2.6, 240, 15);
      cars.add(770, z - 2.6, -780, z - 2.6, 240, 15);
    }
    VILLAGES.forEach(([x, z], v) => {
      folks.walk(x + 6, z - 150, x + 6, z + 150, 5);
      folks.walk(x - 6, z - 140, x - 6, z + 140, 3);
      cars.add(x + 2, z - 165, x + 2, z + 165, 190, 7);
      for (const s of [-1, 1]) for (let i = -2; i <= 2; i++) if (i) Grove.row(x + s * 9, z + i * 62, 0, 0.62);
      const s = Math.sign(x),
        e = s < 0 ? -780 : 770,
        W = 230,
        L = 330;
      K.land(x, z, W, L, '#8fa868', 2.1);
      K.land(x, z, 8, L + 20, '#6f7478', 2.5);
      K.land((x + e) / 2, z, Math.abs(e - x), 8, '#6f7478', 2.5);
      for (const q of [-100, 100]) K.land(x, z + q, W, 6, '#7a7f82', 2.4);
      for (let i = 0; i < 9; i++)
        for (const a of [-1, 1])
          for (const b of [0, 1]) {
            const X = x + a * (22 + b * 46 + R() * 6),
              Z = z - L / 2 + 18 + i * 37 + R() * 6;
            if (Math.abs(Z - z) < 10 || Math.abs(Math.abs(Z - z) - 100) < 9 || R() < 0.1) continue;
            K.land(X + a * 6, Z, 36, 30, pick(['#7f9f57', '#8aa962', '#74934f']), 2.3);
            Bld.cottage(X - a * 1.6, Z, a > 0 ? 1 : 3, R, pick);
            this.lamps.push([X, Z]);
            this.yards.push([X, Z, a]);
            if (R() < 0.6)
              R() < 0.5 ? Grove.fir(R, X + a * 13, Z + 11, 0.7) : Grove.leaf(R, X + a * 13, Z + 11, 0.8);
            if (R() < 0.3) Grove.add('bush', X - a * 9, Z + 9, 1);
          }
      if (v % 2 === 0) {
        const X = x + 88,
          Z = z + 40;
        K.box(X, 0, Z, 14, 11, 28, '#f3eee2', 9);
        K.roof(X, 11, Z, 16, 9, 30, '#6b4632');
        K.box(X, 0, Z + 17, 8, 24, 8, '#f3eee2', 9);
        K.roof(X, 24, Z + 17, 9, 15, 9, '#4f8a7a');
      }
    });
    for (const k in M) {
      M[k].sort((a, b) => a[2] - b[2]);
      const m = K.put(K.geo['h_' + k], M[k]);
      scene.add(m);
      this.fine.push({ m, z: M[k].map((q) => q[2]) });
    }
  }
  /* дома, которые остались позади, не рисуем */
  step(p, all) {
    for (const { m, z } of this.fine) {
      let n = 0;
      while (n < z.length && (all || z[n] < p.z + 500)) n++;
      m.count = n;
      m.visible = n > 0;
    }
  }
}
