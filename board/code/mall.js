/* Board 121.5 — mall.js: торговый центр изнутри. Кафе, одежда, спортзал, парикмахерская и мастерская для своей машины */
'use strict';

/* образы: вся одежда и причёска сразу */
const LOOKS2 = [
  ['guy', 'Уборщик', 0],
  ['a5', 'Синяя футболка', 120],
  ['a3', 'Поло и шорты', 140],
  ['p6', 'Красный свитшот', 160],
  ['p2', 'Свитер', 160],
  ['a8', 'Школьник', 180],
  ['p7', 'Голубая рубашка', 200],
  ['a4', 'Жилет путешественника', 220],
  ['a6', 'Спортивная куртка', 260],
  ['sp', 'Футболист', 280],
  ['p3', 'Пиджак', 340],
  ['gr', 'Дорожник', 240],
  ['po', 'Полицейский', 500],
  ['p4', 'Жакет и джинсы', 260],
  ['p8', 'Зелёная майка', 160],
  ['a2', 'Фиолетовый топ', 200]
];
/* у парикмахера: то, что видно на голове поверх образа */
const STYLES = [
  ['', 'Ничего', 0],
  ['cap', 'Кепка', 60],
  ['punk', 'Ирокез', 120],
  ['beard', 'Борода', 80],
  ['glass', 'Тёмные очки', 90],
  ['band', 'Повязка', 40]
];
const PAINTS = ['#d8281f', '#0a6cd6', '#2f9e58', '#f2c12e', '#8a4bc4', '#16191d', '#f4f4f2', '#ff7a1a'];

class Mall extends Hall {
  constructor(app) {
    super({ X0: -30, X1: 30, Z0: -20, Z1: 20 });
    this.app = app;
    this.closed = true;
    this.b = 0;
  }
  /* все торговые центры долины: дверь смотрит на парковку */
  static doors(app) {
    if (this.at === Region.cur && this.D) return this.D;
    this.at = Region.cur;
    this.D = [];
    for (const T of app.world.towns)
      for (const s of T.spots || [])
        if (s[0] === 'mall') {
          const [x, z] = Bend.at(T.x0 + (s[1] + s[3] / 2) * T.bx, T.z0 - (s[2] + s[4] / 2) * T.bz);
          this.D.push([x - 9, z - 3]);
        }
    return this.D;
  }
  static near(app, w) {
    return (w.h || 0) < 1 && this.doors(app).find((q) => Math.hypot(q[0] - w.x, q[1] - w.z) < 6.5);
  }
  /* крыльцо с вывеской и настоящая парковка: места с разметкой, машины стоят ровно в них */
  static front(scene, x, z, R) {
    const K = Kit;
    K.box(x - 13.6, 0, z - 3, 1.6, 5.2, 13, '#2f3a44', 9);
    K.box(x - 11, 4.6, z - 3, 5.4, 0.4, 14, '#c4313c', 9, 0, true);
    for (const s of [-1, 1]) K.box(x - 8.7, 0, z - 3 + s * 6.3, 0.35, 4.6, 0.35, '#e9ecee', 9);
    K.box(x - 12.7, 0, z - 3, 0.3, 3.6, 7.4, '#8fc1d6', 2, 0, true);
    const L = [],
      C = ['#f2f3f4', '#30363c', '#b4302a', '#2c5a8c', '#c9ced2', '#3f6a4a'];
    for (let r = 0; r < 4; r++) {
      const Z = z - 38 + r * 25;
      for (let i = 0; i <= 32; i++) K.land(x + 22 + i * 3, Z, 0.14, 11, '#eceeee', 2.7);
      K.land(x + 70, Z, 96, 0.14, '#eceeee', 2.7);
      for (let i = 0; i < 32; i++)
        for (const s of [-1, 1])
          if (R() < 0.46) L.push([x + 23.5 + i * 3, 0, Z + s * 2.8, s > 0 ? Math.PI : 0, 1, C[Math.floor(R() * C.length)]]);
      for (const i of [8, 24]) {
        K.box(x + 22 + i * 3, 0, Z, 0.2, 6.4, 0.2, '#6b747c', 9, 0, true);
        K.box(x + 22 + i * 3, 6.3, Z, 0.5, 0.16, 2.6, '#e9edf0', 9, 0, true);
      }
    }
    K.box(x + 17, 0, z - 48, 0.14, 3.4, 0.14, '#6b747c', 9, 0, true);
    K.box(x + 17, 2.6, z - 48, 0.1, 1.1, 1.1, '#0a5fd0', 9, 0, true);
    /* на стоянке разные машины */
    const F = ['sedan_', 'cross_', 'hatch_', 'suv_', 'city_', 'wagon_'];
    F.forEach((k, i) => scene.add(K.put(Forge.model(k), L.filter((_, j) => j % F.length === i))));
  }

  /* ---------- зал ---------- */
  build() {
    const P = Paint.soft,
      L = [],
      G = [],
      B = (w, h, l, x, y, z, c, r) => L.push([P(w, h, l, r === undefined ? 0.03 : r), c, x, y + h / 2, z]),
      C = (r1, r2, h, x, y, z, c, n) => L.push([new THREE.CylinderGeometry(r1, r2, h, n || 14), c, x, y + h / 2, z]),
      pane = (w, h, l, x, y, z) => G.push([new THREE.BoxGeometry(w, h, l), '#ffffff', x, y + h / 2, z]),
      solid = (x, z, w, l) => this.solid(x, z, w, l),
      { X0, X1, Z0, Z1 } = this;
    this.gates = [];
    this.zones = [];
    /* пол плиткой, стены, потолок с балками и светом */
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(X1 - X0, Z1 - Z0),
      Paint.mix(
        new THREE.MeshPhongMaterial({ color: 0xdedbd2, shininess: 60, specular: 0x3a3a3a }),
        'vec2 q = vW.xz / 1.2; vec2 f = abs(fract(q) - 0.5); float a = texture2D(tA, vW.xz / 7.0).r; diffuseColor.rgb *= (0.86 + 0.24 * a) * (1.0 - 0.22 * smoothstep(0.482, 0.495, max(f.x, f.y))); float path = smoothstep(4.6, 4.5, abs(vW.x)); diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.78, 0.70, 0.62), path * step(-10.0, vW.z));',
        { key: 'mallfloor', dry: 1 }
      )
    );
    floor.rotation.x = -Math.PI / 2;
    this.scene.add(floor);
    B(X1 - X0, 0.2, Z1 - Z0, 0, 5.6, 0, '#f3f3ef', 0);
    for (let x = X0 + 5; x < X1; x += 10) B(0.3, 0.35, Z1 - Z0, x, 5.25, 0, '#d9dbd8');
    for (const [w, l, x, z] of [
      [X1 - X0, 0.3, 0, Z0],
      [X1 - X0, 0.3, 0, Z1],
      [0.3, Z1 - Z0, X0, 0],
      [0.3, Z1 - Z0, X1, 0]
    ])
      B(w, 5.7, l, x, 0, z, '#ebe8df', 0.01);
    /* перегородки магазинов: низ, стекло, полоса вывески */
    const shop = (x0, x1, z0, z1, doorX, name, col, back) => {
      const z = back > 0 ? z0 : z1,
        w = x1 - x0;
      for (const [a, b] of [
        [x0, doorX - 1.6],
        [doorX + 1.6, x1]
      ]) {
        const m = (a + b) / 2,
          l = b - a;
        if (l < 0.3) continue;
        B(l, 0.5, 0.2, m, 0, z, '#4a535b');
        pane(l, 2.5, 0.05, m, 0.5, z);
        B(0.14, 3.1, 0.24, a + 0.07, 0, z, '#4a535b');
        B(0.14, 3.1, 0.24, b - 0.07, 0, z, '#4a535b');
        solid(m, z, l, 0.3);
      }
      B(w, 1.0, 0.36, (x0 + x1) / 2, 3.0, z, col, 0.05);
      Roads.sign(this.scene, name, (x0 + x1) / 2, 3.5, z + back * -0.2, Math.min(w * 0.7, name.length * 0.62), 0.8, back > 0 ? Math.PI : 0, col);
      for (const x of [x0, x1])
        if (Math.abs(x) < 29) {
          B(0.2, 5.6, z1 - z0, x, 0, (z0 + z1) / 2, '#ebe8df', 0.01);
          solid(x, (z0 + z1) / 2, 0.3, z1 - z0);
          (this.tall = this.tall || []).push([x - 0.1, x + 0.1, z0, z1]);
        }
    };
    /* back = -1: магазин у дальней стены, витрина смотрит на вход */
    shop(-30, -11, -20, -7, -20, 'БУРГЕРЫ И ЧАЙ', '#c4313c', -1);
    shop(-11, 11, -20, -9, 0, 'ОДЕЖДА', '#7a4bb0', -1);
    shop(11, 30, -20, -7, 20, 'СПОРТЗАЛ', '#e07a1f', -1);
    shop(-30, -13, 6, 20, -20, 'ПАРИКМАХЕР', '#0f8f8a', 1);
    shop(13, 30, 6, 20, 20, 'МАСТЕРСКАЯ', '#2f6f9c', 1);
    /* кафе */
    B(11, 1.05, 0.8, -20.5, 0, -16.4, '#8a3a2e');
    B(11.2, 0.06, 1, -20.5, 1.05, -16.4, '#efe9dc');
    solid(-20.5, -16.4, 11.2, 1);
    for (let i = 0; i < 4; i++) {
      B(2.4, 1.1, 0.12, -24.8 + i * 2.9, 2.7, -17.2, ['#2a3036', '#1f4f3a', '#2a3036', '#5a2f1f'][i]);
      L.push([new THREE.SphereGeometry(0.26, 12, 8), ['#d49a4e', '#f2c12e', '#7a4a2a', '#d8281f'][i], -24.8 + i * 2.9, 3.25, -17.1, 0, 0, 0, 1.3, 0.8, 0.3]);
    }
    B(2, 1.7, 0.8, -28, 0, -18.9, '#c9ced2');
    B(3, 1.0, 0.8, -23, 0, -19.2, '#aeb6bc');
    B(1.0, 0.7, 0.6, -18.2, 1.05, -16.4, '#20262c');
    this.chairs = [];
    for (const [x, z] of [
      [-27, -12.6],
      [-23, -12.6],
      [-17.4, -12.6],
      [-14, -12.6],
      [-27, -9.6],
      [-14, -9.6]
    ]) {
      C(0.6, 0.6, 0.05, x, 0.74, z, '#f4efe4', 22);
      C(0.05, 0.07, 0.74, x, 0, z, '#59626a');
      C(0.3, 0.32, 0.03, x, 0, z, '#59626a');
      solid(x, z, 1, 1);
      for (const s of [-1, 1]) {
        B(0.46, 0.06, 0.46, x + s * 0.95, 0.44, z, '#c4313c', 0.02);
        B(0.06, 0.5, 0.44, x + s * 1.16, 0.5, z, '#c4313c', 0.02);
        for (const [a, b] of [[-1, -1], [1, 1], [1, -1], [-1, 1]]) C(0.018, 0.018, 0.44, x + s * 0.95 + a * 0.18, 0, z + b * 0.18, '#59626a', 6);
        this.chairs.push([x + s * 0.95, z, -s]);
      }
    }
    /* одежда: стойки с вещами и манекены */
    for (const x of [-7.5, -4.2, 4.2, 7.5]) {
      for (const z of [-17, -13.6]) {
        C(0.02, 0.02, 2.2, x, 1.45, z, '#aeb6bc', 8);
        const q = L[L.length - 1];
        q[5] = Math.PI / 2;
        q[3] = 1.5;
        for (const s of [-1, 1]) C(0.02, 0.03, 1.5, x, 0, z + s * 1.05, '#aeb6bc', 8);
        for (let i = 0; i < 9; i++) B(0.44, 0.85, 0.09, x, 0.6, z - 0.9 + i * 0.22, ['#2c5a8c', '#b4302a', '#e9e4d8', '#3f6a4a', '#30363c', '#e0a21a', '#7a4bb0'][(i + Math.round(x)) % 7 < 0 ? 3 : (i + Math.round(x + 9)) % 7], 0.04);
        solid(x, z, 0.7, 2.3);
      }
    }
    B(3, 2.4, 0.08, 0, 0.3, -19.7, '#bcd6de', 0.02);
    /* спортзал: дорожки, скамья со штангой, гантели, коврики, груша */
    this.runs = [];
    for (let i = 0; i < 3; i++) {
      const x = 15 + i * 2.6;
      B(0.95, 0.2, 2.1, x, 0, -17, '#20262c');
      B(0.6, 0.02, 1.8, x, 0.2, -16.95, '#39424a', 0.005);
      for (const s of [-1, 1]) B(0.07, 1.2, 0.08, x + s * 0.44, 0.1, -17.9, '#aeb6bc', 0.02);
      B(0.95, 0.4, 0.1, x, 1.2, -17.95, '#14191e');
      B(0.6, 0.22, 0.02, x, 1.3, -17.88, '#2fa8e0', 0.004);
      solid(x, -17.6, 1, 0.9);
      this.runs.push([x, -16.9]);
    }
    B(0.36, 0.12, 1.5, 25, 0.42, -16, '#c4313c');
    B(0.3, 0.42, 1.2, 25, 0, -16, '#30363c');
    for (const s of [-1, 1]) B(0.08, 1.2, 0.08, 25 + s * 0.55, 0, -16.7, '#aeb6bc');
    solid(25, -16, 1.6, 1.9);
    L.push([new THREE.CylinderGeometry(0.018, 0.018, 1.9, 8), '#d4dade', 25, 1.24, -16.7, 0, 0, Math.PI / 2]);
    for (const s of [-1, 1]) L.push([new THREE.CylinderGeometry(0.22, 0.22, 0.1, 18), '#20262c', 25 + s * 0.82, 1.24, -16.7, 0, 0, Math.PI / 2]);
    B(3, 0.8, 0.5, 27.6, 0, -19.4, '#4a535b');
    solid(27.6, -19.4, 3, 0.8);
    for (let i = 0; i < 6; i++) L.push([new THREE.CapsuleGeometry(0.07, 0.26, 4, 8), '#1c2126', 26.4 + i * 0.48, 0.9, -19.4, 0, 0, Math.PI / 2]);
    for (let i = 0; i < 3; i++) B(0.8, 0.03, 1.9, 23 + i * 2, 0, -11.2, ['#2f9e58', '#0a6cd6', '#7a4bb0'][i], 0.01);
    this.mats2 = [24.9, -11.2];
    C(0.24, 0.24, 1.2, 14.2, 1.1, -10.6, '#c4313c', 18);
    C(0.015, 0.015, 3.2, 14.2, 2.3, -10.6, '#aeb6bc', 6);
    solid(14.2, -10.6, 0.5, 0.5);
    B(0.06, 2.3, 9, 29.75, 0.3, -13, '#bcd6de', 0.01);
    /* парикмахер: кресла, зеркала, полки */
    this.cut = [];
    for (let i = 0; i < 3; i++) {
      const z = 9.4 + i * 3.6;
      B(0.05, 1.5, 1.3, -29.8, 1.0, z, '#bcd6de', 0.01);
      B(0.5, 0.06, 1.7, -29.6, 0.86, z, '#efe9dc');
      for (let k = 0; k < 4; k++) C(0.035, 0.035, 0.16, -29.6, 0.92, z - 0.5 + k * 0.32, ['#0f8f8a', '#e07a1f', '#e9edf0', '#7a4bb0'][k], 8);
      B(0.56, 0.16, 0.56, -28, 0.46, z, '#23292f', 0.05);
      B(0.14, 0.72, 0.54, -27.72, 0.58, z, '#23292f', 0.05);
      C(0.07, 0.24, 0.46, -28, 0, z, '#aeb6bc');
      solid(-28, z, 0.7, 0.7);
      this.cut.push([-28, z]);
    }
    /* мастерская: помост под машину, инструменты, банки с краской */
    C(3.2, 3.4, 0.22, 24, 0, 13.6, '#39424a', 34);
    B(4, 1, 0.7, 27, 0, 19.2, '#c4313c');
    B(4, 0.06, 0.8, 27, 1, 19.2, '#8a9299');
    solid(27, 19.2, 4, 1);
    solid(24, 13.6, 4.6, 4.6);
    PAINTS.forEach((c, i) => {
      C(0.16, 0.16, 0.34, 16 + (i % 4) * 0.5, 1.06 + (i > 3 ? 0.36 : 0), 19.3, c, 12);
    });
    B(2.4, 1.06, 0.6, 16.8, 0, 19.3, '#59636b');
    solid(16.8, 19.3, 2.6, 0.8);
    /* середина: фонтан, лавки, деревья в кадках */
    C(2.6, 2.7, 0.5, 0, 0, 2, '#c9c2b2', 30);
    C(2.35, 2.35, 0.03, 0, 0.45, 2, '#5cc2e2', 30);
    C(0.3, 0.5, 1.1, 0, 0.4, 2, '#d9d2c2', 16);
    C(0.9, 0.4, 0.22, 0, 1.4, 2, '#d9d2c2', 22);
    solid(0, 2, 4.9, 4.9);
    for (const [x, z] of [[-6, -3], [6, -3], [-6, 7], [6, 7], [-9, 2], [9, 2]]) {
      B(1, 0.7, 1, x, 0, z, '#8a6242', 0.05);
      C(0.06, 0.09, 1.3, x, 0.6, z, '#6b4a30', 8);
      for (let i = 0; i < 5; i++) L.push([new THREE.IcosahedronGeometry(0.5, 1), ['#4f8a3a', '#5f9a44', '#3f7a34'][i % 3], x + Math.sin(i * 2.5) * 0.4, 2.1 + (i % 3) * 0.32, z + Math.cos(i * 2.5) * 0.4]);
      solid(x, z, 1, 1);
    }
    this.seats = [];
    for (const [x, z, e] of [[-3.4, -3.4, 1], [3.4, -3.4, 1], [-3.4, 8.2, -1], [3.4, 8.2, -1]]) {
      B(2.2, 0.08, 0.5, x, 0.44, z, '#a8763f');
      for (const s of [-1, 1]) B(0.1, 0.44, 0.44, x + s * 0.85, 0, z, '#59626a');
      solid(x, z, 2.2, 0.5);
      for (const s of [-0.6, 0.6]) this.seats.push([x + s, z, e]);
    }
    /* вход */
    pane(6, 3, 0.05, 0, 0, 19.7);
    B(6.4, 0.3, 0.3, 0, 3, 19.7, '#2f3a44');
    Roads.sign(this.scene, 'ВЫХОД', 0, 3.75, 19.6, 3, 0.7, Math.PI, '#1f8a4d');
    const M = new THREE.Mesh(Forge.join(L), Paint.trim(new THREE.MeshLambertMaterial({ vertexColors: true }), 0.1));
    M.frustumCulled = false;
    this.scene.add(M);
    const g = new THREE.Mesh(Forge.join(G), new THREE.MeshLambertMaterial({ color: 0xbfe0ea, transparent: true, opacity: 0.22, depthWrite: false }));
    g.renderOrder = 6;
    this.scene.add(g);
    const lamp = [];
    for (let x = X0 + 5; x < X1; x += 5) for (let z = Z0 + 4; z < Z1; z += 6) lamp.push([new THREE.BoxGeometry(1.6, 0.03, 0.3), '#ffffff', x + 2, 5.58, z]);
    this.scene.add(new THREE.Mesh(Forge.join(lamp), new THREE.MeshBasicMaterial({ color: 0xfff6dc })));
    this.folk();
    /* поднос с едой */
    this.dish = new THREE.Mesh(
      Forge.join([
        [P(0.44, 0.02, 0.32, 0.008), '#7a4a2a', 0, 0.01, 0],
        [new THREE.CylinderGeometry(0.07, 0.065, 0.04, 14), '#c98b43', -0.09, 0.045, 0],
        [new THREE.CylinderGeometry(0.075, 0.075, 0.018, 14), '#5a8a34', -0.09, 0.074, 0],
        [new THREE.CylinderGeometry(0.07, 0.07, 0.026, 14), '#6b3a1f', -0.09, 0.095, 0],
        [new THREE.SphereGeometry(0.075, 14, 8, 0, 6.3, 0, 1.57), '#d49a4e', -0.09, 0.105, 0],
        [new THREE.CylinderGeometry(0.04, 0.03, 0.13, 12), '#d8281f', 0.12, 0.08, -0.06],
        [P(0.1, 0.1, 0.06, 0.01), '#f2c12e', 0.09, 0.06, 0.08]
      ]),
      new THREE.MeshLambertMaterial({ vertexColors: true })
    );
    this.dish.visible = false;
    this.scene.add(this.dish);
  }
  get P2() {
    return this.app.purse.d;
  }

  /* ---------- образ героя ---------- */
  static dress(app) {
    const d = app.purse.d,
      w = app.walk,
      k = LOOKS2.some((q) => q[0] === d.look) ? d.look : 'guy';
    if (w.man && w.man.kind !== k) {
      /* подробная фигура жителя: сетка из набора m_, кости из набора c_ */
      if (!PEOPLE[k] && PEOPLE['m_' + k])
        PEOPLE[k] = Object.assign({}, PEOPLE['m_' + k], { b: PEOPLE['c_' + k].b, x: PEOPLE['c_' + k].x });
      const old = w.man,
        m = new Person(k);
      m.live = true;
      m.kind = k;
      m.traverse((o) => {
        o.renderOrder = 12;
      });
      m.visible = old.visible;
      m.position.copy(old.position);
      m.rotation.copy(old.rotation);
      if (old.parent) {
        old.parent.add(m);
        old.parent.remove(old);
      }
      w.man = m;
      w.cell = null;
      w.hat = null;
    }
    if (w.man) this.wear(w, d.hair || '');
  }
  /* то, что надето на голову */
  static wear(w, k) {
    if (w.hat) w.hat.parent.remove(w.hat);
    w.hat = null;
    const S = this.hats || (this.hats = {}),
      P = Paint.soft,
      A = {
        cap: () => [
          [new THREE.SphereGeometry(0.118, 16, 8, 0, 6.3, 0, 1.5), '#c4313c', 0, 0.1, -0.004, 0, 0, 0, 1.03, 1.22, 1.16],
          [P(0.17, 0.014, 0.12, 0.006), '#8e2028', 0, 0.112, 0.165]
        ],
        punk: () =>
          Array.from({ length: 7 }, (_, i) => {
            const a = -0.9 + i * 0.38;
            return [new THREE.ConeGeometry(0.028, 0.17, 6), i % 2 ? '#ff2f6a' : '#d81f55', 0, 0.12 + Math.cos(a) * 0.15, -Math.sin(a) * 0.15, -a, 0, 0];
          }),
        beard: () => [
          [new THREE.SphereGeometry(0.06, 12, 8), '#4a2f1f', 0, -0.04, 0.058, 0, 0, 0, 1.02, 0.8, 0.8],
          [P(0.07, 0.012, 0.016, 0.005), '#4a2f1f', 0, 0.02, 0.117]
        ],
        glass: () => [
          [P(0.062, 0.038, 0.012, 0.008), '#0c0f12', -0.037, 0.09, 0.118],
          [P(0.062, 0.038, 0.012, 0.008), '#0c0f12', 0.037, 0.09, 0.118],
          [P(0.15, 0.007, 0.01, 0.003), '#0c0f12', 0, 0.103, 0.116],
          [P(0.006, 0.007, 0.13, 0.002), '#0c0f12', -0.077, 0.1, 0.055],
          [P(0.006, 0.007, 0.13, 0.002), '#0c0f12', 0.077, 0.1, 0.055]
        ],
        band: () => [[new THREE.TorusGeometry(0.084, 0.013, 8, 22), '#ff7a1a', 0, 0.122, 0, Math.PI / 2 - 0.12, 0, 0, 1, 1.12, 1.4]]
      };
    if (!A[k]) return;
    const g = S[k] || (S[k] = Forge.join(A[k]())),
      m = new THREE.Mesh(g, Kit.mat()),
      h = w.man.b.Head || w.man.b.Neck;
    m.renderOrder = 12;
    h.add(m);
    w.hat = m;
  }

  /* ---------- что можно делать ---------- */
  can(w) {
    const x = w.x,
      z = w.z,
      L = [];
    if (this.eat) return [['mall.bite', 'Есть']];
    if (this.gym) return this.gym.t > 0 ? [] : [['mall.gymoff', 'Хватит']];
    if (w.sit) return [['up', 'Встать']];
    if (z > 16.5 && Math.abs(x) < 4) return [['mall.exit', 'На улицу']];
    if (x < -11 && z < -7) {
      if (z < -13) return [['mall.food.burger', 'Бургер, 15'], ['mall.food.tea', 'Чай, 5'], ['mall.food.big', 'Обед, 30']];
    } else if (Math.abs(x) < 11 && z < -9.5) return [['mall.page.look', 'Примерить одежду']];
    else if (x > 11 && z < -7) {
      if (this.runs.some((q) => Math.hypot(q[0] - x, q[1] - z) < 2.4)) L.push(['mall.gym.run', 'Дорожка, 10']);
      else if (Math.hypot(25 - x, -16 - z) < 2.6) L.push(['mall.gym.lift', 'Штанга, 10']);
      else if (Math.abs(24.9 - x) < 3 && Math.abs(-11.2 - z) < 1.6) L.push(['mall.gym.squat', 'Приседания, 5']);
      return L;
    } else if (x < -13 && z > 6) return [['mall.page.hair', 'Сесть в кресло']];
    else if (OPEN && x > 13 && z > 6) return [['mall.page.tune', 'Машина']];
    let b = 1.6,
      q = -1;
    this.seats.forEach((s, i) => {
      const d = Math.hypot(s[0] - x, s[1] + s[2] * 0.6 - z);
      if (d < b) {
        b = d;
        q = i;
      }
    });
    if (q >= 0) {
      this.near = q;
      L.push(['mall.sit', 'Сесть']);
    }
    return L;
  }
  pay(n) {
    const B = this.app.purse;
    if (B.d.c < n) {
      this.app.radio.say(`Не хватает ${n - B.d.c}. Монеты дают за посадки и работу`, 3, 1, 'Касса');
      return false;
    }
    B.d.c -= n;
    B.show();
    this.app.save();
    if (n) this.app.sound.beep(1046, 0.08, 0.05);
    return true;
  }
  act(k, w) {
    const A = this.app,
      [, a, b] = k.split('.');
    if (a === 'exit')
      w.fade(() => {
        const d = this.door;
        w.go('out');
        w.x = d[0] + 3;
        w.z = d[1];
        w.h = 0;
        w.hy = undefined;
        w.yaw = -Math.PI / 2;
      });
    else if (a === 'sit') {
      const s = this.seats[this.near];
      w.down({ x: s[0], y: 0.5, z: s[1], yaw: s[2] > 0 ? Math.PI : 0 });
    } else if (a === 'food') {
      const f = { burger: [15, 'Сочный бургер. Вкусно!'], tea: [5, 'Горячий чай. Хорошо!'], big: [30, 'Наелся на весь день!'] }[b];
      if (!this.pay(f[0])) return;
      const c = this.chairs[1];
      this.eat = { n: 3, t: f[1] };
      w.fade(() => {
        w.x = c[0];
        w.z = c[1];
        w.down({ x: c[0], y: 0.5, z: c[1], yaw: 1, side: c[2] });
        w.yaw = c[2] > 0 ? 0.7 : -0.7;
        this.dish.position.set(c[0] + c[2] * 0.62, 0.79, c[1]);
        this.dish.visible = true;
        this.dish.scale.setScalar(1);
      });
    } else if (a === 'bite') {
      const e = this.eat;
      A.sound.touch(0.3);
      w.bite = 1;
      this.dish.scale.setScalar(0.5 + e.n * 0.13);
      if (--e.n <= 0) {
        this.eat = null;
        this.dish.visible = false;
        A.purse.add('meal');
        A.radio.say(e.t, 2.6, 0, 'Ты');
      }
    } else if (a === 'gym') {
      if (!this.pay(b === 'squat' ? 5 : 10)) return;
      const q = b === 'run' ? this.runs.reduce((m, r) => (Math.hypot(r[0] - w.x, r[1] - w.z) < Math.hypot(m[0] - w.x, m[1] - w.z) ? r : m)) : b === 'lift' ? [25, -14.6] : this.mats2;
      this.gym = { k: b, t: 11 };
      w.x = q[0];
      w.z = q[1];
      w.yaw = b === 'lift' ? 0.5 : 0.9;
      w.face = 0;
      A.radio.say(b === 'run' ? 'Беги ровно, дыши носом' : b === 'lift' ? 'Спина прямая. Поехали!' : 'Вниз и вверх. Ещё десять!', 2.6, 0, 'Тренер');
    } else if (a === 'gymoff') this.gym = null;
    else if (a === 'page') this.page(b);
  }
  /* сила растёт с тренировками: бег быстрее, но не больше чем на пятую часть */
  static power(app) {
    return 1 + Math.min(20, app.purse.d.fit || 0) * 0.01;
  }

  /* ---------- витрины ---------- */
  page(k) {
    const A = this.app,
      e = $('#end'),
      d = this.P2,
      own = d.wear || (d.wear = {}),
      row = (id, n, t, cost, on, have) =>
        `<li class="${on ? 'rd' : ''}"><div><b>${n}</b>${t ? `<span>${t}</span>` : ''}</div><button data-do="shop:${id}" ${!have && d.c < cost ? 'disabled' : ''}>${on ? 'Надето' : have ? 'Надеть' : `Купить ${Purse.coin}${cost}`}</button></li>`;
    this.b = k;
    A.input.stop();
    e.className = 'card wide prize phone';
    e.hidden = false;
    let T = '',
      L = '';
    if (k === 'look') {
      T = 'Одежда';
      L = LOOKS2.map(([id, n, c]) => row('look.' + id, n, '', c, (d.look || 'guy') === id, !c || own[id])).join('');
    } else if (k === 'hair') {
      T = 'Парикмахер';
      L = STYLES.map(([id, n, c]) => row('hair.' + id, n, id === 'cap' && (d.look || 'guy') === 'guy' ? 'Лучше без каски: сначала смени одежду' : '', c, (d.hair || '') === id, !c || own['h' + id])).join('');
    } else {
      T = 'Мастерская';
      const g = A.cfg.gar || {},
        t = d.tune || (d.tune = {}),
        C = ['own', 'retro', 'jeep', 'pick', 'sport'].filter((q) => g[q]);
      L = C.length
        ? C.map((q) => {
            const v = t[q] || {},
              n = v.m || 0;
            return `<li><div><b>${GARAGE[q][0]}</b><span>Мотор: ${n} из 3</span></div>${Mall.hurt(q) ? `<button data-do="shop:fix.${q}" ${d.c < 40 ? 'disabled' : ''}>Починить кузов ${Purse.coin}40</button>` : ''}<p class="pts">${PAINTS.map((c) => `<button data-do="shop:paint.${q}.${c.slice(1)}" class="${v.c === c ? 'on' : ''}" style="background:${c}" aria-label="Покрасить"></button>`).join('')}</p>${n < 3 ? `<button data-do="shop:motor.${q}" ${d.c < 400 ? 'disabled' : ''}>Мотор ${Purse.coin}400</button>` : ''}</li>`;
          }).join('')
        : '<li><div><b>Своей машины пока нет</b><span>Купи её в телефоне, в приложении «Гараж»</span></div></li>';
      if (C.length) T += ', покраска 80';
    }
    e.innerHTML = `<header><h2>${T}</h2><div class="coins">${Purse.coin}<b>${d.c.toLocaleString('ru-RU')}</b></div></header><ul class="list">${L}</ul><button class="go" data-do="shut">Готово</button>`;
  }
  buy(v) {
    const A = this.app,
      d = this.P2,
      own = d.wear || (d.wear = {}),
      [a, b, c] = v.split('.');
    if (a === 'look' || a === 'hair') {
      const q = (a === 'look' ? LOOKS2 : STYLES).find((s) => s[0] === b),
        id = (a === 'hair' ? 'h' : '') + b;
      if (!q) return;
      if (q[2] && !own[id]) {
        if (!this.pay(q[2])) return;
        own[id] = 1;
        A.purse.add('buy');
      }
      d[a] = b;
      Mall.dress(A);
    } else {
      const t = d.tune || (d.tune = {}),
        q = t[b] || (t[b] = {});
      if (a === 'fix') {
        const car = Mall.hurt(b);
        if (!car || !this.pay(40)) return;
        Rig.fix(car);
        A.radio.say('Кузов как новый', 2.4, 0, 'Мастер');
      } else if (a === 'paint') {
        if (q.c === '#' + c || !this.pay(80)) return;
        q.c = '#' + c;
      } else {
        if ((q.m || 0) >= 3 || !this.pay(400)) return;
        q.m = (q.m || 0) + 1;
      }
      Mall.tune(A);
      A.purse.add('tuned');
      this.show();
    }
    A.save();
    this.page(this.b);
  }
  /* своя машина на улице с вмятинами */
  static hurt(k) {
    return Drive.list(app.world.port).find((q) => q.mine && q.k === k && q.own && q.own.rig && q.own.rig.base);
  }
  /* краска и мотор своих машин */
  static tune(app) {
    const t = app.purse.d.tune || {};
    for (const k of ['own', 'retro', 'jeep', 'pick', 'sport']) {
      const b = this.base || (this.base = {});
      if (!b[k]) b[k] = [GARAGE[k][5], RIDES[k][1], RIDES[k][2]];
      const q = t[k] || {};
      GARAGE[k][5] = q.c || b[k][0];
      RIDES[k][1] = b[k][1] * (1 + 0.07 * (q.m || 0));
      RIDES[k][2] = b[k][2] * (1 + 0.1 * (q.m || 0));
      for (const c of app.world.port ? Drive.list(app.world.port) : [])
        if (c.mine && c.k === k && c.own) {
          c.own.setColorAt(0, new THREE.Color(GARAGE[k][5]));
          c.own.instanceColor.needsUpdate = true;
        }
    }
  }
  /* машина на помосте: своя, если есть */
  show() {
    const g = this.app.cfg.gar || {},
      k = ['sport', 'pick', 'jeep', 'retro', 'own'].find((q) => g[q]) || 'own';
    if (this.car) this.scene.remove(this.car);
    const m = (this.car = new THREE.InstancedMesh(Forge.model(GARAGE[k][4]), Forge.gloss(), 1));
    m.frustumCulled = false;
    m.setMatrixAt(0, new THREE.Matrix4());
    m.setColorAt(0, new THREE.Color(GARAGE[k][5]));
    m.position.set(24, 0.22, 13.6);
    m.renderOrder = 1;
    this.scene.add(m);
  }

  /* ---------- жизнь внутри ---------- */
  step(dt) {
    this.T += dt;
    const T = this.T,
      A = this.app,
      w = A.walk;
    for (const k in this.M) this.M[k].count = 0;
    if (!this.car) this.show();
    this.car.rotation.y = T * 0.25;
    /* продавцы на своих местах */
    this.put('h1', -21.5, 0, -17.6, 0, 1, [0.9, 0.4, 0.35]);
    this.put('h2', -18.8, 0, -17.6, 0, 1, [0.9, 0.4, 0.35]);
    this.put('h2', 2.6, 0, -17.8, 0, 1, [0.6, 0.4, 0.8]);
    this.put('h1', 18.8, 0, -9.4, 0, 1, [1, 0.6, 0.2]);
    this.put('h2', -25.6, 0, 11.4, -1, 0, [0.2, 0.7, 0.65]);
    this.put('h1', 20.2, 0, 17.4, 0.3, -1, [0.3, 0.5, 0.75]);
    /* гости сидят за столиками и на лавках */
    this.chairs.forEach(([x, z, s], i) => {
      if (i === 1) return;
      const c = Math.floor((T + i * 31) / 300);
      if (this.R(i, c) > 0.5) this.put(i % 2 ? 's1' : 's2', x, 0.5, z, s, 0, this.tint(i + c));
    });
    this.seats.forEach(([x, z, e], i) => {
      if (w.sit && Math.abs(w.sit.x - x) < 0.1 && Math.abs(w.sit.z - z) < 0.1) return;
      if (this.R(i, Math.floor((T + i * 50) / 260)) > 0.55) this.put(i % 2 ? 's1' : 's2', x, 0.5, z, 0, e, this.tint(i * 3));
    });
    /* прохожие идут по кругу вокруг фонтана и к выходу */
    for (let i = 0; i < 12; i++) {
      const h = this.R(i, 17),
        v = 0.85 + h * 0.5,
        r = 5 + (i % 3) * 1.25,
        s = i % 2 ? 1 : -1,
        l = 2 * (2 * r + 2 * (r * 0.62)),
        u = (((T * v + h * 90) % l) + l) % l,
        a = 2 * r,
        b = 1.24 * r;
      let X, Z, dx, dz;
      if (u < a) [X, Z, dx, dz] = [-r + u, -b / 2, 1, 0];
      else if (u < a + b) [X, Z, dx, dz] = [r, -b / 2 + u - a, 0, 1];
      else if (u < 2 * a + b) [X, Z, dx, dz] = [r - (u - a - b), b / 2, -1, 0];
      else [X, Z, dx, dz] = [-r, b / 2 - (u - 2 * a - b), 0, -1];
      if (Math.hypot(X * s - w.x, Z + 2 - w.z) < 0.8) continue;
      this.put(Life.prototype.walker(h), X * s, 0, Z + 2, dx * s, dz, this.tint(i * 5));
    }
    this.gymStep(dt, w);
    for (const k in this.M) {
      const m = this.M[k];
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
    }
  }
  /* тренировка: герой двигается сам */
  gymStep(dt, w) {
    const g = this.gym;
    if (!g) return;
    g.t -= dt;
    const M = w.man,
      t = 11 - g.t;
    if (g.k === 'run') {
      M.play('fast', (t * 1.45) % 1, 1);
      M.position.y = 0.21;
      M.rotation.y = Math.PI;
    } else {
      const k = (1 - Math.cos(t * 2.6)) / 2;
      M.play('idle', 0);
      M.play('cro', 0, g.k === 'squat' ? k : 0.25);
      if (g.k === 'lift')
        M.arms.forEach((a, i) => {
          a.rotation.z = (i ? 1 : -1) * (0.2 + k * 1.1);
        });
      M.inner.position.y -= (g.k === 'squat' ? k : 0.25) * 0.33;
    }
    if (g.t <= 0) {
      this.gym = null;
      const d = this.P2;
      if ((d.fit || 0) < 20) d.fit = (d.fit || 0) + 1;
      this.app.purse.add('gym');
      this.app.save();
      this.app.radio.say(d.fit < 20 ? `Сила ${d.fit} из 20. Ты бегаешь быстрее` : 'Ты в лучшей форме!', 3, 0, 'Тренер');
    }
  }
}
