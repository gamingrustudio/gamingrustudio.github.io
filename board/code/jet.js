/* Board 121.5 — jet.js: Jet — наш лайнер. Весь построен из кода: корпус, крылья, двигатели, хвост и рисунок на бортах */
'use strict';

const Jet = {
  /* сетка из колец: P[ряд][точка] = [x, y, z], U — место на картинке */
  loft(P, U, c, flip) {
    const n = P.length,
      k = P[0].length,
      V = [],
      T = [],
      I = [];
    for (let i = 0; i < n; i++)
      for (let j = 0; j < k; j++) {
        V.push(...P[i][j]);
        T.push(...(U ? U(i, j) : [0.5, 0.005]));
      }
    for (let i = 0; i < n - 1; i++)
      for (let j = 0; j < k - 1; j++) {
        const a = i * k + j,
          b = a + 1,
          d = a + k,
          e = d + 1;
        flip ? I.push(a, d, b, b, d, e) : I.push(a, b, d, b, e, d);
      }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(V, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2));
    g.setIndex(I);
    g.computeVertexNormals();
    const N = g.attributes.normal,
      v = new THREE.Vector3(),
      w = new THREE.Vector3();
    for (let i = 0; i < n; i++) {
      const a = i * k,
        b = a + k - 1;
      if (Math.hypot(V[a * 3] - V[b * 3], V[a * 3 + 1] - V[b * 3 + 1], V[a * 3 + 2] - V[b * 3 + 2]) > 0.001)
        continue;
      v.fromBufferAttribute(N, a).add(w.fromBufferAttribute(N, b)).normalize();
      N.setXYZ(a, v.x, v.y, v.z);
      N.setXYZ(b, v.x, v.y, v.z);
    }
    const q = new THREE.Color(c);
    g.setAttribute(
      'color',
      new THREE.Float32BufferAttribute(Array.from({ length: n * k }, () => [q.r, q.g, q.b]).flat(), 3)
    );
    return g;
  },
  join(L) {
    const V = [],
      N = [],
      T = [],
      C = [],
      I = [];
    for (const g of L) {
      const o = V.length / 3;
      V.push(...g.attributes.position.array);
      N.push(...g.attributes.normal.array);
      T.push(...g.attributes.uv.array);
      C.push(...g.attributes.color.array);
      for (const i of g.index.array) I.push(i + o);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(V, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2));
    g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
    g.setIndex(I);
    return g;
  },
  /* крыло от корня к концу. S: [x, y, z передней кромки, хорда, толщина]; up — стоит вертикально, как киль */
  wing(S, c, side, up) {
    const prof = [
        [0, 0],
        [0.04, 0.42],
        [0.25, 1],
        [0.6, 0.72],
        [1, 0.04],
        [0.6, -0.42],
        [0.25, -0.6],
        [0.04, -0.3],
        [0, 0]
      ],
      P = S.map(([x, y, z, ch, t]) =>
        prof.map(([u, v]) => (up ? [v * t * 0.5, y, z + u * ch] : [side * x, y + v * t * 0.5, z + u * ch]))
      ),
      e = P[P.length - 1],
      m = [0, 1].map((q) => e.reduce((s, a) => s + a[q], 0) / e.length);
    P.push(e.map((a) => [m[0], m[1], a[2]]));
    return this.loft(P, null, c, up ? true : side < 0);
  },
  /* тело вращения вдоль z: R — [z, радиус] */
  tube(R, x, y, c, n, flip) {
    return this.loft(
      R.map(([z, r]) =>
        Array.from({ length: n + 1 }, (_, i) => {
          const a = (i / n) * Math.PI * 2;
          return [x + Math.sin(a) * r, y - Math.cos(a) * r, z];
        })
      ),
      null,
      c,
      !flip
    );
  },
  Z0: -18.6,
  LEN: 37.6,
  Y: 3.65,
  /* корпус: [z, половина ширины, верх, низ] */
  hull: [
    [-18.6, 0.03, 3.29, 3.23],
    [-18.52, 0.26, 3.5, 2.99],
    [-18.3, 0.5, 3.71, 2.74],
    [-17.9, 0.77, 3.95, 2.47],
    [-17.4, 1.01, 4.18, 2.26],
    [-16.85, 1.21, 4.4, 2.08],
    [-16.45, 1.34, 4.68, 1.98],
    [-16.0, 1.46, 4.97, 1.89],
    [-15.5, 1.58, 5.22, 1.82],
    [-14.9, 1.7, 5.41, 1.76],
    [-14.1, 1.82, 5.54, 1.72],
    [-13.1, 1.91, 5.6, 1.69],
    [-12, 1.96, 5.62, 1.68],
    [-8, 1.97, 5.62, 1.68],
    [-3, 1.97, 5.62, 1.62],
    [3, 1.97, 5.62, 1.62],
    [7.5, 1.97, 5.62, 1.68],
    [9.5, 1.92, 5.62, 1.86],
    [12, 1.7, 5.6, 2.4],
    [14.5, 1.3, 5.52, 3.1],
    [16.8, 0.8, 5.36, 3.82],
    [18.4, 0.36, 5.12, 4.42],
    [19, 0.1, 4.92, 4.66]
  ],
  /* у каждого самолёта свой силуэт: form меняет общий корпус.
     nose — насколько вытянут нос, deck — второй этаж, sweep — хвост круто поднят снизу, fat — толщина, slim — нос тоньше */
  shape(f) {
    const q = f.form;
    if (!q) return this.hull;
    const ease = (v, a, b) => {
      const t = clamp((v - a) / (b - a), 0, 1);
      return t * t * (3 - 2 * t);
    };
    return this.hull.map(([z, w, t, b]) => {
      const d = clamp((-12 - z) / 6.6, 0, 1),
        mid = 3.65,
        fat = q.fat || 1;
      let W = w * (1 + (fat - 1) * (1 - d * 0.6)),
        T = mid + (t - mid) * fat,
        B = mid + (b - mid) * fat;
      T += (q.deck || 0) * ease(z, -15.4, -12.4) * (1 - ease(z, 4, 15));
      const lift = (q.sweep || 0) * ease(z, 4, 14.5) * (1 - 0.35 * ease(z, 14.5, 19));
      B = Math.min(B + lift, T - 0.35);
      const s = (q.slim || 0) * ease(d, 0.05, 1);
      W *= 1 - s;
      T = mix(T, 3.3, s * 0.8);
      B = mix(B, 3.1, s * 0.8);
      return [z - (q.nose || 0) * d * d, W, T, B];
    });
  },
  /* высота верхней и нижней поверхности крыла в доле u от передней кромки */
  bulge(u, under) {
    const P = under
      ? [[0, 0], [0.04, -0.3], [0.25, -0.6], [0.6, -0.42], [1, 0.04]]
      : [[0, 0], [0.04, 0.42], [0.25, 1], [0.6, 0.72], [1, 0.04]];
    let i = 0;
    while (i < 3 && P[i + 1][0] < u) i++;
    return mix(P[i][1], P[i + 1][1], (u - P[i][0]) / (P[i + 1][0] - P[i][0]));
  },
  /* тонкая накладка на крыле или киле: предкрылок, щель закрылка, полоса.
     U — доли хорды, от a до b — место вдоль размаха (0 корень, 1, 2, 3 — следующие сечения) */
  strip(R, s, U, a, b, c, o = {}) {
    const at = (k) => {
        const i = Math.min(R.length - 2, Math.floor(k)),
          t = k - i;
        return R[i].map((v, n) => mix(v, R[i + 1][n], t));
      },
      K = [a];
    for (let k = Math.floor(a) + 1; k < b; k++) K.push(k);
    K.push(b);
    const lift = o.lift || 0.012,
      P = K.map((k) => {
        const [x, y, z, ch, t] = at(k);
        return U.map((u) => {
          const h = this.bulge(u, o.under) * t * 0.5 + (o.under ? -lift : lift);
          return o.up ? [h * (s || 1), y, z + u * ch] : [s * x, y + h, z + u * ch];
        });
      });
    return this.loft(P, null, c, o.up ? s > 0 : s < 0 !== !!o.under);
  },
  /* вентилятор двигателя: лопатки чуть повёрнуты, в середине белый кок */
  fan(x, y, z, k) {
    const L = [],
      n = 13;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2,
        p = (r, t, d) => [x + Math.sin(a + t) * r * k, y + Math.cos(a + t) * r * k, z + d * k];
      L.push(
        this.loft([[p(0.2, 0, 0.42), p(0.2, 0.42, 0.52)], [p(0.88, 0.12, 0.36), p(0.88, 0.44, 0.5)]], null, i % 2 ? '#434b52' : '#525b63', true)
      );
    }
    L.push(this.tube([[z + 0.5 * k, 0.26 * k], [z + 0.3 * k, 0.17 * k], [z + 0.14 * k, 0.01]], x, y, '#d9dee2', 10, false));
    return this.join(L);
  },
  make(K) {
    const f = K || FLEET.liner;
    if (f.own) return Hangar[f.own](f);
    const hull = this.shape(f);
    const l = f.L,
      r = f.R,
      Y = (y) => (y - 3.65) * r + f.y,
      n = K ? 24 : 16,
      W = '#ffffff',
      G = '#c3c9cf',
      D = '#22272d',
      [sp, wy0, sw, wz] = f.wing,
      /* крыло сверху лежит на крыше, а не тонет в ней */ up =
        wy0 > 0 ? Math.max(0, 1.97 * r + 0.1 - wy0) : 0,
      wy = wy0 + up,
      body = this.loft(
        hull.map(([z, w, t, b]) =>
          Array.from({ length: n + 1 }, (_, i) => {
            const a = (i / n) * Math.PI * 2;
            return [Math.sin(a) * w * r, Y((t + b) / 2) - ((Math.cos(a) * (t - b)) / 2) * r, z * l];
          })
        ),
        (i, j) => [(this.hull[i][0] - this.Z0) / this.LEN, 0.03 + (j / n) * 0.94],
        W,
        false
      ),
      L = [body],
      tail = [],
      nav = [],
      Q = { hull: [body] },
      T = {},
      put = (n, g) => {
        (Q[n] = Q[n] || []).push(g);
        L.push(g);
      };
    /* крыло: форма обычная, размах, наклон назад и высота у каждого свои */
    const row = ([x, y, z, c, t]) => [
      x * sp,
      f.y + wy + (y - 2.35) * (wy > 0 ? 0.15 : sp),
      (-4.4 + (z + 4.4) * sw) * l + wz,
      c * (0.55 + 0.45 * sp) * (sw < 0.5 ? 0.62 : 1),
      t * r
    ];
    for (const s of [-1, 1]) {
      const R = [
          [wy > 0 ? 0 : 1.2, 2.35, -4.4, 7.6, 0.95],
          [5.4, 2.62, -1.95, 4.9, 0.6],
          [11, 3.0, 1.0, 2.9, 0.34],
          [16.2, 3.36, 3.75, 1.5, 0.18]
        ].map(row),
        e = R[3];
      put(s < 0 ? 'wl' : 'wr', this.wing(R, G, s));
      if (K) this.trim(f, R, s, put);
      const st = f.T
        ? [
            [0.1, 11.3],
            [4.9, 11.5]
          ]
        : [
            [0.4, 4.9],
            [6.1, 5.35]
          ];
      put(
        'tail',
        this.wing(
          [
            [
              st[0][0] * r,
              Y(st[0][1]),
              (f.T ? 16.2 : 13.9) * l,
              3.7 * (0.4 + 0.6 * r) * (f.T ? 0.8 : 1),
              0.4 * r
            ],
            [st[1][0] * r, Y(st[1][1]), (f.T ? 18.2 : 16.9) * l, 1.5 * r, 0.18 * r]
          ],
          G,
          s
        )
      );
      for (const [ex, y0, z, k, prop] of f.eng) {
        const x = s * ex,
          y = y0 + up,
          q = (a) => a.map(([u, v]) => [z + u * k, v * k]);
        if (prop) {
          put(
            s < 0 ? 'el' : 'er',
            this.tube(
              q([
                [-0.9, 0.03],
                [-0.55, 0.3],
                [0, 0.62],
                [0.5, 0.9],
                [2.4, 1.0],
                [5.5, 0.85],
                [7.6, 0.25]
              ]),
              x,
              y,
              W,
              12,
              true
            )
          );
          continue;
        }
        put(
          s < 0 ? 'el' : 'er',
          this.tube(
            q([
              [0.62, 1.17],
              [1.3, 1.22],
              [2.2, 1.16],
              [3.1, 0.98],
              [3.7, 0.78],
              [3.6, 0.7]
            ]),
            x,
            y,
            f.n1 || W,
            16,
            true
          )
        );
        put(
          s < 0 ? 'el' : 'er',
          this.tube(
            q([
              [0.62, 0.92],
              [0.64, 0.02]
            ]),
            x,
            y,
            '#0c0f12',
            14,
            false
          )
        );
        /* блестящий обод воздухозаборника */
        put(
          s < 0 ? 'el' : 'er',
          this.tube(
            q([
              [0.62, 0.92],
              [0.2, 0.93],
              [0.02, 1.0],
              [0.1, 1.08],
              [0.62, 1.17]
            ]),
            x,
            y,
            '#dfe5ea',
            16,
            true
          )
        );
        if (K) put(s < 0 ? 'el' : 'er', this.fan(x, y, z, k));
        put(
          s < 0 ? 'el' : 'er',
          this.tube(
            q([
              [3.5, 0.7],
              [4.3, 0.5],
              [4.32, 0.32],
              [5.0, 0.03]
            ]),
            x,
            y,
            '#6d747b',
            12,
            true
          )
        );
        if (f.T)
          put(
            s < 0 ? 'el' : 'er',
            this.wing(
              [
                [s * 1.2 * r, y, z + 0.6, 2.2, 0.35],
                [x, y, z + 0.6, 2.0, 0.35]
              ],
              W,
              1
            )
          );
        else
          put(
            s < 0 ? 'el' : 'er',
            this.wing(
              [
                [0, y + 1.02 * k, z + 1, 4.6 * k, 0.4],
                [0, y + 1.36 * k, z + 2.1, 4.2 * k, 0.4]
              ],
              W,
              1,
              true
            ).translate(x, 0, 0)
          );
      }
      /* кончики крыльев красит авиакомпания */
      const w = sp > 0.7 && wy < 0 ? 1 : 0.4;
      const tip = (g) => {
        tail.push(g);
        T[s < 0 ? 'wl' : 'wr'] = g;
      };
      tip(
        this.wing(
          [
            [0, e[1], e[2], e[3], 0.16],
            [0, e[1] + 1.35 * w * r, e[2] + 1.1 * w, e[3] * 0.5, 0.08]
          ],
          W,
          1,
          true
        ).translate(s * e[0], 0, 0)
      );
      nav.push([s * (e[0] + 0.1), e[1], e[2] + 0.4]);
    }
    /* зализ: плавный горб там, где крыло лежит на корпусе */
    const skin = (z) => () => [(z / l - this.Z0) / this.LEN, 0.485],
      hump = (P, z) =>
        put(
          'hull',
          this.loft(
            P.map(([q, w, b, t]) =>
              Array.from({ length: 15 }, (_, i) => {
                const a = (i / 14) * Math.PI * 2;
                return [Math.sin(a) * w, (b + t) / 2 - (Math.cos(a) * (t - b)) / 2, q];
              })
            ),
            skin(z),
            W,
            false
          )
        );
    if (wy > 0) {
      /* крыло лежит сверху целиком, а спереди и сзади к нему от крыши поднимаются плавные скаты. Над крылом ничего не торчит */ const [
          ,
          y,
          z,
          c,
          t
        ] = row([0, 2.35, -4.4, 7.6, 0.95]),
        H = f.y + 1.97 * r,
        b = f.y + 1.1 * r;
      hump(
        [
          [-3.4, 0.3, -0.12],
          [-2.2, 0.62, -0.02],
          [-1.1, 0.9, (y - H) * 0.6],
          [0.12, 1.08, y - H + t * 0.12],
          [c * 0.3, 1.14, y - H + t * 0.3],
          [c * 0.75, 1.1, y - H + t * 0.12],
          [c, 1.0, y - H],
          [c + 1.4, 0.8, (y - H) * 0.45],
          [c + 3.6, 0.3, -0.12]
        ].map(([q, w, h]) => [z + q, w * r, b, H + h]),
        z
      );
    }
    if (f.T) {
      const z = 16.2 * l,
        y = Y(11.32);
      hump(
        [
          [-0.35, 0.01, 0],
          [0, 0.1, 0.14],
          [0.9, 0.17, 0.21],
          [2.2, 0.15, 0.18],
          [3.3, 0.01, 0.01]
        ].map(([q, w, h]) => [z + q * (0.4 + 0.6 * r), w * r * 1.2, y - h * r, y + h * r]),
        0
      );
    }
    this.panes(put, r, l, Y, !K, hull);
    if (K) this.small(f, hull, r, l, Y, put, wy);
    const fin = (g) => {
      tail.push(g);
      T.tail = g;
    };
    const keel = [
      [0, Y(5.2), 10.6 * l, 7.6 * (0.3 + 0.7 * r), 0.5 * r],
      [0, Y(6.4), 12.7 * l, 5.4 * (0.3 + 0.7 * r), 0.42 * r],
      [0, Y(f.T ? 11.4 : 11.6), (f.T ? 16.0 : 16.9) * l, 2.5 * r * (f.T ? 1.25 : 1), 0.2 * r]
    ];
    fin(this.wing(keel, W, 1, true));
    if (K)
      for (const s of [-1, 1]) {
        /* руль направления и рисунок компании на киле */
        put('tail', this.strip(keel, s, [0.695, 0.71], 0.35, 1.96, '#20262b', { up: true }));
        for (const [u, w, a, b] of f.sign || [[0.2, 0.1, 0.9, 1.72], [0.36, 0.05, 0.9, 1.72]])
          put('tail', this.strip(keel, s, [u, u + w / 2, u + w], a, b, '#ffffff', { up: true, lift: 0.02 }));
        put('tail', this.strip(keel, s, [0.004, 0.03], 0.1, 1.98, '#cfd6db', { up: true }));
      }
    nav.push([0, Y(1.5), -1]);
    const parts = {},
      mid = {};
    for (const n in Q) {
      parts[n] = this.join(Q[n]);
      parts[n].computeBoundingBox();
      const b = parts[n].boundingBox;
      mid[n] = [(b.min.x + b.max.x) / 2, (b.min.y + b.max.y) / 2, (b.min.z + b.max.z) / 2];
    }
    return {
      parts,
      tips: T,
      mid,
      body: this.join(L),
      tail: this.join(tail),
      legs: f.float ? Hangar.floats(f) : this.legs(f),
      nav,
      door: [-1.94 * r, Y(2.92), -12.6 * l],
      props: f.eng
        .filter((e) => e[4])
        .flatMap((e) => [-1, 1].map((s) => [s * e[0], e[1] + up, e[2] - 0.35 * e[3], 2.0]))
    };
  },
  /* мелочи на крыле: блестящая передняя кромка, щели закрылков и элеронов, щитки, обтекатели снизу */
  trim(f, R, s, put) {
    const n = s < 0 ? 'wl' : 'wr',
      add = (U, a, b, c, o) => put(n, this.strip(R, s, U, a, b, c, o)),
      dark = '#4a545c';
    add([0.002, 0.03, 0.085], 0.25, 2.98, '#e9eef2');
    add([0.08, 0.004], 0.25, 2.98, '#dfe5ea', { under: true });
    add([0.715, 0.73], 0.2, 2.1, dark);
    add([0.74, 0.755], 2.18, 2.86, dark);
    for (const k of [0.2, 1.02, 2.1, 2.18, 2.86]) add([0.72, 0.86, 0.985], k, k + 0.014, dark);
    /* воздушные щитки */
    add([0.56, 0.7], 0.45, 0.98, '#b3bac1');
    add([0.56, 0.7], 1.06, 1.9, '#b3bac1');
    for (const k of [0.45, 0.7, 0.98, 1.06, 1.34, 1.62, 1.9]) add([0.56, 0.7], k, k + 0.012, dark, { lift: 0.018 });
    if (f.R < 0.7) return;
    for (const k of [0.6, 1.3, 1.9]) {
      const i = Math.floor(k),
        [x, y, z, c, t] = R[i].map((v, q) => mix(v, R[i + 1][q], k - i)),
        w = 0.13 * f.R + 0.05;
      put(
        n,
        this.tube(
          [[z + c * 0.5, 0.02], [z + c * 0.62, w], [z + c * 0.9, w * 0.9], [z + c * 1.12, 0.02]],
          s * x,
          y - t * 0.24,
          '#b9c0c7',
          6,
          true
        )
      );
    }
  },
  /* мелочи на корпусе: антенны, зализ под крылом, дворники, выхлоп на хвосте */
  small(f, H, r, l, Y, put, wy) {
    const top = (z) => this.skin(z, 0, 0, H),
      fin = (z, h, c, under) => {
        const p = under ? this.skin(z, Math.PI, 0, H) : top(z),
          y = Y(p[1]) + (under ? 0.05 : -0.05),
          d = under ? -h : h;
        put(
          'hull',
          this.wing([[0, y, p[2] * l, c, 0.05], [0, y + d, p[2] * l + c * 0.5, c * 0.45, 0.03]], '#e6eaed', 1, true)
        );
      };
    fin(-9.6, 0.36, 0.5);
    fin(-1.5, 0.3, 0.42);
    fin(-10.5, 0.3, 0.45, true);
    fin(9, 0.3, 0.45, true);
    if (wy < 0) {
      /* под низким крылом корпус шире: там прячутся колёса */
      const z0 = f.wing[3] || 0,
        P = [[-6.4, 0.2, 0.1], [-5.2, 1.35, 0.55], [-3.4, 1.85, 0.95], [0.4, 1.9, 1.0], [2.8, 1.5, 0.75], [4.8, 0.2, 0.1]];
      put(
        'hull',
        this.loft(
          P.map(([z, w, h]) =>
            Array.from({ length: 13 }, (_, i) => {
              const a = (i / 12) * Math.PI - Math.PI / 2;
              return [Math.sin(a) * w * r * 1.04, Y(2.5) - Math.cos(a) * (h + 0.05) * r, z * l + z0];
            })
          ),
          null,
          '#c9cfd5',
          false
        )
      );
    }
    if (wy > 0 && !f.float)
      /* у самолётов с крылом сверху колёса прячутся в боковые гондолы */
      for (const s of [-1, 1]) {
        const z = 1.6 * l + (f.wing[3] || 0),
          n = r > 1.2 ? 2 : 0;
        put(
          'hull',
          this.tube(
            [[z - 3.4 * r, 0.05], [z - 2.4 * r, 0.62 * r], [z - 1 * r, 0.85 * r], [z + (1.2 + n) * r, 0.85 * r], [z + (2.6 + n) * r, 0.5 * r], [z + (3.8 + n) * r, 0.05]],
            s * 2.15 * r,
            Y(2.35),
            f.style === 'fire' ? '#f4f1ea' : '#c9cfd5',
            10,
            true
          )
        );
      }
    const e = H[H.length - 1];
    put('hull', this.tube([[e[0] * l - 0.02, 0.12 * r], [e[0] * l + 0.18, 0.1 * r], [e[0] * l + 0.1, 0.02]], 0, Y((e[2] + e[3]) / 2), '#3a4147', 8, true));
  },
  /* точка на носу: z вдоль корпуса, a — угол от макушки вбок, up — насколько приподнять */
  skin(z, a, up, shape) {
    const H = this.hull,
      F = shape || H;
    let i = 0;
    while (i < H.length - 2 && H[i + 1][0] < z) i++;
    const k = (z - H[i][0]) / (H[i + 1][0] - H[i][0]),
      [Z, w, t, b] = [0, 1, 2, 3].map((q) => mix(F[i][q], F[i + 1][q], k));
    return [Math.sin(a) * (w + up), (t + b) / 2 + Math.cos(a) * ((t - b) / 2 + up), Z - up * 0.6];
  },
  /* лобовое стекло: шесть настоящих стёкол в тёмной раме, а не рисунок */
  panes(put, r, l, Y, few, hull) {
    const P = [
        [
          [-16.1, 0.035],
          [-15.93, 0.6],
          [-16.62, 0.8],
          [-16.84, 0.035]
        ],
        [
          [-15.9, 0.67],
          [-15.42, 0.93],
          [-15.78, 1.23],
          [-16.54, 0.88]
        ],
        [
          [-15.34, 0.96],
          [-14.86, 1.05],
          [-15.02, 1.27],
          [-15.66, 1.24]
        ]
      ],
      F = [
        [-15.98, 0],
        [-15.8, 0.62],
        [-15.36, 0.89],
        [-14.74, 1.0],
        [-14.92, 1.35],
        [-15.8, 1.32],
        [-16.72, 0.84],
        [-16.98, 0]
      ];
    const patch = (q, up, c, s, m = few ? 2 : 4) =>
      put(
        'hull',
        this.loft(
          Array.from({ length: m + 1 }, (_, i) =>
            Array.from({ length: m + 1 }, (_, j) => {
              const u = i / m,
                v = j / m,
                z = mix(mix(q[0][0], q[1][0], v), mix(q[3][0], q[2][0], v), u),
                a = mix(mix(q[0][1], q[1][1], v), mix(q[3][1], q[2][1], v), u),
                o = this.skin(z, a, up, hull);
              return [s * o[0] * r, Y(o[1]), o[2] * l];
            })
          ),
          null,
          c,
          s < 0
        )
      );
    for (const s of [-1, 1]) {
      patch([F[0], F[1], F[6], F[7]], 0.012, '#39434c', s);
      patch([F[1], F[2], F[5], F[6]], 0.012, '#39434c', s);
      patch([F[2], F[3], F[4], F[5]], 0.012, '#39434c', s);
      for (const q of P) patch(q, 0.03, '#0b1218', s);
    }
  },
  /* шасси */
  legs(f) {
    const C = new THREE.CylinderGeometry(0.5, 0.5, 1, 12),
      G = '#6b747c',
      T = '#1d2126',
      r = f.R,
      b = (1.9 - 3.65) * r + f.y,
      k = 0.55 + 0.45 * r,
      P = [],
      leg = (x, z, d) => {
        P.push([C, G, x, (b + d / 2) / 2, z, 0.24 * k, b - d / 2 + 0.4, 0.24 * k]);
        for (const s of [-1, 1])
          P.push(
            [C, T, x + s * 0.33 * k, d / 2, z, d, 0.34 * k, d, 0, 0, Math.PI / 2],
            [C, '#b9c0c6', x + s * 0.33 * k, d / 2, z, d * 0.5, 0.36 * k, d * 0.5, 0, 0, Math.PI / 2]
          );
      };
    leg(0, -14.2 * f.L, 0.84 * k);
    for (const s of [-1, 1]) {
      leg(s * 2.6 * r, 1.6 * f.L + (f.wing[3] || 0), 1.16 * k);
      if (r > 1.2) leg(s * 2.6 * r, 3.6 * f.L, 1.16 * k);
    }
    return Kit.merge(P);
  },
  /* блеск: в корпусе отражаются небо, облака и земля, снизу мягкая тень. Одна краска на корпус, киль и двигатели */
  gloss(m, key) {
    m.specular = new THREE.Color(0x8f98a4);
    m.shininess = 150;
    return Paint.mix(
      m,
      `vec3 vv = normalize(vW - cameraPosition), rr = reflect(vv, wn); float ff = 0.075 + 0.46 * pow(clamp(1.0 - dot(-vv, wn), 0.001, 1.0), 4.0), glassy = 1.0 - smoothstep(0.008, 0.015, dot(diffuseColor.rgb, vec3(0.333))); ff = mix(ff, max(ff, 0.42), glassy);
      vec3 sk = air(vec3(rr.x, max(rr.y, 0.0), rr.z)); float cl = texture2D(tB, rr.xz / (max(rr.y, 0.0) + 0.25) * 0.35).a; sk = mix(sk, uPuff, smoothstep(0.50, 0.70, cl) * 0.6 * smoothstep(0.04, 0.3, rr.y));
      vec3 gr = mix(vec3(0.12, 0.125, 0.12), vec3(0.42, 0.48, 0.56), uSnow) * dot(uMid, vec3(0.8)); totalEmissiveRadiance += mix(gr, sk, smoothstep(-0.10, 0.07, rr.y)) * ff; diffuseColor.rgb *= mix(vec3(0.66, 0.70, 0.78), vec3(1.0), smoothstep(-0.95, 0.15, wn.y));`,
      { key: key || 'jet', fh: Paint.air + 'uniform vec3 uPuff;\n' }
    );
  },
  /* огни самолёта с сиянием: ровные цветные на крыльях, красный маяк и белые вспышки. N — точки: левое крыло, правое, маяк */
  flares(N, tail) {
    const g = new THREE.Group(),
      put = (L) => {
        const q = new THREE.BufferGeometry();
        q.setAttribute('position', new THREE.Float32BufferAttribute(L.flatMap((v) => v[0]), 3));
        q.setAttribute('color', new THREE.Float32BufferAttribute(L.flatMap((v) => v[1]), 3));
        const m = new THREE.Points(q, Glow.dots());
        m.frustumCulled = false;
        m.renderOrder = 41;
        g.add(m);
        return m;
      },
      [a, b, c] = N;
    put([[a, [1, 0.12, 0.08]], [b, [0.1, 1, 0.35]], [tail, [1, 1, 0.95]]]);
    g.beacon = put([[c, [1, 0.08, 0.05]]]);
    g.strobe = put([[[a[0], a[1] + 0.05, a[2] + 0.3], [1, 1, 1]], [[b[0], b[1] + 0.05, b[2] + 0.3], [1, 1, 1]], [[a[0], a[1], a[2] + 0.35], [1, 1, 1]], [[b[0], b[1], b[2] + 0.35], [1, 1, 1]]]);
    return g;
  },
  /* маяк раз в секунду, белые вспышки парами */
  blink(g, t, on) {
    g.visible = !!on;
    g.beacon.visible = t % 1.1 < 0.14;
    const k = t % 1.35;
    g.strobe.visible = k < 0.06 || (k > 0.16 && k < 0.22);
  },
  mats: {},
  mat(k) {
    k = k || 'liner';
    return (
      this.mats[k] ||
      (this.mats[k] = this.gloss(new THREE.MeshPhongMaterial({ vertexColors: true, map: this.paint(FLEET[k]) })))
    );
  }
};
