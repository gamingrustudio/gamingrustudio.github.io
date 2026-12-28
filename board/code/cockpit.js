/* Board 121.5 — cockpit.js: Cockpit — кабина лайнера. Неподвижные части собраны в одну сетку, поэтому почти ничего
   не стоят телефону. Двигается всё, что трогают: ручка, тяга, шасси, закрылки, щитки, тумблеры и четыре экрана */
'use strict';

class Cockpit {
  constructor() {
    this.scene = new THREE.Scene();
    this.lamp = new THREE.HemisphereLight(0xffffff, 0x8890a0, 2.1);
    this.side = new THREE.DirectionalLight(0xffffff, 1.3);
    this.side.position.set(0.4, 1, 0.8);
    this.scene.add(this.lamp, this.side);
    /* ночная подсветка: тёплый свет из-под козырька на приборы и рычаги */
    this.glowL = new THREE.PointLight(0xffa552, 0, 3.4, 1.4);
    this.glowL.position.set(0, 1.02, -0.5);
    this.scene.add(this.glowL);
    this.mats = {};
    this.solid = [];
    this.build();
  }

  /* краска одного цвета для вещей, которые двигаются */
  m(c) {
    return this.mats[c] || (this.mats[c] = Paint.trim(new THREE.MeshLambertMaterial({ color: c })));
  }
  box(w, h, d, x, y, z, c, to) {
    const b = new THREE.Mesh(Paint.soft(w, h, d), typeof c === 'number' ? this.m(c) : c);
    b.position.set(x, y, z);
    (to || this.scene).add(b);
    return b;
  }
  pivot(x, y, z, to) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    (to || this.scene).add(g);
    return g;
  }

  /* неподвижная деталь: копится в список, потом все детали станут одной сеткой */
  fix(w, h, d, x, y, z, c, r, rx, ry, rz) {
    this.solid.push([Paint.soft(w, h, d, r), c, x, y, z, rx, ry, rz]);
  }
  /* неподвижная деталь на наклонной панели */
  fixOn(group, w, h, d, x, y, z, c, r) {
    const e = group.rotation,
      v = new THREE.Vector3(x, y, z).applyEuler(e).add(group.position);
    this.solid.push([Paint.soft(w, h, d, r), c, v.x, v.y, v.z, e.x, e.y, e.z]);
  }

  build() {
    this.shell();
    this.panels();
    this.levers();
    this.seats();
    this.rear();
    const g = Forge.join(this.solid);
    this.solid = [];
    this.body = new THREE.Mesh(g, Paint.trim(new THREE.MeshLambertMaterial({ vertexColors: true })));
    this.body.frustumCulled = false;
    this.scene.add(this.body);
    this.bulkhead();
    this.yokes();
    this.glass();
  }

  /* пол, стены, стойки окон, козырёк */
  shell() {
    const wall = '#8d97a0',
      dark = '#3c444c',
      trim = '#5d6770',
      f = this.fix.bind(this);
    f(3, 0.1, 5, 0, -0.05, 0.6, '#30373e');
    f(3, 0.1, 3.6, 0, 2.05, 1.3, '#a4adb4');
    f(3, 0.1, 1, 0, 2.03, -0.85, '#a4adb4', 0.02, 0.18);
    for (const s of [-1, 1]) {
      f(0.1, 0.92, 5, s * 1.45, 0.45, 0.6, wall);
      f(0.1, 0.5, 4.25, s * 1.45, 1.86, 0.975, wall);
      f(0.1, 2, 3.2, s * 1.45, 1, 1.75, wall);
      /* рама бокового окна и полка под локтем */
      f(0.05, 0.06, 1.2, s * 1.39, 0.93, -0.45, dark);
      f(0.05, 0.06, 1.2, s * 1.39, 1.6, -0.45, dark);
      f(0.07, 0.68, 0.08, s * 1.4, 1.27, 0.14, trim);
      f(0.16, 0.05, 1.1, s * 1.31, 0.78, -0.4, trim);
      /* стойки лобового стекла чуть наклонены */
      f(0.1, 0.72, 0.09, s * 1.3, 1.31, -1.08, dark, 0.02, 0, 0, s * -0.12);
      f(0.05, 0.7, 0.07, s * 0.68, 1.31, -1.13, dark, 0.015, 0, 0, s * -0.06);
      /* солнечные козырьки */
      f(0.42, 0.015, 0.16, s * 0.62, 1.69, -1.0, '#4a535b', 0.006, 0.5);
      f(0.02, 0.02, 0.6, s * 0.62, 1.71, -1.06, '#c5ccd2', 0.006, 0, 1.57);
    }
    f(0.06, 0.72, 0.09, 0, 1.31, -1.14, dark, 0.018);
    f(2.8, 0.14, 0.1, 0, 1.76, -1.1, trim);
    /* над лобовым стеклом: до самого потолка */
    f(2.94, 0.34, 0.07, 0, 1.95, -1.12, '#4a535b', 0.01);
    /* козырёк над приборами с мягкой кромкой */
    f(2.84, 0.05, 0.34, 0, 0.99, -0.99, '#22282e', 0.02);
    f(2.84, 0.05, 0.06, 0, 0.985, -0.83, '#181d22', 0.022);
    f(2.9, 0.34, 0.05, 0, 0.84, -1.16, dark);
    /* магнитный компас */
    f(0.09, 0.08, 0.07, 0, 1.6, -1.04, '#1c2126', 0.02);
    f(0.065, 0.03, 0.01, 0, 1.6, -1.004, '#e9e4d0', 0.004);
    f(0.02, 0.1, 0.02, 0, 1.68, -1.05, '#1c2126', 0.006);
  }

  /* главная панель с экранами, пульт автопилота и потолочный щит */
  panels() {
    const P = (this.panel = this.pivot(0, 0.765, -0.87));
    P.rotation.x = -0.3;
    const on = (...a) => this.fixOn(P, ...a);
    on(2.8, 0.45, 0.07, 0, 0, 0, '#69747e');
    on(2.8, 0.03, 0.09, 0, -0.225, 0.01, '#4a545d');
    /* экраны: пилотажный, карта, двигатели, карта и пилотажный у второго кресла */
    this.screens = {};
    this.screens.pfd = this.display('pfd', 768, 384);
    this.screens.nav = this.display('nav', 512, 512);
    this.screens.eng = this.display('eng', 512, 512);
    const put = (k, x, w, h) => {
      on(w + 0.045, h + 0.045, 0.02, x, 0.01, 0.036, '#1d2328', 0.012);
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(w, h),
        new THREE.MeshBasicMaterial({ map: this.screens[k].t })
      );
      m.position.set(x, 0.01, 0.048);
      P.add(m);
      return m;
    };
    put('pfd', -0.79, 0.66, 0.33);
    this.map = put('nav', -0.265, 0.33, 0.33);
    put('eng', 0.115, 0.33, 0.33);
    put('nav', 0.62, 0.3, 0.3);
    put('pfd', 1.09, 0.56, 0.28);
    /* старые имена: их ждут другие части игры */
    this.cv = this.screens.pfd.cv;
    this.c = this.screens.pfd.c;
    this.tex = this.screens.pfd.t;
    /* шасси: рычаг с колёсиком и три лампы */
    const q = this.pivot(0.365, 0.0, 0.05, P);
    on(0.12, 0.33, 0.012, 0.365, 0.01, 0.04, '#2f373e');
    this.gear = this.pivot(0, -0.02, 0.005, q);
    this.box(0.016, 0.016, 0.09, 0, 0, 0.045, 0xaeb6bd, this.gear);
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.024, 20), this.m(0xf2f4f6));
    wheel.rotation.z = Math.PI / 2;
    wheel.position.z = 0.1;
    this.gear.add(wheel);
    this.bulbs = [-0.036, 0, 0.036].map((x) =>
      this.box(0.022, 0.022, 0.012, x, 0.125, 0.008, new THREE.MeshBasicMaterial({ color: 0x3a1f1f }), q)
    );
    /* красная лампа тревоги на козырьке */
    this.alarm = this.box(0.09, 0.03, 0.012, -0.68, 0.99, -0.797, new THREE.MeshBasicMaterial({ color: 0x4a1a1a }));
    this.fix(0.12, 0.045, 0.02, -0.68, 0.99, -0.803, '#14181c', 0.008);
  }

  /* холст, на котором рисуется экран */
  display(k, w, h) {
    const cv = document.createElement('canvas');
    cv.width = w;
    cv.height = h;
    const t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    t.generateMipmaps = false;
    t.minFilter = THREE.LinearFilter;
    return { cv, c: cv.getContext('2d'), t, w, h, wait: 0 };
  }

  /* тумба между креслами и ручки */
  levers() {
    const f = this.fix.bind(this),
      steel = 0xb4bcc3;
    f(0.42, 0.5, 1.25, 0, 0.25, -0.2, '#69747e', 0.03);
    f(0.38, 0.03, 0.72, 0, 0.505, -0.44, '#2b3239', 0.01);
    /* прорези для рычагов */
    for (const x of [-0.13, -0.045, 0.045, 0.13]) f(0.012, 0.004, 0.3, x, 0.523, -0.42, '#0d1013', 0.001);
    this.th = this.pivot(0, 0.5, -0.42);
    for (const x of [-0.045, 0.045]) {
      this.box(0.016, 0.17, 0.024, x, 0.085, 0, steel, this.th);
      this.box(0.074, 0.05, 0.052, x, 0.185, 0, 0xe9edf0, this.th);
    }
    this.flap = this.pivot(0.13, 0.5, -0.42);
    this.box(0.014, 0.12, 0.02, 0, 0.06, 0, steel, this.flap);
    this.box(0.05, 0.022, 0.06, 0, 0.13, 0, 0xe0a21a, this.flap);
    this.spoil = this.pivot(-0.13, 0.5, -0.42);
    this.box(0.014, 0.12, 0.02, 0, 0.06, 0, steel, this.spoil);
    this.box(0.05, 0.03, 0.04, 0, 0.13, 0, 0x2a3036, this.spoil);
    /* подписи у рычагов: сразу видно, что есть что */
    const L = this.display('names', 720, 96),
      c = L.c;
    c.fillStyle = '#2b3239';
    c.fillRect(0, 0, 720, 96);
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    [
      ['Щитки', 110, '#ffffff'],
      ['ТЯГА', 360, '#ffd60a'],
      ['Закрылки', 610, '#ffffff']
    ].forEach(([n, x, k]) => {
      c.fillStyle = k;
      c.font = "700 56px 'PT Narrow', sans-serif";
      c.fillText(n, x, 50, 210);
    });
    const T = new THREE.Mesh(new THREE.PlaneGeometry(0.37, 0.05), new THREE.MeshBasicMaterial({ map: L.t }));
    T.rotation.x = -Math.PI / 2;
    T.position.set(0, 0.5225, -0.235);
    this.scene.add(T);
    this.names = L;
    /* стояночный тормоз */
    this.park = this.pivot(-0.13, 0.53, -0.14);
    this.box(0.07, 0.025, 0.05, 0, 0.02, 0, 0xc8203a, this.park);
    this.box(0.02, 0.05, 0.02, 0, -0.005, 0, steel, this.park);
    /* ручка слева и её двойник у второго кресла */
    this.sticks = [-0.97, 0.97].map((x) => {
      f(0.24, 0.06, 0.42, x, 0.7, -0.56, '#7b868f');
      f(0.12, 0.02, 0.12, x, 0.735, -0.6, '#20262c', 0.02);
      const s = this.pivot(x, 0.72, -0.6);
      this.box(0.04, 0.17, 0.045, 0, 0.12, 0, 0x1c2025, s);
      this.box(0.052, 0.05, 0.06, 0, 0.215, -0.005, 0x1c2025, s);
      this.box(0.02, 0.014, 0.02, 0, 0.246, 0, 0xc8203a, s);
      return s;
    });
  }

  /* кресла пилотов с ремнями */
  seats() {
    for (const x of [-0.5, 0.5]) {
      const s = (w, h, d, X, y, z, c, r, rx) => this.fix(w, h, d, x + X, y, z, c, r, rx || 0);
      s(0.48, 0.15, 0.5, 0, 0.42, 0.12, '#36506a', 0.06);
      s(0.4, 0.66, 0.12, 0, 0.84, 0.42, '#36506a', 0.05, 0.05);
      for (const q of [-1, 1]) {
        s(0.09, 0.64, 0.17, q * 0.2, 0.82, 0.4, '#2a3f54', 0.045, 0.05);
        s(0.05, 0.05, 0.34, q * 0.265, 0.66, 0.22, '#23292f', 0.02);
        s(0.03, 0.2, 0.05, q * 0.265, 0.55, 0.36, '#6d7780', 0.01);
        s(0.035, 0.02, 0.6, q * 0.16, 0.012, 0.14, '#8f99a1', 0.006);
        s(0.045, 0.62, 0.012, q * 0.09, 0.83, 0.352, '#b9c0c6', 0.004, 0.05);
      }
      s(0.3, 0.22, 0.11, 0, 1.31, 0.44, '#36506a', 0.05, 0.05);
      s(0.42, 0.6, 0.03, 0, 0.84, 0.495, '#59646e', 0.014, 0.05);
      s(0.34, 0.2, 0.03, 0, 0.72, 0.52, '#3f4a54', 0.013, 0.05);
      s(0.32, 0.3, 0.3, 0, 0.19, 0.12, '#3d4650', 0.03);
    }
  }

  /* задняя часть кабины: обшивка, щит с предохранителями, откидное кресло, огнетушитель, свет */
  rear() {
    const s = (w, h, d, x, y, z, c, r) => this.fix(w, h, d, x, y, z, c, r === undefined ? 0.02 : r);
    for (const q of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        s(0.03, 0.8, 0.72, q * 1.39, 0.52, 0.85 + i * 0.77, '#8b959e', 0.014);
        s(0.03, 0.78, 0.72, q * 1.39, 1.4, 0.85 + i * 0.77, '#9aa4ac', 0.014);
      }
      s(0.05, 0.06, 2.4, q * 1.38, 0.96, 1.6, '#4a545d');
      s(0.06, 0.1, 2.4, q * 1.38, 0.06, 1.6, '#3a434b');
      s(0.5, 0.05, 2.3, q * 0.98, 1.985, 1.65, '#9aa4ac', 0.02);
      s(0.05, 1.95, 0.05, q * 0.5, 0.97, 2.98, '#5d6871', 0.015);
    }
    s(0.36, 0.02, 1.5, 0, 1.99, 1.6, '#c3cad0', 0.008);
    s(0.8, 0.012, 2.3, 0, 0.006, 1.75, '#2b333b', 0.004);
    s(0.035, 0.66, 0.66, 1.365, 1.4, 1.62, '#2d353c', 0.012);
    /* предохранители: ряды кнопок */
    for (let i = 0; i < 72; i++)
      this.solid.push([
        new THREE.CylinderGeometry(0.011, 0.013, 0.02, 6),
        i % 13 === 5 ? '#e0a21a' : i % 17 === 3 ? '#c4242f' : '#d5dade',
        1.342,
        1.14 + Math.floor(i / 9) * 0.073,
        1.36 + (i % 9) * 0.064,
        0,
        0,
        Math.PI / 2
      ]);
    /* огнетушитель и откидное кресло слева */
    this.solid.push([new THREE.CylinderGeometry(0.055, 0.055, 0.34, 14), '#c4242f', -1.31, 0.42, 1.0]);
    s(0.05, 0.05, 0.05, -1.31, 0.62, 1.0, '#20262c', 0.015);
    s(0.04, 0.03, 0.14, -1.33, 0.4, 1.0, '#8f99a1', 0.008);
    s(0.1, 0.42, 0.42, -1.33, 0.62, 1.75, '#36506a', 0.04);
    s(0.09, 0.4, 0.4, -1.335, 1.14, 1.75, '#36506a', 0.04);
    s(0.05, 0.5, 0.3, 1.36, 0.55, 2.4, '#5d6871', 0.02);
    s(0.03, 0.03, 0.1, 1.33, 0.7, 2.4, '#d5dade', 0.01);
    /* лампа на потолке: яркость меняет тумблер «Свет» */
    this.dome = new THREE.Mesh(
      new THREE.PlaneGeometry(0.26, 1.3),
      new THREE.MeshBasicMaterial({ color: 0xdfe8ee })
    );
    this.dome.rotation.x = Math.PI / 2;
    this.dome.position.set(0, 1.976, 1.6);
    this.scene.add(this.dome);
  }

  /* у маленьких и грузовых самолётов вместо боковой ручки штурвал */
  yokes() {
    this.yoke = [-0.5, 0.5].map((x) => {
      const g = this.pivot(x, 0.36, -0.7),
        w = this.pivot(0, 0.41, 0.03, g),
        k = 0x20262c;
      this.box(0.045, 0.42, 0.045, 0, 0.2, 0, 0x5d6871, g);
      this.box(0.06, 0.06, 0.09, 0, 0, 0, k, w);
      this.box(0.27, 0.035, 0.035, 0, -0.01, 0.04, k, w);
      for (const s of [-1, 1]) {
        this.box(0.036, 0.15, 0.04, s * 0.135, 0.055, 0.04, k, w);
        this.box(0.03, 0.02, 0.03, s * 0.135, 0.13, 0.055, s < 0 ? 0xc8203a : 0xd5dade, w);
      }
      g.wheel = w;
      g.visible = false;
      return g;
    });
  }
  /* вид кабины под самолёт: цвет обшивки, кресла и штурвал */
  style(kind) {
    if (this.kind === kind) return;
    this.kind = kind;
    const S = {
        small: [0xf6ead6, 1],
        prop: [0xe6efd8, 1],
        cargo: [0xc9d3b4, 1],
        sea: [0xd3ecf2, 1],
        fire: [0xffdccb, 1],
        biz: [0xf3dfc2, 0],
        giant: [0xc3d2ea, 0],
        sonic: [0xdedee8, 0],
        wing: [0xb9c4cc, 0]
      }[kind] || [0xffffff, 0];
    this.body.material.color.set(S[0]).lerp(this.white || (this.white = new THREE.Color('#ffffff')), 0.45);
    for (const y of this.yoke) y.visible = !!S[1];
    for (const s of this.sticks) s.visible = !S[1];
  }
  /* задняя стена с дверью в салон. В истории салон рисуется отдельно, тогда эту стену прячем */
  bulkhead() {
    const L = [],
      s = (w, h, d, x, y, z, c, r) => L.push([Paint.soft(w, h, d, r === undefined ? 0.015 : r), c, x, y, z]);
    for (const q of [-1, 1]) {
      s(1.02, 2.2, 0.08, q * 0.99, 1.02, 3.04, '#8d97a0', 0.004);
      s(0.8, 0.82, 0.03, q * 0.97, 1.46, 2.99, '#9aa4ac');
      s(0.8, 0.86, 0.03, q * 0.97, 0.54, 2.99, '#8b959e');
      s(0.06, 2.04, 0.12, q * 0.49, 1.0, 3.0, '#5d6871');
    }
    s(1.1, 0.2, 0.08, 0, 2.03, 3.04, '#8d97a0', 0.004);
    s(1.04, 0.07, 0.12, 0, 1.96, 3.0, '#5d6871');
    /* дверь: полотно, две филёнки, глазок, ручка, замок */
    s(0.94, 1.96, 0.05, 0, 0.97, 3.03, '#a9b2b9', 0.01);
    s(0.74, 0.82, 0.02, 0, 1.42, 3.0, '#b7bfc5');
    s(0.74, 0.7, 0.02, 0, 0.5, 3.0, '#9fa9b1');
    s(0.05, 0.05, 0.02, 0, 1.6, 2.985, '#20262c', 0.02);
    s(0.05, 0.16, 0.03, -0.38, 0.98, 2.985, '#5d6871');
    s(0.15, 0.03, 0.03, -0.33, 1.0, 2.95, '#d5dade', 0.012);
    s(0.1, 0.05, 0.02, 0.3, 1.02, 2.985, '#c4242f');
    /* слева вешалка с курткой, справа шкафчик с инструкциями */
    s(0.3, 0.03, 0.03, -0.97, 1.72, 2.95, '#d5dade', 0.01);
    s(0.34, 0.62, 0.12, -0.97, 1.38, 2.92, '#23364a', 0.05);
    s(0.5, 0.34, 0.2, 0.97, 1.5, 2.9, '#6d7780');
    for (let i = 0; i < 7; i++) s(0.05, 0.24, 0.02, 0.77 + i * 0.066, 1.5, 2.795, ['#1f5fa8', '#c4242f', '#e0a21a', '#f2f4f6'][i % 4], 0.004);
    /* верхние углы: потолок сходится со стенами без щелей */
    for (const q of [-1, 1]) s(0.14, 0.16, 4.25, q * 1.44, 2.05, 0.975, '#8d97a0', 0.01);
    this.back = new THREE.Mesh(Forge.join(L), this.body.material);
    this.back.frustumCulled = false;
    this.scene.add(this.back);
  }

  /* лобовое стекло: дождь, иней и дворники */
  glass() {
    const M = (this.pane = new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: {
          uT: { value: 0 },
          uFrost: { value: 0 },
          uRain: { value: 0 },
          uWipe: { value: 9 },
          uLight: { value: 1 }
        },
        vertexShader:
          'varying vec2 vP; void main() { vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
        fragmentShader: `
          uniform float uT, uFrost, uRain, uWipe, uLight;
          varying vec2 vP;
          float h(vec2 p) { return fract(sin(dot(p, vec2(12.71, 78.23))) * 43758.5); }
          float n(vec2 p) {
            vec2 i = floor(p), f = fract(p);
            f = f * f * (3.0 - 2.0 * f);
            return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y);
          }
          void main() {
            vec2 p = vP;
            /* иней ползёт от краёв к середине */
            float side = min(min(p.x + 1.4, 1.4 - p.x), min(p.y + 0.36, 0.36 - p.y) * 1.8);
            float grain = n(p * 26.0) * 0.5 + n(p * 61.0) * 0.32 + n(p * 140.0) * 0.18;
            float ice = smoothstep(0.0, 0.42, uFrost * 1.15 - side * 0.75 + (grain - 0.5) * 0.5) * step(0.001, uFrost);
            /* капли дождя сбегают по стеклу */
            vec2 g = p * vec2(17.0, 9.0) + vec2(0.0, uT * 0.7);
            vec2 c = floor(g);
            float r = h(c), d = length((fract(g) - vec2(0.3 + r * 0.4, 0.5)) * vec2(1.0, 0.6));
            float drop = (1.0 - smoothstep(0.05, 0.16, d)) * step(1.0 - uRain * 0.55, r);
            /* дворник стирает дорожку */
            float w = 1.0 - smoothstep(0.02, 0.5, abs(p.x - uWipe));
            drop *= 1.0 - w;
            ice *= 1.0 - w * 0.35;
            vec3 col = mix(vec3(0.72, 0.80, 0.88), vec3(0.93, 0.97, 1.0), grain) * uLight;
            gl_FragColor = vec4(mix(vec3(0.75, 0.83, 0.9) * uLight, col, step(drop, ice)), max(ice * 0.86, drop * 0.42));
          }`
      })),
      q = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 0.72), M);
    q.position.set(0, 1.33, -1.17);
    q.renderOrder = 0.5;
    this.scene.add(q);
    this.window = q;
    this.frost = 0;
    /* два дворника */
    this.wipers = [-0.68, 0.68].map((x) => {
      const w = this.pivot(x, 0.98, -1.18);
      this.box(0.016, 0.56, 0.012, 0, 0.28, 0, 0x101418, w);
      return w;
    });
    this.wt = 0;
  }

  /* c — что нажал игрок, p — самолёт, d — тумблеры */
  step(dt, p, c, night) {
    const k = Math.min(1, dt * 12),
      d = this.desk ? this.desk.on : {};
    for (const s of this.sticks) {
      s.rotation.z += (-c.sx * 0.42 - s.rotation.z) * k;
      s.rotation.x += (c.sy * 0.36 - s.rotation.x) * k;
    }
    if (p.kind) this.style(p.kind);
    for (const y of this.yoke)
      if (y.visible) {
        y.wheel.rotation.z += (-c.sx * 0.9 - y.wheel.rotation.z) * k;
        y.rotation.x += (c.sy * 0.16 - y.rotation.x) * k;
      }
    this.th.rotation.x += (mix(0.55, -0.6, p.rev ? -0.25 : p.th) - this.th.rotation.x) * k;
    this.flap.rotation.x += (mix(-0.55, 0.6, p.flap / 3) - this.flap.rotation.x) * k;
    this.spoil.rotation.x += ((d.spoil ? 0.55 : -0.5) - this.spoil.rotation.x) * k;
    this.park.position.y += ((d.park ? 0.56 : 0.53) - this.park.position.y) * k;
    this.gear.rotation.x += ((p.gearOn ? 0.75 : -0.55) - this.gear.rotation.x) * Math.min(1, dt * 7);
    this.t = (this.t || 0) + dt;
    const blink = this.t % 0.8 < 0.4;
    this.bulbs.forEach((b, i) =>
      b.material.color.set(
        p.gear >= 1 ? 0x2fe06a : p.gear <= 0 ? 0x3a1f1f : p.gear > 0.55 + i * 0.15 ? 0x2fe06a : 0xff9a1f
      )
    );
    const bad = p.failed || p.stall || p.ice || p.emer || p.emer2;
    this.alarm.material.color.set(bad && blink ? 0xff2a2a : 0x4a1a1a);
    this.light(p, d, night, blink);
    this.weather(dt, p, d, night);
    if (this.idle) return;
    const S = this.screens,
      turn = (q, every, draw) => {
        if ((q.wait -= dt) > 0) return;
        q.wait = every;
        draw();
        q.t.needsUpdate = true;
      };
    turn(S.pfd, 0.1, () => this.screen(p));
    /* в свободном полёте экраны настоящие, в истории простые */
    const A = p.free && typeof app !== 'undefined' && app.sys ? app : null;
    turn(S.nav, 0.25, () => (A ? Glass.nav(S.nav, p, A) : this.chart(p)));
    turn(S.eng, 0.3, () => (A ? Glass.eng(S.eng.c, p, A) : this.engines(p, d)));
  }

  /* свет в кабине */
  light(p, d, night, blink) {
    const on = d.dome !== false,
      li = night ? (on ? 0.62 : 0.28) : 2.1;
    this.dome.material.color.set(on ? 0xdfe8ee : 0x59636b);
    this.glowL.intensity = night && p.power !== false ? 0.55 : 0;
    if (p.emer) {
      this.lamp.intensity = blink ? 0.9 : 0.5;
      this.side.intensity = 0.3;
      return;
    }
    this.lamp.intensity = p.failed && p.t < 11 && blink ? li * 0.5 : li;
    this.side.intensity = night ? 0.12 : 1.3;
    if (typeof Shine !== 'undefined' && Shine.shadows) this.sunny(p, night);
  }

  /* настоящее солнце в кабине: светит сквозь стёкла, а когда самолёт поворачивает, пятна света ползут по пульту */
  sunny(p, night) {
    const s = this.side,
      m = (app.world && app.world.mood) || 'day',
      q = this.sq || (this.sq = [new THREE.Quaternion(), new THREE.Euler(0, 0, 0, 'YXZ')]);
    if (!s.castShadow) {
      s.castShadow = true;
      s.shadow.mapSize.set(2048, 2048);
      s.shadow.bias = -0.0012;
      s.shadow.normalBias = 0.01;
      s.shadow.radius = 3.2;
      Object.assign(s.shadow.camera, { left: -2.5, right: 2.5, top: 2.5, bottom: -2.5, near: 1, far: 12 });
      s.shadow.camera.updateProjectionMatrix();
      s.target.position.set(0, 1.1, 0.7);
      this.scene.add(s.target);
      this.scene.traverse((o) => {
        if (!o.isMesh || !o.material.isMeshLambertMaterial) return;
        o.castShadow = o.receiveShadow = true;
      });
    }
    q[1].set(p.pitch * RAD, -p.head * RAD, -p.bank * RAD);
    q[0].setFromEuler(q[1]).invert();
    s.position.copy(Paint.u.uSun.value).applyQuaternion(q[0]).multiplyScalar(6).add(s.target.position);
    /* солнце ползёт медленно: карту теней кабины обновляем через два кадра на третий */
    s.shadow.autoUpdate = (this.sn = ((this.sn || 0) + 1) % 3) === 1;
    const pow = { day: 5.2, dusk: 4.4, frost: 3.8, mist: 0.6, gray: 0.4, storm: 0.15 }[m] || 0.1;
    s.intensity = pow;
    s.color.setRGB(...({ dusk: [1, 0.56, 0.26], frost: [1, 0.9, 0.78] }[m] || (night ? [0.6, 0.72, 1] : [1, 0.94, 0.82])));
    if (!night) this.lamp.intensity *= { day: 0.72, dusk: 0.5, frost: 0.8 }[m] || 0.85;
  }

  /* погода на стекле: мороз и дождь. Обогрев топит иней, дворники стирают капли */
  weather(dt, p, d, night) {
    const w = p.w || {},
      cold = w.snow ? 1 : p.y > 1900 ? 0.7 : 0,
      U = this.pane.uniforms,
      goal = d.heat ? 0 : cold;
    this.frost += clamp(goal - this.frost, -dt * 0.16, dt * (0.012 + 0.02 * cold));
    const rain = (w.rain || w.storm) && p.y < 1700 ? 1 : 0;
    this.wt += dt * (d.wiper && p.power !== false ? 3.2 : 0);
    const a = Math.sin(this.wt) * 0.95,
      rest = d.wiper && p.power !== false ? a : -1.35;
    this.wipers.forEach((q) => (q.rotation.z += (rest - q.rotation.z) * Math.min(1, dt * 14)));
    U.uT.value = this.t % 1000;
    U.uFrost.value = this.frost;
    U.uRain.value += (rain - U.uRain.value) * Math.min(1, dt);
    U.uWipe.value = d.wiper ? -0.68 - a * 0.55 : 9;
    U.uLight.value = night ? 0.2 : 1;
    this.window.visible = this.frost > 0.004 || U.uRain.value > 0.02;
  }

  /* карта: город, самолёт в середине, цель заказа */
  chart(p) {
    const q = this.screens.nav,
      c = q.c,
      R = this.radar;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.fillStyle = '#0a0e12';
    c.fillRect(0, 0, 512, 512);
    if (p.power === false) return;
    c.save();
    c.beginPath();
    c.arc(256, 268, 226, 0, 7);
    c.clip();
    if (R && R.map) {
      c.translate(256, 268);
      c.rotate(-p.head * RAD);
      c.scale(1.15, 1.15);
      c.drawImage(R.map, -(p.x + 7000) / 12, -(p.z + 9300) / 12);
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.fillStyle = 'rgba(6, 12, 18, 0.28)';
      c.fillRect(0, 0, 512, 512);
    }
    c.restore();
    c.save();
    c.translate(256, 268);
    c.strokeStyle = '#d6dee5';
    c.lineWidth = 2;
    for (const r of [113, 226]) {
      c.beginPath();
      c.arc(0, 0, r, 0, 7);
      c.stroke();
    }
    c.fillStyle = '#fff';
    c.font = "400 24px 'PT Mono', monospace";
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    const W = ['С', '3', '6', 'В', '12', '15', 'Ю', '21', '24', 'З', '30', '33'];
    for (let i = 0; i < 12; i++) {
      const a = (i * 30 - p.head) * RAD;
      c.fillText(W[i], Math.sin(a) * 205, -Math.cos(a) * 205);
    }
    c.fillStyle = '#ffd400';
    c.beginPath();
    c.moveTo(0, -20);
    c.lineTo(5, -4);
    c.lineTo(22, 6);
    c.lineTo(5, 6);
    c.lineTo(4, 16);
    c.lineTo(-4, 16);
    c.lineTo(-5, 6);
    c.lineTo(-22, 6);
    c.lineTo(-5, -4);
    c.fill();
    c.restore();
    c.fillStyle = '#49e07c';
    c.font = "400 30px 'PT Mono', monospace";
    c.textAlign = 'center';
    c.fillText(String(Math.round(((p.head % 360) + 360) % 360)).padStart(3, '0') + '°', 256, 24);
  }

  /* двигатели и состояние самолёта */
  engines(p, d) {
    const c = this.screens.eng.c,
      M = "'PT Mono', monospace",
      N = "'PT Narrow', sans-serif";
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.fillStyle = '#0a0e12';
    c.fillRect(0, 0, 512, 512);
    if (p.power === false) return;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    const cut = [d.fireL, d.fireR || p.failed];
    [140, 372].forEach((x, i) => {
      const v = cut[i] ? 0.02 : 0.2 + Math.max(0, p.th) * 0.8,
        a0 = Math.PI * 0.75,
        a1 = a0 + Math.PI * 1.35;
      c.lineWidth = 12;
      c.strokeStyle = '#26313a';
      c.beginPath();
      c.arc(x, 120, 78, a0, a1);
      c.stroke();
      c.strokeStyle = cut[i] ? '#ff5a4a' : v > 0.95 ? '#ffb000' : '#49e07c';
      c.beginPath();
      c.arc(x, 120, 78, a0, mix(a0, a1, v));
      c.stroke();
      c.fillStyle = '#fff';
      c.font = '400 38px ' + M;
      c.fillText(Math.round(v * 100) + '%', x, 122);
      c.fillStyle = '#9fb0bd';
      c.font = '700 24px ' + N;
      c.fillText(i ? 'Правый' : 'Левый', x, 218);
    });
    const line = (y, a, b, bad) => {
      c.textAlign = 'left';
      c.fillStyle = '#9fb0bd';
      c.font = '700 27px ' + N;
      c.fillText(a, 34, y);
      c.textAlign = 'right';
      c.fillStyle = bad ? '#ffb000' : '#fff';
      c.font = '400 27px ' + M;
      c.fillText(b, 478, y);
    };
    c.fillStyle = '#26313a';
    c.fillRect(28, 246, 456, 2);
    line(276, 'Закрылки', p.flap + ' из 3');
    line(314, 'Шасси', p.gear >= 1 ? 'выпущено' : p.gear > 0 ? 'движется' : 'убрано', p.gear > 0 && p.gear < 1);
    const hp = this.state ? this.state() : 100;
    line(352, 'Самолёт', Math.round(hp) + '%', hp < 70);
    if (p.fuel) line(390, 'Топливо', Math.round(p.fuel / 10) * 10 + ' кг', p.fuel < 900);
    else line(390, 'За бортом', this.air(p) + '°');
    /* внизу строка тревоги или спокойное «Всё в порядке» */
    const bad = p.failed
      ? 'Двигатель'
      : p.stall
        ? 'Малая скорость'
        : p.hyd === false
          ? 'Гидравлика выключена'
          : this.frost > 0.35
            ? 'Стекло замёрзло: обогрев'
            : p.ice
              ? 'Лёд на крыле'
              : d.park && !p.gnd
                ? 'Тормоз затянут'
                : '';
    c.fillStyle = bad ? '#5a3a00' : '#12311f';
    c.fillRect(28, 420, 456, 62);
    c.fillStyle = bad ? '#ffc04a' : '#49e07c';
    c.textAlign = 'center';
    c.font = '700 29px ' + N;
    c.fillText(bad || 'Всё в порядке', 256, 452);
  }
  /* температура за бортом: на каждый километр холоднее на шесть с половиной градусов */
  air(p) {
    const w = p.w || {},
      ground = w.snow ? -9 : w.rain || w.storm ? 13 : 22;
    return Math.round(ground - (p.y / 1000) * 6.5);
  }

  /* экран: горизонт, скорость и высота. Перерисовка 10 раз в секунду */
  screen(p) {
    const c = this.c,
      M = "'PT Mono', monospace",
      N = "'PT Narrow', sans-serif";
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.fillStyle = '#080b0e';
    c.fillRect(0, 0, 768, 384);
    if (p.power === false) {
      this.tex.needsUpdate = true;
      return;
    }
    /* горизонт */
    c.save();
    c.beginPath();
    c.roundRect(186, 18, 336, 348, 16);
    c.clip();
    c.translate(354, 192);
    c.rotate(-p.bank * RAD);
    const y = p.pitch * 9.5;
    if (!this.gs) {
      const a = (this.gs = c.createLinearGradient(0, -420, 0, 0)),
        b = (this.ge = c.createLinearGradient(0, 0, 0, 420));
      a.addColorStop(0, '#0d3f86');
      a.addColorStop(0.55, '#1f6cc0');
      a.addColorStop(1, '#62a9e4');
      b.addColorStop(0, '#9a6a3c');
      b.addColorStop(1, '#4a2f19');
    }
    c.translate(0, y);
    c.fillStyle = this.gs;
    c.fillRect(-420, -640, 840, 640);
    c.fillStyle = this.ge;
    c.fillRect(-420, 0, 840, 640);
    c.fillStyle = '#fff';
    c.fillRect(-420, -1.5, 840, 3);
    c.font = '400 17px ' + M;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    for (let a = -25; a <= 25; a += 5)
      if (a) {
        const w = a % 10 ? 26 : 52;
        c.fillRect(-w, -a * 9.5 - 1, w * 2, 2);
        if (a % 10 === 0) {
          c.fillText(Math.abs(a), -w - 17, -a * 9.5);
          c.fillText(Math.abs(a), w + 17, -a * 9.5);
        }
      }
    c.restore();
    /* дуга крена */
    c.save();
    c.translate(354, 192);
    c.strokeStyle = '#fff';
    c.lineWidth = 2;
    for (const a of [-45, -30, -20, -10, 10, 20, 30, 45]) {
      const q = a * RAD,
        r = a % 30 ? 8 : 14;
      c.beginPath();
      c.moveTo(Math.sin(q) * 148, -Math.cos(q) * 148);
      c.lineTo(Math.sin(q) * (148 + r), -Math.cos(q) * (148 + r));
      c.stroke();
    }
    c.fillStyle = '#ffd400';
    c.beginPath();
    c.moveTo(0, -149);
    c.lineTo(-9, -165);
    c.lineTo(9, -165);
    c.fill();
    c.rotate(-p.bank * RAD);
    c.fillStyle = '#fff';
    c.beginPath();
    c.moveTo(0, -146);
    c.lineTo(-9, -130);
    c.lineTo(9, -130);
    c.fill();
    c.restore();
    c.fillStyle = '#0a0d10';
    c.strokeStyle = '#ffd400';
    c.lineWidth = 3;
    for (const s of [-1, 1]) {
      c.beginPath();
      c.moveTo(354 + s * 112, 188);
      c.lineTo(354 + s * 44, 188);
      c.lineTo(354 + s * 44, 206);
      c.lineTo(354 + s * 52, 206);
      c.lineTo(354 + s * 52, 196);
      c.lineTo(354 + s * 112, 196);
      c.closePath();
      c.fill();
      c.stroke();
    }
    c.fillRect(349, 187, 10, 10);
    c.strokeRect(349, 187, 10, 10);
    /* ленты скорости и высоты */
    const v = p.v * KMH,
      h = p.y,
      tape = (x, w, val, step, gap, side) => {
        c.save();
        c.beginPath();
        c.rect(x, 18, w, 348);
        c.clip();
        c.fillStyle = '#1b232b';
        c.fillRect(x, 18, w, 348);
        c.fillStyle = '#c9d3dc';
        c.font = '400 21px ' + M;
        c.textAlign = side ? 'left' : 'right';
        const b = Math.floor(val / step) * step;
        for (let k = -5; k <= 6; k++) {
          const q = b + k * step,
            Y = 192 + ((val - q) / step) * gap;
          if (q < 0) continue;
          c.fillRect(side ? x : x + w - 12, Y - 1, 12, 2);
          if (Math.abs(Y - 192) > 26) c.fillText(q, side ? x + 18 : x + w - 18, Y + 1);
        }
        c.restore();
      };
    tape(22, 132, v, 20, 44, 0);
    tape(554, 146, h, h > 600 ? 100 : 50, 48, 1);
    c.fillStyle = '#d8452f';
    if (v > 100) {
      const Y = 192 + ((v - (p.free ? p.low * 1.1 * KMH : 215)) / 20) * 44;
      if (Y < 366) c.fillRect(148, Math.max(18, Y), 7, 366 - Math.max(18, Y));
    }
    const cell = (x, w, t, bad) => {
      c.fillStyle = '#05070a';
      c.fillRect(x, 164, w, 56);
      c.strokeStyle = bad ? '#ff5a4a' : '#e8edf1';
      c.lineWidth = 3;
      c.strokeRect(x, 164, w, 56);
      c.fillStyle = bad ? '#ff6a58' : '#fff';
      c.font = '400 46px ' + M;
      c.textAlign = 'center';
      c.fillText(t, x + w / 2, 194);
    };
    cell(14, 140, p.blind ? '---' : Math.round(v), v < (p.free ? p.low * 1.1 * KMH : 215) && p.air !== false && !p.gnd);
    cell(554, 154, Math.round(h));
    /* вертикальная скорость и подписи */
    c.fillStyle = '#1b232b';
    c.fillRect(722, 60, 30, 264);
    const s = clamp(p.vs, -8, 8) * 15.5;
    c.fillStyle = p.vs < -5 && h < 60 ? '#ff5a4a' : '#49e07c';
    c.fillRect(726, 192 - Math.max(0, s), 22, Math.max(3, Math.abs(s)));
    c.fillStyle = '#9fb0bd';
    c.font = '400 19px ' + N;
    c.textAlign = 'center';
    c.fillText('км/ч', 84, 242);
    c.fillText('м', 630, 242);
    /* курс и глиссада: ромб в середине — летим точно к полосе */
    const I = typeof app !== 'undefined' && app.leg && app.leg.ils();
    if (I) {
      const rhomb = (x, y, ok) => {
        c.fillStyle = ok ? '#49e07c' : '#ff5ad0';
        c.beginPath();
        c.moveTo(x, y - 10);
        c.lineTo(x + 10, y);
        c.lineTo(x, y + 10);
        c.lineTo(x - 10, y);
        c.fill();
      };
      c.fillStyle = 'rgba(8, 11, 14, 0.62)';
      c.fillRect(244, 334, 220, 24);
      c.fillRect(492, 82, 24, 220);
      c.fillStyle = '#fff';
      for (const k of [-1, -0.5, 0.5, 1]) {
        c.fillRect(354 + k * 96 - 2, 344, 4, 4);
        c.fillRect(502, 192 + k * 96 - 2, 4, 4);
      }
      c.fillRect(353, 336, 2, 20);
      c.fillRect(494, 191, 20, 2);
      rhomb(354 - I.loc * 96, 346, Math.abs(I.loc) < 0.4);
      rhomb(504, 192 + I.gs * 96, Math.abs(I.gs) < 0.5);
      c.fillStyle = '#ff5ad0';
      c.font = '400 20px ' + M;
      c.textAlign = 'left';
      c.fillText((Math.max(0, I.d) / 1000).toFixed(1) + ' км', 194, 346);
    }
    if (p.free && typeof app !== 'undefined' && app.sys) Glass.pfd(c, p, app);
    if (p.ap && !p.free) {
      c.fillStyle = '#49e07c';
      c.font = '700 21px ' + N;
      c.fillText('АВТОПИЛОТ', 354, 348);
    }
    c.textBaseline = 'alphabetic';
    this.tex.needsUpdate = true;
  }
}
