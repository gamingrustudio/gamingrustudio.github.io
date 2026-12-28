/* Board 121.5 — bend.js: Bend — живые улицы. Город чертится на ровной сетке, а Bend плавно изгибает
   эту сетку: улицы, дома, машины и люди гнутся вместе. В каждой долине свой рисунок */
'use strict';

const Bend = {
  /* шаг и границы таблицы сдвигов */
  step: 32,
  x0: -4320,
  z0: -5120,
  nx: 271,
  nz: 420,
  on: false,
  /* пока true, координаты уже готовые и второй раз не гнутся */
  raw: false,
  lot: null,

  /* считаем сдвиги для всей долины: города даёт Region.towns, рисунок зависит от номера долины */
  set(towns, region) {
    const n = this.nx * this.nz;
    this.X = new Float32Array(n);
    this.Z = new Float32Array(n);
    this.towns = towns;
    this.region = region;
    towns.forEach((T, k) => this.town(T, region * 31 + k * 7 + 3, (region + k) % 4));
    this.on = true;
  },

  /* один город: крупные волны и повороты улиц вокруг площадей */
  town(T, seed, style) {
    const w = T.nx * T.bx,
      l = T.nz * T.bz,
      left = T.x0,
      top = T.z0 - l,
      h = (k) => Kit.hash(seed, k),
      waves = [],
      swirls = [];
    /* четыре рисунка: 0 — город у реки, длинные волны; 1 — старый город, улицы вьются вокруг площадей;
       2 — склон, улицы идут наискосок; 3 — новый город, мягкие дуги */
    const power = [1.35, 0.8, 1.1, 0.95][style];
    /* волна пары x и z с разными знаками поворачивает улицы, а не сплющивает кварталы */
    for (let k = 0; k < 3; k++) {
      const len = [1500, 2400, 3700][k] * (0.8 + h(k) * 0.5),
        /* мелкие волны почти убраны: улица либо прямая, либо идёт одной плавной дугой */
        size = [7, 40, 118][k] * power;
      waves.push([(Math.PI * 2) / len, size, h(k + 10) * 6.28, h(k + 20) * 6.28]);
    }
    /* кварталы разной ширины: где-то просторно, где-то тесно */
    const loose = [9 + h(60) * 5, 10 + h(61) * 6, (Math.PI * 2) / (760 + h(62) * 420), h(63) * 6];
    const turns = [2, 6, 3, 4][style];
    for (let k = 0; k < turns; k++)
      swirls.push([
        left + w * (0.2 + 0.6 * h(k + 30)),
        top + l * ((k + 0.5) / turns),
        Math.min(w, l / turns) * (0.5 + 0.25 * h(k + 40)),
        (k % 2 ? 1 : -1) * (0.2 + 0.14 * h(k + 50)) * [0.7, 1.25, 0.9, 1][style]
      ]);
    const raw = (x, z) => {
      let dx = 0,
        dz = 0;
      for (const [k, a, p, q] of waves) {
        dx += a * Math.sin(z * k + p);
        dz -= a * Math.sin(x * k + q);
      }
      dx += loose[0] * Math.sin(x * loose[2] + loose[3]);
      dz += loose[1] * Math.sin(z * loose[2] * 0.83 + loose[3] * 2);
      for (const [cx, cz, r, a] of swirls) {
        const X = x - cx,
          Z = z - cz,
          d = (X * X + Z * Z) / (r * r);
        if (d >= 1) continue;
        const t = a * (1 - d) * (1 - d),
          c = Math.cos(t),
          s = Math.sin(t);
        dx += X * c - Z * s - X;
        dz += X * s + Z * c - Z;
      }
      return [dx, dz];
    };
    /* у края города сдвиг сходит на нет: там шоссе, съезды и горы */
    const edge = 420,
      soft = (v) => {
        const t = clamp(v / edge, 0, 1);
        return t * t * (3 - 2 * t);
      },
      inside = (x, z) => soft(Math.min(x - left, left + w - x)) * soft(Math.min(z - top, top + l - z));
    /* на больших местах (стадион, зоопарк) сдвиг одинаковый: они остаются ровными */
    const flat = T.spots.map(([, a, b, c, d]) => {
      const x = T.x0 + (a + c / 2) * T.bx,
        z = T.z0 - (b + d / 2) * T.bz,
        [dx, dz] = raw(x, z),
        q = inside(x, z),
        W = (c * T.bx) / 2 + 10,
        L = (d * T.bz) / 2 + 10,
        /* у края города большому месту почти некуда сдвигаться */
        room = Math.max(0, Math.min(x - W - left, left + w - x - W, z - L - top, top + l - z - L)) * 0.24,
        far = Math.hypot(dx * q, dz * q) || 1,
        k = q * Math.min(1, room / far);
      return [x, z, W, L, dx * k, dz * k];
    });
    /* соседние большие места не должны разъезжаться в разные стороны: между ними порвётся улица */
    for (let round = 0; round < 200; round++)
      for (const a of flat)
        for (const b of flat) {
          if (a === b) continue;
          const gap = Math.max(
              30,
              Math.abs(a[0] - b[0]) - a[2] - b[2],
              Math.abs(a[1] - b[1]) - a[3] - b[3]
            ),
            can = gap * 0.24;
          for (const k of [4, 5]) {
            const d = a[k] - b[k],
              over = Math.abs(d) - can;
            if (over <= 0) continue;
            a[k] -= Math.sign(d) * over * 0.5;
            b[k] += Math.sign(d) * over * 0.5;
          }
        }
    const list = [];
    for (let j = 0; j < this.nz; j++)
      for (let i = 0; i < this.nx; i++) {
        const x = this.x0 + i * this.step,
          z = this.z0 + j * this.step;
        if (x <= left || x >= left + w || z <= top || z >= top + l) continue;
        const q = inside(x, z);
        let [dx, dz] = raw(x, z);
        dx *= q;
        dz *= q;
        let sum = 0,
          fx = 0,
          fz = 0,
          hold = 0;
        for (const [cx, cz, a, b, sx, sz] of flat) {
          const far = Math.max(Math.abs(x - cx) - a, Math.abs(z - cz) - b);
          if (far >= 430) continue;
          const t = far <= 0 ? 1 : 1 - far / 430,
            m = t * t * (3 - 2 * t),
            k = m / Math.max(1.0001 - m, 1e-4);
          sum += k;
          fx += sx * k;
          fz += sz * k;
          hold = Math.max(hold, m);
        }
        if (sum > 0) {
          dx = mix(dx, fx / sum, hold);
          dz = mix(dz, fz / sum, hold);
        }
        /* 1 — здесь большое место, сдвиг не трогаем */
        list.push([j * this.nx + i, dx, dz, hold > 0.97 ? 1 : 0]);
      }
    for (const [k, dx, dz] of list) {
      this.X[k] = dx;
      this.Z[k] = dz;
    }
    this.calm(list);
  },

  /* слишком сильный излом сглаживаем, чтобы дома не вылезали на дорогу */
  calm(list) {
    const { X, Z, nx, step } = this,
      limit = 0.3;
    for (let round = 0; round < 160; round++) {
      let bad = 0;
      for (const [k, , , fixed] of list) {
        if (fixed) continue;
        const a = (X[k + 1] - X[k - 1]) / (2 * step),
          b = (X[k + nx] - X[k - nx]) / (2 * step),
          c = (Z[k + 1] - Z[k - 1]) / (2 * step),
          d = (Z[k + nx] - Z[k - nx]) / (2 * step),
          over = Math.max(Math.abs(b + c), Math.abs(a) * 1.25, Math.abs(d) * 1.25);
        if (over <= limit) continue;
        bad++;
        X[k] = X[k] * 0.4 + (X[k - 1] + X[k + 1] + X[k - nx] + X[k + nx]) * 0.15;
        Z[k] = Z[k] * 0.4 + (Z[k - 1] + Z[k + 1] + Z[k - nx] + Z[k + nx]) * 0.15;
      }
      if (!bad) break;
    }
  },

  /* точка чертежа -> точка мира */
  at(x, z, out) {
    const o = out || [0, 0];
    o[0] = x;
    o[1] = z;
    if (!this.on) return o;
    const u = (x - this.x0) / this.step,
      v = (z - this.z0) / this.step,
      i = Math.floor(u),
      j = Math.floor(v);
    if (i < 0 || j < 0 || i >= this.nx - 1 || j >= this.nz - 1) return o;
    const k = j * this.nx + i,
      a = u - i,
      b = v - j,
      X = this.X,
      Z = this.Z,
      n = this.nx,
      p = (1 - a) * (1 - b),
      q = a * (1 - b),
      r = (1 - a) * b,
      s = a * b;
    o[0] += X[k] * p + X[k + 1] * q + X[k + n] * r + X[k + n + 1] * s;
    o[1] += Z[k] * p + Z[k + 1] * q + Z[k + n] * r + Z[k + n + 1] * s;
    return o;
  },

  /* место и направление сразу, для тысяч машин: o = [x, z, ux, uz] */
  car(x, z, ux, uz, o) {
    const u = (x - this.x0) / this.step,
      v = (z - this.z0) / this.step,
      i = Math.floor(u),
      j = Math.floor(v);
    o[0] = x;
    o[1] = z;
    o[2] = ux;
    o[3] = uz;
    if (!this.on || i < 0 || j < 0 || i >= this.nx - 1 || j >= this.nz - 1) return o;
    const k = j * this.nx + i,
      X = this.X,
      Z = this.Z,
      n = this.nx,
      a = u - i,
      b = v - j,
      x1 = X[k],
      x2 = X[k + 1],
      x3 = X[k + n],
      x4 = X[k + n + 1],
      z1 = Z[k],
      z2 = Z[k + 1],
      z3 = Z[k + n],
      z4 = Z[k + n + 1];
    if (!x1 && !x2 && !x3 && !x4 && !z1 && !z2) return o;
    const top = x1 + (x2 - x1) * a,
      low = x3 + (x4 - x3) * a,
      top2 = z1 + (z2 - z1) * a,
      low2 = z3 + (z4 - z3) * a;
    o[0] += top + (low - top) * b;
    o[1] += top2 + (low2 - top2) * b;
    const s = 1 / this.step,
      xx = (x2 - x1 + (x4 - x3 - x2 + x1) * b) * s,
      xz = (low - top) * s,
      zx = (z2 - z1 + (z4 - z3 - z2 + z1) * b) * s,
      zz = (low2 - top2) * s,
      dx = ux * (1 + xx) + uz * xz,
      dz = ux * zx + uz * (1 + zz),
      l = 1 / Math.sqrt(dx * dx + dz * dz);
    o[2] = dx * l;
    o[3] = dz * l;
    return o;
  },

  /* рисунок улиц другой долины: нужен большой карте */
  of(region) {
    if (region === this.region) return this;
    const C = this.saved || (this.saved = {});
    if (!C[region]) {
      const q = Object.create(this);
      q.set(Region.towns(region), region);
      C[region] = q;
    }
    return C[region];
  },

  /* точка мира -> точка чертежа */
  back(x, z, out) {
    const o = out || [0, 0];
    let u = x,
      v = z;
    for (let i = 0; i < 6; i++) {
      this.at(u, v, o);
      u += x - o[0];
      v += z - o[1];
    }
    o[0] = u;
    o[1] = v;
    return o;
  },

  /* куда смотрит в мире направление чертежа (ux, uz) */
  way(x, z, ux, uz, out) {
    const a = this.at(x - ux * 6, z - uz * 6, Bend.w1),
      b = this.at(x + ux * 6, z + uz * 6, Bend.w2),
      o = out || [0, 0],
      dx = b[0] - a[0],
      dz = b[1] - a[1],
      l = Math.hypot(dx, dz) || 1;
    o[0] = dx / l;
    o[1] = dz / l;
    return o;
  },

  /* ломаная чертежа -> плавная линия в мире */
  line(P) {
    const O = [];
    P.forEach((b, i) => {
      if (!i) return O.push(this.at(b[0], b[1]));
      const a = P[i - 1],
        n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 30));
      for (let k = 1; k <= n; k++) O.push(this.at(mix(a[0], b[0], k / n), mix(a[1], b[1], k / n)));
    });
    return O;
  },

  /* на сколько повёрнут квартал: среднее между улицами вдоль и поперёк */
  turn(x, z) {
    if (!this.on) return 0;
    const a = this.way(x, z, 1, 0, Bend.w3),
      r1 = Math.atan2(-a[1], a[0]),
      b = this.way(x, z, 0, 1, Bend.w3),
      r2 = Math.atan2(b[0], b[1]);
    return (r1 + r2) / 2;
  },

  /* насколько квартал перекошен: 0 ровный */
  skew(x, z) {
    if (!this.on) return 0;
    const a = this.way(x, z, 1, 0, Bend.w3),
      r1 = Math.atan2(-a[1], a[0]),
      b = this.way(x, z, 0, 1, Bend.w3);
    return Math.abs(r1 - Math.atan2(b[0], b[1]));
  },

  /* насколько квартал сжат: 1 обычный, меньше 1 тесный */
  tight(x, z) {
    if (!this.on) return 1;
    const a = this.at(x - 40, z, Bend.w1),
      b = this.at(x + 40, z, Bend.w2),
      w = Math.hypot(b[0] - a[0], b[1] - a[1]) / 80,
      c = this.at(x, z - 40, Bend.w1),
      d = this.at(x, z + 40, Bend.w2);
    return Math.min(1, w, Math.hypot(d[0] - c[0], d[1] - c[1]) / 80);
  },

  /* какую часть квартала можно застроить, чтобы ни один угол не вылез на улицу.
     w и l — ширина и длина застройки, L Q U D — полудороги слева, справа, сверху, снизу */
  fit(x, z, w, l, bx, bz, roads) {
    if (!this.on) return 1;
    this.hold(x, z);
    const T = this.lot,
      p = [0, 0];
    let k = 1;
    for (; k > 0.5; k -= 0.03) {
      let ok = true;
      for (const [a, b] of [
        [-1, -1],
        [1, -1],
        [-1, 1],
        [1, 1],
        [0, -1],
        [0, 1],
        [-1, 0],
        [1, 0]
      ]) {
        const X = (a * w * k) / 2,
          Z = (b * l * k) / 2;
        this.back(T.X + X * T.c + Z * T.s, T.Z - X * T.s + Z * T.c, p);
        const u = p[0] - x,
          v = p[1] - z;
        if (
          u < -bx / 2 + roads[0] ||
          u > bx / 2 - roads[1] ||
          v < -bz / 2 + roads[2] ||
          v > bz / 2 - roads[3]
        ) {
          ok = false;
          break;
        }
      }
      if (ok) break;
    }
    this.free();
    return k;
  },

  /* всё, что рисуется дальше, стоит на одном участке: участок поворачивается целиком */
  hold(x, z) {
    const [X, Z] = this.at(x, z),
      r = this.turn(x, z);
    this.lot = { x, z, X, Z, r, c: Math.cos(r), s: Math.sin(r) };
  },
  free() {
    this.lot = null;
  },

  /* место и поворот одной вещи */
  put(x, z) {
    const L = this.lot,
      o = Bend.o;
    if (L) {
      const a = x - L.x,
        b = z - L.z;
      o[0] = L.X + a * L.c + b * L.s;
      o[1] = L.Z - a * L.s + b * L.c;
      o[2] = L.r;
      return o;
    }
    this.at(x, z, o);
    o[2] = this.turn(x, z);
    return o;
  },

  /* ровно ли здесь: тогда ничего не пересчитываем */
  still(x, z) {
    if (!this.on || this.raw) return true;
    if (this.lot) return false;
    const i = Math.round((x - this.x0) / this.step),
      j = Math.round((z - this.z0) / this.step);
    if (i < 1 || j < 1 || i >= this.nx - 1 || j >= this.nz - 1) return true;
    const k = j * this.nx + i,
      X = this.X,
      Z = this.Z,
      n = this.nx;
    return !X[k] && !Z[k] && !X[k + 1] && !X[k - 1] && !X[k + n] && !X[k - n];
  },

  /* полотно дороги или тротуар режем на куски, каждый кусок ложится по изгибу */
  land(orig, a) {
    const [x, z, w, l, c, layer, rot] = a;
    if (rot || this.lot) {
      const o = this.put(x, z);
      orig.call(Kit, o[0], o[1], w, l, c, layer, (rot || 0) + o[2]);
      return;
    }
    const nx = Math.max(1, Math.ceil(w / 66)),
      nz = Math.max(1, Math.ceil(l / 60)),
      W = w / nx,
      L = l / nz,
      seam = 0.35,
      p = [0, 0],
      q = [0, 0],
      r = [0, 0],
      s = [0, 0];
    for (let i = 0; i < nx; i++)
      for (let j = 0; j < nz; j++) {
        const cx = x - w / 2 + (i + 0.5) * W,
          cz = z - l / 2 + (j + 0.5) * L;
        this.at(cx - W / 2, cz, p);
        this.at(cx + W / 2, cz, q);
        this.at(cx, cz - L / 2, r);
        this.at(cx, cz + L / 2, s);
        orig.call(Kit, (p[0] + q[0] + r[0] + s[0]) / 4, (p[1] + q[1] + r[1] + s[1]) / 4, W, L, c, layer, 0);
        const e = 1 + (nx > 1 ? seam / W : 0),
          f = 1 + (nz > 1 ? seam / L : 0);
        Kit.lands[Kit.lands.length - 1][7] = [
          (q[0] - p[0]) * e,
          (q[1] - p[1]) * e,
          (s[0] - r[0]) * f,
          (s[1] - r[1]) * f
        ];
      }
  },

  o: [0, 0, 0],
  w1: [0, 0],
  w2: [0, 0],
  w3: [0, 0],

  /* подменяем простые рисующие функции: им дают место на чертеже, а ставят они вещь в мир */
  hook() {
    const wrap = (obj, name, f) => {
      const orig = obj[name];
      obj[name] = function (...a) {
        return f(orig, a, obj);
      };
    };
    const once = (f) => {
      Bend.raw = true;
      try {
        return f();
      } finally {
        Bend.raw = false;
      }
    };
    /* коробки: x, y, z, ширина, высота, длина, цвет, окна, поворот, призрак */
    wrap(Kit, 'box', (orig, a) => {
      if (Bend.still(a[0], a[2])) return orig.apply(Kit, a);
      const o = Bend.put(a[0], a[2]);
      a[0] = o[0];
      a[2] = o[1];
      a[8] = (a[8] || 0) + o[2];
      return once(() => orig.apply(Kit, a));
    });
    wrap(Kit, 'roof', (orig, a) => {
      if (Bend.still(a[0], a[2])) return orig.apply(Kit, a);
      const o = Bend.put(a[0], a[2]);
      a[0] = o[0];
      a[2] = o[1];
      a[7] = (a[7] || 0) + o[2];
      return orig.apply(Kit, a);
    });
    wrap(Kit, 'land', (orig, a) => {
      if (!Bend.on || Bend.raw || a[5] < 1.5 || (Bend.still(a[0], a[1]) && a[2] < 90 && a[3] < 90))
        return orig.apply(Kit, a);
      if (!Bend.lot && Math.abs(a[0]) < 800 && a[2] < 60) return orig.apply(Kit, a);
      return Bend.land(orig, a);
    });
    wrap(Kit, 'thing', (orig, a) => {
      if (Bend.still(a[0], a[1])) return orig.apply(Kit, a);
      const o = Bend.put(a[0], a[1]);
      return orig.call(Kit, o[0], o[1], (a[2] || 0) + o[2], a[3], a[4]);
    });
    wrap(Kit, 'block', (orig, a) => {
      if (Bend.still(a[0], a[1])) return orig.apply(Kit, a);
      const o = Bend.put(a[0], a[1]);
      return orig.call(Kit, o[0], o[1], a[2], a[3], a[4], a[5], (a[6] || 0) + o[2]);
    });
    /* наборы одинаковых вещей: [x, y, z, поворот, размер, цвет] */
    wrap(Kit, 'put', (orig, [geo, list, free]) => {
      if (free || !Bend.on || Bend.raw) return orig.call(Kit, geo, list, free);
      const L = list.map((q) => {
        if (Bend.still(q[0], q[2])) return q;
        const o = Bend.put(q[0], q[2]),
          c = q.slice();
        c[0] = o[0];
        c[2] = o[1];
        c[3] = (q[3] || 0) + o[2];
        return c;
      });
      return once(() => orig.call(Kit, geo, L, free));
    });
    wrap(Grove, 'add', (orig, a) => {
      if (Bend.still(a[1], a[2])) return orig.apply(Grove, a);
      const o = Bend.put(a[1], a[2]);
      a[1] = o[0];
      a[2] = o[1];
      return orig.apply(Grove, a);
    });
    wrap(Grove, 'row', (orig, a) => {
      if (Bend.still(a[0], a[1])) return orig.apply(Grove, a);
      const o = Bend.put(a[0], a[1]);
      return orig.call(Grove, o[0], o[1], a[2] + (o[2] * 2) / Math.PI, a[3]);
    });
    wrap(Bld, 'add', (orig, a) => {
      if (Bend.still(a[1], a[2])) return orig.apply(Bld, a);
      const o = Bend.put(a[1], a[2]);
      a[1] = o[0];
      a[2] = o[1];
      a[6] = o[2];
      return once(() => orig.apply(Bld, a));
    });
  }
};
Bend.hook();
