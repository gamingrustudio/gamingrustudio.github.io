/* Board 121.5 — home.js: Home — большой дом героя в посёлке: собака, огород, куры и корова. Внутри можно поспать, поесть и отдохнуть */
'use strict';

/* хозяйство: что сделать, подпись, монеты, через сколько минут можно снова, слова */
const FARM = {
  egg: ['Собрать яйца', 8, 4, 'Шесть яиц, ещё тёплые'],
  milk: ['Подоить корову', 12, 6, 'Полное ведро молока'],
  crop: ['Собрать урожай', 20, 8, 'Морковь и капуста. Хороший год!'],
  water: ['Полить грядки', 4, 3, 'Земля напилась']
};

class Home extends Hall {
  constructor(app) {
    super({ X0: -9, X1: 9, Z0: -7, Z1: 7 });
    this.app = app;
    this.closed = true;
  }
  static get here() {
    return Region.cur === Region.home;
  }
  /* места на участке: x, z от середины дома */
  static at(k) {
    const P = { door: [0, 13], kennel: [15, 14], coop: [-24, -10], cow: [24, -12], beds: [-22, 12], bench: [-6.5, 9.4] }[k];
    return [this.X + P[0], this.Z + P[1]];
  }
  /* ---------- снаружи ---------- */
  static front(scene) {
    if (!this.here) return;
    const K = Kit,
      x = this.X,
      z = this.Z,
      W = '#f1e7d2',
      T = '#8c4a36',
      B = '#6b4a30',
      G = '#8fc1d6',
      put = (a, y, b, w, h, d, c, st, ghost) => K.box(x + a, y, z + b, w, h, d, c, st === undefined ? 9 : st, 0, ghost);
    K.land(x, z, 84, 66, '#8fbf62', 2.55);
    K.land(x, z + 32, 5, 44, '#b7ab94', 2.6);
    K.land(x + 14, z + 24, 26, 14, '#a8a294', 2.6);
    /* дом в два этажа, крыло, веранда на столбах, балкон, труба */
    put(0, 0, 0, 18, 6.6, 13, W);
    K.roof(x, 6.6, z, 15, 4.4, 20, T, Math.PI / 2);
    put(-12, 0, 1.5, 7, 3.6, 9, W);
    K.roof(x - 12, 3.6, z + 1.5, 10.4, 2.6, 8.4, T, Math.PI / 2);
    put(12.5, 0, 1, 7.4, 3.8, 9.6, '#e2d3b6');
    put(12.5, 3.8, 1, 8.2, 0.36, 10.4, '#5b636a');
    put(12.5, 0, 5.86, 5.2, 3, 0.16, '#7d868d', 9, true);
    for (let i = 0; i < 5; i++) put(12.5, 0.3 + i * 0.56, 5.96, 5, 0.05, 0.06, '#5b636a', 9, true);
    put(5.4, 9.4, -2, 1.2, 3.2, 1.2, '#9a5a44');
    put(5.4, 12.5, -2, 1.5, 0.24, 1.5, '#5b636a');
    put(-1, 0, 8.6, 15, 0.34, 4.4, '#a8845c', 9, true);
    put(-1, 3.2, 8.6, 15.6, 0.22, 4.8, '#e9e4d8', 9, true);
    for (const a of [-7.8, -3.6, 1.8, 5.8]) put(a, 0.3, 10.5, 0.3, 3, 0.3, '#f4f1e8', 9, true);
    for (const [a, w] of [[-5.7, 4], [3.8, 3.8]]) {
      put(a, 1.15, 10.5, w, 0.1, 0.1, '#f4f1e8', 9, true);
      for (let i = 0; i < 8; i++) put(a - w / 2 + 0.25 + i * (w / 8), 0.34, 10.5, 0.07, 0.8, 0.07, '#f4f1e8', 9, true);
    }
    for (let i = 0; i < 9; i++) put(-6 + i * 1.25, 3.42, 10.8, 0.07, 0.9, 0.07, '#f4f1e8', 9, true);
    put(-1, 4.3, 10.8, 10.4, 0.1, 0.1, '#f4f1e8', 9, true);
    put(0, 0.3, 6.56, 1.5, 2.6, 0.14, '#7a3a24', 9, true);
    put(0, 0.3, 6.52, 1.9, 2.86, 0.1, '#f4f1e8', 9, true);
    /* окна с рамами и цветами под ними */
    const win = (a, y, b, w, h, side) => {
      side ? put(a, y, b, 0.12, h + 0.3, w + 0.3, '#ffffff', 9, true) : put(a, y, b, w + 0.3, h + 0.3, 0.12, '#ffffff', 9, true);
      side ? put(a, y + 0.15, b, 0.2, h, w, G, 2, true) : put(a, y + 0.15, b, w, h, 0.2, G, 2, true);
    };
    for (const a of [-6, -3, 3.4, 6.4]) {
      win(a, 0.95, 6.52, 1.5, 1.6);
      win(a, 4.2, 6.52, 1.4, 1.5);
      win(a, 0.95, -6.52, 1.5, 1.6);
      win(a, 4.2, -6.52, 1.4, 1.5);
    }
    win(0, 4.0, 6.52, 1.6, 2);
    for (const b of [-3, 3]) win(-9.04, 4.2, b, 1.4, 1.5, 1);
    win(-12, 0.95, 6.04, 2.4, 1.5);
    for (const a of [-6, -3, 3.4, 6.4]) {
      put(a, 0.62, 6.8, 1.6, 0.24, 0.36, B, 9, true);
      for (let i = 0; i < 5; i++) put(a - 0.6 + i * 0.3, 0.86, 6.8, 0.2, 0.2, 0.2, ['#e0607a', '#f2c12e', '#ffffff', '#c44ad0'][i % 4], 9, true);
    }
    /* скамейка-качели на веранде, почтовый ящик, бассейн, поленница */
    const [bx, bz] = [-6.5, 9];
    put(bx, 0.7, bz, 1.8, 0.09, 0.55, '#a8763f', 9, true);
    put(bx, 1.0, bz - 0.3, 1.8, 0.55, 0.08, '#a8763f', 9, true);
    for (const s of [-1, 1]) put(bx + s * 0.86, 0.7, bz, 0.04, 2.5, 0.04, '#59636b', 9, true);
    put(3.4, 0, 28, 0.12, 1.1, 0.12, B, 9, true);
    put(3.4, 1.1, 28, 0.34, 0.3, 0.5, '#0a6cd6', 9, true);
    K.land(x + 26, z + 14, 15, 9, '#46b0d8', 2.7);
    /* грядки: рыхлая земля и ряды зелени */
    for (let i = 0; i < 4; i++) {
      K.land(x - 22 + (i - 1.5) * 4, z + 12, 2.6, 13, '#5a4430', 2.7);
      for (let k = 0; k < 9; k++) {
        const s = 0.34 + Kit.hash(i, k) * 0.2;
        put(-22 + (i - 1.5) * 4, 0, 6.6 + k * 1.35, 0.8, s, 0.7, ['#4f8f34', '#6aa63c', '#8fb84a', '#3f7f3a'][i], 9, true);
      }
    }
    /* сарай для коровы и сена */
    put(27, 0, -22, 12, 5.4, 9, '#a5402f');
    K.roof(x + 27, 5.4, z - 22, 11, 3.6, 13.4, '#5b636a', Math.PI / 2);
    put(27, 0, -17.42, 4, 3.8, 0.14, '#f4f1e8', 9, true);
    put(27, 0.15, -17.36, 3.6, 3.5, 0.14, '#8a3324', 9, true);
    /* забор с воротами */
    const F = '#f0ead8';
    for (const [a, b, w, d] of [
      [-22.5, 33, 39, 0],
      [23.5, 33, 37, 0],
      [0, -33, 84, 0],
      [-42, 0, 0, 66],
      [42, 0, 0, 66]
    ]) {
      for (const y of [0.45, 0.95]) put(a, y, b, w || 0.07, 0.12, d || 0.07, F, 9, true);
      const n = Math.round((w || d) / 2.4);
      for (let i = 0; i <= n; i++) put(a + (w ? -w / 2 + (i * w) / n : 0), 0, b + (d ? -d / 2 + (i * d) / n : 0), 0.13, 1.2, 0.13, F, 9, true);
    }
    Roads.sign(scene, 'МОЙ ДОМ', x, 3.6, z + 33, 4.2, 0.9, 0, '#2f6f3c');
    for (const s of [-1, 1]) put(s * 3, 0, 33, 0.26, 4.2, 0.26, B);
    put(0, 4.1, 33, 6.6, 0.26, 0.3, B, 9, true);
    /* деревья */
    for (const [a, b, s] of [[-36, 26, 1.1], [36, 27, 1], [-36, -26, 1.2], [8, -24, 1], [-8, -26, 0.9], [36, 2, 0.8]]) Grove.add('oak2', x + a, z + b, s);
    for (const [a, b] of [[-9.5, 12], [7.5, 12.4], [-34, 0], [18, 27]]) Grove.add('bush', x + a, z + b, 1);
  }
  /* звери на участке */
  static beasts(zoo) {
    if (!this.here) return;
    const [kx, kz] = this.at('kennel'),
      [cx, cz] = this.at('coop'),
      [mx, mz] = this.at('cow'),
      D = zoo.D;
    D.kennel.push([kx, 0, kz, Math.PI]);
    D.coop.push([cx, 0, cz - 4, 0]);
    D.trough.push([mx + 6, 0, mz + 3, 0]);
    D.hay.push([mx - 6, 0, mz - 5, 1], [mx - 8, 0, mz - 2, 2.2]);
    D.well.push([this.X - 12, 0, this.Z - 20, 0]);
    zoo.graze(['hen', 'hen', 'rooster', 'hen', 'hen', 'hen'], cx, cz + 2, 7, 901, 0.5);
    zoo.graze(['cow', 'cowb'], mx, mz + 4, 7, 902, 0.6);
    zoo.graze(['goose', 'goose', 'goose'], this.X + 26, this.Z + 21, 5, 903, 0.5);
    zoo.graze(['cat'], this.X - 4, this.Z + 14, 4, 904, 0.6);
    zoo.add(kx, kz + 4, 12, (T) => {
      const A = app;
      if (A.purse.d.dog || !A.walk) return;
      /* пёс узнаёт хозяина: подбегает и садится рядом */
      const w = A.walk,
        q = this.dog || (this.dog = { x: kx, z: kz + 3 }),
        near = w.on && w.place === 'out' && Math.hypot(w.x - kx, w.z - kz) < 26,
        gx = near ? w.x + 1 : kx,
        gz = near ? w.z + 1 : kz + 3,
        dx = gx - q.x,
        dz = gz - q.z,
        l = Math.hypot(dx, dz),
        dt = Math.min(0.1, T - (q.t || T));
      q.t = T;
      if (l > 1.2) {
        const v = near ? 4.4 : 1.4;
        q.x += (dx / l) * v * dt;
        q.z += (dz / l) * v * dt;
        q.sx = dx / l;
        q.cz = dz / l;
        zoo.go('husky', q.x, q.z, q.sx, q.cz, 1, T, 1);
      } else zoo.rest('husky', q.x, q.z, q.sx || 0, q.cz === undefined ? 1 : q.cz, T, 1, 0);
    });
  }

  /* ---------- что можно сделать на участке ---------- */
  static can(app, w) {
    if (!this.here || (w.h || 0) > 1 || Math.abs(w.x - this.X) > 46 || Math.abs(w.z - this.Z) > 40) return [];
    const near = (k, r) => {
        const [x, z] = this.at(k);
        return Math.hypot(x - w.x, z - w.z) < r;
      },
      ready = (k) => Date.now() - ((app.purse.d.farm || {})[k] || 0) > FARM[k][2] * 60000,
      L = [];
    if (near('door', 5)) L.push(['home.in', 'Домой']);
    else if (near('bench', 3)) L.push(['home.swing', 'На качели']);
    const q = this.dog;
    if (app.purse.d.dog) {
      if (near('kennel', 9)) L.push(['home.dogoff', 'Оставить пса дома']);
    } else if (q && Math.hypot(q.x - w.x, q.z - w.z) < 3.4) L.push(['home.pat', 'Погладить'], ['home.dog', 'Гулять с псом']);
    if (near('coop', 9) && ready('egg')) L.push(['home.egg', FARM.egg[0]]);
    if (near('cow', 10) && ready('milk')) L.push(['home.milk', FARM.milk[0]]);
    if (near('beds', 10)) for (const k of ['water', 'crop']) if (ready(k)) L.push(['home.' + k, FARM[k][0]]);
    return L.slice(0, 3);
  }
  static act(app, k, w) {
    const a = k.slice(5),
      d = app.purse.d;
    if (FARM[a]) {
      const f = d.farm || (d.farm = {});
      f[a] = Date.now();
      w.low = true;
      setTimeout(() => {
        w.low = false;
      }, 1400);
      app.sound.touch(0.3);
      app.purse.add('farm');
      app.purse.pay(FARM[a][1], FARM[a][3]);
    } else if (a === 'pat') {
      app.sound.touch(0.2);
      app.buzz(20);
      app.radio.say(['Пёс виляет хвостом', 'Пёс лизнул руку', 'Пёс рад тебе'][Math.floor(Math.random() * 3)], 2.4, 0, 'Барс');
      app.purse.add('pat');
    } else if (a === 'dog' || a === 'dogoff') {
      d.dog = a === 'dog' ? 1 : 0;
      this.dog = null;
      app.save();
      app.radio.say(d.dog ? 'Барс идёт с тобой' : 'Барс остался дома', 2.4, 0, 'Барс');
    } else if (a === 'swing') {
      const [x, z] = this.at('bench');
      w.h = 0.34;
      w.down({ x, y: 0.86, z: z - 0.4, yaw: 1, side: 0 });
      app.radio.say('Тихо. Можно никуда не спешить', 3.4, 0, 'Дом');
    } else if (a === 'in')
      w.fade(() => {
        if (!app.home) app.home = new Home(app);
        w.x = 0;
        w.z = 5.4;
        w.yaw = 0;
        w.pitch = 0.12;
        w.go('home');
        w.man.rotation.y = Math.PI;
        app.radio.say('Дома хорошо', 2.4, 0, 'Дом');
      });
  }

  /* ---------- внутри ---------- */
  build() {
    const P = Paint.soft,
      L = [],
      B = (w, h, l, x, y, z, c, r) => L.push([P(w, h, l, r === undefined ? 0.03 : r), c, x, y + h / 2, z]),
      C = (a, b, h, x, y, z, c, n) => L.push([new THREE.CylinderGeometry(a, b, h, n || 14), c, x, y + h / 2, z]),
      solid = (x, z, w, l) => this.solid(x, z, w, l),
      { X0, X1, Z0, Z1 } = this,
      wood = '#a8763f',
      dark = '#6b4a30',
      cloth = '#3f6a8c';
    this.gates = [];
    this.chairs = [];
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(X1 - X0, Z1 - Z0),
      Paint.mix(
        new THREE.MeshPhongMaterial({ color: 0xb98a58, shininess: 40, specular: 0x222222 }),
        'float r = floor(vW.x / 0.22), k = fract(sin(r * 12.9) * 43.7), u = fract(vW.z / 1.9 + k), e = min(fract(vW.x / 0.22), 1.0 - fract(vW.x / 0.22)); float a = texture2D(tA, vec2(vW.x * 1.4, vW.z * 0.22 + k)).r; diffuseColor.rgb *= (0.78 + 0.34 * k * 0.6 + 0.26 * a) * mix(0.72, 1.0, smoothstep(0.02, 0.06, e)) * mix(0.75, 1.0, smoothstep(0.004, 0.012, min(u, 1.0 - u)));',
        { key: 'homefloor', dry: 1 }
      )
    );
    floor.rotation.x = -Math.PI / 2;
    this.scene.add(floor);
    B(18, 0.2, 14, 0, 3.1, 0, '#f3efe4', 0);
    for (let x = -7.5; x < 9; x += 3) B(0.2, 0.22, 14, x, 2.9, 0, dark, 0.02);
    for (const [w, l, x, z] of [
      [18, 0.24, 0, Z0],
      [18, 0.24, 0, Z1],
      [0.24, 14, X0, 0],
      [0.24, 14, X1, 0]
    ]) {
      B(w, 3.2, l, x, 0, z, '#ece2cd', 0.01);
      B(w * (w > 1 ? 1 : 1.3), 0.14, l * (l > 1 ? 1 : 1.3), x, 0, z, '#f7f4ec', 0.01);
    }
    /* окна: светлое небо, рамы и шторы */
    this.sky = new THREE.MeshBasicMaterial({ color: 0xbfe0f4 });
    const glass = [];
    const win = (x, z, side) => {
      glass.push([new THREE.PlaneGeometry(1.5, 1.3), '#ffffff', x + (side ? (x < 0 ? 0.14 : -0.14) : 0), 1.65, z + (side ? 0 : z < 0 ? 0.14 : -0.14), 0, side ? (x < 0 ? Math.PI / 2 : -Math.PI / 2) : z < 0 ? 0 : Math.PI, 0]);
      const f = (a, y, w, h) => (side ? B(0.1, h, w, x + (x < 0 ? 0.16 : -0.16), y, z + a, '#ffffff', 0.015) : B(w, h, 0.1, x + a, y, z + (z < 0 ? 0.16 : -0.16), '#ffffff', 0.015));
      f(0, 0.94, 1.7, 0.09);
      f(0, 2.28, 1.7, 0.09);
      f(0, 0.98, 0.05, 1.3);
      for (const s of [-1, 1]) {
        f(s * 0.8, 0.94, 0.09, 1.42);
        side ? B(0.09, 1.75, 0.3, x + (x < 0 ? 0.24 : -0.24), 0.72, z + s * 1.02, '#c46a4a', 0.04) : B(0.3, 1.75, 0.09, x + s * 1.02, 0.72, z + (z < 0 ? 0.24 : -0.24), '#c46a4a', 0.04);
      }
    };
    win(-5, Z0);
    win(1.6, Z0);
    win(X0, 2.4, 1);
    win(X1, -3.6, 1);
    win(4.4, Z1);
    win(-4.4, Z1);
    this.scene.add(new THREE.Mesh(Forge.join(glass), this.sky));
    /* гостиная: ковёр, диван, кресло, столик, телевизор, камин */
    B(4.6, 0.03, 3.4, -4.6, 0, 2.6, '#a8443a', 0.01);
    B(3.9, 0.034, 2.7, -4.6, 0, 2.6, '#e2c9a0', 0.01);
    B(2.6, 0.42, 0.95, -4.6, 0, 4.9, cloth, 0.12);
    B(2.6, 0.62, 0.26, -4.6, 0.3, 5.3, cloth, 0.1);
    for (const s of [-1, 1]) {
      B(0.26, 0.62, 0.95, -4.6 + s * 1.36, 0, 4.9, cloth, 0.1);
      B(1.2, 0.16, 0.8, -4.6 + s * 0.62, 0.38, 4.84, '#4f7f9f', 0.07);
      B(0.42, 0.42, 0.16, -4.6 + s * 0.95, 0.5, 5.08, s < 0 ? '#e0a21a' : '#c46a4a', 0.07);
    }
    solid(-4.6, 5, 3, 1.1);
    this.seats = [
      [-5.2, 4.72, -1],
      [-4.0, 4.72, -1]
    ];
    B(1.3, 0.07, 0.7, -4.6, 0.4, 2.9, wood, 0.03);
    for (const [a, b] of [[-1, -1], [1, 1], [1, -1], [-1, 1]]) B(0.07, 0.4, 0.07, -4.6 + a * 0.55, 0, 2.9 + b * 0.26, dark, 0.01);
    C(0.05, 0.04, 0.1, -4.3, 0.47, 2.9, '#ffffff');
    B(0.3, 0.04, 0.22, -4.9, 0.47, 2.95, '#c4313c', 0.01);
    solid(-4.6, 2.9, 1.3, 0.7);
    B(2.2, 0.46, 0.44, -4.6, 0, 0.35, dark, 0.03);
    B(1.9, 1.06, 0.07, -4.6, 0.56, 0.3, '#14181c', 0.02);
    solid(-4.6, 0.3, 2.3, 0.5);
    this.tv = new THREE.Mesh(new THREE.PlaneGeometry(1.78, 0.94), new THREE.MeshBasicMaterial({ color: 0x2f7fb6 }));
    this.tv.position.set(-4.6, 1.09, 0.345);
    this.scene.add(this.tv);
    B(0.5, 2.5, 1.9, -8.6, 0, -1.6, '#9a8f82', 0.04);
    B(0.62, 0.14, 2.1, -8.55, 1.2, -1.6, wood, 0.03);
    B(0.1, 0.85, 1.05, -8.33, 0.16, -1.6, '#15110d', 0.02);
    for (let i = 0; i < 3; i++) L.push([new THREE.CylinderGeometry(0.07, 0.07, 0.7, 8), '#5a3a22', -8.3, 0.24 + (i === 2 ? 0.12 : 0), -1.75 + i * 0.16, Math.PI / 2, 0, 0]);
    solid(-8.6, -1.6, 0.8, 2.1);
    this.fire = [0, 1, 2].map((i) => {
      const m = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.5, 7), new THREE.MeshBasicMaterial({ color: [0xffb12a, 0xff7a1a, 0xffd86a][i], transparent: true, opacity: 0.9 }));
      m.position.set(-8.26, 0.55, -1.82 + i * 0.22);
      this.scene.add(m);
      return m;
    });
    /* кухня вдоль дальней стены и обеденный стол */
    B(5.6, 0.9, 0.64, 5.6, 0, -6.55, '#e9e4d8', 0.02);
    B(5.7, 0.05, 0.7, 5.6, 0.9, -6.53, '#4a4038', 0.01);
    for (let i = 0; i < 7; i++) {
      B(0.72, 0.74, 0.03, 3.2 + i * 0.8, 0.1, -6.21, '#dcd5c4', 0.01);
      B(0.72, 0.7, 0.36, 3.2 + i * 0.8, 1.7, -6.68, '#e9e4d8', 0.02);
      B(0.02, 0.14, 0.03, 3.48 + i * 0.8, 0.5, -6.18, '#8b949b', 0.005);
    }
    B(0.8, 1.95, 0.7, 8.4, 0, -6.5, '#c9ced2', 0.04);
    B(0.62, 0.02, 0.5, 5.6, 0.95, -6.52, '#1b2026', 0.005);
    C(0.13, 0.13, 0.16, 5.45, 0.97, -6.45, '#c4313c');
    C(0.05, 0.07, 0.18, 7.0, 0.95, -6.5, '#c8cfd4');
    solid(5.8, -6.5, 6, 0.9);
    C(1.0, 1.0, 0.06, 5.6, 0.72, -3, wood, 26);
    C(0.09, 0.3, 0.72, 5.6, 0, -3, dark);
    C(0.12, 0.09, 0.16, 5.6, 0.78, -3, '#8fb7c4');
    for (let i = 0; i < 5; i++) L.push([new THREE.SphereGeometry(0.06, 8, 6), ['#e0607a', '#f2c12e', '#ffffff'][i % 3], 5.6 + Math.sin(i * 1.3) * 0.08, 1.02 + (i % 2) * 0.07, -3 + Math.cos(i * 1.3) * 0.08]);
    solid(5.6, -3, 1.8, 1.8);
    for (const s of [-1, 1]) {
      const X = 5.6 + s * 1.35;
      B(0.46, 0.06, 0.46, X, 0.44, -3, wood, 0.02);
      B(0.05, 0.6, 0.44, X + s * 0.21, 0.5, -3, wood, 0.02);
      for (const [a, b] of [[-1, -1], [1, 1], [1, -1], [-1, 1]]) B(0.04, 0.44, 0.04, X + a * 0.19, 0, -3 + b * 0.19, dark, 0.008);
      this.chairs.push([X, -3, -s]);
    }
    /* спальня за перегородкой: кровать, тумба с лампой, шкаф */
    B(0.16, 3.1, 4.6, 2.2, 0, 4.6, '#ece2cd', 0.01);
    solid(2.2, 4.6, 0.3, 4.6);
    this.tall = [
      [2.1, 2.3, 2.3, 6.9],
      [3.2, 5.2, 2.2, 3.0]
    ];
    B(2.0, 0.36, 2.2, 7.4, 0, 4.4, dark, 0.04);
    B(1.9, 0.24, 2.1, 7.4, 0.34, 4.4, '#f7f4ec', 0.09);
    B(1.94, 0.14, 1.4, 7.4, 0.52, 4.05, '#7a4bb0', 0.06);
    B(2.1, 1.0, 0.1, 7.4, 0.2, 5.55, dark, 0.03);
    for (const s of [-1, 1]) B(0.75, 0.16, 0.44, 7.4 + s * 0.46, 0.56, 5.15, '#ffffff', 0.07);
    solid(7.4, 4.5, 2.1, 2.3);
    B(0.5, 0.5, 0.45, 5.9, 0, 5.3, wood, 0.02);
    C(0.13, 0.18, 0.24, 5.9, 0.72, 5.3, '#ffe9b8');
    C(0.03, 0.06, 0.24, 5.9, 0.5, 5.3, '#8b949b');
    solid(5.9, 5.3, 0.6, 0.6);
    B(2.0, 2.3, 0.65, 4.2, 0, 2.6, wood, 0.03);
    for (const s of [-1, 1]) B(0.94, 2.1, 0.03, 4.2 + s * 0.49, 0.1, 2.94, '#b98a58', 0.01);
    solid(4.2, 2.6, 2.1, 0.8);
    /* книжный шкаф и полка с наградами */
    B(2.4, 2.4, 0.36, -1.6, 0, -6.7, dark, 0.02);
    for (let y = 0; y < 5; y++) for (let i = 0; i < 13; i++) if (Kit.hash(i, y) > 0.12) B(0.1 + Kit.hash(y, i) * 0.05, 0.26 + Kit.hash(i + 3, y) * 0.1, 0.24, -2.62 + i * 0.17, 0.12 + y * 0.46, -6.56, ['#c4313c', '#2c5a8c', '#e0a21a', '#3f7a54', '#7a4bb0', '#e9e4d8'][Math.floor(Kit.hash(i, y + 9) * 6)], 0.008);
    solid(-1.6, -6.6, 2.5, 0.6);
    this.shelf = [-1.6, -5.6];
    for (const [x, z] of [[-8.3, 6.3], [1.4, 6.2]]) {
      C(0.26, 0.2, 0.42, x, 0, z, '#c46a4a');
      for (let i = 0; i < 6; i++) L.push([new THREE.SphereGeometry(0.24, 8, 6), ['#4f8a3a', '#5f9a44'][i % 2], x + Math.sin(i * 2.1) * 0.2, 0.8 + (i % 3) * 0.2, z + Math.cos(i * 2.1) * 0.2, 0, 0, 0, 1, 1.4, 1]);
      solid(x, z, 0.6, 0.6);
    }
    B(1.3, 2.3, 0.1, 0, 0, 6.86, '#7a3a24', 0.02);
    const M = new THREE.Mesh(Forge.join(L), Paint.trim(new THREE.MeshLambertMaterial({ vertexColors: true }), 0.12));
    M.frustumCulled = false;
    this.scene.add(M);
    this.M = {};
    this.dish = new THREE.Mesh(
      Forge.join([
        [new THREE.CylinderGeometry(0.16, 0.11, 0.025, 18), '#ffffff', 0, 0.012, 0],
        [new THREE.SphereGeometry(0.1, 12, 8), '#e0a23a', 0, 0.03, 0, 0, 0, 0, 1, 0.5, 1],
        [new THREE.CylinderGeometry(0.04, 0.033, 0.1, 12), '#2c5a8c', 0.26, 0.05, 0.05]
      ]),
      new THREE.MeshLambertMaterial({ vertexColors: true })
    );
    this.dish.visible = false;
    this.scene.add(this.dish);
  }
  can(w) {
    const x = w.x,
      z = w.z,
      L = [];
    if (this.eat) return [['house.bite', 'Есть']];
    if (w.sit) return [['up', 'Встать']];
    if (z > 5 && Math.abs(x) < 2) return [['house.out', 'Во двор']];
    if (x > 4.6 && z > 2.6) return [['house.morning', 'Спать до утра'], ['house.evening', 'Спать до вечера']];
    if (x > 2.6 && z < 5 && z > 2.4) L.push(['house.look', 'Переодеться']);
    if (x > 2.4 && z < -4.4) L.push(['house.cook', 'Приготовить еду']);
    if (Math.hypot(x + 4.6, z - 4) < 2) {
      this.near = x < -4.6 ? 0 : 1;
      L.push(['house.sit', 'На диван']);
    }
    if (Math.hypot(x - this.shelf[0], z - this.shelf[1]) < 1.8) L.push(['house.award', 'Мои награды']);
    return L;
  }
  act(k, w) {
    const A = this.app,
      a = k.slice(6);
    if (a === 'out')
      w.fade(() => {
        const [x, z] = Home.at('door');
        w.go('out');
        w.x = x;
        w.z = z;
        w.h = 0;
        w.hy = undefined;
        w.yaw = Math.PI;
      });
    else if (a === 'sit') {
      const s = this.seats[this.near];
      w.down({ x: s[0], y: 0.54, z: s[1], yaw: 0 });
      A.radio.say(['Можно выдохнуть. День закончился', 'Огонь трещит. Хорошо', 'Никто никуда не торопит'][Math.floor(Math.random() * 3)], 3.4, 0, 'Дом');
    } else if (a === 'cook') {
      this.eat = { n: 3 };
      A.sound.burst(1800, 900, 1.6, 0.25);
      w.fade(() => {
        const c = this.chairs[0];
        w.x = c[0];
        w.z = c[1];
        w.down({ x: c[0], y: 0.5, z: c[1], yaw: 1, side: c[2] });
        w.yaw = 0.8;
        this.dish.position.set(c[0] + 0.72, 0.79, c[1]);
        this.dish.scale.setScalar(1);
        this.dish.visible = true;
      });
    } else if (a === 'bite') {
      A.sound.touch(0.3);
      this.dish.scale.setScalar(0.5 + this.eat.n * 0.13);
      if (--this.eat.n <= 0) {
        this.eat = null;
        this.dish.visible = false;
        A.purse.add('meal');
        A.radio.say('Домашнее вкуснее всего', 2.8, 0, 'Ты');
      }
    } else if (a === 'look') {
      if (!A.mall) A.mall = new Mall(A);
      A.mall.page('look');
    } else if (a === 'award') {
      A.pause(true);
      A.act('awards');
    } else
      /* сон меняет время суток и погоду: утром ясно, вечером закат */
      w.fade(() => {
        const T = A.cfg.trouble;
        for (const q in T) if (q !== 'engine') T[q] = false;
        if (a === 'evening') T.dusk = true;
        A.world.look(T);
        A.save();
        w.x = 5.6;
        w.z = 3.4;
        w.yaw = 1.2;
        A.purse.add('sleep');
        A.radio.say(a === 'evening' ? 'Вечер. Самое спокойное время' : 'Доброе утро! За окном ясно', 3.2, 0, 'Дом');
      });
  }
  step(dt) {
    this.T += dt;
    const T = this.T,
      s = this.app.world.sky0 || {};
    this.sky.color.set(s.night ? 0x141c34 : s.dusk ? 0xf0a878 : s.rain || s.storm ? 0x8d9aa6 : 0xbfe0f4);
    this.fire.forEach((m, i) => {
      m.scale.set(1, 0.8 + 0.35 * Math.sin(T * 9 + i * 2) + 0.15 * Math.sin(T * 23 + i), 1);
      m.rotation.z = Math.sin(T * 6 + i * 3) * 0.12;
    });
    this.tv.material.color.setHSL((0.55 + Math.floor(T / 3) * 0.137) % 1, 0.45, 0.4 + 0.1 * Math.sin(T * 5));
  }
}
Home.X = -520;
Home.Z = 2262;
