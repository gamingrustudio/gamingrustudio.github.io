/* Board 121.5 — hall.js: Hall — внутри здания аэропорта: регистрация, очередь, паспортный контроль, зал ожидания, кафе, магазин, табло.
   Зал стоит там же, где здание снаружи, поэтому в окна видно настоящие самолёты. Люди живут по часам, как в городе */
'use strict';

class Hall {
  /* o — размеры зала, если это не аэропорт */
  constructor(o) {
    const S = (this.scene = new THREE.Scene());
    this.X0 = 477;
    this.X1 = 533;
    this.Z0 = -1260;
    this.Z1 = -1140;
    this.L = 504;
    Object.assign(this, o);
    this.T = (Date.now() / 1000) % 200000;
    this.walls = [];
    this.seats = [];
    this.R = Kit.hash;
    S.add(new THREE.HemisphereLight(0xffffff, 0xb8ad9a, 2.1));
    const d = new THREE.DirectionalLight(0xfff4e0, 1.1);
    d.position.set(-0.6, 1, 0.3);
    S.add(d);
    this.build();
  }
  /* твёрдая вещь: середина и размеры. h — высота, чтобы камера знала */
  solid(x, z, w, l) {
    this.walls.push([x - w / 2, x + w / 2, z - l / 2, z + l / 2]);
  }
  /* высокие перегородки: камера за них не заходит */
  high(x, z) {
    for (const q of this.tall || []) if (x > q[0] - 0.12 && x < q[1] + 0.12 && z > q[2] - 0.12 && z < q[3] + 0.12) return true;
    return false;
  }
  hit(x, z, r) {
    if (x < this.X0 + r || x > this.X1 - r || z < this.Z0 + r || z > this.Z1 - r) return true;
    for (const q of this.walls) if (x > q[0] - r && x < q[1] + r && z > q[2] - r && z < q[3] + r) return true;
    return false;
  }
  build() {
    const P = Paint.soft,
      L = [],
      B = (w, h, l, x, y, z, c, ry, r) =>
        L.push([
          r === 0 ? new THREE.BoxGeometry(w, h, l) : P(w, h, l, r || 0.03),
          c,
          x,
          y + h / 2,
          z,
          0,
          ry || 0,
          0
        ]),
      { X0, X1, Z0, Z1 } = this,
      X = (X0 + X1) / 2,
      Z = (Z0 + Z1) / 2,
      W = X1 - X0,
      D = Z1 - Z0,
      W0 = '#e9ebe8',
      G = '#7f8a93',
      K = '#23292f',
      A = '#ffb000',
      N = '#17406b',
      O = '#a8763f';
    /* пол с плиткой, стены, потолок из широких балок со светом */
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(W + 2, D + 2),
      Paint.mix(
        new THREE.MeshLambertMaterial({ color: 0xc9c4b8 }),
        'vec2 g = vW.xz / 1.2, f = abs(fract(g) - 0.5), w = fwidth(g); float D = length(vViewPosition), ln = smoothstep(0.5 - 1.5 * max(w.x, w.y) - 0.008, 0.5, max(f.x, f.y)) * (1.0 - smoothstep(14.0, 40.0, D)); vec4 a = texture2D(tA, vW.xz / 5.0); vec2 id = floor(g); float h = fract(sin(dot(id, vec2(12.7, 41.3))) * 4357.7); diffuseColor.rgb *= (0.86 + 0.10 * h + 0.16 * a.g) * (1.0 - 0.28 * ln); vec3 e = normalize(cameraPosition - vW); diffuseColor.rgb += vec3(0.16, 0.17, 0.18) * pow(1.0 - max(e.y, 0.0), 3.0);',
        { key: 'tile2' }
      )
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(X, 0.02, Z);
    this.scene.add(floor);
    for (const z of [Z0 - 0.3, Z1 + 0.3]) B(W + 2, 12, 0.6, X, 0, z, W0, 0, 0);
    B(W + 2, 0.5, D + 2, X, 12, Z, '#f4f4f0', 0, 0);
    for (let z = Z0 + 6; z < Z1; z += 12) {
      B(W, 0.8, 0.5, X, 11.2, z, '#d4d9dc', 0, 0);
      for (const x of [-20, -7, 7, 20]) B(7, 0.08, 0.7, X + x, 11.1, z + 6, '#ffffff', 0, 0);
    }
    /* стеклянные стены: на перрон и на площадь */
    for (const [x, door] of [
      [X0 - 0.2, -1215],
      [X1 + 0.2, -1200]
    ]) {
      for (let z = Z0; z <= Z1; z += 5) if (Math.abs(z - door) > 2.6) B(0.3, 12, 0.22, x, 0, z, G, 0, 0);
      for (const y of [0, 3.2, 7.4])
        for (const [a, b] of y
          ? [[Z0, Z1]]
          : [
              [Z0, door - 2.6],
              [door + 2.6, Z1]
            ])
          B(0.32, y ? 0.2 : 0.5, b - a, x, y, (a + b) / 2, G, 0, 0);
      for (const s of [-2.6, 2.6]) B(0.5, 3.2, 0.25, x, 0, door + s, K, 0, 0);
      B(0.7, 0.7, 5.6, x, 3.2, door, A, 0, 0);
    }
    /* линия паспортного контроля: стекло до потолка, четыре будки, проходы */
    const Q = this.L;
    this.gates = [-1212, -1204, -1196, -1188];
    for (const [a, b] of [
      [Z0, -1215],
      [-1185, Z1]
    ]) {
      B(0.2, 0.5, b - a, Q, 0, (a + b) / 2, G, 0, 0);
      B(0.2, 0.25, b - a, Q, 4.6, (a + b) / 2, G, 0, 0);
      for (let z = a; z <= b; z += 6) B(0.2, 4.6, 0.2, Q, 0, z, G, 0, 0);
      this.solid(Q, (a + b) / 2, 0.8, b - a);
    }
    for (const z of this.gates) {
      B(2.6, 1.1, 1.8, Q, 0, z + 2.6, N, 0, 0.06);
      B(2.8, 0.1, 2.0, Q, 1.1, z + 2.6, O, 0, 0.03);
      B(2.5, 1.5, 0.05, Q, 1.2, z + 1.75, '#cfe2ea', 0, 0.01);
      B(0.5, 0.4, 0.08, Q + 0.5, 1.2, z + 2.9, K, 0, 0.02);
      this.solid(Q, z + 2.6, 2.8, 2.2);
      B(3, 0.5, 5, Q, 4.2, z, N, 0, 0.04);
    }
    B(2.6, 1.1, 1.8, Q, 0, -1214.2, G, 0, 0.06);
    this.solid(Q, -1214.5, 2.8, 2);
    this.solid(Q, -1183.8, 2.8, 2.4);
    for (const s of [-1, 1])
      for (const z of this.gates)
        for (let i = 0; i < 4; i++)
          for (const e of [-1, 1]) {
            const x = Q + s * (3.2 + i * 1.7);
            B(0.07, 0.95, 0.07, x, 0, z + e * 1.2 - 0.4, '#c9a83a', 0, 0);
            if (i < 3) B(1.7, 0.07, 0.03, x + s * 0.85, 0.85, z + e * 1.2 - 0.4, N, 0, 0);
          }
    /* регистрация: стойки у стены, весы и лента для чемоданов */
    for (let i = 0; i < 4; i++) {
      const x = 511 + i * 5.6,
        z = Z0 + 4;
      B(3.2, 1.1, 1, x, 0, z, W0, 0, 0.05);
      B(3.4, 0.08, 1.2, x, 1.1, z, N, 0, 0.02);
      B(1.2, 0.35, 1.8, x + 2.2, 0, z + 0.4, K, 0, 0.05);
      B(0.6, 0.42, 0.06, x - 0.6, 1.2, z, K, 0, 0.02);
      B(4.2, 1, 0.2, x, 3.2, Z0 + 0.4, [N, '#9c2f2a', '#2f7d5b', '#6a4a8a'][i], 0, 0.03);
      this.solid(x + 0.4, z, 4.4, 1.9);
    }
    B(24, 0.5, 1, 519.5, 0, Z0 + 1.6, K, 0, 0.04);
    /* зал ожидания: ряды кресел спинами друг к другу, цветы между ними */
    for (let r = 0; r < 7; r++) {
      const z = -1236 + r * 9.4;
      if (Math.abs(z + 1215) < 5) continue;
      for (const [s, X9] of [
        [1, 484],
        [1, 493.5]
      ]) {
        for (let i = 0; i < 7; i++)
          for (const e of [-1, 1]) {
            const x = X9 - 2.1 + i * 0.7,
              c = ['#2c4a63', '#2c4a63', '#8a3b2f'][(r + i) % 3];
            B(0.6, 0.1, 0.55, x, 0.42, z + e * 0.42, c, 0, 0.04);
            L.push([P(0.6, 0.62, 0.09, 0.04), c, x, 0.82, z + e * 0.12, e * 0.12, 0, 0]);
            this.seats.push([x, z + e * 0.42, e]);
          }
        B(5, 0.08, 0.1, X9, 0.34, z, G, 0, 0);
        for (const q of [-2.1, 0, 2.1]) B(0.08, 0.36, 1, X9 + q, 0, z, G, 0, 0);
        this.solid(X9, z, 5.2, 1.1);
      }
      B(0.9, 0.7, 0.9, 488.7, 0, z, '#d8d2c4', 0, 0.08);
      for (let k = 0; k < 7; k++)
        L.push([
          new THREE.ConeGeometry(0.16, 1.2, 4),
          k % 2 ? '#3f7a3a' : '#579048',
          488.7 + Math.cos(k) * 0.24,
          1.2,
          z + Math.sin(k) * 0.24,
          Math.sin(k) * 0.5,
          0,
          -Math.cos(k) * 0.5
        ]);
      this.solid(488.7, z, 1, 1);
    }
    /* кафе в углу */
    B(12, 1.1, 1, 486, 0, Z0 + 5, O, 0, 0.05);
    B(12.2, 0.08, 1.2, 486, 1.1, Z0 + 5, W0, 0, 0.02);
    B(12, 1, 0.3, 486, 3.6, Z0 + 0.5, '#8a3b2f', 0, 0.03);
    for (let i = 0; i < 3; i++) B(3.4, 1.6, 0.1, 482 + i * 4, 1.9, Z0 + 0.3, K, 0, 0.02);
    B(1, 0.7, 0.6, 489.5, 1.18, Z0 + 5, '#c4c9cc', 0, 0.06);
    B(2, 0.6, 0.7, 484, 1.18, Z0 + 5, '#dfeaee', 0, 0.04);
    for (let i = 0; i < 7; i++)
      L.push([
        new THREE.SphereGeometry(0.1, 7, 5),
        ['#c98a3c', '#7a4a24', '#e0b36a'][i % 3],
        483.2 + i * 0.27,
        1.38,
        Z0 + 5
      ]);
    this.solid(486, Z0 + 5, 12.2, 1.4);
    for (const [a, b] of [
      [482, 11],
      [487, 12],
      [492, 10.5]
    ]) {
      L.push(
        [new THREE.CylinderGeometry(0.5, 0.5, 0.05, 18), W0, a, 0.76, Z0 + b],
        [new THREE.CylinderGeometry(0.05, 0.05, 0.74, 8), G, a, 0.38, Z0 + b]
      );
      this.solid(a, Z0 + b, 0.9, 0.9);
    }
    /* магазин: полки с товаром, касса */
    this.shop = [488, Z1 - 8];
    B(22, 1, 0.3, 489, 3.6, Z1 - 0.5, '#2f7d5b', 0, 0.03);
    B(22, 3, 0.2, 489, 0, Z1 - 0.4, '#d8c39a', 0, 0.02);
    for (let k = 0; k < 4; k++) {
      const x = 481 + k * 5.2;
      for (const y of [0.3, 0.95, 1.6]) {
        B(4, 0.06, 0.7, x, y, Z1 - 1, O, 0, 0.01);
        for (let i = 0; i < 10; i++) {
          const h = 0.2 + this.R(i, k + y) * 0.32;
          B(
            0.22 + this.R(k, i) * 0.1,
            h,
            0.26,
            x - 1.8 + i * 0.4,
            y + 0.06,
            Z1 - 1,
            ['#c4342c', '#2b5c8f', '#e0a21a', '#4b8d4a', '#f1efe8', '#7a4f9a'][
              Math.floor(this.R(i * 3, k + y) * 6)
            ],
            0,
            0.03
          );
        }
      }
      this.solid(x, Z1 - 1, 4.2, 1);
    }
    B(3, 1, 0.9, 499, 0, Z1 - 4, W0, 0, 0.06);
    B(3.1, 0.07, 1, 499, 1, Z1 - 4, '#2f7d5b', 0, 0.02);
    B(0.4, 0.35, 0.3, 499.5, 1.08, Z1 - 4, K, 0, 0.03);
    this.solid(499, Z1 - 4, 3.2, 1.2);
    for (const x of [483, 490]) {
      B(1.4, 1.3, 1.4, x, 0, Z1 - 5.5, O, 0, 0.05);
      for (let i = 0; i < 9; i++)
        B(
          0.3,
          0.42,
          0.14,
          x - 0.45 + (i % 3) * 0.45,
          1.3,
          Z1 - 5.95 + Math.floor(i / 3) * 0.45,
          ['#c4342c', '#17406b', '#e0a21a'][i % 3],
          0.2 * i,
          0.02
        );
      this.solid(x, Z1 - 5.5, 1.5, 1.5);
    }
    /* витрины магазина: каждая вещь стоит на своей тумбе */
    this.goods = GOODS.map((q, i) => [480 + (i % 7) * 2.6, Z1 - (i < 7 ? 13 : 9.6)]);
    this.goods.forEach(([x, z], i) => {
      B(0.9, 0.85, 0.9, x, 0, z, i % 2 ? '#d8c39a' : W0, 0, 0.06);
      B(1, 0.05, 1, x, 0.85, z, '#2f7d5b', 0, 0.02);
      this.solid(x, z, 0.95, 0.95);
      const [kind, , , , c] = GOODS[i];
      if (kind === 'paint') {
        L.push(
          [new THREE.CylinderGeometry(0.2, 0.2, 0.42, 16), c, x, 1.11, z],
          [new THREE.CylinderGeometry(0.215, 0.215, 0.05, 16), G, x, 1.33, z],
          [new THREE.CylinderGeometry(0.205, 0.205, 0.14, 16), '#f3f3f0', x, 1.08, z]
        );
      } else if (kind === 'smoke') {
        L.push(
          [new THREE.CylinderGeometry(0.13, 0.13, 0.62, 14), c, x, 1.21, z],
          [new THREE.CylinderGeometry(0.06, 0.12, 0.12, 12), K, x, 1.58, z],
          [new THREE.CylinderGeometry(0.135, 0.135, 0.12, 14), K, x, 1.0, z]
        );
      } else {
        const own = Zoo.solid[c],
          m = new THREE.InstancedMesh(
            own ? own() : Beasts.geo(c),
            own ? Kit.mat() : Beasts.mat(c, 'idle'),
            1
          ),
          o = new THREE.Object3D(),
          tall = { alp: 1.7, husky: 0.75, fox: 0.5, catr: 0.45, goose: 0.9, turtle: 0.28 }[c] || 0.6;
        o.position.set(x, 0.9, z);
        o.scale.setScalar(Math.min(1.3, 0.62 / tall));
        o.rotation.y = Math.PI;
        o.updateMatrix();
        m.setMatrixAt(0, o.matrix);
        if (own) m.setColorAt(0, new THREE.Color(1, 1, 1));
        m.frustumCulled = false;
        this.scene.add(m);
      }
    });
    /* книга лётчика: в каждом аэропорту лежит в своём месте */
    this.spots = {
      0: [505.5, 1.27, -1201.4],
      1: [482, 0.8, Z0 + 11],
      2: [499, 1.1, Z1 - 4.2],
      3: [488.7, 0.74, -1226.6]
    };
    {
      const g = Forge.join([
        [P(0.3, 0.05, 0.4, 0.01), '#8a2f24', 0, 0.025, 0],
        [P(0.28, 0.035, 0.38, 0.005), '#f3ecd8', 0.01, 0.06, 0],
        [P(0.3, 0.02, 0.4, 0.006), '#8a2f24', 0, 0.088, 0],
        [P(0.18, 0.004, 0.06, 0.001), '#e0b23c', 0, 0.1, -0.08]
      ]);
      this.book = new THREE.Mesh(
        g,
        new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0x3a1a10 })
      );
      this.book.rotation.y = 0.5;
      this.scene.add(this.book);
    }
    /* колонны */
    for (const x of [498.5, 512])
      for (const z of [-1244, -1222, -1178, -1156]) {
        L.push(
          [new THREE.CylinderGeometry(0.55, 0.55, 12, 18), '#f1f1ec', x, 6, z],
          [new THREE.CylinderGeometry(0.62, 0.62, 0.5, 18), G, x, 0.25, z]
        );
        this.solid(x, z, 1, 1);
      }
    const m = new THREE.Mesh(
      Forge.join(L.map((q) => q.concat(Array(Math.max(0, 8 - q.length)).fill(0)))),
      new THREE.MeshLambertMaterial({ vertexColors: true })
    );
    this.scene.add(m);
    const glass = new THREE.MeshBasicMaterial({
      color: 0xbfe0ec,
      transparent: true,
      opacity: 0.13,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    for (const [x, a, b, h] of [
      [X0 - 0.2, Z0, Z1, 12],
      [X1 + 0.2, Z0, Z1, 12],
      [Q, Z0, -1215, 4.6],
      [Q, -1185, Z1, 4.6]
    ]) {
      const g = new THREE.Mesh(new THREE.PlaneGeometry(b - a, h), glass);
      g.rotation.y = Math.PI / 2;
      g.position.set(x, h / 2, (a + b) / 2);
      g.renderOrder = 5;
      this.scene.add(g);
    }
    /* табло и вывески */
    this.board = this.sign(1024, 384, 15, 5.6, Q, 8, -1200, 1);
    this.names = [
      ['Паспортный контроль', Q, 4.45, -1200, 14],
      ['Регистрация', 519.5, 5.1, Z0 + 0.45, 10, 1],
      ['Кафе', 486, 5, Z0 + 0.45, 5, 1],
      ['Магазин', 489, 5.2, Z1 - 0.45, 7, -1],
      ['К самолётам', X0 + 0.15, 4.5, -1215, 7, 2],
      ['Выход в город', X1 - 0.15, 4.5, -1200, 7, -2]
    ].map(([t, x, y, z, w, k]) => {
      const s = this.sign(512, 72, w, (w * 72) / 512, x, y, z, k === undefined ? 1 : 0, k);
      const c = s.c;
      c.fillStyle = '#17406b';
      c.fillRect(0, 0, 512, 72);
      c.fillStyle = '#ffffff';
      c.font = '700 46px "PT Narrow", sans-serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(t, 256, 38);
      s.t.needsUpdate = true;
      return s;
    });
    /* люди */
    const inst = (g, mt, n) => {
      const q = new THREE.InstancedMesh(g, mt, n);
      q.count = 0;
      q.frustumCulled = false;
      q.setColorAt(0, new THREE.Color(1, 1, 1));
      q.instanceColor.setUsage(THREE.DynamicDrawUsage);
      this.scene.add(q);
      return q;
    };
    this.folk();
  }
  /* люди зала: заготовки для каждой позы */
  folk() {
    const P = Paint.soft,
      inst = (g, m, n) => {
        const q = new THREE.InstancedMesh(g, m, n);
        q.frustumCulled = false;
        q.count = 0;
        q.setColorAt(0, new THREE.Color(1, 1, 1));
        q.instanceColor.setUsage(THREE.DynamicDrawUsage);
        this.scene.add(q);
        return q;
      };
    this.M = {};
    for (const k of [
      'n1',
      'n2',
      'n3',
      'n4',
      'n5',
      'n6',
      'n7',
      'n8',
      'n9',
      'n10',
      'n11',
      'n12',
      'n13',
      'n14',
      'n15',
      'n16',
      'n17',
      'n18',
      'n19',
      's1',
      's2',
      's3',
      's4',
      's5',
      's6',
      's7',
      's8',
      'h1',
      'h2',
      'q1',
      't2',
      'c1',
      'w1'
    ]) {
      const q = Crew.mesh(k, 40);
      q.renderOrder = 0;
      q.setColorAt(0, new THREE.Color(1, 1, 1));
      q.instanceColor.setUsage(THREE.DynamicDrawUsage);
      this.scene.add(q);
      this.M[k] = q;
    }
    const F = new THREE.MeshLambertMaterial({ vertexColors: true });
    this.M.bag = inst(
      Forge.join([
        [P(0.42, 0.62, 0.26, 0.05), '#ffffff', 0, 0.38, 0],
        [new THREE.BoxGeometry(0.03, 0.42, 0.03), '#30363c', -0.13, 0.86, 0.08],
        [new THREE.BoxGeometry(0.03, 0.42, 0.03), '#30363c', 0.13, 0.86, 0.08],
        [new THREE.BoxGeometry(0.3, 0.03, 0.04), '#30363c', 0, 1.07, 0.08]
      ]),
      F,
      60
    );
    this.M.paper = inst(
      new THREE.BoxGeometry(0.5, 0.34, 0.02),
      new THREE.MeshLambertMaterial({ color: 0xf2efe4 }),
      12
    );
  }
  sign(pw, ph, w, h, x, y, z, both, k) {
    const cv = document.createElement('canvas');
    cv.width = pw;
    cv.height = ph;
    const t = new THREE.CanvasTexture(cv);
    t.generateMipmaps = false;
    t.minFilter = THREE.LinearFilter;
    t.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.MeshBasicMaterial({ map: t }),
      L =
        k === 1
          ? [[0, 0]]
          : k === -1
            ? [[Math.PI, 0]]
            : k === 2
              ? [[Math.PI / 2, 0]]
              : k === -2
                ? [[-Math.PI / 2, 0]]
                : [
                    [Math.PI / 2, 1.6],
                    [-Math.PI / 2, -1.6]
                  ];
    for (const [r, d] of L) {
      const q = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
      q.rotation.y = r;
      q.position.set(x + d, y, z);
      this.scene.add(q);
    }
    return { c: cv.getContext('2d'), t };
  }
  /* табло: рейсы каждые семь минут по часам телефона */
  flights() {
    const c = this.board.c,
      now = new Date(),
      min = Math.floor(now.getTime() / 60000),
      key = min + '_' + Region.cur;
    if (this.key === key) return;
    this.key = key;
    c.fillStyle = '#0f161c';
    c.fillRect(0, 0, 1024, 384);
    c.textBaseline = 'middle';
    c.textAlign = 'left';
    c.font = '400 34px "PT Mono", monospace';
    c.fillStyle = '#ffb000';
    c.fillText('Вылет', 30, 34);
    c.fillText('Куда', 200, 34);
    c.fillText('Рейс', 560, 34);
    c.textAlign = 'right';
    c.fillText(now.toTimeString().slice(0, 5), 994, 34);
    const base = Math.floor(min / 7) - 1,
      L = REGIONS.map((r, i) => i).filter((i) => i !== Region.cur);
    for (let i = 0; i < 6; i++) {
      const n = base + i,
        t = new Date(n * 7 * 60000),
        left = n * 7 - min,
        y = 92 + i * 52;
      if (i % 2) {
        c.fillStyle = '#18222b';
        c.fillRect(0, y - 26, 1024, 52);
      }
      c.textAlign = 'left';
      c.fillStyle = '#f2ead2';
      c.fillText(t.toTimeString().slice(0, 5), 30, y);
      c.fillText(REGIONS[L[((n % 3) + 3) % 3]].a, 200, y);
      c.fillText('GM ' + (100 + ((n * 37) % 800)), 560, y);
      c.textAlign = 'right';
      const s =
        left < 0
          ? ['Вылетел', '#8f989f']
          : left < 6
            ? ['Посадка', '#49e07c']
            : left < 14
              ? ['Регистрация', '#ffb000']
              : ['Вовремя', '#f2ead2'];
      c.fillStyle = s[1];
      c.fillText(s[0], 994, y);
    }
    this.board.t.needsUpdate = true;
  }
  tint(i) {
    return Life.prototype.tint.call(this, i);
  }
  put(...a) {
    Life.prototype.put.apply(this, a);
  }
  /* очередь: каждые D секунд первый уходит, остальные делают шаг */
  line(x, z, dx, dz, n, D, T, id, out) {
    const k = Math.floor(T / D),
      f = T / D - k,
      go = clamp(f * 5, 0, 1);
    for (let i = 0; i < n; i++) {
      const q = k + i + id * 50,
        a = (i + 1 - go) * 1.05,
        X = x + dx * a,
        Z = z + dz * a;
      this.put(['n7', 'n17', 'n8', 'n18'][Math.floor(this.R(q, 1) * 3.99)], X, 0, Z, -dx, -dz, this.tint(q));
      if (this.R(q, 2) < 0.6)
        this.put('bag', X + dz * 0.45 + dx * 0.1, 0, Z + dx * 0.45, -dx, -dz, this.tint(q + 9));
    }
    for (let i = 1; i < 7; i++) {
      const q = k - i + id * 50,
        s = (f + i - 1) * D * 1.3;
      if (s > out[2]) continue;
      const h = this.R(q, 5),
        X = x + out[0] * s + (h - 0.5) * 2 * Math.min(1, s / 6),
        Z = z + out[1] * s;
      this.put(Life.prototype.walker(h), X, 0, Z, out[0], out[1], this.tint(q));
    }
  }
  step(dt) {
    if (this.bk !== Region.cur) {
      this.bk = Region.cur;
      this.book.position.set(...this.spots[this.bk]);
    }
    this.T += dt;
    const T = this.T;
    for (const k in this.M) this.M[k].count = 0;
    this.flights();
    const Q = this.L;
    for (let i = 0; i < 4; i++) {
      this.put('q1', Q, 0, this.gates[i] + 4.2, 0, -1);
      this.put(i % 2 ? 'h1' : 'h2', 511 + i * 5.6, 0, this.Z0 + 2.9, 0, 1, [0.6, 0.7, 1.2]);
      if (i !== 1)
        this.line(511 + i * 5.6, this.Z0 + 5.2, 0, 1, 3 + i, 13 + i * 3, T + i * 5, i + 4, [1, 0.3, 14]);
    }
    this.line(Q + 1.6, this.gates[0] - 0.4, 1, 0, 6, 11, T, 1, [-1, 0.12, 22]);
    this.line(Q + 1.6, this.gates[2] - 0.4, 1, 0, 4, 14, T + 4, 2, [-1, 0.2, 20]);
    this.line(Q - 1.6, this.gates[3] - 0.4, -1, 0, 3, 17, T, 3, [1, -0.1, 24]);
    this.seats.forEach(([x, z, e], i) => {
      if (i === this.mine) return;
      const c = Math.floor((T + i * 37) / 420),
        h = this.R(i, c);
      if (h < 0.55) return;
      /* восемь разных людей, соседи не повторяются */
      this.put('s' + (1 + ((i * 3 + c) % 8)), x, 0.5, z, 0, e, this.tint(i + c));
      if (h > 0.9) this.put('paper', x, 0.98, z + e * 0.45, 0, e, null, -0.5);
      if (h > 0.72) this.put('bag', x + 0.1, 0, z + e * 0.75, 0, e, this.tint(i * 3));
    });
    for (let i = 0; i < 9; i++) {
      const h = this.R(i, 71),
        v = 1 + h * 0.5,
        len = 84,
        q = (T * v + i * 31) % (len * 2),
        u = q < len ? q : len * 2 - q,
        s = q < len ? 1 : -1,
        x = 499 + h * 3.4 - (i % 3 === 0 ? 10.5 : 0);
      this.put(Life.prototype.walker(h), x, 0, -1242 + u, 0, s, this.tint(i + 30));
      if (i % 2) this.put('bag', x + 0.4, 0, -1242 + u - s * 0.6, 0, s, this.tint(i + 13));
    }
    this.put('t2', 486, 0, this.Z0 + 3.8, 0, 1, [1.4, 1.4, 1.4]);
    this.line(485, this.Z0 + 6.4, 0.2, 1, 4, 16, T, 7, [1, 0.25, 9]);
    this.put('h1', 499, 0, this.Z1 - 2.8, 0, -1, [0.7, 1.3, 0.9]);
    for (let i = 0; i < 5; i++) {
      const k = Math.floor((T + i * 11) / 34),
        h = this.R(i, k);
      this.put(
        i % 2 ? 'n7' : 'h2',
        480 + h * 16,
        0,
        this.Z1 - 2.4 - this.R(k, i) * 0.8,
        0.1,
        1,
        this.tint(i + k)
      );
    }
    for (const k in this.M) {
      const m = this.M[k];
      m.visible = m.count > 0;
      if (m.visible) m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true;
    }
  }
}
