/* Board 121.5 — cabin.js: Cabin — салон самолёта: стены, кресла, пассажиры, Лена, капитан и вещи уборщика */
'use strict';

/* кто сидит в салоне: модель и перекраска одежды */
const FOLK = ['p1', 'p2', 'p3', 'p4', 'p5', 'p6', 'p7', 'p8', 'p9'];

class Cabin {
  constructor() {
    this.scene = new THREE.Scene();
    this.amb = new THREE.HemisphereLight(0xffffff, 0x9aa2ab, 2);
    this.red = new THREE.PointLight(0xff2a1a, 0, 9, 1.2);
    this.scene.add(this.amb, this.red);
    const box = (this.geo = new THREE.BoxGeometry(1, 1, 1)),
      M = (c) => Paint.trim(new THREE.MeshLambertMaterial({ color: c }), 0.3),
      one = (w, h, d, x, y, z, m, to) => {
        const b = new THREE.Mesh(box, m.isMaterial ? m : M(m));
        b.scale.set(w, h, d);
        b.position.set(x, y, z);
        (to || this.scene).add(b);
        return b;
      };
    const puff = Paint.soft(1, 1, 1, 0.13),
      many = (L, m, g) => {
        const q = new THREE.InstancedMesh(g || box, m, L.length);
        L.forEach((l, i) => {
          this.o.position.set(l[0], l[1], l[2]);
          this.o.scale.set(l[3], l[4], l[5]);
          this.o.rotation.set(0, 0, 0);
          this.o.updateMatrix();
          q.setMatrixAt(i, this.o.matrix);
          if (l[6]) q.setColorAt(i, new THREE.Color(l[6]));
        });
        q.frustumCulled = false;
        this.scene.add(q);
        return q;
      };
    this.o = new THREE.Object3D();
    const Z0 = 3.1,
      N = 12,
      step = 0.95,
      Z1 = Z0 + 1.4 + N * step,
      len = Z1 - Z0,
      mid = (Z0 + Z1) / 2,
      wall = 0xd9dcda,
      shell = [];
    /* пол с ковром, гнутые стены с круглыми окнами, полки для сумок, потолок */
    const V = (c, k) =>
        Paint.trim(new THREE.MeshLambertMaterial({ color: c, side: THREE.DoubleSide }), k || 0.12),
      put = (g, m) => {
        const q = new THREE.Mesh(g, m);
        this.scene.add(q);
        return q;
      },
      cream = V(0xf2f0e8),
      white = V(0xffffff),
      carpet = Paint.trim(new THREE.MeshLambertMaterial({ color: 0x2b3644 }), 1.1),
      dark = V(0x59626b);
    one(3, 0.1, len, 0, -0.05, mid, carpet);
    one(0.52, 0.012, len, 0, 0.004, mid, Paint.trim(new THREE.MeshLambertMaterial({ color: 0x37465a }), 1.1));
    const run = (P, m) => {
        for (const s of [-1, 1]) {
          const g = Jet.loft(
            [Z0, Z1].map((z) => P.map(([x, y]) => [s * x, y, z])),
            (i, j) => [i, j / (P.length - 1)],
            '#ffffff',
            s > 0
          );
          put(g, m);
        }
      },
      arc = (x, y, r, a, b, n) =>
        Array.from({ length: n + 1 }, (_, i) => {
          const q = (a + ((b - a) * i) / n) * RAD;
          return [x + Math.cos(q) * r, y + Math.sin(q) * r];
        });
    run(
      [
        [1.38, 0],
        [1.44, 0.03],
        [1.475, 0.1],
        [1.49, 0.25],
        [1.5, 0.5],
        [1.5, 0.78]
      ],
      cream
    );
    run(
      [
        [1.5, 1.52],
        [1.495, 1.58],
        [1.47, 1.63],
        [1.42, 1.655]
      ],
      cream
    );
    run(
      [
        [1.42, 1.655],
        [1.2, 1.662],
        [0.95, 1.675],
        ...arc(0.86, 1.745, 0.07, 270, 180, 5),
        [0.795, 1.84],
        ...arc(0.87, 1.93, 0.075, 180, 110, 4),
        [0.9, 2.03]
      ],
      white
    );
    run(
      [
        [0.9, 2.03],
        [0.8, 2.075],
        [0.6, 2.108],
        [0.3, 2.125],
        [0, 2.13]
      ],
      white
    );
    /* пояс окон: в каждой панели круглая рама и глубокий проём */
    const win = [],
      WX = 1.5,
      rr = (w, h, r, C) => {
        const q = new C();
        q.moveTo(-w + r, -h);
        q.lineTo(w - r, -h);
        q.absarc(w - r, -h + r, r, -Math.PI / 2, 0);
        q.lineTo(w, h - r);
        q.absarc(w - r, h - r, r, 0, Math.PI / 2);
        q.lineTo(-w + r, h);
        q.absarc(-w + r, h - r, r, Math.PI / 2, Math.PI);
        q.lineTo(-w, -h + r);
        q.absarc(-w + r, -h + r, r, Math.PI, Math.PI * 1.5);
        return q;
      };
    for (let i = 0; i < N - 1; i++) win.push(Z0 + 1.9 + (i + 0.5) * step);
    this.win = win;
    const pane = new THREE.Shape();
    pane.moveTo(-len / 2, 0.78);
    pane.lineTo(len / 2, 0.78);
    pane.lineTo(len / 2, 1.52);
    pane.lineTo(-len / 2, 1.52);
    for (const z of win) {
      const h = rr(0.165, 0.225, 0.12, THREE.Path),
        pts = h.getPoints(6).map((p) => new THREE.Vector2(p.x + z - mid, p.y + 1.15));
      const q = new THREE.Path();
      q.setFromPoints(pts);
      pane.holes.push(q);
    }
    const PG = new THREE.ShapeGeometry(pane, 6),
      ring = [
        [0.165, 0.225, 0.12, 0],
        [0.182, 0.242, 0.13, 0.014],
        [0.196, 0.256, 0.14, 0.006],
        [0.198, 0.258, 0.142, -0.002]
      ],
      rim = (s) =>
        Jet.loft(
          [[0.14, 0.2, 0.1, -0.07], ...ring].map(([w, h, r, d]) => {
            const p = rr(w, h, r, THREE.Shape)
              .getPoints(6)
              .map((v) => [s * (WX - d), v.y, v.x]);
            return p;
          }),
          null,
          '#ffffff',
          s > 0
        );
    for (const s of [-1, 1]) {
      const m = put(PG, cream);
      m.rotation.y = -Math.PI / 2;
      m.position.set(s * WX, 0, mid);
      const q = new THREE.InstancedMesh(rim(s), white, win.length);
      win.forEach((z, i) => {
        this.o.position.set(0, 1.15, z);
        this.o.scale.set(1, 1, 1);
        this.o.rotation.set(0, 0, 0);
        this.o.updateMatrix();
        q.setMatrixAt(i, this.o.matrix);
      });
      q.frustumCulled = false;
      this.scene.add(q);
    }
    /* швы между панелями, крышки полок с ручками, лампочки и кнопки над рядами */
    for (const s of [-1, 1]) {
      for (let i = 0; i <= N; i++) {
        const z = Z0 + 0.95 + i * step;
        if (z > Z1) continue;
        shell.push([s * 1.498, 0.8, z, 0.006, 1.45, 0.008, '#9aa09f']);
        if (i % 2 === 0) {
          shell.push([s * 0.79, 1.84, z, 0.012, 0.2, 0.01, '#8d9494']);
          shell.push([s * 0.785, 1.765, z + step, 0.012, 0.03, 0.16, '#aab1b2']);
        }
        shell.push(
          [s * 1.12, 1.66, z + 0.2, 0.34, 0.012, 0.2, '#c3c8c7'],
          [s * 1.12, 1.652, z + 0.2, 0.05, 0.01, 0.05, '#fff3cf'],
          [s * 1.2, 1.652, z + 0.2, 0.05, 0.01, 0.05, '#fff3cf']
        );
      }
      shell.push(
        [s * 1.43, 0.05, mid, 0.05, 0.1, len, '#6d757b'],
        [s * 0.27, 0.012, mid, 0.012, 0.01, len, '#c9d6c4']
      );
      shell.push([s * 0.94, 1.05, Z0, 1.12, 2.1, 0.08, '#b9beba']);
      shell.push(
        [s * 0.92, 1.05, Z0 + 0.05, 0.94, 1.86, 0.03, '#d4d6d0'],
        [s * 0.92, 0.72, Z0 + 0.075, 0.62, 0.02, 0.02, '#8f9797']
      );
    }
    shell.push([0, 1.98, Z0, 0.8, 0.3, 0.08, '#b9beba'], [0, 1.05, Z1, 3, 2.2, 0.08, '#c9ccc6']);
    many(shell, M(0xffffff));
    this.door = new THREE.Group();
    this.door.position.set(-0.38, 0, Z0 - 0.02);
    one(0.76, 1.84, 0.05, 0.38, 0.92, 0, 0x7d878d, this.door);
    one(0.05, 0.12, 0.06, 0.66, 0.95, 0.04, 0xe0e4e6, this.door);
    this.scene.add(this.door);
    this.glow = [-0.36, 0.36].map((x) =>
      one(0.05, 0.02, len, x, 2.09, mid, new THREE.MeshBasicMaterial({ color: 0xfff6dc }))
    );
    this.exit = one(0.36, 0.11, 0.03, 0, 1.9, Z0 + 0.07, new THREE.MeshBasicMaterial({ color: 0x1f8a4d }));
    /* кресла и пассажиры */
    const S = [],
      P = [];
    let sd = 5;
    const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    this.seats = [];
    for (let i = 0; i < N; i++)
      for (const x of [-1.18, -0.66, 0.66, 1.18]) {
        const z = Z0 + 1.9 + i * step;
        S.push([x, z]);
        this.seats.push([x, z]);
        if (i === 7 && x < 0) {
          if (x < -1) this.me = [x, z];
          continue;
        }
        if (R() < 0.72) P.push([x, 0.55, z + 0.08, Math.floor(R() * FOLK.length)]);
      }
    this.chairs(S);
    this.fp = P;
    this.folk = new THREE.Group();
    this.scene.add(this.folk);
    this.kinds = FOLK.map((k, i) => {
      const n = Math.max(1, P.filter((q) => q[3] === i).length),
        a = 'bh'.split('').map((q) => {
          const m = new THREE.InstancedMesh(PeopleBox.geo(PEOPLE[k + q]), PeopleBox.mat(k), n);
          m.frustumCulled = false;
          m.count = P.filter((w) => w[3] === i).length;
          this.folk.add(m);
          return m;
        });
      a.neck = PEOPLE.neck[k];
      return a;
    });
    /* одежда у соседей немного разная, хотя людей всего девять */
    {
      const c = new THREE.Color(),
        n = this.kinds.map(() => 0),
        T = ['#ffffff', '#d9c7b4', '#b9c9e6', '#c8dcc0', '#e6c0c0', '#a9adb6', '#f0e2b8'];
      P.forEach((q, i) => this.kinds[q[3]][0].setColorAt(n[q[3]]++, c.set(T[(i * 5) % T.length])));
    }
    this.o.rotation.order = 'YXZ';
    /* маски на шнурках и сумки, которые вылетят с полок */
    this.masks = new THREE.InstancedMesh(
      new THREE.CylinderGeometry(0.34, 0.5, 1, 14),
      M(0xffc21f),
      this.seats.length
    );
    this.cords = new THREE.InstancedMesh(box, M(0xe9ecee), this.seats.length);
    this.bags = [];
    for (let i = 0; i < 11; i++) {
      const s = i % 2 ? 1 : -1,
        b = one(
          0.26 + R() * 0.2,
          0.2 + R() * 0.12,
          0.3 + R() * 0.16,
          s * 0.95,
          1.85,
          Z0 + 1.6 + R() * 7.5,
          ['#7a2f2a', '#2b3a4a', '#8a6b3d', '#3e5a3c'].map((c) => new THREE.Color(c).getHex())[i % 4]
        );
      b.visible = false;
      b.v = [-s * (0.8 + R() * 0.9), 0.5 + R(), -1.5 - R() * 3];
      b.go = 6.2 + R() * 3;
      b.w = (R() - 0.5) * 8;
      this.bags.push(b);
    }
    for (const m of [this.masks, this.cords]) {
      m.frustumCulled = false;
      this.scene.add(m);
    }
    /* Лена и капитан */
    const cyl = (a, b, h, y, z, c, to) => {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(a, b, h, 12), M(c));
      m.position.set(0, y, z);
      to.add(m);
      return m;
    };
    this.lena = new Person('lena');
    this.scene.add(this.lena);
    this.cap = new Person('cap');
    this.scene.add(this.cap);
    /* тряпка, швабра и ведро с ручкой */
    this.rag = new THREE.Group();
    one(0.2, 0.03, 0.15, 0, 0, -0.06, 0xf2c230, this.rag);
    this.scene.add(this.rag);
    this.mop = new THREE.Group();
    one(0.03, 1.5, 0.03, 0, 0, 0, 0xb98a4e, this.mop);
    one(0.42, 0.07, 0.13, 0, -0.76, 0, 0x3f7a62, this.mop);
    this.scene.add(this.mop);
    this.pail = new THREE.Group();
    one(0.28, 0.26, 0.28, 0, 0.14, 0, 0xc23a32, this.pail);
    one(0.24, 0.02, 0.24, 0, 0.268, 0, 0x9fc6d8, this.pail);
    {
      const h = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.008, 5, 14, Math.PI), M(0xd5dade));
      h.position.y = 0.26;
      this.pail.add(h);
    }
    this.scene.add(this.pail);
    /* оба пилота без сознания: сначала обмякли в креслах, потом герой перетащит их на пол */
    this.crew = new THREE.Group();
    this.pilots = ['cap', 'cop'].map((k, i) => {
      const g = new Person(k);
      g.inner.position.y = -g.hip;
      g.rotation.order = 'YXZ';
      g.side = i ? 1 : -1;
      g.b.Neck.rotation.set(0.45, 0, i ? 0.2 : -0.2);
      this.crew.add(g);
      return g;
    });
    this.scene.add(this.crew);
    /* ремень, которым Лена пристегнула спящего */
    this.belt = new THREE.Group();
    one(0.36, 0.05, 0.03, 0, 0, 0, 0x39424c, this.belt);
    for (const x of [-0.18, 0.18]) one(0.03, 0.05, 0.22, x, -0.01, 0.1, 0x39424c, this.belt);
    one(0.09, 0.075, 0.045, 0, 0, -0.01, 0xd5dade, this.belt);
    this.belt.position.set(this.me[0], 0.79, this.me[1] - 0.15);
    this.scene.add(this.belt);
    /* крыло и молния за окном */
    this.wing = new THREE.Group();
    for (const s of [-1, 1]) {
      const w = one(12, 0.12, 2.1, s * 7.6, 0.1, 9.6, 0xc9ced2, this.wing);
      w.rotation.set(0, s * -0.22, s * 0.05);
      const e = one(1.1, 1.1, 2.6, s * 5.2, -0.65, 8.6, 0xe9ebec, this.wing);
      e.rotation.y = 0;
    }
    this.scene.add(this.wing);
    this.bolt = new THREE.Group();
    let bx = -26,
      by = 14;
    for (let i = 0; i < 8; i++) {
      const nx = bx + (R() - 0.5) * 7,
        ny = by - 3.6,
        l = Math.hypot(nx - bx, ny - by),
        q = one(
          0.32,
          l,
          0.32,
          (bx + nx) / 2,
          (by + ny) / 2,
          4,
          new THREE.MeshBasicMaterial({ color: 0xffffff }),
          this.bolt
        );
      q.rotation.z = Math.atan2(ny - by, nx - bx) - Math.PI / 2;
      bx = nx;
      by = ny;
    }
    this.bolt.visible = false;
    this.scene.add(this.bolt);
  }
  /* кресло: подушка, спинка с валиками, подголовник с салфеткой, подлокотники, столик и карман сзади, ножки */
  chairs(S) {
    const A = '#24507c',
      B = '#1c4068',
      G = '#4b545c',
      L = '#e7e4da',
      P = Paint,
      L0 = [
        [P.soft(0.47, 0.15, 0.5, 0.055), A, 0, 0.42, 0.0, 0.05],
        [P.soft(0.43, 0.06, 0.46, 0.025), G, 0, 0.33, 0.02, 0],
        [P.soft(0.4, 0.62, 0.1, 0.045), A, 0, 0.8, 0.245, 0.1],
        ...[-1, 1].map((s) => [P.soft(0.08, 0.6, 0.135, 0.038), B, s * 0.2, 0.78, 0.225, 0.1]),
        [P.soft(0.38, 0.22, 0.115, 0.05), A, 0, 1.2, 0.285, 0.1],
        [P.soft(0.3, 0.19, 0.012, 0.006), L, 0, 1.215, 0.224, 0.1],
        [P.soft(0.3, 0.02, 0.1, 0.008), L, 0, 1.313, 0.28, 0.1],
        [P.soft(0.42, 0.72, 0.03, 0.014), G, 0, 0.78, 0.305, 0.1],
        [P.soft(0.37, 0.25, 0.022, 0.01), '#c9cdcc', 0, 0.9, 0.338, 0.1],
        [P.soft(0.05, 0.02, 0.012, 0.005), '#7d868c', 0, 1.01, 0.36, 0.1],
        [P.soft(0.37, 0.2, 0.03, 0.013), B, 0, 0.58, 0.31, 0.1],
        ...[-1, 1].flatMap((s) => [
          [P.soft(0.045, 0.04, 0.36, 0.016), '#2b3238', s * 0.25, 0.645, 0.06, 0],
          [P.soft(0.03, 0.2, 0.05, 0.01), G, s * 0.25, 0.54, 0.2, 0],
          [P.soft(0.035, 0.34, 0.05, 0.01), G, s * 0.17, 0.17, 0.16, -0.25],
          [P.soft(0.035, 0.34, 0.05, 0.01), G, s * 0.17, 0.17, -0.12, 0.2]
        ]),
        [P.soft(0.4, 0.03, 0.42, 0.01), G, 0, 0.03, 0.02, 0]
      ];
    const pos = [],
      nor = [],
      uv = [],
      col = [],
      idx = [],
      o = new THREE.Object3D(),
      v = new THREE.Vector3(),
      c = new THREE.Color();
    for (const [g, k, x, y, z, rx] of L0) {
      const n0 = pos.length / 3,
        p = g.attributes.position,
        n = g.attributes.normal,
        u = g.attributes.uv;
      o.position.set(x, y, z);
      o.rotation.set(rx, 0, 0);
      o.updateMatrix();
      c.set(k);
      for (let i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i).applyMatrix4(o.matrix);
        pos.push(v.x, v.y, v.z);
        v.fromBufferAttribute(n, i).applyEuler(o.rotation);
        nor.push(v.x, v.y, v.z);
        uv.push(u.getX(i), u.getY(i));
        col.push(c.r, c.g, c.b);
      }
      for (const i of g.index.array) idx.push(i + n0);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    g.setIndex(idx);
    const m = new THREE.InstancedMesh(
      g,
      Paint.trim(new THREE.MeshLambertMaterial({ vertexColors: true }), 0.55),
      S.length
    );
    S.forEach(([x, z], i) => {
      o.position.set(x, 0, z);
      o.rotation.set(0, 0, 0);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
    });
    m.frustumCulled = false;
    this.scene.add(m);
  }
  put(m, i, x, y, z, w, h, d, rz) {
    const o = this.o;
    o.position.set(x, y, z);
    o.scale.set(w, h, d);
    o.rotation.set(0, 0, rz || 0);
    o.updateMatrix();
    m.setMatrixAt(i, o.matrix);
  }
}
