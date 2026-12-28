/* Board 121.5 — autos.js: Autos — легковые машины. Кузов строится по цифрам: длина, высота, где капот, крыша и багажник.
   Своих видов четырнадцать, все придуманы для игры. Нос смотрит в -Z, белый цвет перекрашивается в цвет машины */
'use strict';

const Autos = {
  /* L длина, W ширина, H высота, c просвет, r колесо, f и b оси, n нос, h капот у стекла, d крышка сзади, t хвост,
     g стекло снизу, i стекло сверху, j крыша сзади, k низ заднего стекла, o завал боков, x что добавить */
  K: {
    city: { L: 3.6, W: 1.68, H: 1.54, c: 0.2, r: 0.3, f: -1.18, b: 1.18, n: 0.72, h: 0.94, d: 0.98, t: 0.92, g: -1.12, i: -0.42, j: 1.2, k: 1.66, o: 0.8, e: 'round' },
    hatch: { L: 4.1, W: 1.78, H: 1.48, c: 0.18, r: 0.32, f: -1.3, b: 1.3, n: 0.68, h: 0.92, d: 1.0, t: 0.95, g: -1.02, i: -0.2, j: 1.25, k: 1.86, o: 0.78 },
    sedan: { L: 4.6, W: 1.84, H: 1.45, c: 0.18, r: 0.33, f: -1.42, b: 1.36, n: 0.68, h: 0.93, d: 1.02, t: 0.96, g: -1.0, i: -0.16, j: 0.95, k: 1.6, o: 0.76 },
    lux: { L: 5.1, W: 1.92, H: 1.47, c: 0.18, r: 0.36, f: -1.6, b: 1.55, n: 0.74, h: 0.97, d: 1.05, t: 0.98, g: -0.98, i: -0.1, j: 1.1, k: 1.85, o: 0.76, x: 'chrome', e: 'line' },
    wagon: { L: 4.7, W: 1.84, H: 1.5, c: 0.19, r: 0.33, f: -1.42, b: 1.4, n: 0.69, h: 0.93, d: 1.0, t: 0.96, g: -1.0, i: -0.16, j: 1.85, k: 2.22, o: 0.78, x: 'rails' },
    cross: { L: 4.4, W: 1.86, H: 1.64, c: 0.24, r: 0.36, f: -1.34, b: 1.34, n: 0.82, h: 1.06, d: 1.12, t: 1.04, g: -1.06, i: -0.26, j: 1.4, k: 2.0, o: 0.8, x: 'clad', e: 'line' },
    suv: { L: 4.9, W: 1.98, H: 1.8, c: 0.27, r: 0.39, f: -1.5, b: 1.45, n: 0.94, h: 1.15, d: 1.2, t: 1.12, g: -1.1, i: -0.42, j: 1.95, k: 2.34, o: 0.83, x: 'rails' },
    jeep: { L: 4.3, W: 1.88, H: 1.86, c: 0.34, r: 0.42, f: -1.38, b: 1.32, n: 1.06, h: 1.12, d: 1.16, t: 1.14, g: -0.84, i: -0.6, j: 1.98, k: 2.08, o: 0.94, x: 'clad spare', e: 'round' },
    pick: { L: 5.3, W: 1.96, H: 1.8, c: 0.32, r: 0.4, f: -1.7, b: 1.6, n: 0.98, h: 1.14, d: 1.16, t: 1.14, g: -1.22, i: -0.56, j: 0.56, k: 0.72, o: 0.84, x: 'bed clad' },
    mini: { L: 4.8, W: 1.92, H: 1.78, c: 0.2, r: 0.33, f: -1.55, b: 1.5, n: 0.78, h: 1.04, d: 1.08, t: 1.02, g: -1.62, i: -0.62, j: 1.95, k: 2.32, o: 0.82 },
    coupe: { L: 4.5, W: 1.9, H: 1.32, c: 0.14, r: 0.35, f: -1.4, b: 1.34, n: 0.6, h: 0.86, d: 0.98, t: 0.94, g: -0.86, i: 0.02, j: 0.62, k: 1.72, o: 0.7, x: 'lip', e: 'line' },
    sport: { L: 4.5, W: 1.98, H: 1.18, c: 0.12, r: 0.36, f: -1.38, b: 1.32, n: 0.5, h: 0.78, d: 0.92, t: 0.88, g: -1.12, i: -0.1, j: 0.36, k: 1.7, o: 0.64, x: 'wing', e: 'line' },
    retro: { L: 4.0, W: 1.62, H: 1.5, c: 0.22, r: 0.32, f: -1.24, b: 1.22, n: 0.76, h: 0.96, d: 1.0, t: 0.84, g: -0.72, i: -0.32, j: 0.72, k: 1.24, o: 0.8, x: 'chrome', e: 'round' },
    van: { L: 5.6, W: 2.0, H: 2.4, c: 0.24, r: 0.36, f: -1.85, b: 1.75, n: 0.92, h: 1.2, d: 1.2, t: 1.2, g: -2.1, i: -1.2, j: 2.6, k: 2.74, o: 0.88, x: 'panel' }
  },
  /* старые имена из гаража и такси */
  same: { n1: 'sedan', n2: 'hatch', s1: 'sport', s2: 'coupe', taxi: 'sedan', cop: 'cross' },
  own: { taxi: '#f0b51e', cop: '#f4f6f7' },
  is(k) {
    const q = k.replace(/[_*]/, '');
    return !!(this.K[q] || this.same[q]);
  },
  M: {},
  model(name) {
    if (this.M[name]) return this.M[name];
    /* _ — простая издали, * — без колёс: у своей машины колёса отдельно */
    const far = name.endsWith('_'),
      k = name.replace(/[_*]/, ''),
      q = this.K[this.same[k] || k],
      B = new Shell(this.own[k]);
    this.body(B, q, far, k);
    this.cabin(B, q, far);
    if (!name.endsWith('*')) this.wheel(B, q, far);
    this.front(B, q, far);
    if (!far) this.extra(B, q);
    this.mark(B, q, k);
    return (this.M[name] = B.geo());
  },
  /* полуширина и высоты кузова в точке z */
  at(q, z) {
    const u = z / (q.L / 2),
      a = Math.abs(u),
      w = (q.W / 2) * (1 - (u < 0 ? 0.16 : 0.1) * Math.pow(a, 5)),
      S = (p, y0, y1) => {
        const s = clamp(p, 0, 1);
        return y0 + (y1 - y0) * (1 - (1 - s) * (1 - s));
      };
    let top;
    if (z < q.g && q === this.K.jeep) top = S(((z + q.L / 2) / (q.g + q.L / 2)) * 5, q.n, q.h);
    else if (z < q.g) top = S((z + q.L / 2) / (q.g + q.L / 2), q.n, q.h);
    else if (z > q.k) top = q.d + (q.t - q.d) * Math.pow((z - q.k) / Math.max(0.05, q.L / 2 - q.k), 2);
    else top = q.h + ((q.d - q.h) * (z - q.g)) / (q.k - q.g);
    let low = q.c + 0.1 * Math.pow(a, 8);
    const R = q.r * 1.16;
    for (const c of [q.f, q.b]) {
      const e = z - c;
      if (Math.abs(e) < R) low = Math.max(low, q.r + Math.sqrt(R * R - e * e));
    }
    return [w, Math.min(low, top - 0.12), top];
  },
  body(B, q, far, k) {
    const e = q.L / 2,
      Z = [-e, -e + 0.05, -e + 0.16, (-e + q.f - q.r * 1.16) / 2],
      R = q.r * 1.16,
      A = far ? [-1, -0.7, 0, 0.7, 1] : [-1, -0.98, -0.88, -0.66, -0.36, 0, 0.36, 0.66, 0.88, 0.98, 1];
    for (const c of [q.f, q.b]) for (const s of A) Z.push(c + s * R * 1.001);
    Z.push(q.g, 0, q.k, (e + q.b + R) / 2, e - 0.14, e - 0.04, e);
    Z.sort((a, b) => a - b);
    const L = Z.filter((z, i) => !i || z - Z[i - 1] > 0.004).map((z) => {
        const [w, y0, y1] = this.at(q, z),
          cap = Math.min(1, (e - Math.abs(z)) / 0.16),
          r = 1 - Math.pow(1 - cap, 2),
          sh = y1 - (0.1 + 0.05 * (1 - r)) * Math.min(1, (y1 - y0) / 0.4),
          m = y0 + (sh - y0) * 0.52,
          x = w * (0.93 + 0.07 * r);
        return [
          [x * 0.94, y0, z],
          [x, m, z],
          [x * 0.965, sh, z],
          [x * 0.86, y1 - 0.02 * (1 - r), z],
          [x * 0.5, y1 + 0.018 * r, z],
          [0, y1 + 0.025 * r, z]
        ];
      }),
      W = '#ffffff';
    for (const s of [-1, 1]) {
      B.sheet(L.map((p) => p.slice(0, 3)), W, s, false, true);
      B.sheet(L.map((p) => p.slice(2)), W, s, false, true);
    }
    /* нос и хвост закрыты */
    for (const [p, d] of [
      [L[0], -1],
      [L[L.length - 1], 1]
    ])
      for (const s of [-1, 1])
        B.sheet(
          [p, p.map((v) => [0, v[1], v[2] + 0.02 * d])].map((r) => r.slice(0, 5)),
          W,
          s,
          false,
          d > 0
        );
    /* днище и тёмные ниши колёс */
    {
      const y = Math.min(q.n, q.t) - 0.14;
      B.box(q.W * 0.74, y - q.c, q.L * 0.93, '#0c0e10', 0, (y + q.c) / 2, 0);
    }
    if (far) return;
    /* пороги, швы дверей, ручки */
    const x = (z) => this.at(q, z)[0],
      seam = (z) => {
        const [w, a, b] = this.at(q, z),
          y = b - 0.1,
          m = a + (y - a) * 0.52;
        for (const s of [-1, 1])
          B.sheet(
            [-0.008, 0.008].map((o) => [
              [w * 0.94 + 0.004, a + 0.05, z + o],
              [w + 0.004, m, z + o],
              [w * 0.965 + 0.004, y, z + o]
            ]),
            '#15181b',
            s,
            false,
            true
          );
      },
      two = q === this.K.coupe || q === this.K.sport || q === this.K.jeep || q === this.K.pick || q === this.K.city,
      a = Math.max(q.g + 0.12, q.f + R + 0.08),
      b = Math.min(q.j, q.b - R - 0.06);
    seam(a);
    seam(b);
    if (!two) seam((a + b) / 2 + 0.05);
    for (const z of two ? [b - 0.2] : [(a + b) / 2 - 0.14, b - 0.16])
      for (const s of [-1, 1]) B.box(0.03, 0.03, 0.17, q.x && /chrome/.test(q.x) ? '#c9ced2' : W, s * (x(z) + 0.004), this.at(q, z)[2] - 0.2, z);
    for (const s of [-1, 1]) B.box(0.06, 0.09, q.b - q.f - R * 2, '#1b1e21', s * (q.W / 2 - 0.05), q.c + 0.04, (q.f + q.b) / 2);
  },
  /* стёкла и крыша */
  cabin(B, q, far) {
    const G = '#05090d',
      W = '#ffffff',
      N = far ? 1 : 3,
      panel = /panel/.test(q.x || ''),
      yb = (z) => this.at(q, z)[2] - 0.03,
      wb = (z) => this.at(q, z)[0] * 0.87,
      wt = (q.W / 2) * q.o * 0.9,
      edge = (z0, y0, w0, z1, y1, w1, bulge) =>
        [0, 0.5, 1].map((t) => {
          const y = y0 + (y1 - y0) * t,
            z = z0 + (z1 - z0) * t,
            w = w0 + (w1 - w0) * t + 0.02 * Math.sin(Math.PI * t),
            r = [];
          for (let i = 0; i <= N * 2; i++) {
            const u = i / N - 1;
            r.push([w * u, y, z - bulge * (1 - u * u)]);
          }
          return r;
        }),
      top = q.H - 0.05,
      F = edge(q.g, yb(q.g), wb(q.g), q.i, top, wt, 0.1),
      D = edge(q.k, yb(q.k), wb(q.k), q.j, top, wt * 0.97, -0.07);
    B.sheet(F, G, 1, true);
    B.sheet(D, panel ? W : G, -1, true);
    /* крыша выпуклая */
    const Z = far ? [0, 1] : [0, 0.12, 0.5, 0.88, 1],
      roof = Z.map((t) => {
        const z = q.i + (q.j - q.i) * t,
          c = 0.05 * Math.sin(Math.PI * clamp(t * 0.8 + 0.1, 0, 1)),
          r = [];
        for (let i = 0; i <= N * 2; i++) {
          const u = i / N - 1,
            w = wt * (1 - 0.03 * t),
            b = t === 0 ? 0.1 * (1 - u * u) : t === 1 ? -0.07 * (1 - u * u) : 0;
          r.push([w * u, top + c * (1 - u * u * 0.9) + (t > 0 && t < 1 ? 0.02 : 0.004), z - b]);
        }
        return r;
      });
    B.sheet(roof, W, 1, true);
    /* бока: стекло целиком, поверх него стойки */
    const P = (t, up, o) => {
      const z = up ? q.i + (q.j - q.i) * t : q.g + (q.k - q.g) * t,
        y = up ? top + 0.004 : yb(z),
        w = up ? wt * (1 - 0.03 * t) : wb(z);
      return [w + (o || 0), y, z];
    };
    const T = far ? [0, 1] : [0, 0.25, 0.5, 0.75, 1],
      mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
    for (const s of [-1, 1]) {
      B.sheet(
        [0, 1].map((u) => T.map((t) => P(t, u))),
        panel ? W : G,
        s
      );
      const bar = (a0, a1, b0, b1, c) =>
        B.sheet(
          [
            [P(a0, 0, 0.007), P(a1, 0, 0.007)],
            [P(b0, 1, 0.007), P(b1, 1, 0.007)]
          ],
          c || W,
          s
        );
      const l = q.k - q.g,
        m = q.j - q.i;
      bar(-0.004, 0.05 / l, -0.004, 0.09 / m);
      if (panel) {
        bar(0.06 / l, 1.05 / l, 0.12 / m, 0.62 / m, G);
        continue;
      }
      bar(1 - (0.16 + Math.max(0, l - m - 1) * 0.12) / l, 1.004, 1 - 0.2 / m, 1.004);
      if (far) continue;
      const at = q.L > 4.2 && m > 0.9 ? [0.46, 0.8] : [0.62];
      for (const t of at) if (t < 0.7 || m > 1.6) bar(t - 0.035 / l, t + 0.035 / l, t - 0.05 / m, t + 0.03 / m, t < 0.7 ? '#0f1316' : W);
      /* кромка крыши и подоконная линия */
      B.sheet(
        [0.9, 1].map((u) => T.map((t) => mix(P(t, 0, 0.009), P(t, 1, 0.009), u))),
        W,
        s
      );
      if (/chrome/.test(q.x || ''))
        B.sheet(
          [0, 0.05].map((u) => T.map((t) => mix(P(t, 0, 0.012), P(t, 1, 0.012), u))),
          '#cfd4d8',
          s
        );
    }
    if (!far && !panel)
      for (const s of [-1, 1]) {
        const z = q.g + 0.34,
          x = s * (this.at(q, z)[0] + 0.05);
        B.box(0.17, 0.12, 0.1, W, x, yb(z) + 0.1, z);
        B.box(0.13, 0.09, 0.012, '#8fa3ad', x, yb(z) + 0.1, z + 0.052);
      }
  },
  wheel(B, q, far) {
    for (const z of [q.f, q.b])
      for (const s of [-1, 1]) this.tyre(B, q, far, s * (q.W / 2 - 0.03), z, s);
  },
  /* одно колесо: внешняя сторона в точке x */
  tyre(B, q, far, x, z, s) {
    const n = far ? 8 : 16,
      i = x - s * 0.22,
      at = (r, a, X) => [X, q.r + Math.cos(a) * r, z + Math.sin(a) * r],
      ring = (r, X) => Array.from({ length: n + 1 }, (_, j) => at(r, (j / n) * Math.PI * 2, X));
    B.sheet([ring(q.r, i), ring(q.r, x - s * 0.02)], '#101214', -s, true);
    if (far) {
      B.sheet([ring(q.r, x - s * 0.02), ring(0.001, x)], '#4c5358', -s, true);
      return;
    }
    B.sheet([ring(q.r, x - s * 0.02), ring(q.r * 0.7, x)], '#17191b', -s, true);
    /* диск со спицами: светлые и тёмные дольки */
    B.sheet([ring(q.r * 0.7, x), ring(q.r * 0.62, x - s * 0.03)], '#c3c9cd', -s, true);
    for (let j = 0; j < 10; j++) {
      const a = (j / 10) * Math.PI * 2,
        d = j % 2 ? 0.42 : 0.2;
      B.sheet(
        [
          [at(q.r * 0.63, a - d, x - s * 0.03), at(q.r * 0.63, a + d, x - s * 0.03)],
          [at(q.r * 0.14, a - 0.3, x - s * 0.012), at(q.r * 0.14, a + 0.3, x - s * 0.012)]
        ],
        j % 2 ? '#1a1d20' : '#d4d9dc',
        -s,
        true
      );
    }
    B.sheet([ring(q.r * 0.16, x - s * 0.008), ring(0.001, x)], '#8f979c', -s, true);
  },
  /* фары, решётка, бампер, номера */
  front(B, q, far) {
    const e = q.L / 2,
      w = this.at(q, -e + 0.03)[0],
      y = q.n - 0.13,
      L = '#fff6df',
      R = '#b3141a',
      ye = q.t - 0.2,
      we = this.at(q, e - 0.03)[0];
    for (const s of [-1, 1]) {
      if (q.e === 'round' && !far) {
        B.disc(0.115, s * w * 0.68, y, -e - 0.024, '#c3c9cd', -1);
        B.disc(0.092, s * w * 0.68, y, -e - 0.03, L, -1);
      } else {
        const h = q.e === 'line' ? 0.07 : 0.12;
        B.box(w * 0.4, h, 0.07, L, s * w * 0.68, y + (q.e === 'line' ? 0.03 : 0), -e + 0.022);
        B.box(0.05, h, 0.2, L, s * (w * 0.97 - 0.012), y + (q.e === 'line' ? 0.03 : 0), -e + 0.1);
      }
      if (/panel|rails/.test(q.x || '') && q.L > 4.6 && q.t > 0.9) B.box(0.12, 0.4, 0.05, R, s * (we * 0.9 - 0.04), ye - 0.02, e - 0.012);
      else B.box(we * 0.42, q.e === 'line' ? 0.075 : 0.13, 0.06, R, s * we * 0.72, ye, e - 0.008);
    }
    if (q.e === 'line') B.box(we * 1.1, 0.03, 0.06, R, 0, ye, e - 0.01);
    if (far) return;
    const C = /chrome/.test(q.x || '') ? '#c9ced2' : '#101316';
    B.box(w * 0.86, 0.13, 0.05, C, 0, y - 0.02, -e - 0.002);
    if (C !== '#101316') for (let i = -3; i < 4; i++) B.box(0.03, 0.1, 0.02, '#1a1d20', i * w * 0.11, y - 0.02, -e - 0.028);
    B.box(w * 1.5, 0.12, 0.06, '#14171a', 0, q.c + 0.13, -e + 0.02);
    B.box(we * 1.6, 0.14, 0.06, '#14171a', 0, q.c + 0.13, e - 0.02);
    B.box(0.46, 0.105, 0.02, '#f4f5f2', 0, q.c + 0.27, -e - 0.022);
    B.box(0.46, 0.105, 0.02, '#f4f5f2', 0, ye - 0.16, e + 0.024);
    for (const s of [-1, 1]) B.box(0.1, 0.05, 0.06, '#9aa1a6', s * we * 0.6, q.c + 0.09, e + 0.004);
  },
  extra(B, q) {
    const x = q.x || '',
      e = q.L / 2;
    if (/rails/.test(x))
      for (const s of [-1, 1]) B.box(0.035, 0.035, (q.j - q.i) * 0.86, '#a8afb4', s * (q.W / 2) * q.o * 0.8, q.H + 0.03, (q.i + q.j) / 2);
    if (/clad/.test(x))
      for (const z of [q.f, q.b])
        for (const s of [-1, 1]) {
          const R = q.r * 1.16,
            r = [R, R + 0.055].map((d) =>
              Array.from({ length: 9 }, (_, i) => {
                const a = -1.45 + (i / 8) * 2.9,
                  Z = z + Math.sin(a) * d;
                return [this.at(q, z)[0] + 0.012, q.r + Math.cos(a) * d, Z];
              })
            );
          B.sheet(r, '#1a1d1f', -s);
        }
    if (/spare/.test(x)) {
      B.disc(q.r, 0, 1.02, e + 0.17, '#121416', 1);
      B.disc(q.r * 0.6, 0, 1.02, e + 0.176, '#c3c9cd', 1);
      B.box(0.5, 0.5, 0.15, '#121416', 0, 1.02, e + 0.08);
    }
    if (/bed/.test(x)) B.box(q.W * 0.74, 0.03, e - q.k - 0.22, '#131618', 0, q.d + 0.016, (q.k + e) / 2);
    if (/lip/.test(x)) B.box(q.W * 0.72, 0.035, 0.16, '#ffffff', 0, q.t + 0.05, e - 0.1);
    if (/wing/.test(x)) {
      B.box(q.W * 0.82, 0.03, 0.26, '#14171a', 0, q.t + 0.24, e - 0.16);
      for (const s of [-1, 1]) B.box(0.03, 0.2, 0.14, '#14171a', s * q.W * 0.3, q.t + 0.13, e - 0.18);
    }
  },
  /* служебная раскраска */
  mark(B, q, k) {
    const side = (z0, z1, y, h, c) => {
      for (const s of [-1, 1])
        B.sheet(
          [0, 1].map((v) =>
            [0, 0.25, 0.5, 0.75, 1].map((t) => {
              const z = z0 + (z1 - z0) * t;
              return [this.at(q, z)[0] + 0.006, y + v * h, z];
            })
          ),
          c,
          s
        );
    };
    const z = (q.i + q.j) / 2;
    if (k === 'taxi') {
      B.box(0.52, 0.15, 0.2, '#fff3b0', 0, q.H + 0.09, z);
      B.box(0.56, 0.03, 0.24, '#15181b', 0, q.H + 0.02, z);
      for (let i = 0; i < 10; i++) side(-1 + i * 0.2, -0.9 + i * 0.2, 0.56 + (i % 2) * 0.06, 0.06, '#15181b');
    }
    if (k === 'cop') {
      side(-0.94, 0.94, 0.62, 0.2, '#1f56b8');
      B.box(1.05, 0.05, 0.24, '#14171a', 0, q.H + 0.04, z - 0.2);
      B.box(0.42, 0.1, 0.22, '#1d5cff', -0.3, q.H + 0.11, z - 0.2);
      B.box(0.42, 0.1, 0.22, '#e8202a', 0.3, q.H + 0.11, z - 0.2);
    }
  }
};

/* своя машина: колёса крутятся и поворачивают, кузов качается отдельно и мнётся от ударов */
const Rig = {
  W: {},
  wheel(k) {
    if (this.W[k]) return this.W[k];
    const B = new Shell(),
      q = Autos.K[Autos.same[k] || k];
    Autos.tyre(B, Object.assign({}, q), false, 0, 0, 1);
    const g = B.geo(),
      P = g.attributes.position;
    for (let i = 0; i < P.count; i++) P.setY(i, P.getY(i) - q.r);
    return (this.W[k] = g);
  },
  /* m — кузов на сцене, k — вид машины */
  fit(m, k) {
    const K = Autos.K[Autos.same[k] || k],
      w = new THREE.InstancedMesh(this.wheel(k), Forge.gloss(), 4);
    w.frustumCulled = false;
    w.renderOrder = 11;
    w.setColorAt(0, new THREE.Color('#ffffff'));
    w.instanceColor.array.fill(1);
    m.geometry = Autos.model(k + '*').clone();
    m.geometry.shiny = true;
    m.add(w);
    m.rig = { k, K, w, spin: 0, dmg: 0, base: null };
    return m;
  },
  /* поставить колёса: q — машина, dt — сколько прошло */
  step(q, dt) {
    const R = q.own && q.own.rig;
    if (!R) return;
    const { K, w } = R,
      o = this.o || (this.o = new THREE.Object3D()),
      c = Math.cos(q.r),
      s = Math.sin(q.r);
    R.spin = (R.spin - ((q.v || 0) * (dt || 0)) / K.r) % 6.2832;
    let i = 0;
    o.rotation.order = 'YXZ';
    for (const z of [K.f, K.b])
      for (const e of [-1, 1]) {
        const x = e * (K.W / 2 - 0.03),
          /* колесо остаётся на дороге, а в прыжке чуть провисает */
          y = (q.y || 0) + K.r - (q.fly ? 0.07 : 0);
        o.position.set(q.x + c * x + s * z, y, q.z - s * x + c * z);
        o.rotation.set(e > 0 ? R.spin : -R.spin, q.r + (e > 0 ? 0 : Math.PI) + (z < 0 ? -(q.st || 0) * 0.5 : 0), 0);
        o.updateMatrix();
        w.setMatrixAt(i++, o.matrix);
      }
    w.instanceMatrix.needsUpdate = true;
  },
  /* вмятина: точка в мире, откуда бьют, сила удара в метрах в секунду */
  dent(q, X, Z, v) {
    const R = q.own && q.own.rig;
    if (!R || v < 4) return;
    const g = q.own.geometry,
      P = g.attributes.position,
      C = g.attributes.color,
      c = Math.cos(q.r),
      s = Math.sin(q.r),
      dx = X - q.x,
      dz = Z - q.z,
      K = R.K,
      /* в координаты машины */
      lx = clamp(dx * c - dz * s, -K.W / 2, K.W / 2),
      lz = clamp(dx * s + dz * c, -K.L / 2, K.L / 2),
      ly = 0.62,
      l = Math.hypot(lx, lz) || 1,
      nx = Math.abs(lz) > K.L * 0.36 ? 0 : -Math.sign(lx),
      nz = nx ? 0 : -Math.sign(lz),
      deep = Math.min(0.34, 0.05 + v * 0.011),
      far = 0.75 + v * 0.018;
    if (!R.base) {
      R.base = P.array.slice();
      R.ink = C.array.slice();
    }
    for (let i = 0; i < P.count; i++) {
      const j = i * 3,
        a = R.base[j] - lx,
        b = R.base[j + 1] - ly,
        e = R.base[j + 2] - lz,
        d = Math.sqrt(a * a + b * b * 1.4 + e * e) / far;
      if (d >= 1) continue;
      const n = 0.6 + 0.8 * Kit.hash(Math.round(R.base[j] * 7), Math.round(R.base[j + 1] * 9 + R.base[j + 2] * 5)),
        f = deep * (1 - d) * (1 - d) * n;
      /* мнём вглубь, но не бесконечно */
      P.array[j] = clamp(P.array[j] + nx * f, R.base[j] - 0.4, R.base[j] + 0.4);
      P.array[j + 1] -= f * 0.18;
      P.array[j + 2] = clamp(P.array[j + 2] + nz * f, R.base[j + 2] - 0.45, R.base[j + 2] + 0.45);
      const k = 1 - 0.3 * (1 - d);
      C.array[j] *= k;
      C.array[j + 1] *= k;
      C.array[j + 2] *= k;
    }
    P.needsUpdate = C.needsUpdate = true;
    g.computeVertexNormals();
    R.dmg += v;
  },
  /* мастер выправляет кузов и красит заново */
  fix(q) {
    const R = q.own && q.own.rig;
    if (!R || !R.base) return;
    const g = q.own.geometry;
    g.attributes.position.array.set(R.base);
    g.attributes.color.array.set(R.ink);
    g.attributes.position.needsUpdate = g.attributes.color.needsUpdate = true;
    g.computeVertexNormals();
    R.dmg = R.told = 0;
    R.base = R.ink = null;
  },
  /* вызвали из гаража: машина та же, со всеми вмятинами */
  keep(old, q) {
    const a = old && old.own && old.own.rig,
      b = q && q.own && q.own.rig;
    if (!a || !b) return;
    q.own.geometry.dispose();
    q.own.geometry = old.own.geometry;
    Object.assign(b, { dmg: a.dmg, told: a.told, base: a.base, ink: a.ink });
  },
  /* сильно побитая машина дымит из-под капота */
  smoke(q, dt) {
    const R = q.own && q.own.rig;
    if (!R || R.dmg < 60) return;
    this.t = (this.t || 0) - dt;
    if (this.t > 0) return;
    this.t = 0.12;
    const d = R.K.f - 0.1;
    Nature.puff(q.x + Math.sin(q.r) * d, (q.y || 0) + 1, q.z + Math.cos(q.r) * d, 0.3, 1.3, 0.2, 0.5, 1.3, 1.5, 0.3);
    if (!R.told) {
      R.told = 1;
      app.radio.say('Машина дымит. Её починят в мастерской торгового центра', 4, 1, 'Мастер');
    }
  }
};

/* собирает листы и бруски в одну модель */
class Shell {
  constructor(body) {
    this.body = body || '#ffffff';
    this.P = [];
    this.C = [];
    this.I = [];
    this.c = new THREE.Color();
  }
  /* белое красится в цвет машины. Остальному ставим минус: краска кузова его не трогает (см. Forge.gloss) */
  paint(color) {
    const c = this.c.set(color === '#ffffff' ? this.body : color),
      k = color === '#ffffff' ? 1 : -1;
    return [c.r, c.g, c.b].map((v) => Math.max(v, 0.002) * k);
  }
  /* сетка точек строками. s — сторона машины: -1 отражает лист влево. whole — точки уже с обеих сторон */
  sheet(R, color, s, whole, turn) {
    const o = this.P.length / 3,
      n = R[0].length,
      c = this.paint(color);
    for (const r of R)
      for (const [x, y, z] of r) {
        this.P.push(whole ? x : x * s, y, z);
        this.C.push(...c);
      }
    for (let i = 0; i < R.length - 1; i++)
      for (let j = 0; j < n - 1; j++) {
        const a = o + i * n + j,
          b = a + 1,
          d = a + n,
          e = d + 1;
        if (s > 0 !== !!turn) this.I.push(a, d, b, b, d, e);
        else this.I.push(a, b, d, b, e, d);
      }
  }
  box(w, h, d, color, x, y, z) {
    const c = this.paint(color),
      g = new THREE.BoxGeometry(w, h, d),
      p = g.attributes.position.array,
      o = this.P.length / 3;
    for (let i = 0; i < p.length; i += 3) {
      this.P.push(p[i] + x, p[i + 1] + y, p[i + 2] + z);
      this.C.push(...c);
    }
    for (const i of g.index.array) this.I.push(o + i);
  }
  disc(r, x, y, z, color, s) {
    const n = 14,
      ring = (q) => Array.from({ length: n + 1 }, (_, i) => [x + Math.cos((i / n) * 6.2832) * q, y + Math.sin((i / n) * 6.2832) * q, z]);
    this.sheet([ring(r), ring(0.001)], color, -s, true);
  }
  geo() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.P, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.C, 3));
    g.setIndex(this.I);
    g.computeVertexNormals();
    g.shiny = true;
    return g;
  }
}
