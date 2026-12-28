/* Board 121.5 — hangar.js: Hangar — ещё одиннадцать самолётов: старинные, ради которых стоит слетать, и придуманные нами.
   v — самая малая и самая большая скорость в свободном полёте, метры в секунду, up — на какой отрывается от земли. old — летает только в свободном режиме */
'use strict';

Object.assign(FLEET, {
  biz: {
    n: 'Деловой',
    t: 'Маленький и очень быстрый. Два двигателя у хвоста',
    roll: 1.6,
    gust: 1.2,
    stop: 1.2,
    s: [5, 3, 4],
    L: 0.52,
    R: 0.56,
    y: 2.1,
    wing: [0.55, -0.85, 1.05, 1.4],
    eng: [[1.95, 2.75, 4.0, 0.52]],
    T: 1,
    a: '#1c1f26',
    b: '#c9a23a',
    v: [42, 300],
    up: 56
  },
  cargo: {
    n: 'Грузовой',
    t: 'Толстый, четыре винта и крыло сверху. Возит всё, даже машины',
    roll: 0.7,
    gust: 0.7,
    stop: 1.3,
    s: [2, 5, 4],
    L: 0.96,
    R: 1.3,
    y: 4.2,
    wing: [1.25, 2.25, 0.1, -1.0],
    eng: [
      [6.2, 6.1, -5.2, 0.72, 1],
      [12.2, 6.25, -4.6, 0.72, 1]
    ],
    T: 1,
    a: '#4c5a45',
    b: '#e0a21a',
    bare: 1,
    v: [40, 190],
    up: 54
  },
  sonic: {
    n: 'Сверхзвуковой',
    t: 'Острый нос и треугольное крыло. Быстрее всех, но садится резво',
    roll: 1.2,
    gust: 0.7,
    stop: 0.85,
    s: [4, 4, 2],
    L: 1.15,
    R: 0.7,
    y: 3.6,
    wing: [0.8, 0, 0, 0],
    eng: [],
    own: 'sonic',
    a: '#1d3557',
    b: '#d8402f',
    v: [70, 420],
    up: 84
  },
  sea: {
    n: 'Гидроплан',
    t: 'Стоит на поплавках. Его дом — озеро',
    roll: 1.25,
    gust: 1.25,
    stop: 1.2,
    s: [4, 2, 4],
    L: 0.42,
    R: 0.62,
    y: 3.3,
    wing: [0.56, 1.35, 0.05, 0.6],
    eng: [[2.9, 4.75, -2.6, 0.5, 1]],
    T: 0,
    a: '#0f5a7a',
    b: '#f0b429',
    float: 1,
    v: [28, 120],
    up: 34
  },
  fire: {
    n: 'Пожарный',
    t: 'Набирает воду и тушит лес. Красный, чтобы видели издалека',
    roll: 1.05,
    gust: 0.9,
    stop: 1.35,
    s: [3, 4, 5],
    L: 0.56,
    R: 0.86,
    y: 3.0,
    wing: [0.86, 1.65, 0.05, 0.4],
    eng: [[3.7, 5.1, -2.9, 0.68, 1]],
    T: 0,
    a: '#c4221c',
    b: '#ffc21f',
    bare: 1,
    red: 1,
    v: [34, 140],
    up: 42
  },
  glide: {
    n: 'Планёр',
    t: 'Без мотора, крылья длинные. Тихо скользит по воздуху',
    roll: 0.9,
    gust: 1.5,
    stop: 1.5,
    s: [3, 1, 5],
    L: 0.22,
    R: 0.4,
    y: 0.95,
    wing: [0.62, 0, 0, 0],
    eng: [],
    own: 'glide',
    a: '#c4342c',
    b: '#c4342c',
    old: 1,
    D: 24,
    v: [18, 62],
    up: 20
  },
  wing: {
    n: 'Летающее крыло',
    t: 'Самолёт без хвоста: пассажиры сидят прямо в крыле',
    roll: 0.95,
    gust: 0.8,
    stop: 1,
    s: [3, 4, 3],
    L: 0.72,
    R: 1,
    y: 3.2,
    wing: [1.45, 0, 0, 0],
    eng: [],
    own: 'manta',
    a: '#2b3440',
    b: '#25b0a0',
    v: [45, 270],
    up: 60
  },
  flyer: {
    n: 'Флайер, 1903',
    t: 'Первый в мире самолёт с мотором. Пролетел всего 36 метров',
    roll: 0.8,
    gust: 1.8,
    stop: 1.6,
    s: [2, 1, 5],
    L: 0.16,
    R: 0.3,
    y: 1.2,
    wing: [0.38, 0, 0, 0],
    eng: [],
    own: 'flyer',
    a: '#b98a4e',
    b: '#e8dcc0',
    old: 1,
    D: 20,
    v: [11, 34],
    up: 12
  },
  mono: {
    n: 'Моноплан, 1909',
    t: 'На таком впервые перелетели море между Францией и Англией',
    roll: 1,
    gust: 1.7,
    stop: 1.5,
    s: [3, 1, 5],
    L: 0.2,
    R: 0.3,
    y: 1.5,
    wing: [0.3, 0, 0, 0],
    eng: [],
    own: 'mono',
    a: '#8a5a34',
    b: '#e6d3a8',
    old: 1,
    D: 18,
    v: [13, 42],
    up: 15
  },
  tri: {
    n: 'Триплан, 1917',
    t: 'Три крыла друг над другом. Вертится как волчок',
    roll: 2.1,
    gust: 1.3,
    stop: 1.5,
    s: [5, 2, 5],
    L: 0.16,
    R: 0.3,
    y: 1.45,
    wing: [0.24, 0, 0, 0],
    eng: [],
    own: 'tri',
    a: '#b3201c',
    b: '#b3201c',
    old: 1,
    D: 17,
    v: [16, 62],
    up: 19
  },
  po2: {
    n: 'По-2, 1928',
    t: 'Учебный биплан. На нём научились летать тысячи лётчиков',
    roll: 1.2,
    gust: 1.4,
    stop: 1.6,
    s: [4, 2, 5],
    L: 0.22,
    R: 0.3,
    y: 1.6,
    wing: [0.36, 0, 0, 0],
    eng: [],
    own: 'po2',
    a: '#4f6b3a',
    b: '#4f6b3a',
    old: 1,
    D: 19,
    v: [15, 50],
    up: 18
  }
});

const Hangar = {
  /* части самолёта: каждая помнит, что от неё отлетит при ударе */
  start() {
    const Q = { hull: [], wl: [], wr: [], el: [], er: [], tail: [] },
      legs = [],
      fit = (g, c) => {
        const n = g.attributes.position.count,
          q = new THREE.Color(c);
        if (!g.index) g.setIndex(Array.from({ length: n }, (_, i) => i));
        g.setAttribute(
          'uv',
          new THREE.Float32BufferAttribute(
            Array.from({ length: n * 2 }, (_, i) => (i % 2 ? 0.005 : 0.5)),
            2
          )
        );
        g.setAttribute(
          'color',
          new THREE.Float32BufferAttribute(Array.from({ length: n }, () => [q.r, q.g, q.b]).flat(), 3)
        );
        return g;
      },
      o = new THREE.Object3D();
    o.rotation.order = 'YXZ';
    const api = {
      Q,
      legs,
      put: (n, g) => {
        Q[n].push(g);
        return g;
      },
      box: (n, w, h, d, x, y, z, c, rx, ry, rz) => {
        const g = fit(new THREE.BoxGeometry(w, h, d), c);
        o.position.set(x, y, z);
        o.rotation.set(rx || 0, ry || 0, rz || 0);
        o.updateMatrix();
        g.applyMatrix4(o.matrix);
        Q[n].push(g);
      },
      /* стекло по форме обшивки: f(u, v) — точка, края от 0 до 1. Наружу смотрит та сторона, что выше */
      pane: (n, f, a, b, c) => {
        const R = Array.from({ length: b + 1 }, (_, j) => Array.from({ length: a + 1 }, (_, i) => f(i / a, j / b)));
        let g = Jet.loft(R, null, c, false),
          s = 0;
        const N = g.attributes.normal;
        for (let i = 0; i < N.count; i++) s += N.getY(i);
        if (s < 0) g = Jet.loft(R, null, c, true);
        Q[n].push(g);
      },
      /* палка от точки до точки */
      bar: (n, a, b, r, c) => {
        const A = new THREE.Vector3(...a),
          B = new THREE.Vector3(...b),
          l = A.distanceTo(B),
          g = fit(new THREE.CylinderGeometry(r, r, l, 5, 1, true), c);
        g.applyQuaternion(
          new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize())
        );
        g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
        Q[n].push(g);
      },
      ball: (n, r, x, y, z, c, sx, sy, sz) => {
        const g = fit(new THREE.SphereGeometry(r, 12, 8), c);
        g.scale(sx || 1, sy || 1, sz || 1);
        g.translate(x, y, z);
        Q[n].push(g);
      },
      wing: (n, S, c, s, up) => Q[n].push(Jet.wing(S, c, s, up)),
      tube: (n, R, x, y, c, k, f) => Q[n].push(Jet.tube(R, x, y, c, k || 14, f === undefined ? true : f)),
      /* лётчик в шлеме и очках */
      pilot: (x, y, z, lie) => {
        api.ball('hull', 0.13, x, y + 0.42, z - (lie ? 0.5 : 0), '#6b4a2e');
        api.ball('hull', 0.09, x, y + 0.4, z - (lie ? 0.58 : 0.07), '#d7a784');
        if (lie) api.box('hull', 0.4, 0.22, 1.1, x, y + 0.25, z + 0.2, '#30363c');
        else {
          api.box('hull', 0.42, 0.46, 0.26, x, y + 0.06, z + 0.04, '#5a4431', 0.1);
          api.box('hull', 0.3, 0.07, 0.16, x, y + 0.27, z - 0.02, '#e9e4d8');
        }
      },
      wheel: (x, r, z, c) => {
        const T = new THREE.TorusGeometry(r - 0.04, 0.045, 6, 18),
          H = new THREE.CylinderGeometry(0.06, 0.06, 0.16, 8);
        legs.push(
          [T, '#1d2126', x, r, z, 1, 1, 1, 0, Math.PI / 2, 0],
          [H, '#8d959b', x, r, z, 1, 1, 1, 0, 0, Math.PI / 2]
        );
        for (let i = 0; i < 6; i++)
          legs.push([
            new THREE.BoxGeometry(0.02, r * 1.8, 0.02),
            c || '#b9c0c6',
            x,
            r,
            z,
            1,
            1,
            1,
            (i * Math.PI) / 6,
            0,
            0
          ]);
      },
      strut: (a, b, r, c) => {
        const A = new THREE.Vector3(...a),
          B = new THREE.Vector3(...b),
          l = A.distanceTo(B),
          g = new THREE.CylinderGeometry(r, r, l, 6);
        g.applyQuaternion(
          new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize())
        );
        legs.push([g, c || '#6b747c', (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, 1, 1, 1]);
      }
    };
    return api;
  },
  done(A, f, e) {
    const parts = {},
      mid = {},
      all = [],
      tail = [];
    for (const n in A.Q) {
      if (!A.Q[n].length) {
        const g = Jet.tube(
          [
            [0, 0.01],
            [0.02, 0.01]
          ],
          0,
          f.y,
          '#22272d',
          3,
          false
        );
        A.Q[n].push(g);
      }
      parts[n] = Jet.join(A.Q[n]);
      all.push(...A.Q[n]);
      parts[n].computeBoundingBox();
      const b = parts[n].boundingBox;
      mid[n] = [(b.min.x + b.max.x) / 2, (b.min.y + b.max.y) / 2, (b.min.z + b.max.z) / 2];
    }
    const T = {};
    for (const n in e.tips || {}) {
      T[n] = e.tips[n];
      tail.push(e.tips[n]);
    }
    if (!tail.length)
      tail.push(
        Jet.tube(
          [
            [0, 0.01],
            [0.02, 0.01]
          ],
          0,
          f.y,
          '#ffffff',
          3,
          false
        )
      );
    return {
      parts,
      tips: T,
      mid,
      body: Jet.join(all),
      tail: Jet.join(tail),
      legs: A.legs.length ? Kit.merge(A.legs) : Jet.legs(f),
      nav: e.nav,
      door: e.door,
      props: e.props || []
    };
  },
  /* крыло с полотном: прямое, с закруглённым концом и рёбрами */
  cloth(A, n, s, x0, x1, y, z, ch, c, up, rib) {
    const d = up || 0;
    A.wing(
      n,
      [
        [x0, y, z, ch, ch * 0.09],
        [mix(x0, x1, 0.6), y + d * 0.6, z, ch, ch * 0.085],
        [mix(x0, x1, 0.92), y + d * 0.92, z + ch * 0.04, ch * 0.9, ch * 0.07],
        [x1, y + d, z + ch * 0.2, ch * 0.55, ch * 0.04]
      ],
      c,
      s
    );
    if (rib)
      for (let i = 1; i < 9; i++) {
        const k = i / 9,
          x = mix(x0, x1, k * 0.95);
        A.box(n, 0.03, 0.02, ch * 0.92, s * x, y + d * k + ch * 0.045, z + ch * 0.5, rib);
      }
  },
  /* первый самолёт: два крыла, рули высоты спереди, два винта сзади, лётчик лежит */
  flyer(f) {
    const A = this.start(),
      W = '#e8dcc0',
      S = '#a9814f',
      wire = '#6b6458';
    for (const s of [-1, 1]) {
      const n = s < 0 ? 'wl' : 'wr';
      for (const y of [0.85, 2.75]) this.cloth(A, n, s, 0, 6.15, y, -1, 2, W, -0.22, '#cbbb94');
      for (const x of [0.6, 1.75, 3.2, 4.7, 5.9])
        for (const z of [-0.85, 0.75])
          A.bar(n, [s * x, 0.88 - x * 0.03, z], [s * x, 2.78 - x * 0.03, z], 0.035, S);
      for (const [a, b] of [
        [0.6, 1.75],
        [1.75, 3.2],
        [3.2, 4.7],
        [4.7, 5.9]
      ]) {
        A.bar(n, [s * a, 0.9, -0.85], [s * b, 2.7, -0.85], 0.008, wire);
        A.bar(n, [s * b, 0.9, -0.85], [s * a, 2.7, -0.85], 0.008, wire);
      }
      A.bar('hull', [s * 0.7, 0.18, 1.2], [s * 0.7, 0.2, -3.2], 0.045, S);
      A.bar('hull', [s * 0.7, 0.2, -3.2], [s * 0.7, 1.15, -4.3], 0.045, S);
      A.bar('hull', [s * 0.7, 0.2, -0.8], [s * 0.7, 0.9, -0.85], 0.035, S);
      A.bar('hull', [s * 0.7, 0.2, 0.7], [s * 0.7, 0.9, 0.75], 0.035, S);
      A.bar('hull', [s * 0.7, 2.75, -0.85], [s * 0.7, 1.3, -4.2], 0.03, S);
      for (const y of [0.95, 1.75])
        A.wing(
          'hull',
          [
            [0, y, -4.5, 0.75, 0.06],
            [2.0, y, -4.4, 0.55, 0.03]
          ],
          W,
          s
        );
      A.bar('hull', [s * 1.5, 0.95, -4.2], [s * 1.5, 1.75, -4.2], 0.025, S);
      A.bar('tail', [s * 0.25, 0.95, 0.9], [s * 0.25, 1.1, 3.2], 0.03, S);
      A.bar('tail', [s * 0.25, 2.7, 0.9], [s * 0.25, 2.5, 3.2], 0.03, S);
      A.box('tail', 0.04, 1.9, 0.6, s * 0.25, 1.8, 3.3, W);
      const e = s < 0 ? 'el' : 'er';
      A.bar(e, [s * 1.7, 1.75, 0.6], [s * 1.7, 1.75, 1.45], 0.05, '#5f6a72');
      A.bar(e, [s * 1.7, 0.95, 0.8], [s * 1.7, 2.7, 0.8], 0.03, S);
      A.bar(e, [s * 0.4, 1.3, 0.2], [s * 1.7, 1.75, 0.6], 0.015, '#3a4046');
    }
    A.box('hull', 0.5, 0.42, 0.8, 0.45, 1.2, -0.1, '#5f6a72');
    A.bar('hull', [0.8, 1.3, -0.7], [0.8, 2.6, -0.7], 0.06, '#c4342c');
    A.box('hull', 0.06, 1.2, 0.3, 0.2, 1.9, -0.8, '#8d959b');
    A.pilot(-0.35, 0.92, 0, 1);
    for (const s of [-1, 1]) for (const z of [-2, 0.5]) A.wheel(s * 0.7, 0.14, z);
    return this.done(A, f, {
      nav: [
        [-6, 0.8, 0],
        [6, 0.8, 0],
        [0, 2.9, 0]
      ],
      door: [-3, 0.6, 0],
      props: [
        [-1.7, 1.75, 1.5, 1.3],
        [1.7, 1.75, 1.5, 1.3]
      ]
    });
  },
  /* моноплан: открытая решётка вместо корпуса, одно крыло */
  mono(f) {
    const A = this.start(),
      W = '#e6d3a8',
      S = '#9a6f42',
      wire = '#5f5a50',
      L = (z) => mix(0.36, 0.1, clamp((z + 1.6) / 6.6, 0, 1)),
      Zs = [-1.6, -0.5, 0.6, 1.7, 2.8, 3.9, 5.0];
    for (const s of [-1, 1])
      for (const y of [-1, 1])
        for (let i = 0; i < 6; i++) {
          const a = Zs[i],
            b = Zs[i + 1];
          A.bar('hull', [s * L(a), 1.5 + y * L(a), a], [s * L(b), 1.5 + y * L(b), b], 0.028, S);
          if (y > 0) {
            A.bar('hull', [s * L(a), 1.5 - L(a), a], [s * L(a), 1.5 + L(a), a], 0.022, S);
            A.bar('hull', [s * L(a), 1.5 - L(a), a], [s * L(b), 1.5 + L(b), b], 0.008, wire);
            A.bar('hull', [-L(a), 1.5 + s * L(a), a], [L(a), 1.5 + s * L(a), a], 0.02, S);
          }
        }
    A.box('hull', 0.74, 0.74, 1.9, 0, 1.5, -0.7, '#d9c493');
    A.box('hull', 0.5, 0.2, 0.7, 0, 1.88, -0.4, '#3a2f24');
    A.pilot(0, 1.72, -0.35);
    A.box('hull', 0.36, 0.5, 0.36, 0, 1.75, -1.65, '#5f6a72');
    for (const s of [-1, 0, 1])
      A.bar('hull', [s * 0.1, 1.8, -1.7], [s * 0.42, 2.25, -1.72], 0.075, '#8d959b');
    for (const s of [-1, 1]) {
      const n = s < 0 ? 'wl' : 'wr';
      this.cloth(A, n, s, 0.36, 4.4, 1.62, -1.5, 1.85, W, 0.35, '#c4ae7c');
      for (const x of [1.4, 2.6, 3.8])
        for (const z of [-1.2, -0.1]) {
          A.bar(n, [0, 2.75, -0.7], [s * x, 1.8, z], 0.008, wire);
          A.bar(n, [0, 0.55, -0.7], [s * x, 1.65, z], 0.008, wire);
        }
      A.bar('hull', [s * 0.3, 1.8, -0.9], [0, 2.8, -0.7], 0.03, S);
      A.wing(
        'tail',
        [
          [0, 1.3, 3.5, 1.1, 0.06],
          [1.3, 1.3, 3.55, 0.95, 0.04]
        ],
        W,
        s
      );
      A.strut([s * 0.75, 0.42, -1.5], [s * 0.35, 1.3, -1.4], 0.04, '#9a6f42');
      A.wheel(s * 0.75, 0.36, -1.5);
    }
    A.strut([-0.75, 0.42, -1.5], [0.75, 0.42, -1.5], 0.03);
    A.box('tail', 0.04, 0.85, 0.65, 0, 1.6, 5.2, W);
    A.wheel(0, 0.2, 3.6);
    A.strut([0, 0.2, 3.6], [0, 1.25, 3.6], 0.03, '#9a6f42');
    return this.done(A, f, {
      nav: [
        [-4.3, 2, 0],
        [4.3, 2, 0],
        [0, 2.9, -0.7]
      ],
      door: [-2, 0.8, 0],
      props: [[0, 1.6, -2.0, 1.05]]
    });
  },
  /* корпус старого самолёта: спереди круглый, сзади тонкий */
  hull(A, c, y, z0, z1, r, deck) {
    A.tube(
      'hull',
      [
        [z0, r * 0.9],
        [z0 + 0.5, r],
        [z0 + 1.9, r * 1.02],
        [mix(z0, z1, 0.55), r * 0.75],
        [z1 - 0.2, r * 0.25],
        [z1, 0.05]
      ],
      0,
      y,
      c,
      14
    );
    if (deck) A.box('hull', r * 1.1, r * 0.4, 1.6, 0, y + r * 0.8, z0 + 2.2, c);
  },
  tri(f) {
    const A = this.start(),
      c = '#b3201c',
      S = '#8a5a34';
    this.hull(A, c, 1.55, -1.7, 3.9, 0.46);
    A.tube(
      'hull',
      [
        [-1.95, 0.32],
        [-1.9, 0.5],
        [-1.3, 0.52],
        [-1.25, 0.45]
      ],
      0,
      1.55,
      '#7d1512',
      16
    );
    A.tube(
      'hull',
      [
        [-1.94, 0.02],
        [-1.92, 0.34]
      ],
      0,
      1.55,
      '#2a3036',
      14
    );
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * 6.283;
      A.bar(
        'hull',
        [Math.cos(a) * 0.1, 1.55 + Math.sin(a) * 0.1, -1.97],
        [Math.cos(a) * 0.38, 1.55 + Math.sin(a) * 0.38, -1.97],
        0.05,
        '#8d959b'
      );
    }
    A.box('hull', 0.44, 0.1, 0.62, 0, 2.0, 0.35, '#2a2018');
    A.pilot(0, 1.92, 0.42);
    for (const s of [-1, 1]) {
      const n = s < 0 ? 'wl' : 'wr';
      for (const [y, z, l] of [
        [1.12, -1.0, 3.1],
        [1.98, -1.2, 3.35],
        [2.86, -1.4, 3.6]
      ])
        this.cloth(A, n, s, y > 2.5 ? 0 : 0.3, l, y, z, 1.0, c, 0, '#8f1a17');
      A.box(n, 0.09, 1.72, 0.26, s * 2.55, 1.99, -0.75, S, 0.14);
      A.bar('hull', [s * 0.3, 1.95, -1.1], [s * 0.42, 2.85, -1.1], 0.03, S);
      A.wing(
        'tail',
        [
          [0, 1.75, 3.0, 1.0, 0.07],
          [1.3, 1.75, 3.35, 0.55, 0.04]
        ],
        c,
        s
      );
      A.strut([s * 0.8, 0.38, -1.05], [s * 0.3, 1.2, -0.9], 0.04);
      A.wheel(s * 0.8, 0.36, -1.05);
    }
    A.wing(
      'tail',
      [
        [0, 1.7, 3.3, 0.9, 0.06],
        [0, 2.35, 3.45, 0.75, 0.04]
      ],
      '#f2efe6',
      1,
      true
    );
    A.strut([-0.8, 0.38, -1.05], [0.8, 0.38, -1.05], 0.05);
    A.strut([0, 0.1, 3.6], [0, 1.4, 3.3], 0.04, S);
    return this.done(A, f, {
      nav: [
        [-3.5, 2.9, -1],
        [3.5, 2.9, -1],
        [0, 2.4, 3.8]
      ],
      door: [-2, 0.8, 0.4],
      props: [[0, 1.55, -2.1, 1.25]]
    });
  },
  po2(f) {
    const A = this.start(),
      c = '#4f6b3a',
      S = '#7a5a38',
      wire = '#8d959b';
    this.hull(A, c, 1.7, -2.3, 4.6, 0.46, 1);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * 6.283 + 1.57;
      A.bar(
        'hull',
        [Math.cos(a) * 0.12, 1.7 + Math.sin(a) * 0.12, -2.5],
        [Math.cos(a) * 0.62, 1.7 + Math.sin(a) * 0.62, -2.5],
        0.11,
        '#6b747c'
      );
    }
    A.ball('hull', 0.2, 0, 1.7, -2.7, '#3a4046', 1, 1, 0.7);
    for (const [z, q] of [
      [-0.1, 1],
      [1.2, 1]
    ]) {
      A.box('hull', 0.5, 0.1, 0.66, 0, 2.2, z, '#2a2018');
      A.box('hull', 0.46, 0.26, 0.03, 0, 2.38, z - 0.36, '#b9d4de', -0.4);
      if (q) A.pilot(0, 2.1, z);
    }
    for (const s of [-1, 1]) {
      const n = s < 0 ? 'wl' : 'wr';
      this.cloth(A, n, s, 0, 5.65, 3.15, -1.7, 1.65, c, 0.12, '#425a30');
      this.cloth(A, n, s, 0.3, 5.3, 1.35, -0.9, 1.65, c, 0.16, '#425a30');
      for (const x of [1.9, 4.3])
        for (const z of [-1.3, -0.2]) A.bar(n, [s * x, 1.45, z + 0.65], [s * x, 3.18, z], 0.04, S);
      for (const [a, b] of [
        [0.45, 1.9],
        [1.9, 4.3]
      ]) {
        A.bar(n, [s * a, 1.4, -0.6], [s * b, 3.15, -1.2], 0.009, wire);
        A.bar(n, [s * b, 1.45, -0.6], [s * a, 3.1, -1.2], 0.009, wire);
      }
      A.bar('hull', [s * 0.34, 2.0, -1.2], [s * 0.55, 3.15, -1.3], 0.035, S);
      A.bar('hull', [s * 0.34, 2.0, -0.3], [s * 0.55, 3.15, -0.3], 0.035, S);
      A.wing(
        'tail',
        [
          [0, 1.95, 3.5, 1.35, 0.08],
          [1.75, 1.95, 3.85, 0.75, 0.04]
        ],
        c,
        s
      );
      A.strut([s * 0.95, 0.42, -1.35], [s * 0.35, 1.35, -1.6], 0.045, S);
      A.strut([s * 0.95, 0.42, -1.35], [s * 0.35, 1.35, -0.6], 0.045, S);
      A.wheel(s * 0.95, 0.4, -1.35, '#4f6b3a');
    }
    A.wing(
      'tail',
      [
        [0, 1.8, 3.6, 1.5, 0.08],
        [0, 3.05, 4.1, 0.95, 0.05]
      ],
      c,
      1,
      true
    );
    A.strut([-0.95, 0.42, -1.35], [0.95, 0.42, -1.35], 0.04);
    A.strut([0, 0.1, 4.3], [0, 1.5, 4.0], 0.04, S);
    return this.done(A, f, {
      nav: [
        [-5.6, 3.3, -0.8],
        [5.6, 3.3, -0.8],
        [0, 3.1, 4.6]
      ],
      door: [-2, 0.9, 0.6],
      props: [[0, 1.7, -2.75, 1.4]]
    });
  },
  glide(f) {
    const A = this.start(),
      W = '#f7f8f8',
      R = '#c4342c';
    A.tube(
      'hull',
      [
        [-3.3, 0.02],
        [-3.1, 0.18],
        [-2.5, 0.36],
        [-1.5, 0.45],
        [-0.3, 0.42],
        [0.8, 0.25],
        [2.4, 0.13],
        [4.3, 0.1],
        [4.35, 0.02]
      ],
      0,
      0.95,
      W,
      16
    );
    A.ball('hull', 0.43, 0, 1.12, -1.55, '#26333f', 0.92, 0.82, 2.3);
    A.pilot(0, 0.95, -1.2);
    for (const s of [-1, 1]) {
      A.wing(
        s < 0 ? 'wl' : 'wr',
        [
          [0, 1.2, -0.75, 1.0, 0.13],
          [5, 1.35, -0.62, 0.8, 0.09],
          [8.6, 1.55, -0.4, 0.42, 0.05],
          [9.2, 1.9, -0.2, 0.22, 0.03]
        ],
        W,
        s
      );
      A.box(s < 0 ? 'wl' : 'wr', 0.5, 0.03, 0.44, s * 8.5, 1.585, -0.18, R, 0, 0, s * 0.06);
      A.wing(
        'tail',
        [
          [0, 2.32, 3.7, 0.62, 0.06],
          [1.45, 2.34, 3.9, 0.36, 0.03]
        ],
        W,
        s
      );
    }
    A.wing(
      'tail',
      [
        [0, 0.98, 3.4, 1.05, 0.12],
        [0, 2.35, 3.7, 0.75, 0.07]
      ],
      R,
      1,
      true
    );
    A.wheel(0, 0.3, -0.5);
    A.strut([0, 0.3, -0.5], [0, 0.7, -0.5], 0.06);
    A.strut([0, 0.1, 4], [0, 0.85, 4], 0.05);
    return this.done(A, f, {
      nav: [
        [-9.1, 1.8, 0],
        [9.1, 1.8, 0],
        [0, 2.4, 4.2]
      ],
      door: [-1.6, 0.9, -1]
    });
  },
  /* сверхзвуковой: игла с треугольным крылом */
  sonic(f) {
    const A = this.start(),
      W = '#f6f8f9',
      D = '#22272d',
      y = f.y;
    A.tube(
      'hull',
      [
        [-24, 0.03],
        [-22, 0.34],
        [-19, 0.78],
        [-15.5, 1.2],
        [-11, 1.42],
        [6, 1.42],
        [13, 1.15],
        [18, 0.62],
        [21.5, 0.12]
      ],
      0,
      y,
      W,
      22
    );
    /* лобовое стекло: лежит на носу, четыре части */
    for (let i = 0; i < 4; i++)
      A.pane(
        'hull',
        (u, v) => {
          const z = -17.9 + v * 1.7,
            r = z < -15.5 ? mix(0.78, 1.2, (z + 19) / 3.5) : 1.2,
            g = (38 + i * 27 + u * 24) * RAD;
          return [Math.cos(g) * (r + 0.02), y + Math.sin(g) * (r + 0.02), z];
        },
        3,
        2,
        '#0b1218'
      );
    for (const s of [-1, 1]) {
      const n = s < 0 ? 'wl' : 'wr';
      A.wing(
        n,
        [
          [0.9, y - 0.7, -13.5, 26.5, 0.4],
          [2.6, y - 0.62, -7.5, 20.8, 0.36],
          [5.4, y - 0.5, -0.5, 13.2, 0.26],
          [10.2, y - 0.3, 8.2, 3.4, 0.1]
        ],
        '#e9edf0',
        s
      );
      for (let i = 0; i < 26; i++)
        A.box('hull', 0.03, 0.26, 0.17, s * 1.405, y + 0.32, -11 + i * 0.72, '#1d2a36');
      A.box('hull', 0.02, 0.18, 24, s * 1.42, y - 0.12, -2.5, '#d8402f');
      const e = s < 0 ? 'el' : 'er';
      for (const x of [3.4, 5.0]) {
        A.box(e, 1.45, 1.35, 7.5, s * x, y - 1.35, 8.6, '#dfe4e7');
        A.box(e, 1.25, 1.1, 0.1, s * x, y - 1.35, 4.83, D);
        A.tube(
          e,
          [
            [12.2, 0.62],
            [13.4, 0.55]
          ],
          s * x,
          y - 1.35,
          '#59616a',
          12,
          true
        );
        A.tube(
          e,
          [
            [13.38, 0.55],
            [12.9, 0.05]
          ],
          s * x,
          y - 1.35,
          '#ff8a3a',
          12,
          true
        );
      }
      A.strut([s * 3.2, 0.5, 5.5], [s * 3.2, y - 0.6, 5.2], 0.16);
      for (const z of [4.9, 6.1])
        A.legs.push([
          new THREE.CylinderGeometry(0.5, 0.5, 0.6, 14),
          '#1d2126',
          s * 3.2,
          0.5,
          z,
          1,
          1,
          1,
          0,
          0,
          Math.PI / 2
        ]);
    }
    A.strut([0, 0.4, -12.5], [0, y - 0.9, -12.7], 0.14);
    A.legs.push([
      new THREE.CylinderGeometry(0.42, 0.42, 0.5, 14),
      '#1d2126',
      0,
      0.42,
      -12.5,
      1,
      1,
      1,
      0,
      0,
      Math.PI / 2
    ]);
    const fin = Jet.wing(
      [
        [0, y + 0.8, 9.5, 10.5, 0.34],
        [0, y + 3.2, 13.6, 6.2, 0.24],
        [0, y + 6.3, 18.2, 2.3, 0.1]
      ],
      W,
      1,
      true
    );
    return this.done(A, f, {
      tips: { tail: fin },
      nav: [
        [-10.2, y - 0.3, 9],
        [10.2, y - 0.3, 9],
        [0, y - 1.5, 0]
      ],
      door: [-1.42, y - 0.4, -13]
    });
  },
  /* летающее крыло: широкое тело переходит в крылья, двигатели сверху */
  manta(f) {
    const A = this.start(),
      W = '#eef2f4',
      D = '#2b3440',
      y = f.y,
      /* точка на верхней обшивке: x поперёк, k — доля хорды от передней кромки */
      skin = (x, k, up) => {
        const S = [[0, -12.5, 24, 4.3, 0], [2.6, -11.2, 21.8, 4.0, 0], [5.2, -7.6, 16.8, 3.1, 0.05], [7.6, -3.2, 11, 1.8, 0.15]],
          a = Math.abs(x),
          n = a < 2.6 ? 0 : a < 5.2 ? 1 : 2,
          t = (a - S[n][0]) / (S[n + 1][0] - S[n][0]),
          q = S[n].map((v, m) => mix(v, S[n + 1][m], t)),
          h = k < 0.04 ? (k / 0.04) * 0.42 : 0.42 + ((k - 0.04) / 0.21) * 0.58;
        return [x, y + q[4] + h * q[3] * 0.5 + up, q[1] + k * q[2] - up];
      };
    for (const s of [-1, 1]) {
      A.wing(
        'hull',
        [
          [0, y, -12.5, 24, 4.3],
          [2.6, y, -11.2, 21.8, 4.0],
          [5.2, y + 0.05, -7.6, 16.8, 3.1],
          [7.6, y + 0.15, -3.2, 11, 1.8]
        ],
        W,
        s
      );
      A.wing(
        s < 0 ? 'wl' : 'wr',
        [
          [7.4, y + 0.15, -3.5, 11.2, 1.8],
          [11, y + 0.45, 1.6, 6.2, 0.9],
          [18, y + 0.9, 7.2, 3.1, 0.4],
          [23.4, y + 1.3, 11.4, 1.7, 0.2]
        ],
        W,
        s
      );
      /* окна салона вдоль передней кромки лежат прямо на обшивке */
      for (let i = 0; i < 11; i++) A.pane('hull', (u, v) => skin(s * (2.5 + i * 0.42 + u * 0.27), 0.052 + v * 0.03, 0.02), 1, 1, '#0b1218');
      const e = s < 0 ? 'el' : 'er';
      A.tube(
        e,
        [
          [3.6, 0.95],
          [3.4, 1.1],
          [4, 1.24],
          [6.4, 1.24],
          [8.2, 0.95]
        ],
        s * 3.3,
        y + 3.1,
        '#dfe4e7',
        14,
        true
      );
      A.tube(
        e,
        [
          [3.65, 0.96],
          [4.1, 0.1]
        ],
        s * 3.3,
        y + 3.1,
        '#22272d',
        14,
        false
      );
      A.box(e, 0.4, 1.3, 2.6, s * 3.3, y + 1.8, 6, '#dfe4e7');
      A.strut([s * 3.2, 0.5, 2], [s * 3.2, y - 0.8, 2], 0.18);
      for (const z of [1.3, 2.7])
        A.legs.push([
          new THREE.CylinderGeometry(0.52, 0.52, 0.9, 14),
          '#1d2126',
          s * 3.2,
          0.52,
          z,
          1,
          1,
          1,
          0,
          0,
          Math.PI / 2
        ]);
    }
    /* лобовое стекло из шести частей */
    for (let i = 0; i < 6; i++) A.pane('hull', (u, v) => skin(-2.02 + i * 0.68 + u * 0.62, 0.05 + v * 0.05, 0.025), 2, 3, '#0b1218');
    A.strut([0, 0.42, -8.5], [0, y - 0.9, -8.5], 0.15);
    A.legs.push([
      new THREE.CylinderGeometry(0.44, 0.44, 0.6, 14),
      '#1d2126',
      0,
      0.44,
      -8.5,
      1,
      1,
      1,
      0,
      0,
      Math.PI / 2
    ]);
    const t = {};
    for (const s of [-1, 1])
      t[s < 0 ? 'wl' : 'wr'] = Jet.wing(
        [
          [0, y + 1.3, 11.4, 1.9, 0.18],
          [0, y + 3.5, 13.2, 1.0, 0.08]
        ],
        '#ffffff',
        1,
        true
      ).translate(s * 23.3, 0, 0);
    return this.done(A, f, {
      tips: t,
      nav: [
        [-23.4, y + 1.3, 12],
        [23.4, y + 1.3, 12],
        [0, y - 2, 0]
      ],
      door: [-5.6, y - 0.7, -5]
    });
  },
  /* поплавки под обычный самолёт */
  floats(f) {
    const L = [],
      T = (R, x) => {
        const g = Jet.tube(R, x, 0.55, '#e9edf0', 10, true);
        return g;
      };
    for (const s of [-1, 1]) {
      L.push([
        T(
          [
            [-6.2, 0.05],
            [-5.4, 0.38],
            [-3, 0.55],
            [1, 0.55],
            [4.2, 0.22],
            [4.5, 0.05]
          ],
          s * 2.1
        ),
        '#e9edf0',
        0,
        0,
        0,
        1,
        1,
        1
      ]);
      for (const z of [-3, 1.4]) {
        const g = new THREE.CylinderGeometry(0.07, 0.07, 2.1, 6);
        L.push([g, '#8d959b', s * 1.65, 1.75, z, 1, 1, 1, 0, 0, s * 0.45]);
      }
    }
    L.push(
      [new THREE.BoxGeometry(4.2, 0.1, 0.16), '#8d959b', 0, 0.9, -3, 1, 1, 1],
      [new THREE.BoxGeometry(4.2, 0.1, 0.16), '#8d959b', 0, 0.9, 1.4, 1, 1, 1]
    );
    return Kit.merge(L);
  }
};
