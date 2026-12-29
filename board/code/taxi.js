/* Board 121.5 — taxi.js: Roads — шоссе через всю долину и тоннели в соседние города. Taxi — телефон, такси, поездка, чаевые.
   Машина едет по точкам пути, поэтому не застревает и не съезжает с дороги */
'use strict';

const Roads = {
  Z: 3060,
  X: 4302.4,
  bore: 760,
  has(s) {
    return Region.has(Region.cur + s);
  },
  /* склон у въезда ровный: горы начинаются за порталом */
  notch(x, z, h) {
    const s = Math.sign(x),
      a = Math.abs(x);
    if (h <= 0 || a > 4330 || !this.has(s)) return h;
    const d = Math.abs(z - this.Z);
    return h * clamp((d - 110) / 300, 0, 1);
  },
  /* клетка горы, вместо которой стоит портал */
  hole(i, j) {
    return j === 124 && ((i === 97 && this.has(1)) || (i === 24 && this.has(-1)));
  },
  text(t, w, h, bg, fg) {
    const c = document.createElement('canvas');
    c.width = 1024;
    c.height = Math.round((1024 * h) / w);
    const x = c.getContext('2d');
    x.fillStyle = bg;
    x.fillRect(0, 0, c.width, c.height);
    x.strokeStyle = fg;
    x.lineWidth = 10;
    x.strokeRect(14, 14, c.width - 28, c.height - 28);
    x.fillStyle = fg;
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    let s = c.height * 0.52;
    x.font = `700 ${s}px "PT Narrow", "PT Sans Narrow", sans-serif`;
    const m = x.measureText(t).width;
    if (m > c.width * 0.88) {
      s *= (c.width * 0.88) / m;
      x.font = `700 ${s}px "PT Narrow", "PT Sans Narrow", sans-serif`;
    }
    x.fillText(t, c.width / 2, c.height / 2 + s * 0.05);
    const T = new THREE.CanvasTexture(c);
    T.colorSpace = THREE.SRGBColorSpace;
    T.anisotropy = 4;
    return T;
  },
  sign(S, t, x, y, z, w, h, r, bg) {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ map: this.text(t, w, h, bg || '#0f5a3c', '#ffffff') })
    );
    m.position.set(x, y, z);
    m.rotation.y = r;
    m.renderOrder = 10;
    S.add(m);
    return m;
  },
  /* съезды с шоссе прямо в город: x и край города */
  ramps() {
    const [A, B] = this.T;
    return [2, 6, 10, 14, 18]
      .map((i) => [A.x0 + i * A.bx, A.z0])
      .concat([
        [B.x0 + 21 * B.bx, B.z0],
        [B.x0 + 10 * B.bx, B.z0]
      ])
      /* съезд нужен там, где за ним есть кварталы */
      .filter(([x]) => {
        const T = x > 0 ? A : B,
          i = Math.round((x - T.x0) / T.bx);
        return !T.has || T.has(i, 0) || T.has(i - 1, 0);
      });
  },
  /* полотно, разметка, деревья, цветы, фонари, арки с названиями городов, ветряки */
  lay(w) {
    this.T = w.towns;
    const K = Kit,
      S = w.scene,
      Z = this.Z,
      W = '#f4f4ee',
      E = this.X,
      x0 = this.has(-1) ? -E - 40 : -3960,
      x1 = this.has(1) ? E + 40 : 3960,
      L = x1 - x0,
      M = (x0 + x1) / 2,
      lamps = (this.lamps = []),
      posts = [],
      road = '#565b60';
    let sd = 515;
    const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647,
      village = (x) => x > 236 && x < 524,
      cross = (x) =>
        Math.abs(x - 770) < 30 ||
        Math.abs(x + 780) < 26 ||
        village(x) ||
        Math.abs(x + 820) < 30 ||
        this.ramps().some((q) => Math.abs(q[0] - x) < 24);
    Ways.hz(Z, x0, x1, 9, 2);
    const C = ['#a8485a', '#c79a3c', '#96609a', '#bd6e3c', '#cfcbd6'];
    for (let x = x0 + 60, i = 0; x < x1 - 40; x += 28, i++) {
      if (cross(x)) continue;
      for (const s of [-1, 1]) {
        K.land(x, Z + s * 12.9, 28, 3.6, '#4d7f38', 2.6);
        K.land(x, Z + s * 12, 25, 0.8, C[(i >> 2) % 5], 2.7);
        K.land(x, Z + s * 13.4, 25, 0.6, C[((i >> 2) + 2) % 5], 2.7);
        const k = (i + (s > 0 ? 1 : 0)) % 4;
        if (Math.abs(x) > 60)
          Grove.add(
            ['oak2', 'birch', 'oak3', 'fir1'][k],
            x + s * 5,
            Z + s * 18.5,
            (k === 3 ? 0.72 : 0.85) + R() * 0.2
          );
        if (i % 2) Grove.add('bush', x - 8, Z + s * 15.4, 0.8 + R() * 0.3);
      }
      if (i % 2 === 0) {
        const s = i % 4 ? 1 : -1;
        posts.push([x, 0, Z + s * 10.2, s > 0 ? Math.PI / 2 : -Math.PI / 2]);
        lamps.push([x, Z + s * 8.6]);
      }
    }
    S.add(K.put(K.geo.lamp, posts));
    /* арки перед городом и у моря цветов */
    const gate = (x, dir, a, b) => {
      for (const s of [-1, 1]) {
        K.box(x, 0, Z + s * 11.4, 1.6, 11, 1.6, '#eef1f2', 9, 0, 1);
        K.box(x, 0, Z + s * 11.4, 2.4, 1.2, 2.4, '#8b7f70', 9, 0, 1);
      }
      K.box(x, 9.4, Z, 1.2, 1.6, 24.4, '#eef1f2', 9, 0, 1);
      K.box(x, 11, Z, 0.7, 0.5, 25.4, '#d2a94c', 9, 0, 1);
      this.sign(S, a, x - 0.72, 7.6, Z + 4.7, 8.4, 2.8, -Math.PI / 2);
      this.sign(S, b, x + 0.72, 7.6, Z - 4.7, 8.4, 2.8, Math.PI / 2);
      K.box(x, 6.0, Z + 4.7, 1.2, 3.4, 9, '#59636b', 9, 0, 1);
      K.box(x, 6.0, Z - 4.7, 1.2, 3.4, 9, '#59636b', 9, 0, 1);
    };
    const n = (s) => (this.has(s) ? REGIONS[Region.cur + s].a : Sea.on ? 'Море' : 'Горы'),
      me = REGIONS[Region.cur].a;
    gate(1010, 1, n(1), me);
    gate(-1080, -1, me, n(-1));
    if (this.has(1)) gate(3500, 1, 'Тоннель', me);
    if (this.has(-1)) gate(-3500, 1, me, 'Тоннель');
    /* заправка, кафе у дороги, ветряки в зелёной полосе */
    K.land(1180, Z + 50, 76, 46, '#6d7378', 2.6);
    Bld.add('gas', 1180, Z + 50, 0, '#f2efe8', 1.7);
    Ways.v(1130, Z, Z + 34, 4.5, 3);
    Ways.v(1230, Z, Z + 34, 4.5, 3);
    K.land(-1300, Z + 52, 64, 44, '#a9a698', 2.6);
    Bld.add('club', -1300, Z + 52, 0, '#ecd9b4', 1.1);
    for (let i = 0; i < 4; i++)
      K.roof(-1326 + i * 9, 2.4, Z + 33, 4, 1.3, 4, ['#c4342c', '#f0e6d2', '#2f6a8c', '#e0a21a'][i]);
    const T = w.towns[0],
      B = new THREE.BoxGeometry(1, 1, 1),
      H = new THREE.CylinderGeometry(0.5, 0.9, 1, 10);
    for (const x of [1700, 2150, 2600, 3050, -1800, -2250, -2700, -3150]) {
      const P = [[new THREE.SphereGeometry(1.5, 10, 8), '#dfe5e8', 0, 0, 0, 1, 1, 1]];
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * 6.283;
        P.push([B, '#f6f8f8', Math.cos(a) * 11, Math.sin(a) * 11, 0, 21, 1.5, 0.35, 0, 0, a]);
      }
      T.turn(P, x, 46, Z + 60 + (x % 100 ? 6 : 0), Math.PI / 2, 'z', 0.7 + (x % 7) * 0.03);
      const m = new THREE.Mesh(K.merge([[H, '#f2f4f4', 0, 23, 0, 2.2, 46, 2.2]]), K.mat());
      m.position.set(x - 2.2, 0, Z + 60 + (x % 100 ? 6 : 0));
      m.renderOrder = 10;
      S.add(m);
    }
    /* подъезды: к южному аэропорту, к озеру, в западный город */
    Ways.hz(9190, 562, 770, 7, 3);
    Ways.v(562, 9190, 9610, 7, 3);
    for (const [x, z] of this.ramps()) Ways.v(x, z, Z, 7, 3);
    Ways.hz(5250, 172, 770, 5, 3);
    Ways.hz(1500, w.towns[1].x0 + w.towns[1].nx * w.towns[1].bx, 770, 5.5, 3);
    for (let z = 9240; z < 9600; z += 30) Grove.add('oak3', 573, z, 0.7);
    for (const s of [-1, 1]) if (this.has(s)) this.portal(S, s);
  },
  /* портал в горе и тоннель за ним */
  portal(S, s) {
    const X = this.X,
      i = s > 0 ? 98 : 24,
      h = (j) => Math.max(20, Alps.H[j * Alps.NX + i] + 0.5),
      b0 = h(124),
      b1 = h(125),
      D = 119.6,
      P = [],
      C = [],
      tri = (a, b, c, k) => {
        const q = new THREE.Color(k);
        for (const v of s > 0 ? [a, b, c] : [a, c, b]) {
          P.push(s * v[0], v[1], v[2]);
          C.push(q.r, q.g, q.b);
        }
      },
      quad = (a, b, c, d, k) => {
        tri(a, b, c, k);
        tri(a, c, d, k);
      },
      y = 19,
      sandy = REGIONS[Region.cur].land === 'sand',
      G = sandy ? '#c79a5b' : REGIONS[Region.cur].snow ? '#dfe7ee' : REGIONS[Region.cur].gold ? '#a8803a' : '#5f8a45',
      A = '#b9bcb6',
      z0 = 3000,
      z1 = 3100,
      zc = this.Z,
      r = 11.4;
    /* крыша насыпи и её бока */
    {
      const N = 8,
        V = (i, j) => {
          const u = i / N,
            v = j / N,
            e = i === 0 || i === N || j === 0 || j === N ? 0 : 1,
            r = Kit.hash(i * 7 + 3, j * 5 + 1);
          return [
            X + D * u,
            y + (b0 + (b1 - b0) * v - y) * u + e * (r * 5 + Math.sin(u * 3.14) * 5),
            z0 + (z1 - z0) * v
          ];
        },
        q = new THREE.Color();
      for (let i = 0; i < N; i++)
        for (let j = 0; j < N; j++) {
          const t = (k) =>
              '#' +
              q
                .set(G)
                .multiplyScalar(0.62 + Kit.hash(i * 3 + k, j * 11 + 5) * 0.4)
                .getHexString(),
            a = V(i, j),
            b = V(i, j + 1),
            c = V(i + 1, j + 1),
            d = V(i + 1, j);
          tri(a, b, c, t(1));
          tri(a, c, d, t(4));
          if (!sandy && i && j && Kit.hash(i + 9, j * 3) > 0.35)
            Grove.add(
              ['fir1', 'fir2', 'oak3'][(i + j) % 3],
              s * a[0],
              a[2],
              0.7 + Kit.hash(j, i) * 0.4,
              a[1] - 0.4
            );
        }
    }
    quad([X, 0, z0], [X, y, z0], [X + D, b0, z0], [X + D, 0, z0], '#8a8d86');
    quad([X, y, z1], [X, 0, z1], [X + D, 0, z1], [X + D, b1, z1], '#8a8d86');
    /* стена с круглым проёмом */
    const n = 18,
      arc = Array.from({ length: n + 1 }, (_, k) => {
        const a = (Math.PI * k) / n;
        return [X, Math.sin(a) * r, zc - Math.cos(a) * r];
      });
    quad([X, 0, z0], [X, 0, zc - r], [X, y, zc - r], [X, y, z0], A);
    quad([X, 0, zc + r], [X, 0, z1], [X, y, z1], [X, y, zc + r], A);
    for (let k = 0; k < n; k++) {
      const a = arc[k],
        b = arc[k + 1];
      quad(a, b, [X, y, b[2]], [X, y, a[2]], A);
    }
    /* кайма вокруг проёма выступает вперёд */
    for (let k = 0; k < n; k++) {
      const a = arc[k],
        b = arc[k + 1],
        o = (q, e) => {
          const u = Math.hypot(q[1], q[2] - zc);
          return [X - 1.1, q[1] * (1 + e / u), zc + (q[2] - zc) * (1 + e / u)];
        },
        a1 = o(a, 0),
        b1q = o(b, 0),
        a2 = o(a, 1.7),
        b2 = o(b, 1.7);
      quad(a1, b1q, b2, a2, '#d2a94c');
      quad(a2, b2, [X, b2[1], b2[2]], [X, a2[1], a2[2]], '#a88636');
      quad(b1q, a1, [X, a1[1], a1[2]], [X, b1q[1], b1q[2]], '#8d8f8a');
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
    g.computeVertexNormals();
    const m = new THREE.Mesh(
      g,
      this.stone ||
        (this.stone = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }))
    );
    m.renderOrder = 10;
    S.add(m);
    /* труба: стены, свод, лампы. Свет в ней свой, день и ночь одинаковый */
    const Q = [],
      U = [],
      L = this.bore,
      put = (a, b, c, d, k) => {
        const q = new THREE.Color(k);
        for (const v of [a, b, c, a, c, d]) {
          Q.push(s * v[0], v[1], v[2]);
          U.push(q.r, q.g, q.b);
        }
      },
      seg = 38,
      dx = L / seg;
    for (let j = 0; j < seg; j++) {
      const a = X + j * dx,
        b = a + dx;
      for (let k = 0; k < n; k++) {
        const p = arc[k],
          q = arc[k + 1],
          low = k < 3 || k > n - 4,
          c = low ? (j % 2 ? '#7d868a' : '#858e92') : k < 6 || k > n - 7 ? '#5c6468' : '#474e52';
        put([a, p[1], p[2]], [b, p[1], p[2]], [b, q[1], q[2]], [a, q[1], q[2]], c);
      }
      put(
        [a, 0.03, zc - r],
        [a, 0.03, zc + r],
        [b, 0.03, zc + r],
        [b, 0.03, zc - r],
        j % 2 ? '#3a3f43' : '#3d4246'
      );
      for (const w of [-1, 1]) {
        put(
          [a + 3, 8.9, zc + w * 6.6],
          [a + 11, 8.9, zc + w * 6.6],
          [a + 11, 8.6, zc + w * 7.2],
          [a + 3, 8.6, zc + w * 7.2],
          '#fff0c4'
        );
        put(
          [a + 3, 0.06, zc + w * 4.4 - 0.18],
          [a + 3, 0.06, zc + w * 4.4 + 0.18],
          [a + 12, 0.06, zc + w * 4.4 + 0.18],
          [a + 12, 0.06, zc + w * 4.4 - 0.18],
          '#e8e8e2'
        );
        put(
          [a, 0.06, zc + w * 0.35 - 0.14],
          [a, 0.06, zc + w * 0.35 + 0.14],
          [b, 0.06, zc + w * 0.35 + 0.14],
          [b, 0.06, zc + w * 0.35 - 0.14],
          '#d9a81f'
        );
      }
    }
    put([X + L, 0, zc - r], [X + L, 0, zc + r], [X + L, r, zc + r], [X + L, r, zc - r], '#0a0c0d');
    const t = new THREE.BufferGeometry();
    t.setAttribute('position', new THREE.Float32BufferAttribute(Q, 3));
    t.setAttribute('color', new THREE.Float32BufferAttribute(U, 3));
    const u = new THREE.Mesh(
      t,
      this.pipe ||
        (this.pipe = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, fog: false }))
    );
    u.renderOrder = 10;
    S.add(u);
    this.sign(
      S,
      'Тоннель. ' + REGIONS[Region.cur + s].a,
      s * (X - 0.6),
      15.6,
      zc,
      24,
      3.6,
      s > 0 ? -Math.PI / 2 : Math.PI / 2,
      '#17406b'
    );
  }
};

/* виды такси: название, кузов, цвет, быстрота, обивка */
const CABS = {
  eco: ['Эконом', 'hatch', '#f2c12e', 25, '#4a5058'],
  taxi: ['Комфорт', 'taxi', '#e2a41c', 27, '#3b3f45'],
  suv: ['Внедорожник', 'jeep', '#2f7d5b', 27, '#5a4634'],
  biz: ['Бизнес', 'lux', '#16191d', 30, '#7a1f22'],
  fast: ['Спорт', 'sport', '#d8281f', 36, '#17191c'],
  bus: ['', '', '#ffffff', 20, '']
};
/* места: имя, что искать в городе */
const TRIPS = [
  ['stadium', 'Стадион, матч'],
  ['circus', 'Цирк'],
  ['zoo', 'Зоопарк'],
  ['theatre', 'Театр'],
  ['castle', 'Старая крепость'],
  ['planet', 'Планетарий'],
  ['park', 'Парк'],
  ['lux', 'Премиум Сити'],
  ['lake', 'Озеро, пляж']
];
const SEATS = [
  ['Спереди', 0.4, -0.12],
  ['Слева сзади', -0.4, 0.92],
  ['Посередине', 0, 0.96],
  ['Справа сзади', 0.4, 0.92]
];

class Taxi {
  constructor(app) {
    this.app = app;
    this.mode = '';
    this.kind = 'taxi';
    this.seat = 1;
    this.o = new THREE.Object3D();
    this.o.rotation.order = 'YXZ';
  }
  get w() {
    return this.app.walk;
  }
  /* ---------- телефон ---------- */
  open(tab) {
    const A = this.app,
      w = this.w;
    if (!w.on || w.ride || this.mode === 'ride' || w.auto || w.busy) return;
    if (w.place !== 'out') {
      A.radio.say('Выйди на улицу, такси сюда не заедет', 2.6, 1, 'Телефон');
      return;
    }
    A.input.stop();
    w.tel = 99;
    if (tab) this.tab = tab;
    const T = this.tab || (this.tab = 'air'),
      here = this.here(),
      e = $('#end');
    e.className = 'card wide prize phone';
    e.hidden = false;
    const cars = Object.keys(CABS)
        .filter((k) => k !== 'bus')
        .map(
          (k) => `<button data-do="cab:kind.${k}" aria-pressed="${k === this.kind}">${CABS[k][0]}</button>`
        )
        .join(''),
      go = (id, n, s) =>
        `<li><div><b>${n}</b><span>${s}</span></div><button data-do="cab:call.${id}">Поехали</button></li>`;
    let L = '';
    if (T === 'air')
      REGIONS.forEach((r, i) =>
        [0, 1].forEach((s) => {
          if (here === i + '.' + s) return;
          L += go(
            i + '.' + s,
            s ? r.a + ', Южный аэропорт' : r.a,
            i === Region.cur ? 'Этот город' : Math.abs(i - Region.cur) > 1 ? 'Через тоннели' : 'Через тоннель'
          );
        })
      );
    else
      TRIPS.forEach(([k, n]) => {
        if (here !== 'p.' + k && this.find(k)) L += go('p.' + k, n, REGIONS[Region.cur].a);
      });
    e.innerHTML = `<header><h2>Такси</h2><p class="rank"><span>Поездка бесплатная</span></p><div class="tabs two"><button data-do="cab:tab.air" aria-pressed="${T === 'air'}">Аэропорты</button><button data-do="cab:tab.place" aria-pressed="${T === 'place'}">Места</button></div></header><div class="tabs cabs">${cars}</div><ul class="list">${L}</ul><button class="go" data-do="cab:shut">Закрыть</button>`;
  }
  shut() {
    $('#end').hidden = true;
    this.w.tel = 0;
    this.app.input.start(this.app.input.th);
  }
  /* где герой: аэропорт или место */
  here() {
    const w = this.w;
    if (Math.hypot(w.x - 590, (w.z + 1200) * 0.6) < 230) return Region.cur + '.0';
    if (Math.hypot(w.x - 562, w.z - 9600) < 190) return Region.cur + '.1';
    const [u, v] = Bend.back(w.x, w.z);
    for (const [k] of TRIPS) {
      const g = this.find(k);
      if (g && Math.abs(g[0] - u) < g[2] / 2 + 20 && Math.abs(g[1] - v) < g[3] / 2 + 20) return 'p.' + k;
    }
    return 'm.' + Math.round(w.x) + '_' + Math.round(w.z);
  }
  act(v) {
    const [a, ...r] = v.split('.'),
      b = r.join('.');
    if (a === 'kind') {
      this.kind = b;
      this.open();
    } else if (a === 'tab') this.open(b);
    else if (a === 'shut') this.shut();
    else if (a === 'call') this.call(b);
    else if (a === 'seat') this.board(Number(b));
    else if (a === 'tip') this.tip(Number(b));
    else if (a === 'next') {
      this.seat = (this.seat + 1) % (this.bus ? Bus.seats.length : 4);
      this.w.yaw2 = 0;
    } else if (a === 'view') {
      this.inn = !this.inn;
      this.keys = '';
      this.look();
    } else if (a === 'fast') {
      this.quick = !this.quick;
      this.keys = '';
    } else if (a === 'skip') this.skip();
    else if (a === 'here') this.here2();
  }
  /* ---------- вызов ---------- */
  mesh() {
    const [, k, c] = CABS[this.kind],
      S = this.app.world.scene,
      m = new THREE.InstancedMesh(this.bus ? Kit.geo.coach : Forge.model(k), Forge.gloss(), 1);
    m.whole = true;
    m.frustumCulled = false;
    m.renderOrder = 11;
    m.setColorAt(0, new THREE.Color(k === 'taxi' ? '#e2a41c' : c));
    m.add(Paint.cast({ geometry: m.geometry }, true));
    const b = new THREE.Mesh(
      new THREE.BoxGeometry(0.62, 0.17, 0.26),
      new THREE.MeshBasicMaterial({ color: 0xffd34d })
    );
    this.plate = b;
    b.renderOrder = 11;
    b.visible = !this.bus;
    m.add(b);
    this.box = new THREE.Box3().setFromBufferAttribute(m.geometry.attributes.position).max.y;
    b.matrixAutoUpdate = false;
    S.add(m);
    this.app.world.made.push(m);
    return m;
  }
  drop() {
    if (this.car) {
      this.app.world.scene.remove(this.car);
      this.app.world.made = this.app.world.made.filter((q) => q !== this.car);
      this.car = null;
    }
  }
  call(id) {
    const A = this.app,
      w = this.w;
    this.shut();
    if ((w.h || 0) > 6) {
      A.radio.say('Сюда такси не доедет. Спустись к дороге или возьми вертолёт', 3.4, 1, 'Такси');
      return;
    }
    this.to = id;
    /* картинка водителя грузится заранее, чтобы он был на месте */ PeopleBox.mat('drv');
    w.tel = 3.2;
    this.drop();
    this.mode = 'come';
    this.t = 0;
    A.sound.beep(440, 0.4, 0.05, 0.2);
    A.sound.beep(440, 0.4, 0.05, 0.9);
    A.radio.say('Такси уже едет. Жди здесь', 3, 0, 'Телефон');
    A.purse.add('taxi');
    /* откуда подъехать: самое длинное свободное направление */
    let best = null,
      bl = 0;
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * 6.283,
        s = Math.sin(a),
        c = Math.cos(a);
      let l = 0;
      while (
        l < 62 &&
        Kit.at(w.x + s * (l + 5), w.z + c * (l + 5), 2) <= 1 &&
        Kit.at(w.x + s * (l + 5) + c * 1.6, w.z + c * (l + 5) - s * 1.6, 2) <= 1
      )
        l += 3;
      if (l > bl + 0.1) {
        bl = l;
        best = a;
      }
    }
    this.dir = best || 0;
    this.len = Math.max(7, bl);
    this.at = { x: w.x, z: w.z };
  }
  /* ---------- кадр, пока герой ходит ---------- */
  walkStep(dt) {
    if (!this.mode || this.mode === 'ride') return;
    const w = this.w;
    this.t += dt;
    if (this.mode === 'come') {
      if (this.t < 3.6) return;
      if (!this.car) {
        this.car = this.mesh();
        this.app.sound.beep(392, 0.16, 0.08);
      }
      const u = clamp((this.t - 3.6) / 5.5, 0, 1),
        e = 1 - (1 - u) * (1 - u),
        l = mix(this.len, 3.4, e),
        s = Math.sin(this.dir),
        c = Math.cos(this.dir);
      const [px, pz] = Bend.back(this.at.x + s * l + c * 1.4, this.at.z + c * l - s * 1.4);
      this.pos(px, pz, this.dir - Bend.turn(px, pz), 0, (1 - u) * 0.02);
      if (u >= 1) {
        this.mode = 'wait';
        this.app.sound.beep(392, 0.2, 0.1);
        this.app.sound.beep(392, 0.2, 0.1, 0.3);
        this.app.radio.say('Такси приехало. Садись', 2.6, 0, 'Водитель');
      }
    }
  }
  /* x, z, r — на чертеже города; wx, wz, wr — настоящее место машины в мире */
  pos(x, z, r, lean, dive) {
    const o = this.o;
    this.x = x;
    this.z = z;
    this.r = r;
    [this.wx, this.wz] = Bend.at(x, z);
    const [ux, uz] = Bend.way(x, z, -Math.sin(r), -Math.cos(r));
    this.wr = Math.atan2(-ux, -uz);
    o.position.set(this.wx, 0, this.wz);
    o.rotation.set(dive || 0, this.wr, lean || 0);
    o.updateMatrix();
    this.car.setMatrixAt(0, o.matrix);
    this.car.instanceMatrix.needsUpdate = true;
    this.plate.matrix.copy(o.matrix).multiply(new THREE.Matrix4().makeTranslation(0, this.box + 0.07, 0.1));
    this.plate.matrixWorldNeedsUpdate = true;
  }
  near() {
    return this.mode === 'wait' && Math.hypot(this.wx - this.w.x, this.wz - this.w.z) < 6;
  }
  /* выбор сиденья */
  choose() {
    const e = $('#end');
    this.app.input.stop();
    e.className = 'card';
    e.hidden = false;
    e.innerHTML = `<h2>Где сядешь?</h2><div class="row seats">${SEATS.map(([n], i) => `<button data-do="cab:seat.${i}">${n}</button>`).join('')}</div>`;
  }
  /* ---------- поездка ---------- */
  board(i) {
    const A = this.app,
      w = this.w;
    $('#end').hidden = true;
    this.seat = i;
    A.input.start(A.input.th);
    w.fade(() => {
      if (!this.car) return;
      const a = this.here();
      this.mode = 'ride';
      this.x = this.z = undefined;
      this.gear = 1;
      this.shift = 0;
      this.R = this.to[0] === 'p' || this.to[0] === 'm' ? Region.cur : Number(this.to.split('.')[0]);
      w.man.visible = false;
      w.yaw2 = 0;
      w.pitch = 0;
      this.inn = true;
      this.quick = false;
      this.v = 0;
      this.keys = '';
      this.path(this.route(a));
      for (const t of w.tips) t.visible = false;
      w.stairs.visible = false;
      $('#hud').classList.add('drive', 'cab');
      this.look();
      A.sound.touch(0.6);
      A.radio.say('Пристегнись. Едем!', 2.4, 0, 'Водитель');
    });
  }
  /* снаружи или из салона */
  look() {
    const V = this.app.view,
      w = this.w;
    if (this.bus) this.inside = Bus.room(this.app);
    else if (this.inn) {
      this.inside = this.salon || (this.salon = new Salon());
      this.inside.paint(CABS[this.kind][4]);
    }
    V.ext = !this.inn;
    V.film = this.inn ? null : w.film;
    V.walkP = w.far;
    w.yaw = this.r || 0;
  }
  /* сеть всех дорог долины: перекрёстки и расстояния между ними. Собираем один раз на город */
  net() {
    if (this.web && this.web.r === Region.cur) return this.web;
    const W = (this.web = { r: Region.cur, N: new Map(), X: [], Z: [], E: [], slow: new Set() }),
      node = (x, z) => {
        const k = Math.round(x) + '_' + Math.round(z);
        let i = W.N.get(k);
        if (i === undefined) {
          W.N.set(k, (i = W.X.length));
          W.X.push(x);
          W.Z.push(z);
          W.E.push([]);
        }
        return i;
      },
      join = (a, b) => {
        if (a === b || W.E[a].includes(b)) return;
        W.E[a].push(b);
        W.E[b].push(a);
      },
      H = [],
      V = [];
    this.node = node;
    this.join = join;
    const Z = Roads.Z,
      F = Roads.X + Roads.bore - 60,
      T = this.app.world.towns; /* большие дороги: горизонтальные z, x от и до; вертикальные x, z от и до */
    H.push(
      [Z, Roads.has(-1) ? -F : -3860, Roads.has(1) ? F : 3860],
      [7900, -780, 770],
      [3600, -780, 770],
      [1500, T[1].x0 + T[1].nx * T[1].bx, 770],
      [-1200, 590, 770],
      [9190, 562, 770],
      [5250, 190, 770]
    );
    V.push([770, -5200, 9190], [-780, 3060, 7900], [562, 9190, 9600]);
    for (const [x, z0] of Roads.ramps()) V.push([x, z0, Z]);
    for (let j = 3; j <= T[0].nz; j += 6) H.push([T[0].z0 - j * T[0].bz, 770, T[0].x0]);
    const P = new Map(),
      put = (k, t, i) => {
        if (!P.has(k)) P.set(k, []);
        P.get(k).push([t, i]);
      };
    H.forEach(([z, a, b], h) => {
      put('h' + h, a, node(a, z));
      put('h' + h, b, node(b, z));
      V.forEach(([x, c, d], v) => {
        if (x >= a - 0.5 && x <= b + 0.5 && z >= c - 0.5 && z <= d + 0.5) {
          const i = node(x, z);
          put('h' + h, x, i);
          put('v' + v, z, i);
        }
      });
    });
    V.forEach(([x, c, d], v) => {
      put('v' + v, c, node(x, c));
      put('v' + v, d, node(x, d));
    }); /* дорога входит в город: конец съезда уже стоит на перекрёстке улиц, а дорога z = 1500 упирается в середину улицы */
    for (const L of P.values()) {
      L.sort((a, b) => a[0] - b[0]);
      for (let i = 1; i < L.length; i++) join(L[i - 1][1], L[i][1]);
    }
    for (const t of [T[0], T[1]])
      for (let i = 0; i <= t.nx; i++)
        for (let j = 0; j <= t.nz; j++) {
          const x = t.x0 + i * t.bx,
            z = t.z0 - j * t.bz;
          if (i < t.nx && this.edge(t, i, j, i + 1, j)) {
            join(node(x, z), node(x + t.bx, z));
            if (j % 6 !== 3) W.slow.add('h' + Math.round(z));
          }
          if (j < t.nz && this.edge(t, i, j, i, j + 1)) {
            join(node(x, z), node(x, z - t.bz));
            if (i % 4 !== 2) W.slow.add('v' + Math.round(x));
          }
        }
    {
      const t = T[1],
        x = t.x0 + t.nx * t.bx,
        j = Math.floor((t.z0 - 1500) / t.bz),
        m = node(x, 1500);
      join(m, node(x, t.z0 - j * t.bz));
      join(m, node(x, t.z0 - (j + 1) * t.bz));
    }
    return W;
  }
  /* откуда можно тронуться: аэропорт, тоннель, озеро или середина любой стороны места */
  gates(k) {
    this.net();
    const F = Roads.X + Roads.bore - 60,
      n = this.node;
    if (k[0] === 'x') return [n(k === 'x1' ? F : -F, Roads.Z)];
    if (/\.0$/.test(k)) return [n(590, -1200)];
    if (/\.1$/.test(k)) return [n(562, 9600)];
    if (k === 'p.lake') return [n(190, 5250)];
    if (k[0] === 'm') {
      /* любое место: ближайшая точка на дороге */ const W = this.web,
        [gx, gz] = this.goal(k);
      let b = 1e9,
        at = null;
      for (let i = 0; i < W.X.length; i++)
        for (const j of W.E[i])
          if (j > i) {
            const x = clamp(gx, Math.min(W.X[i], W.X[j]), Math.max(W.X[i], W.X[j])),
              z = clamp(gz, Math.min(W.Z[i], W.Z[j]), Math.max(W.Z[i], W.Z[j])),
              d = Math.abs(x - gx) + Math.abs(z - gz);
            if (d < b) {
              b = d;
              at = [x, z, i, j];
            }
          }
      const m = n(at[0], at[1]);
      if (m !== at[2]) this.join(m, at[2]);
      if (m !== at[3]) this.join(m, at[3]);
      return [m];
    }
    const [, , , , t, a, b, c, d] = this.goal(k),
      T = this.app.world.towns[t],
      X = (i) => T.x0 + i * T.bx,
      Y = (j) => T.z0 - j * T.bz,
      O = [];
    const side = (x, z, i0, j0, i1, j1) => {
      if (i0 < 0 || j0 < 0 || i1 > T.nx || j1 > T.nz || !this.edge(T, i0, j0, i1, j1)) return;
      const m = n(x, z),
        p = n(X(i0), Y(j0)),
        q = n(X(i1), Y(j1));
      if (m !== p) this.join(m, p);
      if (m !== q) this.join(m, q);
      O.push(m);
    };
    const jm = b + Math.floor((d - 0.01) / 2),
      im = a + Math.floor((c - 0.01) / 2);
    for (const i of [a, a + c]) side(X(i), Y(jm + 0.5), i, jm, i, jm + 1);
    for (const j of [b, b + d]) side(X(im + 0.5), Y(j), im, j, im + 1, j);
    return O;
  }
  /* самый короткий путь: перебираем перекрёстки от ближних к дальним. Каждый поворот стоит как 25 метров, чтобы не петлять; из двух равных путей берём тот, где улица шире */
  short(from, to) {
    const A = this.gates(from),
      B = new Set(this.gates(to)),
      W = this.net(),
      n = W.X.length,
      D = new Map(),
      Q = [],
      push = (c, i, d, up) => {
        const k = i * 3 + d;
        if (D.has(k) && D.get(k)[0] <= c) return;
        D.set(k, [c, up]);
        Q.push([c, k]);
        let q = Q.length - 1;
        while (q > 0) {
          const p = (q - 1) >> 1;
          if (Q[p][0] <= Q[q][0]) break;
          [Q[p], Q[q]] = [Q[q], Q[p]];
          q = p;
        }
      },
      pop = () => {
        const r = Q[0],
          l = Q.pop();
        if (Q.length) {
          Q[0] = l;
          let q = 0;
          for (;;) {
            let m = q;
            for (const s of [2 * q + 1, 2 * q + 2]) if (s < Q.length && Q[s][0] < Q[m][0]) m = s;
            if (m === q) break;
            [Q[m], Q[q]] = [Q[q], Q[m]];
            q = m;
          }
        }
        return r;
      };
    for (const a of A) push(0, a, 2, -1);
    let end = -1;
    while (Q.length) {
      const [c, k] = pop();
      if (D.get(k)[0] < c) continue;
      const i = Math.floor(k / 3),
        d = k % 3;
      if (B.has(i)) {
        end = k;
        break;
      }
      for (const e of W.E[i]) {
        const u = Math.abs(W.X[e] - W.X[i]) > Math.abs(W.Z[e] - W.Z[i]) ? 0 : 1;
        push(
          c +
            (Math.abs(W.X[e] - W.X[i]) + Math.abs(W.Z[e] - W.Z[i])) *
              (W.slow.has(u ? 'v' + Math.round(W.X[i]) : 'h' + Math.round(W.Z[i])) ? 1.05 : 1) +
            (d !== 2 && d !== u ? 25 : 0),
          e,
          u,
          k
        );
      }
    }
    const P = [];
    for (let k = end; k >= 0; k = D.get(k)[1]) P.unshift([W.X[Math.floor(k / 3)], W.Z[Math.floor(k / 3)]]);
    return P;
  }
  /* путь для карты: точки и длина. Чужой город показываем до тоннеля */
  plan(to) {
    const r = to[0] === 'p' || to[0] === 'm' ? Region.cur : Number(to.split('.')[0]),
      P = this.short(this.here(), r === Region.cur ? to : 'x' + Math.sign(r - Region.cur));
    let l = 0;
    for (let i = 1; i < P.length; i++) l += Math.abs(P[i][0] - P[i - 1][0]) + Math.abs(P[i][1] - P[i - 1][1]);
    return { P: Bend.line(P), l };
  }
  /* лишние точки на прямой убираем, путь сдвигаем на правую полосу */
  route(from) {
    const end = this.R === Region.cur ? this.to : 'x' + Math.sign(this.R - Region.cur),
      P = this.short(from, end);
    for (let i = P.length - 2; i > 0; i--) {
      const a = P[i - 1],
        b = P[i],
        c = P[i + 1];
      if (Math.abs((b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0])) < 1) P.splice(i, 1);
    }
    const D = P.slice(1).map((b, i) => {
      const x = b[0] - P[i][0],
        z = b[1] - P[i][1],
        l = Math.hypot(x, z) || 1;
      return [(-z / l) * 2.5, (x / l) * 2.5];
    });
    return P.map((p, i) => {
      const a = D[i - 1] || D[i],
        b = D[i] || D[i - 1],
        same = a === b || Math.abs(a[0] * b[1] - a[1] * b[0]) < 0.01;
      return same ? [p[0] + a[0], p[1] + a[1]] : [p[0] + a[0] + b[0], p[1] + a[1] + b[1]];
    });
  }
  /* где стоит место: x, z, ширина, длина, город */
  find(k) {
    if (k === 'lake') return [150, 5250, 60, 200, -1];
    const w = this.app.world,
      C = this.spots && this.spots.r === Region.cur ? this.spots : (this.spots = { r: Region.cur });
    if (C[k] !== undefined) return C[k];
    for (const [t, T] of [w.towns[0], w.towns[1]].entries()) {
      if (k === 'lux' && T.lux)
        return (C[k] = [
          T.x0 + (T.lux[0] + 0.5) * T.bx,
          T.z0 - (T.lux[1] + 0.5) * T.bz,
          T.bx,
          T.bz,
          t,
          T.lux[0],
          T.lux[1],
          1,
          1
        ]);
      const s = T.spots.find((q) => q[0] === k);
      if (s)
        return (C[k] = [
          T.x0 + (s[1] + s[3] / 2) * T.bx,
          T.z0 - (s[2] + s[4] / 2) * T.bz,
          s[3] * T.bx,
          s[4] * T.bz,
          t,
          s[1],
          s[2],
          s[3],
          s[4]
        ]);
    }
    return (C[k] = null);
  }
  goal(k) {
    if (k[0] === 'm') {
      const [x, z] = Bend.back(...k.slice(2).split('_').map(Number));
      return [x, z, 24, 24, -1];
    }
    return this.find(k.replace(/^p\./, ''));
  }
  edge(T, i, j, u, v) {
    return !(u === i ? T.shutV.has(i + '_' + Math.min(j, v)) : T.shutH.has(Math.min(i, u) + '_' + j));
  }
  /* ломаную со скруглёнными поворотами режем на мелкие шаги */
  path(P) {
    const Q = P.filter((p, i) => !i || Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]) > 0.5),
      O = [],
      add = (x, z) => {
        const l = O[O.length - 1];
        if (!l || Math.hypot(l[0] - x, l[1] - z) > 0.05) O.push([x, z]);
      };
    add(...Q[0]);
    for (let i = 1; i < Q.length - 1; i++) {
      const a = Q[i - 1],
        b = Q[i],
        c = Q[i + 1],
        l1 = Math.hypot(b[0] - a[0], b[1] - a[1]),
        l2 = Math.hypot(c[0] - b[0], c[1] - b[1]),
        r = Math.min(15, l1 * 0.45, l2 * 0.45),
        p = [b[0] + ((a[0] - b[0]) * r) / l1, b[1] + ((a[1] - b[1]) * r) / l1],
        q = [b[0] + ((c[0] - b[0]) * r) / l2, b[1] + ((c[1] - b[1]) * r) / l2];
      for (let k = 0; k <= 8; k++) {
        const t = k / 8,
          m = 1 - t;
        add(m * m * p[0] + 2 * m * t * b[0] + t * t * q[0], m * m * p[1] + 2 * m * t * b[1] + t * t * q[1]);
      }
    }
    add(...Q[Q.length - 1]);
    /* длинные прямые режем: улицы в мире изогнуты */
    for (let i = O.length - 1; i > 0; i--) {
      const [ax, az] = O[i - 1],
        [bx, bz] = O[i],
        n = Math.floor(Math.hypot(bx - ax, bz - az) / 24);
      for (let k = n; k > 0; k--) {
        const t = k / (n + 1);
        O.splice(i, 0, [mix(ax, bx, t), mix(az, bz, t)]);
      }
    }
    this.P = O;
    this.S = [0];
    for (let i = 1; i < O.length; i++)
      this.S.push(this.S[i - 1] + Math.hypot(O[i][0] - O[i - 1][0], O[i][1] - O[i - 1][1]));
    this.all = this.S[O.length - 1];
    /* тот же путь в мире: его рисует карта */
    this.W = O.map((q) => Bend.at(q[0], q[1]));
    this.s = 0;
    this.i = 0;
    this.lane = this.side = 0;
    this.calm = 3;
    this.late = this.push = this.clear = 0;
    /* повороты: где начинаются и в какую сторону */ this.bends = [];
    for (let i = 1; i < O.length - 1; i++) {
      const a = O[i - 1],
        b = O[i],
        c = O[i + 1],
        w = (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]);
      if (Math.abs(w) < 0.02) continue;
      const l = this.bends[this.bends.length - 1];
      if (l && this.S[i] - l[1] < 25) {
        l[1] = this.S[i];
        continue;
      }
      this.bends.push([this.S[i], this.S[i], Math.sign(w)]);
    }
  }
  spot(s) {
    s = clamp(s, 0, this.all);
    let i = this.i;
    while (i > 0 && this.S[i] > s) i--;
    while (i < this.S.length - 2 && this.S[i + 1] < s) i++;
    const a = this.P[i],
      b = this.P[i + 1] || a,
      k = (s - this.S[i]) / ((this.S[i + 1] || 1) - this.S[i] || 1);
    return [mix(a[0], b[0], k), mix(a[1], b[1], k), i];
  }
  /* курс через s метров: по нему видно, скоро ли поворот */
  head(s) {
    const a = this.spot(s - 1.6),
      b = this.spot(s + 1.6);
    return Math.atan2(a[0] - b[0], a[1] - b[1]);
  }
  /* коробка: скорости 1–5. Пока рука на рычаге, газ отпущен */
  gears(D) {
    const v = this.v,
      U = [0, 5, 10, 16, 22, 99],
      g = this.gear || (this.gear = 1);
    this.shift = Math.max(0, (this.shift || 0) - D);
    if (this.shift) return;
    let n = g;
    if (g < 5 && v > U[g] + 0.8) n = g + 1;
    else if (g > 1 && v < U[g - 1] - 1.6) n = v < 2 ? 1 : g - 1;
    if (n !== g) {
      this.old = g;
      this.gear = n;
      this.shift = 1.1;
    }
  }
  /* поворотники и стоп-сигналы */
  wink(dt) {
    this.wt = (this.wt || 0) + dt;
    const m = this.car;
    if (!m.lit) {
      const g = m.geometry;
      g.computeBoundingBox();
      const b = g.boundingBox,
        L = (m.lit = []),
        mk = (x, y, z, c, w) => {
          const q = new THREE.Mesh(
            new THREE.BoxGeometry(w, 0.075, 0.12),
            new THREE.MeshBasicMaterial({ color: c })
          );
          q.position.set(x, y, z);
          q.renderOrder = 11;
          q.visible = false;
          L.push(q);
          return q;
        },
        o = (this.lamps = new THREE.Group()),
        y = b.min.y + (b.max.y - b.min.y) * 0.5;
      for (const s of [-1, 1])
        for (const e of [-1, 1])
          o.add(mk(s * (b.max.x - 0.42), y, e > 0 ? b.max.z - 0.03 : b.min.z + 0.05, 0xffa01e, 0.2));
      for (const s of [-1, 1]) o.add(mk(s * (b.max.x - 0.66), y, b.max.z - 0.07, 0xff2a1e, 0.3));
      o.matrixAutoUpdate = false;
      m.add(o);
    }
    this.lamps.matrix.copy(this.o.matrix);
    this.lamps.matrixWorldNeedsUpdate = true;
    const on = this.wt % 0.8 < 0.42,
      L = m.lit;
    for (let i = 0; i < 4; i++) L[i].visible = on && this.sign === (i < 2 ? -1 : 1);
    L[4].visible = L[5].visible = !!this.brake || this.v < 0.3;
    if (this.sign && on !== this.tick) this.app.sound.beep(on ? 1500 : 1150, 0.012, 0.018);
    this.tick = on;
  }
  /* машина впереди в полосе со сдвигом side: расстояние и её скорость. back — свободно ли сзади */
  ahead(side, far) {
    const T = this.app.world.cars,
      r = this.head(this.s),
      fx = -Math.sin(r),
      fz = -Math.cos(r),
      [bx, bz] = this.spot(this.s),
      ox = bx + Math.cos(r) * side,
      oz = bz - Math.sin(r) * side;
    let gap = 1e9,
      v = 0,
      back = 1e9,
      bv = 0;
    for (const [q] of T.around || []) {
      if (!q.sim) continue;
      const al = q.ux * fx + q.uz * fz;
      for (const c of q.sim) {
        const x = q.x + q.ux * c.u - ox,
          z = q.z + q.uz * c.u - oz,
          d = x * fx + z * fz;
        if (d > far || d < -45) continue;
        const o = Math.abs(x * fz - z * fx);
        if (al > 0.8 ? o > 1.9 : d > 22 || d < -4 || o > 12) continue;
        if (al <= 0.8) {
          /* поперёк: мешает, только если стоит прямо на нашем пути */ const cx = q.x + q.ux * c.u,
            cz = q.z + q.uz * c.u;
          let k = 0;
          for (let a = 2; a < 21 && !k; a += 1.5) {
            const [X, Z] = this.spot(this.s + a),
              h = this.head(this.s + a),
              mx = X + Math.cos(h) * side - cx,
              mz = Z - Math.sin(h) * side - cz,
              t = clamp(mx * q.ux + mz * q.uz, -2.2, 2.2);
            if (Math.hypot(mx - q.ux * t, mz - q.uz * t) < 1.9) k = a;
          }
          if (!k) continue;
          if (k + 0.5 < gap) {
            gap = k + 0.5;
            v = 0;
          }
          continue;
        }
        if (d > 0) {
          if (d < gap) {
            gap = d;
            v = Math.max(0, c.v * al);
          }
        } else if (-d < back && al > 0.7) {
          back = -d;
          bv = c.v;
        }
      }
    }
    return [gap, v, back, bv];
  }
  /* красный свет: сколько до стоп-линии */
  red() {
    const r = this.head(this.s),
      fx = -Math.sin(r),
      fz = -Math.cos(r),
      z = Math.abs(fz) > 0.95,
      T = this.app.world.cars;
    if (!z && Math.abs(fx) < 0.95) return 1e9;
    let m = 1e9;
    T.X.forEach(([X, Z, a, b], j) => {
      const dx = X - this.x,
        dz = Z - this.z,
        d = dx * fx + dz * fz - (z ? b : a) - 8.6,
        o = Math.abs(dx * fz - dz * fx);
      if (o > 9 || d < -0.8 || d > 130) return;
      const g = T.lamp(j, z ? 'z' : 'x');
      if (g === 'g' || (g === 'y' && this.v * this.v > d * 9) || this.v * this.v > (d + 2) * 17) return;
      m = Math.min(m, d + 1.5);
    });
    return m;
  }
  /* поворот через чужую полосу: ждём, пока там никого */
  cross() {
    if (this.s < this.clear) return 1e9;
    const T = this.app.world.cars,
      r = this.head(this.s),
      fx = -Math.sin(r),
      fz = -Math.cos(r),
      sim = (T.around || []).filter(([q]) => q.sim);
    /* по какой дороге едем: у большой право проехать первым */ let main = 0;
    for (const [q] of sim)
      if (Math.abs((this.x - q.x) * q.uz - (this.z - q.z) * q.ux) < 2.4 && fx * q.ux + fz * q.uz > 0.8)
        main = Math.max(main, q.v);
    this.main = main;
    let a0 = 0,
      last = 0,
      bad = false;
    const met = new Map();
    for (let a = 1; a < 80; a += a < 24 ? 1 : 2) {
      if (a0 && a - last > 13) break;
      if (!a0 && a > 48) break;
      const [px, pz] = this.spot(this.s + a),
        h = this.head(this.s + a),
        hx = -Math.sin(h),
        hz = -Math.cos(h);
      for (const [q] of sim) {
        const x = px - q.x,
          z = pz - q.z,
          u = x * q.ux + z * q.uz,
          o = Math.abs(x * q.uz - z * q.ux);
        if (o > 1.8 || u < 0 || u > q.l) continue;
        const now = Math.abs((this.x - q.x) * q.uz - (this.z - q.z) * q.ux),
          al = fx * q.ux + fz * q.uz,
          to = hx * q.ux + hz * q.uz;
        if ((now < 2.6 && al > 0.7) || to < -0.93 || (Math.abs(to) < 0.2 && main > q.v + 0.5)) continue;
        /* влились в полосу: дальше по ней смотреть незачем */ if (to > 0.7) {
          if (!met.has(q)) met.set(q, a);
          else if (a - met.get(q) > 5) continue;
        }
        if (!a0) a0 = a;
        last = a;
        if (bad) continue;
        const t = a / Math.max(this.v, 6.5),
          wide = this.push > 0 ? 0.6 : 1.8;
        for (const c of q.sim) {
          const d = u - c.u;
          if (d < -5 || c.v < 0.8) {
            if (d < 5.5 && d > -5) bad = true;
            continue;
          }
          const e = d / c.v;
          if (d < 6 ? t < 1.4 : e > t - 1.5 && e < t + wide) {
            bad = true;
            break;
          }
        }
      }
    }
    if (!a0) return 1e9;
    if (a0 < 5) {
      this.clear = this.s + last + 2;
      return 1e9;
    }
    return bad ? a0 : 1e9;
  }
  /* перестроение: обгоняем медленного, перед поворотом встаём в нужную полосу */
  lanes(D, v0) {
    const r = this.r || 0,
      z = Math.abs(Math.cos(r)) > 0.985,
      x = Math.abs(Math.sin(r)) > 0.985,
      wide =
        (z && Math.abs(this.x - 770) < 10) ||
        (x && Math.abs(this.z - Roads.Z) < 10 && Math.abs(this.x) < 5050),
      b = this.bends.find((q) => q[1] > this.s),
      left = b ? b[0] - this.s : 1e9;
    this.calm -= D;
    if (!wide) this.lane = 0;
    else if (left < 150) {
      if (left < 26) {
        if (b[2] < 0 && (left < 7 || this.free(0))) this.lane = 0;
      } else {
        const want = b[2] > 0 ? 1 : 0;
        if (want !== this.lane && this.free(want)) this.lane = want;
      }
    } else if (this.calm < 0 && Math.abs(this.side - this.lane * 3.9) < 0.1) {
      const [g, v] = this.ahead(this.side, 80),
        o = 1 - this.lane,
        n = this.free(o) ? this.ahead(o * 3.9, 110) : null;
      if (
        n &&
        ((g < 14 + this.v * 1.6 && v < v0 - 1.5 && n[0] > g + 14) ||
          (this.lane === 0 && this.calm < -9 && n[0] > 85))
      ) {
        this.lane = o;
        this.calm = 5;
      }
    }
    const go = this.lane * 3.9 - this.side,
      k = clamp(go * 1.6, -1.7, 1.7) * Math.min(1, this.v / 5);
    this.slide = mix(this.slide || 0, k, Math.min(1, D * 3));
    this.side += Math.abs(go) < 0.02 ? go : this.slide * D;
    this.sign = Math.abs(go) > 0.5 ? Math.sign(go) : left < 60 ? b[2] : 0;
  }
  free(l) {
    const [g, v, b, bv] = this.ahead(l * 3.9, 60);
    return g > 9 + Math.max(0, this.v - v) * 1.6 && b > 8 + Math.max(0, bv - this.v) * 2.2;
  }
  step(dt) {
    const A = this.app,
      w = this.w,
      K = CABS[this.kind],
      far = w.far,
      T = A.world.cars;
    T.rate = this.quick ? 4 : 1;
    if (w.busy || this.wait) {
      this.show(dt);
      return;
    }
    const all = dt * (this.quick ? 4 : 1),
      N = Math.max(1, Math.ceil(all / 0.034)),
      D = all / N,
      was = this.r || 0;
    for (let n = 0; n < N; n++) {
      const tail = this.all - this.s,
        bend = (q) => {
          let d = (this.head(this.s + q) - this.head(this.s)) % 6.283;
          if (d > 3.1416) d -= 6.283;
          if (d < -3.1416) d += 6.283;
          return Math.abs(d);
        };
      let max = K[3];
      const f = Math.max(bend(4) * 1.2, bend(12), bend(26), bend(44) * 0.7);
      max *= 1 - clamp(f / 0.5, 0, 1) * 0.74;
      if (Math.abs(this.z - Roads.Z) < 9 && this.x > 210 && this.x < 540) max = Math.min(max, 17);
      if (this.R === Region.cur) max = Math.min(max, 1.2 + Math.sqrt(Math.max(0, tail - 0.5) * 7));
      if (this.x === undefined) [this.x, this.z] = this.spot(this.s);
      this.lanes(D, K[3]);
      let a = 9;
      {
        const [g, v] = this.ahead(this.side, 110);
        a = Math.min(a, Traffic.pull(this.v, K[3], g - 5, v));
        this.lead = g;
      }
      {
        const d = this.red();
        this.halt = d;
        if (d < 200) a = Math.min(a, Traffic.pull(this.v, K[3], d, 0));
      }
      /* уступаем на повороте, но не вечно */ this.push -= D;
      {
        const d = this.cross();
        if (d < 1e8 && this.v * this.v < d * 18) {
          a = Math.min(a, Traffic.pull(this.v, K[3], d - 4, 0));
          if (this.v < 0.6 && this.halt > 100) this.late += D;
          if (this.late > 11) {
            this.late = 0;
            this.push = 8;
          }
        } else if (this.v > 2) this.late = 0;
      }
      const w0 = this.v;
      this.v += clamp(max - this.v, -13 * D, 3.4 * D);
      this.v = Math.max(0, Math.min(this.v, w0 + a * D));
      this.brake = this.v < w0 - 0.8 * D;
      this.s += this.v * D;
      const [bx, bz, i] = this.spot(this.s);
      this.i = i;
      const h = this.head(this.s);
      this.x = bx + Math.cos(h) * this.side;
      this.z = bz - Math.sin(h) * this.side;
      this.r =
        h -
        Math.atan2(this.slide || 0, Math.max(this.v, 4)) *
          (Math.abs(this.lane * 3.9 - this.side) > 0.03 ? 1 : 0);
      this.gears(D);
    }
    const bore = Math.abs(this.x) > 4290,
      r = this.r;
    let dr = (r - was) % 6.283;
    if (dr > 3.1416) dr -= 6.283;
    if (dr < -3.1416) dr += 6.283;
    this.turn = mix(this.turn || 0, clamp(dr / Math.max(all, 0.001), -1.5, 1.5), Math.min(1, dt * 6));
    this.pos(this.x, this.z, r, clamp(-this.turn * 0.03, -0.05, 0.05), this.brake ? 0.012 : 0);
    this.wink(dt);
    w.x = this.wx;
    w.z = this.wz;
    Object.assign(far, {
      x: this.wx,
      z: this.wz,
      v: this.v,
      gnd: true,
      free: true,
      ride: bore ? 0 : 1,
      main: this.main || 0,
      head: -this.wr / RAD
    });
    this.show(dt);
    if (this.s >= this.all - 0.6 && !this.wait) {
      if (this.R !== Region.cur) this.swap(Math.sign(this.R - Region.cur));
      else this.arrive();
    }
    const key = [this.inn, this.quick, this.wait].join();
    if (key !== this.keys) {
      this.keys = key;
      $('#use').innerHTML = this.bus && this.wait ? Bus.menu() :
        `${this.inn ? '<button data-do="cab:next"><b>Пересесть</b></button>' : ''}<button data-do="cab:view"><b>${this.inn ? 'Снаружи' : 'Из салона'}</b></button><button data-do="cab:fast" class="${this.quick ? 'on' : ''}"><b>Быстрее</b></button>${OPEN ? '<button data-do="cab:here"><b>Выйти здесь</b></button>' : ''}<button data-do="cab:skip"><b>Пропустить</b></button>`;
    }
    const kmh = String(Math.round(this.v * 3.6));
    if ($('#speed').textContent !== kmh) $('#speed').textContent = kmh;
  }
  /* камера: с сиденья или сзади машины */
  show(dt) {
    const A = this.app,
      w = this.w,
      far = w.far,
      V = A.view;
    this.tt = (this.tt || 0) + dt;
    if (this.inn) {
      const [, sx, sz] = (this.bus ? Bus.seats : SEATS)[this.seat],
        c = Math.cos(this.wr),
        s = Math.sin(this.wr);
      far.y = this.bus ? -2.85 : -3.74;
      far.x = this.wx + c * sx + s * sz;
      far.z = this.wz - s * sx + c * sz;
      far.pitch = 0;
      far.bank = 0;
      far.shake = 0;
      const P = V.pose;
      P[0] = sx;
      P[1] = 1.24 + Math.sin(this.tt * 11) * 0.002 * Math.min(1, this.v / 9);
      P[2] = sz;
      P[3] = clamp(w.pitch2 || 0, -0.9, 0.7);
      P[4] = w.yaw2 || 0;
      P[5] = 0;
      this.inside.step(dt, this, SEATS[this.seat], A.world.night);
      return;
    }
    far.y = 2;
    if (A.spin && Object.keys(A.spin).length) w.look0 = 1.6;
    else w.look0 = Math.max(0, (w.look0 || 0) - dt);
    if (!w.look0) {
      let d = (this.wr - w.yaw) % 6.283;
      if (d > 3.1416) d -= 6.283;
      if (d < -3.1416) d += 6.283;
      w.yaw += d * Math.min(1, dt * 3);
      w.pitch += (0.14 - w.pitch) * Math.min(1, dt * 1.5);
    }
    const bore = Math.abs(this.x) > 4285,
      D = bore ? 8 : 10.5,
      e = clamp(w.pitch + 0.1, 0.02, bore ? 0.5 : 1.2),
      X = Math.sin(w.yaw) * Math.cos(e),
      Q = Math.cos(w.yaw) * Math.cos(e),
      f = w.film;
    f.p.set(this.wx + X * D, 1.9 + Math.sin(e) * D, this.wz + Q * D);
    f.a.set(this.wx, 1.7, this.wz);
    f.f = 60;
  }
  /* через тоннель в соседний город: пока темно, собираем его */
  async swap(dir) {
    const A = this.app;
    if (this.wait || A.hold || A.passing) return;
    this.wait = true;
    A.passing = true;
    const i = Region.cur + dir,
      e = $('#over'),
      k = (v) => e.style.setProperty('--k', v);
    k(0);
    e.querySelector('b').textContent = REGIONS[i].a;
    e.querySelector('span').textContent = 'Тоннель';
    e.classList.add('on', 'bore');
    await Ready.rest(600);
    A.hold = true;
    try {
      await A.world.move(i, (v) => {
        k(v * 0.7);
        return Ready.rest(40);
      });
      A.wreck.show();
      A.radar.map = null;
      A.radar.draw();
      await Ready.draw(A, A.world.scene, A.view.out, 8, 0, 1, '', (v) => k(0.72 + v * 0.28));
    } catch (err) {
      console.error('тоннель', err);
    }
    this.settle();
    this.car = this.mesh();
    this.x = this.z = undefined;
    this.path(this.route('x' + -dir));
    this.v = 30;
    this.r = this.head(1);
    this.step(0.001);
    A.view.near3 = 1;
    A.hold = false;
    A.last = performance.now();
    e.classList.remove('on');
    setTimeout(() => {
      A.passing = false;
      e.classList.remove('bore');
    }, 900);
    this.wait = false;
    this.keys = '';
  }
  /* свой самолёт ждёт в новом аэропорту на свободной стоянке */
  settle() {
    const A = this.app,
      p = A.p;
    A.orders.stop();
    A.auto2.stop();
    Object.assign(p, {
      x: p.k.old ? 300 : 424,
      z: STANDS[1],
      head: 90,
      y: 0,
      v: 0,
      gnd: true,
      lake: '',
      gear: 1,
      gearOn: true,
      bank: 0,
      pitch: 0,
      gam: 0,
      want: undefined,
      back: false
    });
    A.from = Region.cur;
    A.world.port.takes = A.world.port.takes;
    this.w.man.visible = false;
    A.ways();
  }
  /* «Остановите здесь»: выйти можно в любом месте дороги */
  here2() {
    if (this.wait || this.bus || this.mode !== 'ride') return;
    if (Alps.at(this.wx, this.wz) > 5) {
      this.app.radio.say('В тоннеле останавливаться нельзя', 2.4, 1, 'Водитель');
      return;
    }
    this.to = 'm.' + Math.round(this.wx) + '_' + Math.round(this.wz);
    this.R = Region.cur;
    this.arrive();
  }
  skip() {
    const w = this.w;
    if (this.wait) return;
    if (this.R !== Region.cur) {
      this.s = this.all;
      return;
    }
    w.fade(() => {
      this.s = Math.max(this.s, this.all - 55);
      this.v = 14;
    });
  }
  arrive() {
    if (this.bus) {
      Bus.stop(this);
      return;
    }
    const A = this.app;
    this.wait = true;
    this.v = 0;
    A.sound.touch(0.5);
    const n =
        this.to[0] === 'm'
          ? 'Точка на карте'
          : this.to[0] === 'p'
            ? TRIPS.find((q) => q[0] === this.to.slice(2))[1].split(',')[0]
            : REGIONS[this.R].a,
      e = $('#end'),
      c = A.purse.d.c;
    A.input.stop();
    e.className = 'card';
    e.hidden = false;
    e.innerHTML = `<h2>Приехали</h2><p class="word"><b>${n}</b> Оставить водителю на чай?</p><div class="row seats">${[10, 30, 100].map((q) => `<button data-do="cab:tip.${q}" ${c < q ? 'disabled' : ''}>${Purse.coin}${q}</button>`).join('')}<button class="go" data-do="cab:tip.0">Без чаевых</button></div>`;
  }
  tip(n) {
    const A = this.app,
      B = A.purse;
    $('#end').hidden = true;
    if (n && B.d.c >= n) {
      B.d.c -= n;
      B.add('tip');
      B.show();
      A.save();
      A.sound.beep(988, 0.08, 0.06);
      A.sound.beep(1318, 0.14, 0.06, 0.08);
    }
    A.radio.say(
      n >= 100
        ? 'Вот это да! Спасибо! Лёгкой дороги'
        : n
          ? 'Спасибо! Приятного полёта'
          : 'Удачи! Звони, если что',
      3,
      0,
      'Водитель'
    );
    A.input.start(A.input.th);
    this.w.fade(() => this.out());
  }
  /* вышли */
  out() {
    const A = this.app,
      w = this.w,
      k = this.to;
    A.world.cars.rate = 1;
    this.wait = false;
    this.mode = '';
    $('#hud').classList.remove('drive', 'cab');
    w.keys = '';
    $('#use').innerHTML = '';
    w.zone = null;
    let x, z, yaw;
    if (k[0] === 'p' || k[0] === 'm') {
      const g = this.goal(k),
        n = k.slice(2);
      const ax = Math.abs(g[0] - this.x) / g[2] > Math.abs(g[1] - this.z) / g[3],
        s = Math.sign(ax ? g[0] - this.x : g[1] - this.z) || 1;
      [x, z] = Bend.at(this.x + (ax ? s * 5 : 0), this.z + (ax ? 0 : s * 5));
      for (let i = 0; i < 30 && Kit.at(x, z, 2) > 1; i++) z += (i % 2 ? 1 : -1) * (i + 1) * 2;
      yaw = Math.atan2(this.wx - x, this.wz - z);
      if (k[0] === 'p') A.purse.uniq('trips', n);
    } else if (/\.0$/.test(k)) {
      x = 583;
      z = -1200;
      yaw = Math.PI / 2;
    } else {
      x = 553;
      z = 9604;
      yaw = Math.PI / 2;
    }
    this.at = { x, z };
    /* вокруг места можно погулять, дальше только на такси */
    {
      const g = (k[0] === 'p' || k[0] === 'm') && this.goal(k);
      w.fen = g ? { x, z, r: k[0] === 'p' ? 30 + Math.hypot(g[2], g[3]) / 2 : 70 } : null;
    }
    w.x = x;
    w.z = z;
    w.h = 0;
    w.yaw = yaw;
    w.face = yaw;
    w.man.rotation.y = yaw + Math.PI;
    w.pitch = 0.2;
    w.go('out');
    w.man.visible = true;
    this.leave = 0;
    Bus.end(this);
    this.gone();
    if (this.goal && k === 'p.stadium')
      A.radio.say('Матч идёт. Подойди и смотри с трибуны', 3.4, 0, 'Стадион');
  }
  /* машина уезжает за угол */
  gone() {
    const c = this.car;
    if (!c) return;
    setTimeout(() => {
      if (this.car === c && this.mode !== 'ride' && this.mode !== 'come' && this.mode !== 'wait') this.drop();
    }, 9000);
  }
  cancel() {
    if (this.app.world.cars) this.app.world.cars.rate = 1;
    this.drop();
    this.mode = '';
    Bus.end(this);
    this.wait = false;
    $('#hud').classList.remove('drive', 'cab');
    this.w.zone = null;
  }
}

/* салон: сиденья, двери, панель, руль, водитель. Рисуется поверх мира, поэтому стёкла настоящие */
class Salon {
  constructor() {
    const S = (this.scene = new THREE.Scene());
    this.amb = new THREE.HemisphereLight(0xffffff, 0x8f969c, 2);
    S.add(this.amb);
    this.C = {};
    this.wheel = new THREE.Mesh(
      Forge.join([
        [new THREE.TorusGeometry(0.185, 0.018, 8, 26), '#1d2126', 0, 0, 0],
        [new THREE.CylinderGeometry(0.05, 0.05, 0.03, 14), '#2b3036', 0, 0, 0, Math.PI / 2],
        [Paint.soft(0.34, 0.03, 0.02, 0.008), '#2b3036', 0, 0, 0],
        [Paint.soft(0.03, 0.17, 0.02, 0.008), '#2b3036', 0, -0.09, 0]
      ]),
      Kit.mat()
    );
    this.wheel.position.set(-0.4, 0.96, -0.62);
    this.wheel.rotation.order = 'YXZ';
    S.add(this.wheel);
    this.man = new Person('drv');
    this.man.traverse((o) => {
      o.renderOrder = 1;
    });
    this.man.position.set(-0.4, 0.6, 0.02);
    this.man.rotation.y = Math.PI;
    this.man.inner.position.y = -this.man.hip;
    this.man.b.Hips.rotation.x = 0;
    S.add(this.man);
    this.stick = new THREE.Group();
    this.stick.add(
      new THREE.Mesh(
        Forge.join([
          [new THREE.CylinderGeometry(0.012, 0.016, 0.2, 8), '#aeb6bb', 0, 0.1, 0],
          [new THREE.SphereGeometry(0.032, 12, 10), '#14181b', 0, 0.21, 0],
          [new THREE.CylinderGeometry(0.03, 0.065, 0.07, 10), '#1b2024', 0, 0.02, 0]
        ]),
        Kit.mat()
      )
    );
    this.stick.position.set(0, 0.6, -0.36);
    S.add(this.stick);
    const V = () => new THREE.Vector3();
    this.hand = [0, 1].map(() => ({ at: V(), dir: V(), palm: V(), f: 0.75 }));
    this.v = [V(), V(), V(), V()];
    this.st = 0;
    this.go = 0;
  }
  get solo() {
    return true;
  }
  paint(c) {
    if (this.body) this.body.visible = false;
    this.body = this.C[c] || (this.C[c] = this.make(c));
    this.body.visible = true;
  }
  make(c) {
    const B = Paint.soft,
      D = '#23282d',
      K = '#30363c',
      G = '#8d959b',
      L = [
        [B(1.7, 0.06, 3.1, 0.02), '#1b1f23', 0, 0.3, 0.2],
        [B(1.62, 0.07, 2.0, 0.03), '#c9ccca', 0, 1.56, 0.45],
        [B(1.62, 0.34, 0.42, 0.08), D, 0, 0.86, -0.98],
        [B(1.66, 0.08, 0.6, 0.04), K, 0, 1.03, -1.05],
        [B(0.34, 0.2, 0.03, 0.01), '#0c1116', 0.0, 0.93, -0.765],
        [B(0.3, 0.17, 0.01, 0.004), '#2f7fd6', 0.0, 0.93, -0.748],
        [B(0.36, 0.13, 0.03, 0.01), '#0c1116', -0.4, 1.02, -0.79],
        [B(0.2, 0.22, 0.9, 0.05), K, 0, 0.5, -0.35],
        [B(0.24, 0.07, 0.03, 0.02), '#11161a', 0, 1.46, -0.52]
      ];
    /* перед ногами и по бокам под панелью всё закрыто */ L.push(
      [B(1.74, 0.78, 0.06, 0.01), '#1b1f23', 0, 0.68, -1.36],
      [B(1.74, 0.06, 0.5, 0.01), '#1b1f23', 0, 1.0, -1.15],
      [B(1.74, 0.8, 0.06, 0.01), '#1b1f23', 0, 0.66, 1.74]
    );
    for (const s of [-1, 1]) {
      L.push(
        [B(0.09, 0.74, 0.78, 0.02), '#262b30', s * 0.83, 0.66, -1.04],
        [B(0.09, 0.62, 0.2, 0.02), K, s * 0.83, 0.64, 0.475],
        [B(0.09, 0.66, 0.3, 0.02), K, s * 0.83, 0.64, 1.62],
        [B(0.09, 0.62, 1.15, 0.03), K, s * 0.83, 0.64, -0.12],
        [B(0.09, 0.62, 1.05, 0.03), K, s * 0.83, 0.64, 1.02],
        [B(0.12, 0.07, 1.0, 0.03), c, s * 0.79, 0.86, -0.12],
        [B(0.12, 0.07, 0.9, 0.03), c, s * 0.79, 0.86, 1.02],
        [B(0.07, 0.66, 0.1, 0.02), D, s * 0.8, 1.25, 0.47],
        [B(0.07, 0.74, 0.08, 0.02), D, s * 0.79, 1.24, -0.9, 0.62],
        [B(0.07, 0.7, 0.16, 0.02), D, s * 0.79, 1.24, 1.62, -0.35],
        [B(0.07, 0.06, 2.4, 0.02), D, s * 0.8, 1.55, 0.4],
        [B(0.03, 0.03, 0.14, 0.01), G, s * 0.77, 0.74, -0.35]
      );
      /* сиденья */ L.push(
        [B(0.5, 0.15, 0.52, 0.05), c, s * 0.4, 0.5, -0.12],
        [B(0.48, 0.66, 0.13, 0.05), c, s * 0.4, 0.86, 0.2, 0.2],
        [B(0.26, 0.17, 0.1, 0.04), c, s * 0.4, 1.28, 0.29, 0.15],
        [B(0.58, 0.16, 0.5, 0.05), c, s * 0.4, 0.5, 1.0],
        [B(0.58, 0.62, 0.13, 0.05), c, s * 0.4, 0.82, 1.32, 0.2],
        [B(0.26, 0.15, 0.09, 0.04), c, s * 0.42, 1.2, 1.42, 0.15]
      );
    }
    L.push([B(1.6, 0.06, 0.4, 0.02), D, 0, 1.0, 1.66], [B(0.12, 0.05, 0.05, 0.02), '#ffe9a0', 0, 1.515, 0.1]);
    const m = new THREE.Mesh(
      Forge.join(L),
      Paint.trim(new THREE.MeshLambertMaterial({ vertexColors: true }), 0.35)
    );
    this.scene.add(m);
    return m;
  }
  step(dt, T, seat, night) {
    this.amb.intensity = Math.abs(T.x) > 4290 ? 1.2 : night ? 0.75 : 2.1;
    this.t = (this.t || 0) + dt;
    this.st = mix(
      this.st,
      clamp((T.turn || 0) * 2.4 - (T.slide || 0) * 0.16, -2.2, 2.2),
      Math.min(1, dt * 7)
    );
    this.wheel.rotation.set(-0.45, 0, this.st + Math.sin(this.t * 1.7) * 0.012);
    /* рычаг: из старой передачи в новую через середину */
    const G = (g) => [((g - 1) >> 1) * 0.17 - 0.17, g % 2 ? -0.2 : 0.2],
      q = T.shift > 0 ? 1 - T.shift / 1.1 : 1,
      m = clamp((q - 0.38) / 0.34, 0, 1),
      a = G(T.old || 1),
      b = G(T.gear || 1),
      x = mix(a[0], b[0], clamp((m - 0.3) / 0.4, 0, 1)),
      z = m < 0.35 ? mix(a[1], 0, m / 0.35) : m > 0.65 ? mix(0, b[1], (m - 0.65) / 0.35) : 0;
    this.stick.rotation.set(z, 0, -x);
    /* тело: откинут на спинку, качается с машиной, голова смотрит в поворот и в зеркала */
    const M = this.man,
      B = M.b;
    M.rest();
    M.sit(1);
    M.legs.forEach((l, i) => l.rotation.set(-1.36, i ? 0.1 : -0.1, 0));
    M.knees.forEach((k, i) => {
      k.rotation.x = i ? 1.0 : 0.92 + (T.brake ? 0.1 : 0);
    });
    this.lean = mix(this.lean || 0, clamp((T.turn || 0) * 0.08, -0.07, 0.07), Math.min(1, dt * 4));
    B.Belly.rotation.set(-0.2, 0, this.lean);
    B.Torso && B.Torso.rotation.set(0.04 + Math.sin(this.t * 1.5) * 0.008, 0, 0);
    const look =
      clamp((T.turn || 0) * 0.9, -0.6, 0.6) -
      (T.lane * 3.9 - T.side ? Math.sign(T.lane * 3.9 - T.side) * 0.55 : 0) *
        (Math.abs(T.lane * 3.9 - T.side) > 0.4 ? 1 : 0) +
      (Math.sin(this.t * 0.37) > 0.93 ? -0.35 : 0);
    this.eye = mix(this.eye || 0, look, Math.min(1, dt * 4));
    B.Neck.rotation.set(0.14, this.eye * 0.45, 0);
    if (B.Head) B.Head.rotation.set(0.03, this.eye * 0.55, 0);
    /* руки: на ободе, правая уходит на рычаг при переключении */
    this.wheel.updateMatrixWorld(true);
    this.stick.updateMatrixWorld(true);
    M.updateMatrixWorld(true);
    const [p, d, n, c] = this.v,
      W = this.wheel.matrixWorld;
    c.setFromMatrixPosition(W);
    const busy = T.shift > 0 && q < 0.86 && q > 0.06;
    for (let i = 0; i < 2; i++) {
      const H = this.hand[i],
        s = i ? -1 : 1;
      if (!i && busy) {
        p.set(0, 0.225, 0).applyMatrix4(this.stick.matrixWorld);
        p.x -= 0.015;
        p.y += 0.055;
        p.z += 0.075;
        d.set(0.05, -0.42, -1).normalize();
        n.set(-0.15, -1, 0.35).normalize();
      } else {
        const k = s * 1.28 - clamp(this.st, -0.85, 0.85);
        /* угол на ободе от верха */ const X = Math.sin(k) * 0.186,
          Y = Math.cos(k) * 0.186;
        p.set(X, Y, 0)
          .applyEuler(this.e0 || (this.e0 = new THREE.Euler(-0.45, 0, 0)))
          .add(c);
        n.set(-Math.sin(k), -Math.cos(k) * 0.9, -0.55).normalize();
        d.set(-Math.cos(k) * s * 0.25 * s, 0.5, -0.85).normalize();
        p.addScaledVector(d, -0.085).addScaledVector(n, i ? -0.03 : -0.008);
      }
      const u = this.go ? Math.min(1, dt * (i ? 22 : 11)) : 1;
      H.at.lerp(p, u);
      H.dir.lerp(d, u);
      H.palm.lerp(n, u);
      M.reach(i, H.at, H.dir, H.palm);
      M.fist(i, !i && busy ? 0.62 : 0.86);
    }
    this.go = 1;
  }
}
