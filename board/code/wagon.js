/* Board 121.5 — wagon.js: Wagon — вагоны изнутри. Городской поезд с лавками и дальний: кресла, кафе, душ и спальные места.
   Герой ходит здесь так же, как по салону самолёта: нос поезда в сторону -z */
'use strict';

const FOOD = {
  tea: ['Чай', 5, 'Горячий чай с лимоном. Хорошо!'],
  food: ['Завтрак', 20, 'Яичница, сыр и булочка. Объедение!'],
  soup: ['Обед', 30, 'Суп и пирожок. Теперь можно и поспать']
};

class Wagon {
  static get(k, app) {
    const R = this.R || (this.R = {});
    return R[k] || (R[k] = new Wagon(k, app));
  }
  constructor(k, app) {
    this.k = k;
    this.app = app;
    this.solo = true;
    this.scene = new THREE.Scene();
    this.amb = new THREE.HemisphereLight(0xffffff, 0x8f979f, 2);
    this.sun = new THREE.DirectionalLight(0xfff0d8, 0.8);
    this.sun.position.set(-3, 5, 2);
    this.scene.add(this.amb, this.sun);
    /* проводница: Walk ждёт её у любого салона */
    this.lena = { b: { Neck: new THREE.Object3D() } };
    this.seats = [];
    this.beds = [];
    this.walls = [];
    this.folk = [];
    this.spots = [];
    this.P = [];
    this.G = [];
    this.far = k === 'far';
    this.bus = k === 'bus';
    this.size = this.bus ? 11.4 : this.far ? 19.5 : 17.5;
    this.n = this.bus ? 1 : this.far ? 4 : 3;
    this.len = this.size * this.n;
    for (let i = 0; i < this.n; i++) {
      const z = i * this.size;
      this.hull(z, i);
      if (this.bus) this.coach2(z);
      else if (!this.far) this.metro(z, i);
      else [this.coach, this.cafe, this.sleep, this.coach][i].call(this, z, i);
    }
    const M = Paint.trim(new THREE.MeshLambertMaterial({ vertexColors: true }), 0.14),
      m = new THREE.Mesh(Forge.join(this.P), M);
    m.frustumCulled = false;
    this.scene.add(m);
    /* стекло душа, кабинок и дверей */
    if (this.G.length) {
      const g = new THREE.Mesh(
        Forge.join(this.G),
        new THREE.MeshLambertMaterial({ color: 0xcfe6ee, transparent: true, opacity: 0.32, depthWrite: false, side: THREE.DoubleSide })
      );
      g.renderOrder = 5;
      this.scene.add(g);
    }
    this.lampM = new THREE.MeshBasicMaterial({ color: 0xfff4da });
    const lamp = new THREE.Mesh(
      Forge.join(
        Array.from({ length: this.n }, (_, i) =>
          [-0.55, 0.55].map((x) => [new THREE.BoxGeometry(0.09, 0.02, this.size - 1.6), '#ffffff', x, 2.33, (i + 0.5) * this.size])
        ).flat()
      ),
      this.lampM
    );
    this.scene.add(lamp);
    this.people();
    this.board();
    this.plate();
    this.rain();
    if (this.bus) {
      /* у автобуса начало в середине кузова, как у машин */
      const g = new THREE.Group();
      g.add(...this.scene.children);
      g.position.z = -this.size / 2;
      this.scene.add(g);
    }
  }
  paint() {}
  box(w, h, d, x, y, z, c, r) {
    this.P.push([Paint.soft(w, h, d, r === undefined ? 0.02 : r), c, x, y, z]);
  }
  wall(x0, x1, z0, z1) {
    this.walls.push([x0, x1, z0, z1]);
  }
  /* пол, стены с большими окнами, потолок, полки и проход в соседний вагон */
  hull(z0, i) {
    const l = this.size,
      c = z0 + l / 2,
      W = this.far ? '#efe9dc' : '#e6eaec',
      F = this.far ? '#5b4636' : '#59626b';
    this.box(2.96, 0.1, l, 0, -0.05, c, F, 0.01);
    if (this.far) this.box(0.72, 0.014, l - 0.6, 0, 0.004, c, '#7a2f2f', 0.004);
    this.box(2.2, 0.08, l, 0, 2.42, c, '#f4f5f3', 0.01);
    for (const s of [-1, 1]) {
      this.box(0.5, 0.08, l, s * 1.24, 2.33, c, '#eceeec', 0.01);
      this.box(0.08, 0.92, l, s * 1.46, 0.45, c, W, 0.01);
      this.box(0.08, 0.36, l, s * 1.46, 2.13, c, W, 0.01);
      /* поручень вдоль окна и плинтус */
      this.box(0.05, 0.05, l - 0.4, s * 1.41, 0.94, c, '#8b949b', 0.015);
      this.box(0.06, 0.1, l, s * 1.41, 0.05, c, '#3c444b', 0.01);
      const n = this.far ? 9 : 8;
      for (let q = 0; q <= n; q++) this.box(0.1, 1.08, q % n ? 0.16 : 0.9, s * 1.455, 1.43, z0 + (q / n) * l + (q === 0 ? 0.45 : q === n ? -0.45 : 0), W, 0.02);
      if (this.far) {
        /* полка для сумок и сами сумки */
        this.box(0.42, 0.035, l - 2.4, s * 1.2, 1.94, c, '#a9b0b6', 0.01);
        const B = ['#7a2f2a', '#2b3a4a', '#8a6b3d', '#3e5a3c', '#4b3a5c'];
        for (let q = 0; q < 7; q++)
          if (Kit.hash(q + i * 9, s + 4) > 0.35)
            this.box(0.3, 0.2, 0.36 + Kit.hash(q, i) * 0.25, s * 1.2, 2.06, z0 + 2 + q * 2.4, B[(q + i) % 5], 0.05);
      }
    }
    /* торцы вагона с проходом */
    for (const [z, open] of [
      [z0 + 0.05, i > 0],
      [z0 + l - 0.05, i < this.n - 1]
    ]) {
      const t = 0.1;
      if (this.bus && z < 1) {
        /* впереди лобовое стекло */
        this.box(2.96, 0.9, t, 0, 0.45, z, W, 0.02);
        this.box(2.96, 0.3, t, 0, 2.25, z, W, 0.02);
        for (const s of [-1, 1]) this.box(0.12, 1.4, t, s * 1.42, 1.5, z, W, 0.02);
        this.box(0.05, 1.3, 0.05, 0, 1.5, z, '#2a3036', 0.01);
      } else if (open) {
        for (const s of [-1, 1]) this.box(0.98, 2.4, t, s * 0.99, 1.2, z, W, 0.02);
        this.box(1.02, 0.34, t, 0, 2.26, z, W, 0.02);
        this.wall(-1.5, -0.42, z - 0.12, z + 0.12);
        this.wall(0.42, 1.5, z - 0.12, z + 0.12);
      } else {
        this.box(2.96, 2.4, t, 0, 1.2, z, W, 0.02);
        this.box(0.9, 1.95, 0.04, 0, 1.0, z + (z < z0 + 1 ? 0.06 : -0.06), '#c2c9ce', 0.02);
        this.box(0.5, 0.6, 0.05, 0, 1.5, z + (z < z0 + 1 ? 0.07 : -0.07), '#1d262e', 0.02);
      }
    }
  }
  /* кресло: подушка, спинка, подголовник, подлокотники */
  chair(x, z, c, d, turn) {
    const s = turn ? -1 : 1;
    this.box(0.5, 0.15, 0.5, x, 0.42, z, c, 0.06);
    this.box(0.5, 0.72, 0.13, x, 0.82, z + s * 0.27, c, 0.055);
    this.box(0.34, 0.2, 0.15, x, 1.2, z + s * 0.27, d, 0.05);
    this.box(0.42, 0.34, 0.4, x, 0.18, z, '#3a434b', 0.03);
    if (!turn) this.seats.push([x, z]);
  }
  coach(z0, i) {
    const c = i ? '#2c5a86' : '#24507a';
    for (let q = 0; q < 15; q++) {
      const z = z0 + 2.7 + q * 1.02;
      for (const s of [-1, 1]) {
        for (const x of [0.62, 1.13]) {
          this.chair(s * x, z, c, '#e9ecee');
          if (Kit.hash(q * 7 + x * 10, i * 5 + s) < 0.55) this.folk.push([s * x, z, i]);
        }
        this.box(0.05, 0.05, 0.4, s * 0.36, 0.64, z, '#aab2b8', 0.02);
        this.wall(s < 0 ? -1.5 : 0.34, s < 0 ? -0.34 : 1.5, z - 0.36, z + 0.42);
      }
    }
  }
  /* автобус: кресла по два, место водителя, руль и касса */
  coach2(z0) {
    for (let q = 0; q < 8; q++) {
      const z = z0 + 2.3 + q * 1.03;
      for (const s of [-1, 1]) {
        if (s > 0 && (q === 4 || q === 5)) continue;
        for (const x of [0.62, 1.13]) {
          this.chair(s * x, z, '#2f6f9c', '#e9ecee');
          if (Kit.hash(q * 7 + x * 10, s + 2) < 0.5 && !Bus.seats.some((b) => Math.abs(b[1] - s * 1.0) < 0.3 && Math.abs(b[2] + this.size / 2 - z) < 0.55)) this.folk.push([s * x, z, 0]);
        }
      }
    }
    this.chair(-0.85, z0 + 1.15, '#2a3036', '#2a3036');
    this.folk.push([-0.85, z0 + 1.15, 0]);
    this.box(2.8, 0.34, 0.5, 0, 0.86, z0 + 0.38, '#2a3036', 0.05);
    this.P.push([new THREE.TorusGeometry(0.23, 0.02, 8, 24), '#15191d', -0.85, 0.98, z0 + 0.72, -1.05, 0, 0]);
    this.box(0.34, 0.5, 0.24, 0.35, 1.1, z0 + 0.95, '#f0a800', 0.04);
    this.box(0.05, 0.95, 1.0, -0.36, 0.9, z0 + 1.3, '#b9c4c9', 0.02);
    for (const z of [3.2, 6.3, 9])
      for (const x of [-0.36, 0.36]) this.P.push([new THREE.CylinderGeometry(0.018, 0.018, 2.35, 8), '#f0c419', x, 1.18, z0 + z]);
  }
  /* городской: лавки вдоль окон, поручни и ремни */
  metro(z0, i) {
    const l = this.size,
      D = [0.23, 0.77].map((q) => z0 + l * q);
    for (const s of [-1, 1])
      for (const [a, b] of [
        [0.9, l * 0.23 - 1],
        [l * 0.23 + 1, l * 0.77 - 1],
        [l * 0.77 + 1, l - 0.9]
      ]) {
        const m = (a + b) / 2 + z0,
          w = b - a;
        this.box(0.46, 0.12, w, s * 1.16, 0.44, m, '#2f8f70', 0.05);
        this.box(0.1, 0.5, w, s * 1.38, 0.76, m, '#2f8f70', 0.04);
        this.box(0.36, 0.34, w - 0.2, s * 1.2, 0.2, m, '#4a535b', 0.03);
        for (const e of [a, b]) this.box(0.52, 1.0, 0.05, s * 1.14, 0.9, z0 + e, '#b9c4c9', 0.02);
        this.wall(s < 0 ? -1.5 : 0.86, s < 0 ? -0.86 : 1.5, z0 + a - 0.05, z0 + b + 0.05);
        const n = Math.max(1, Math.floor(w / 0.62));
        for (let q = 0; q < n; q++) {
          const z = z0 + a + ((q + 0.5) * w) / n;
          this.seats.push([s * 1.13, z, s]);
          if (Kit.hash(q * 3 + a, i * 7 + s) < 0.42) this.folk.push([s * 1.13, z, i, s]);
        }
      }
    /* двери: другой цвет и жёлтая полоса на полу */
    for (const z of D)
      for (const s of [-1, 1]) {
        this.box(0.05, 1.9, 0.72, s * 1.425, 1.0, z - 0.38, '#c9d2d6', 0.02);
        this.box(0.05, 1.9, 0.72, s * 1.425, 1.0, z + 0.38, '#c9d2d6', 0.02);
        for (const e of [-0.38, 0.38]) this.box(0.06, 0.8, 0.44, s * 1.42, 1.42, z + e, '#7fa6b8', 0.02);
        this.box(0.3, 0.012, 1.5, s * 1.25, 0.006, z, '#f0c419', 0.004);
      }
    for (const z of D) {
      this.P.push([new THREE.CylinderGeometry(0.02, 0.02, 2.35, 8), '#d9dee1', 0, 1.18, z]);
      this.wall(-0.05, 0.05, z - 0.05, z + 0.05);
    }
    for (const s of [-1, 1]) {
      this.P.push([new THREE.CylinderGeometry(0.016, 0.016, l - 2, 6), '#d9dee1', s * 0.62, 2.0, z0 + l / 2, Math.PI / 2]);
      for (let z = z0 + 1.6; z < z0 + l - 1.4; z += 0.8) {
        this.P.push([new THREE.BoxGeometry(0.03, 0.2, 0.012), '#2a3036', s * 0.62, 1.89, z]);
        this.P.push([new THREE.TorusGeometry(0.055, 0.011, 5, 10), '#f0f2f3', s * 0.62, 1.74, z, 0, Math.PI / 2, 0]);
      }
    }
  }
  /* кафе: стойка с кухней справа, столики слева */
  cafe(z0) {
    const B = '#6b4a34',
      T = '#e9e4da';
    this.box(0.5, 1.0, 5.6, 0.72, 0.5, z0 + 5.2, B, 0.03);
    this.box(0.62, 0.05, 5.8, 0.72, 1.02, z0 + 5.2, T, 0.015);
    this.box(0.34, 0.95, 5.6, 1.28, 0.48, z0 + 5.2, '#c9ced2', 0.02);
    this.box(0.4, 0.04, 5.6, 1.26, 0.97, z0 + 5.2, '#8e979e', 0.01);
    /* плита с кастрюлями, кофемашина, витрина с булочками, раковина */
    this.box(0.36, 0.03, 0.9, 1.26, 1.0, z0 + 3.2, '#1b2026', 0.01);
    this.P.push([new THREE.CylinderGeometry(0.13, 0.13, 0.17, 14), '#c8cfd4', 1.26, 1.1, z0 + 3.0]);
    this.P.push([new THREE.CylinderGeometry(0.15, 0.13, 0.07, 14), '#2a3036', 1.26, 1.05, z0 + 3.42]);
    this.box(0.36, 0.42, 0.44, 1.26, 1.2, z0 + 4.5, '#20262c', 0.04);
    this.box(0.06, 0.05, 0.3, 1.09, 1.27, z0 + 4.5, '#c9a23a', 0.01);
    this.G.push([new THREE.BoxGeometry(0.4, 0.36, 1.2), '#ffffff', 0.72, 1.23, z0 + 6.2]);
    for (let i = 0; i < 6; i++) this.P.push([new THREE.SphereGeometry(0.07, 8, 6), i % 2 ? '#d49a4e' : '#b8763a', 0.66 + (i % 2) * 0.13, 1.1, z0 + 5.75 + i * 0.17, 0, 0, 0, 1, 0.7, 1.2]);
    this.box(0.3, 0.02, 0.44, 1.26, 0.995, z0 + 7.2, '#5b646c', 0.01);
    this.P.push([new THREE.TorusGeometry(0.09, 0.014, 6, 10, Math.PI), '#c8cfd4', 1.36, 1.08, z0 + 7.2]);
    for (let i = 0; i < 9; i++) this.P.push([new THREE.CylinderGeometry(0.035, 0.03, 0.09, 8), ['#ffffff', '#e8c9a0', '#9fc4cf'][i % 3], 1.33, 1.72, z0 + 2.9 + i * 0.5]);
    this.box(0.22, 0.03, 5.2, 1.33, 1.66, z0 + 5.2, B, 0.01);
    this.wall(0.42, 1.5, z0 + 2.2, z0 + 8.2);
    this.counter = [0.3, z0 + 5.4];
    this.tables = [];
    for (let i = 0; i < 5; i++)
      for (const s of i < 2 ? [-1] : [-1, 1]) {
        const z = z0 + (i < 2 ? 3.4 : 4.2) + i * 2.7,
          x = s * 1.02;
        this.box(0.72, 0.045, 0.78, x, 0.76, z, T, 0.02);
        this.P.push([new THREE.CylinderGeometry(0.04, 0.05, 0.74, 8), '#59626a', x, 0.38, z]);
        this.P.push([new THREE.CylinderGeometry(0.05, 0.035, 0.12, 8), '#8fb7c4', x + s * 0.24, 0.84, z]);
        this.P.push([new THREE.SphereGeometry(0.045, 7, 5), '#e0607a', x + s * 0.24, 0.94, z]);
        this.chair(x, z + 0.78, '#8a3a34', '#8a3a34');
        this.chair(x, z - 0.78, '#8a3a34', '#8a3a34', 1);
        this.wall(s < 0 ? -1.5 : 0.62, s < 0 ? -0.62 : 1.5, z - 1.15, z + 1.15);
        this.tables.push([x, z]);
      }
  }
  /* туалет, душ и спальные полки */
  sleep(z0) {
    const W = '#dfe3e2',
      T = '#a8cdd6',
      z1 = z0 + 1.6;
    const cabin = (z, l, c) => {
      this.box(0.05, 2.3, l, 0.42, 1.18, z + l / 2, c, 0.01);
      for (const q of [z, z + l]) this.box(1.02, 2.3, 0.05, 0.94, 1.18, q, c, 0.01);
      this.box(0.06, 1.95, 0.74, 0.4, 1.0, z + l / 2, '#8f6a4a', 0.02);
      this.box(0.05, 0.05, 0.14, 0.36, 1.0, z + l / 2 + 0.26, '#d9c07a', 0.01);
      this.wall(0.36, 1.5, z - 0.08, z + l + 0.08);
    };
    cabin(z1, 2.1, W);
    cabin(z1 + 2.35, 2.1, T);
    this.wc = [0.95, z1 + 1.05];
    this.shower = [0.95, z1 + 3.4];
    /* унитаз, раковина, зеркало */
    this.P.push([new THREE.CylinderGeometry(0.2, 0.14, 0.4, 14), '#ffffff', 1.12, 0.2, z1 + 1.6]);
    this.P.push([new THREE.TorusGeometry(0.17, 0.035, 8, 16), '#ffffff', 1.12, 0.42, z1 + 1.6, Math.PI / 2]);
    this.box(0.36, 0.34, 0.16, 1.12, 0.62, z1 + 1.92, '#ffffff', 0.03);
    this.box(0.34, 0.12, 0.42, 1.24, 0.82, z1 + 0.55, '#ffffff', 0.04);
    this.box(0.02, 0.5, 0.4, 1.4, 1.5, z1 + 0.55, '#bfd6de', 0.005);
    /* душ: поддон, лейка, плитка */
    this.box(0.94, 0.08, 1.98, 0.94, 0.04, z1 + 3.4, '#f2f5f6', 0.02);
    this.P.push([new THREE.CylinderGeometry(0.09, 0.05, 0.05, 12), '#c8cfd4', 1.1, 2.06, z1 + 3.9]);
    this.P.push([new THREE.CylinderGeometry(0.012, 0.012, 1.1, 6), '#c8cfd4', 1.36, 1.5, z1 + 3.9]);
    for (let i = 0; i < 6; i++) this.box(0.012, 0.012, 1.98, 1.405, 0.4 + i * 0.32, z1 + 3.4, '#e9f3f5', 0.002);
    /* купе: по две полки друг над другом, занавеска */
    for (let i = 0; i < 6; i++) {
      const s = i < 4 ? -1 : 1,
        z = i < 4 ? z0 + 3 + i * 4.1 : z0 + 9.2 + (i - 4) * 4.1,
        c = ['#3f6a8c', '#8c4a3f', '#4a7a5a', '#6a5a8c'][i % 4];
      for (const y of [0.42, 1.36]) {
        this.box(0.82, 0.12, 2.0, s * 1.0, y, z, '#d8c7a8', 0.02);
        this.box(0.78, 0.13, 1.94, s * 1.0, y + 0.12, z, '#f6f4ee', 0.05);
        this.box(0.8, 0.1, 1.3, s * 1.0, y + 0.19, z + 0.3, c, 0.045);
        this.box(0.5, 0.12, 0.34, s * 1.0, y + 0.22, z - 0.74, '#ffffff', 0.055);
      }
      for (const q of [-1.06, 1.06]) this.box(0.86, 2.3, 0.05, s * 1.0, 1.18, z + q, W, 0.01);
      this.box(0.03, 1.9, 0.34, s * 0.58, 1.3, z + 0.86, c, 0.012);
      this.wall(s < 0 ? -1.5 : 0.55, s < 0 ? -0.55 : 1.5, z - 1.1, z + 1.1);
      this.beds.push([s * 1.0, z]);
    }
  }
  /* сидящие пассажиры: те же модели, что в самолёте */
  people() {
    const L = this.folk,
      o = new THREE.Object3D(),
      v = new THREE.Vector3(),
      w = new THREE.Vector3();
    o.rotation.order = 'YXZ';
    this.crowd = FOLK.map((k, i) => {
      const N = L.filter((_, q) => q % FOLK.length === i);
      if (!N.length) return null;
      const m = 'bh'.split('').map((q) => {
        const e = new THREE.InstancedMesh(PeopleBox.geo(PEOPLE[k + q]), PeopleBox.mat(k), N.length);
        e.frustumCulled = false;
        this.scene.add(e);
        return e;
      });
      N.forEach(([x, z, , s], n) => {
        /* на лавке сидят боком к ходу, в кресле лицом вперёд */
        const r = s ? Math.PI + (s * Math.PI) / 2 : Math.PI,
          look = (Kit.hash(n * 5 + i, 3) - 0.5) * 1.1,
          bow = Kit.hash(n, i + 8) > 0.75 ? 0.12 : 0;
        o.scale.set(1, 1, 1);
        o.position.set(x - (s ? s * 0.06 : 0), 0.52, z + (s ? 0 : 0.08));
        o.rotation.set(bow, r, 0);
        o.updateMatrix();
        m[0].setMatrixAt(n, o.matrix);
        v.fromArray(PEOPLE.neck[k]).applyMatrix4(o.matrix);
        o.rotation.set(bow, r + look, 0);
        o.position.set(0, 0, 0);
        o.updateMatrix();
        w.fromArray(PEOPLE.neck[k]).applyMatrix4(o.matrix);
        o.position.copy(v).sub(w);
        o.updateMatrix();
        m[1].setMatrixAt(n, o.matrix);
      });
      return m;
    });
  }
  /* табло над проходом: следующая станция и время */
  board() {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 96;
    this.bc = c.getContext('2d');
    this.bt = new THREE.CanvasTexture(c);
    this.bt.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.MeshBasicMaterial({ map: this.bt });
    for (let i = 0; i < this.n; i++)
      for (const [z, r] of [
        [i * this.size + 0.12, 0],
        [(i + 1) * this.size - 0.12, Math.PI]
      ]) {
        const q = new THREE.Mesh(new THREE.PlaneGeometry(0.98, 0.184), m);
        q.position.set(0, 2.25, z);
        q.rotation.y = r;
        this.scene.add(q);
      }
  }
  write(a, b) {
    const k = a + b;
    if (k === this.bk) return;
    this.bk = k;
    const c = this.bc;
    c.fillStyle = '#0a0f14';
    c.fillRect(0, 0, 512, 96);
    c.fillStyle = '#ffb000';
    c.font = "700 46px 'PT Narrow', sans-serif";
    c.textBaseline = 'middle';
    c.textAlign = 'left';
    c.fillText(a, 18, 50, 360);
    c.textAlign = 'right';
    c.fillStyle = '#e9edf0';
    c.fillText(b, 494, 50);
    this.bt.needsUpdate = true;
  }
  /* завтрак на столе перед героем */
  plate() {
    if (!this.far) return;
    const C = (a, b, h) => new THREE.CylinderGeometry(a, b, h, 16);
    this.dish = new THREE.Mesh(
      Forge.join([
        [C(0.13, 0.09, 0.02), '#ffffff', 0, 0.01, 0],
        [C(0.07, 0.075, 0.012), '#ffffff', -0.03, 0.028, 0.01],
        [new THREE.SphereGeometry(0.026, 10, 6), '#ffb21f', -0.03, 0.036, 0.01, 0, 0, 0, 1, 0.6, 1],
        [new THREE.SphereGeometry(0.045, 10, 7), '#c98b43', 0.06, 0.04, 0.03, 0, 0, 0, 1.2, 0.7, 0.9],
        [new THREE.BoxGeometry(0.05, 0.012, 0.04), '#ffd35a', 0.045, 0.03, -0.05],
        [C(0.036, 0.03, 0.08), '#ffffff', 0.19, 0.04, -0.06],
        [C(0.031, 0.031, 0.004), '#8a4a1c', 0.19, 0.077, -0.06]
      ]),
      Paint.trim(new THREE.MeshLambertMaterial({ vertexColors: true }), 0.05)
    );
    this.dish.visible = false;
    this.scene.add(this.dish);
  }
  /* струи душа и пар */
  rain() {
    if (!this.far) return;
    const P = [];
    for (let i = 0; i < 70; i++) {
      const a = Kit.hash(i, 1) * 6.28,
        r = Math.sqrt(Kit.hash(i, 2)) * 0.2;
      P.push([new THREE.BoxGeometry(0.004, 0.16, 0.004), '#ffffff', Math.cos(a) * r, Kit.hash(i, 3) * 1.9, Math.sin(a) * r]);
    }
    this.jet = new THREE.Mesh(Forge.join(P), new THREE.MeshBasicMaterial({ color: 0xdff2f8, transparent: true, opacity: 0.55, depthWrite: false }));
    this.jet.position.set(1.05, 0.06, this.shower[1] + 0.5);
    this.jet.visible = false;
    this.scene.add(this.jet);
  }

  /* ---------- что можно делать ---------- */
  hit(x, z) {
    if (this.in) return true;
    if (Math.abs(x) > 1.2 || z < 0.6 || z > this.len - 0.6) return true;
    for (const [a, b, c, d] of this.walls) if (x > a - 0.12 && x < b + 0.12 && z > c && z < d) return true;
    return false;
  }
  taken(q) {
    return this.folk.some((f) => Math.abs(f[0] - q[0]) < 0.05 && Math.abs(f[1] - q[1]) < 0.05);
  }
  can(w, o) {
    const L = [],
      x = w.x,
      z = w.z;
    if (this.eat) return [['eat', 'Есть']];
    if (this.in === 'wc') return [['flush', 'Смыть'], ['hands', 'Вымыть руки'], ['outc', 'Выйти из кабинки']];
    if (this.in === 'sh') return this.wash > 0 ? [] : [['wash', 'Включить воду'], ['outc', 'Выйти из душа']];
    if (w.sit) return w.sit.lie || !w.sit.bed ? [['up', 'Встать']] : [['lie', 'Лечь'], ['up', 'Встать']];
    if (o.stop >= 0 && o.left > 1.5) L.push(['leave1', 'Выйти на станции']);
    if (this.far) {
      if (Math.abs(z - this.counter[1]) < 2.6 && x > 0) for (const k in FOOD) L.push(['buy.' + k, `${FOOD[k][0]}, ${FOOD[k][1]}`]);
      if (Math.abs(z - this.wc[1]) < 0.9) L.push(['wc', 'В туалет']);
      if (Math.abs(z - this.shower[1]) < 0.9) L.push(['sh', 'В душ']);
      const b = this.beds.find((q) => Math.abs(q[1] - z) < 0.9 && (q[0] < 0 ? -Math.sin(w.yaw) < 0 || Math.abs(q[1] - z) < 0.5 : -Math.sin(w.yaw) > 0));
      if (b) {
        this.bed = b;
        L.push(['bed', 'На полку']);
      }
    }
    let best = 0.7,
      s = null;
    const side = -Math.sin(w.yaw) < 0 ? -1 : 1;
    for (const q of this.seats) {
      if (q[0] * side < 0) continue;
      const d = Math.abs(q[1] - z);
      if (d < best && !this.taken(q)) {
        best = d;
        s = q;
      }
    }
    if (s && L.length < 3) {
      this.near = s;
      L.push(['seat', 'Сесть']);
    }
    return L;
  }
  act(k, w, rail) {
    const A = this.app,
      say = (t, n) => A.radio.say(t, 2.8, 0, n || 'Проводница');
    if (k === 'leave1') rail.leave();
    else if (k === 'seat') {
      const s = this.near;
      w.down({ x: s[0], y: 1.24, z: s[1] - (s[2] ? 0 : 0.06), yaw: s[2] ? s[2] * Math.PI * 0.5 : 0 });
    } else if (k === 'bed') w.down({ x: this.bed[0], y: 1.05, z: this.bed[1], yaw: this.bed[0] < 0 ? -Math.PI / 2 : Math.PI / 2, bed: 1 });
    else if (k === 'lie') {
      Object.assign(w.sit, { lie: 1, y: 0.86, z: this.bed[1] - 0.6 });
      say('Спокойной ночи! Разбудим перед станцией');
      A.purse.add('sleep');
    } else if (k === 'up') w.up();
    else if (k.startsWith('buy.')) {
      const f = FOOD[k.slice(4)];
      if (A.purse.d.c < f[1]) return say(`Нужно ${f[1]} монет`, 'Кафе');
      A.purse.d.c -= f[1];
      A.purse.show();
      A.save();
      const t = this.tables.find(([x, z]) => !this.taken([x, z + 0.78])) || this.tables[0];
      this.eat = { n: 3, t: f[2] };
      this.dish.position.set(t[0], 0.785, t[1] + 0.12);
      this.dish.visible = true;
      this.dish.scale.setScalar(1);
      w.fade(() => {
        w.x = 0;
        w.z = t[1] + 0.78;
        w.down({ x: t[0], y: 1.24, z: t[1] + 0.72, yaw: 0 });
        w.pitch = -0.45;
      });
      say('Приятного аппетита!', 'Кафе');
    } else if (k === 'eat') {
      const e = this.eat;
      A.sound.touch(0.3);
      this.dish.scale.setScalar(0.5 + e.n * 0.12);
      if (--e.n <= 0) {
        this.eat = null;
        this.dish.visible = false;
        say(e.t, 'Ты');
        A.purse.add('meal');
        w.up();
      }
    } else if (k === 'wc' || k === 'sh')
      w.fade(() => {
        const q = k === 'wc' ? this.wc : this.shower;
        this.in = k;
        w.x = q[0] - 0.1;
        w.z = q[1] - (k === 'wc' ? 0.1 : 0.4);
        w.yaw = Math.PI;
        w.pitch = -0.2;
      });
    else if (k === 'outc')
      w.fade(() => {
        const q = this.in === 'wc' ? this.wc : this.shower;
        this.in = '';
        w.x = 0;
        w.z = q[1];
        w.yaw = 0;
        w.pitch = 0;
      });
    else if (k === 'flush') {
      A.sound.burst(900, 300, 1.4, 0.5);
      say('Вода ушла', 'Туалет');
    } else if (k === 'hands') {
      A.sound.burst(2400, 1800, 1.2, 0.3);
      say('Руки чистые', 'Туалет');
      A.purse.add('clean2');
    } else if (k === 'wash') {
      this.wash = 6;
      A.sound.burst(3200, 2200, 6, 0.35);
    }
  }
  step(dt, o, rail, night) {
    const A = this.app,
      N = A.world.night;
    if (this.bus) {
      const b = o.bus;
      this.amb.intensity = N ? 1.3 : 1.9;
      this.sun.intensity = N ? 0 : 0.7;
      if (b) this.write(STOPS[b.S[b.i]], '№ ' + b.r.n);
      return;
    }
    const l = rail.me.l;
    this.amb.intensity = N ? 1.5 : 1.9;
    this.sun.intensity = N ? 0 : 0.7;
    if (o.stop >= 0) this.write(l.names[o.stop], 'Стоянка');
    else {
      const to = o.leg.to;
      this.write(to >= 0 ? l.names[to] : l.k === 'far' ? 'Тоннель' : 'Конечная', `${Math.round(o.v * 3.6)} км/ч`);
    }
    if (this.wash > 0) {
      this.wash -= dt;
      this.jet.visible = true;
      this.jet.position.y = 0.06 - ((A.view.t * 5) % 0.16);
      if (this.wash <= 0) {
        this.jet.visible = false;
        A.radio.say('Чистый и бодрый!', 2.4, 0, 'Ты');
        A.purse.add('shower');
      }
    }
  }
}
