/* Board 121.5 — places.js: места двух новых районов. «Новый район» на востоке: деловые башни, стройка, картинг, театр, оранжереи.
   «Старая крепость» на западе: крепость, цирк, зоопарк, мельницы, обсерватория. Всё из простых фигур, моделей из сети нет */
'use strict';

/* какой квартал стоит в клетке города: центр, старые дома, панельные, новые башни, таунхаусы, домики */
const Quarter = (T, i, j) => {
  if (T.q) return LANDS.kind(T, i, j);
  if (T.low) return ['homes', 9];
  if (T.lux) {
    const a = Math.abs(i - T.lux[0]),
      b = Math.abs(j - T.lux[1]);
    if (a < 2.5 && b < 2.5) return ['prem', Math.hypot(a, b)];
  }
  const C = T.core0,
    S = T.sub,
    k = T.wide || 1,
    d = Math.hypot((i - C[0]) * 1.2, (j - C[1]) * 0.62) * k,
    side = T.east ? i >= T.east : T.west ? i < T.west : false;
  if (S && side) {
    const e = Math.hypot((i - S[0]) * 1.1, (j - S[1]) * 0.55) * Math.min(k, 1.15);
    if (T.east) return e < 2.2 ? ['core', e] : e < 5.6 ? ['newer', e] : e < 8.4 ? ['rowh', e] : ['homes', 9];
    return e < 5 ? ['mid', 2.8 + e * 0.4] : e < 7.4 ? ['rowh', e] : ['homes', 9];
  }
  return d < 2.6 ? ['core', d] : d < 5.2 ? ['mid', d] : d < 8.6 ? ['slabs', d] : ['homes', d];
};

const Places = {
  /* необычные фигуры города собираем в одну сетку */
  odd(g, c, x, y, z, a, b, d, rx, ry, rz) {
    /* круглые башни, залы и колонны твёрдые */ const G = Places.G(),
      up = g === G.dome ? y : y - b / 2;
    if ((g === G.cyl || g === G.taper || g === G.dome) && !rx && !rz && a > 1.4 && b > 1.6 && up < 1.5) {
      const r = (a / 2) * (g === G.taper ? 1.12 : 1.02);
      r > 4 ? Kit.round(x, z, r, y + b / 2) : Kit.block(x, z, r * 1.9, r * 1.9, y + b / 2);
    }
    (this.bits = this.bits || []).push([g, c, x, y, z, a, b, d, rx, ry, rz]);
  },
  shape: null,
  G() {
    return (
      Places.shape ||
      (Places.shape = {
        cyl: new THREE.CylinderGeometry(0.5, 0.5, 1, 14),
        cone: new THREE.ConeGeometry(0.5, 1, 14),
        taper: new THREE.CylinderGeometry(0.34, 0.5, 1, 12),
        dome: new THREE.SphereGeometry(0.5, 16, 6, 0, Math.PI * 2, 0, Math.PI / 2),
        box: new THREE.BoxGeometry(1, 1, 1),
        tent: new THREE.CylinderGeometry(0.06, 0.5, 1, 16)
      })
    );
  },
  /* всё, что крутится: колёса обозрения, крылья мельниц, стрелы кранов */
  turn(parts, x, y, z, ry, axis, v) {
    const m = new THREE.Mesh(Kit.merge(parts), Kit.mat()),
      g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = ry;
    g.add(m);
    m.renderOrder = 10;
    this.scene.add(g);
    (this.spins = this.spins || []).push({ m, axis, v });
  },
  finish() {
    if (!this.bits) return;
    const M = new Map();
    for (const q of this.bits) {
      const k = Math.floor(q[4] / 900) + '_' + Math.floor(q[2] / 900);
      if (!M.has(k)) M.set(k, []);
      M.get(k).push(q);
    }
    for (const L of M.values()) {
      const g = Kit.merge(L);
      g.computeBoundingSphere();
      const m = new THREE.Mesh(g, Kit.mat());
      m.renderOrder = 10;
      this.scene.add(m, Paint.cast(m));
    }
    this.bits = null;
  },
  spin(dt, p) {
    if (this.kartway && Math.hypot(p.x - this.kartway[0][0], p.z - this.kartway[0][1]) < 1300) {
      const W = this.kartway,
        n = W.length,
        m =
          this.karts ||
          (this.karts = (() => {
            const q = Kit.put(
              Kit.geo.auto,
              Array.from({ length: 9 }, (_, i) => [
                0,
                0,
                0,
                0,
                1,
                [
                  '#d9362c',
                  '#2f6a8c',
                  '#e0a21a',
                  '#4b8d4a',
                  '#f2f3f4',
                  '#30363c',
                  '#b45ab0',
                  '#e08a3c',
                  '#3f8fb5'
                ][i]
              ]),
              true
            );
            this.scene.add(q);
            return q;
          })()),
        o = Kit.o;
      for (let i = 0; i < 9; i++) {
        const u = ((((Date.now() / 1000) * (2.35 + (i % 4) * 0.05) + i * 6.6) % n) + n) % n,
          k = Math.floor(u),
          f = u - k,
          a = W[k],
          b = W[(k + 1) % n],
          c = W[(k + 2) % n],
          r0 = Math.atan2(b[0] - a[0], b[1] - a[1]),
          r1 = Math.atan2(c[0] - b[0], c[1] - b[1]),
          dr = ((r1 - r0 + 9.4248) % 6.2832) - 3.1416,
          s = ((i % 3) - 1) * 2.6;
        o.position.set(mix(a[0], b[0], f) + Math.cos(r0) * s, 0, mix(a[1], b[1], f) - Math.sin(r0) * s);
        o.rotation.set(0, r0 + dr * f + Math.PI, 0);
        o.scale.setScalar(0.62);
        o.updateMatrix();
        m.setMatrixAt(i, o.matrix);
      }
      m.instanceMatrix.needsUpdate = true;
    }
    if (this.spins)
      for (const s of this.spins) {
        s.m.rotation[s.axis] += dt * s.v;
      }
  },

  /* ---------- жилые кварталы ---------- */
  /* новые башни: светлые, с цветной полосой, двор с деревьями и площадкой */
  newer(x, z, w, l, R, pick) {
    const K = Kit,
      c2 = pick(['#b98a62', '#7f97a3', '#93a08a', '#a9776a', '#77808a', '#c9bda6']),
      c = pick(['#e9e6de', '#d9dee0', '#e2d6c4', '#cfc7ba', '#c3ccd0']);
    K.land(x, z, w * 0.56, l * 0.56, '#7fa35c', 2.8);
    const P =
      R() < 0.5
        ? [
            [-0.33, -0.3],
            [0.33, -0.3],
            [-0.33, 0.3],
            [0.33, 0.3]
          ]
        : [
            [-0.32, 0],
            [0.3, -0.32],
            [0.3, 0.32]
          ];
    for (const [a, b] of P) {
      const h = 50 + Math.floor(R() * 17) * 4.6,
        X = x + a * w,
        Z = z + b * l,
        W = 21 + R() * 5;
      K.box(X, 0, Z, W + 7, 5, W + 7, '#c8c4ba', 4);
      const t = R();
      if (t < 0.2) {
        K.box(X, 5, Z, W * 0.94, h * 1.12, W * 0.8, '#8aa9b8', 2);
        K.box(X - W * 0.4, 5, Z, W * 0.26, h, W, c, 0);
      } else if (t < 0.6) {
        K.box(X, 5, Z, W, h, W, c, 3);
        K.box(X, 5, Z, 7, h + 3, W + 0.9, c2, 0);
      } else if (t < 0.8) {
        K.box(X - W * 0.26, 5, Z, W * 0.6, h, W, c, 0);
        K.box(X + W * 0.3, 5, Z, W * 0.6, h * 0.72, W * 0.9, c2, 3);
      } else {
        K.box(X, 5, Z, W * 0.8, h * 0.9, W * 1.1, c, 1);
        K.box(X, 5 + h * 0.9, Z, W * 0.6, h * 0.16, W * 0.8, c2, 2);
      }
      K.box(X, 5 + h, Z, W * 0.5, 3.6, W * 0.5, '#98a2a9');
      if (R() < 0.4) K.box(X, 5 + h, Z, 0.5, 11, 0.5, '#c4342c', 9, 0, 1);
    }
    for (let i = 0; i < 16; i++) Grove.leaf(R, x + (R() - 0.5) * w * 0.94, z + (R() - 0.5) * l * 0.94, 0.8);
    K.land(x + 8, z - 6, 20, 14, '#cfa266', 2.9);
    K.box(x + 5, 0, z - 6, 2, 3.2, 5, c2, 9, 0, 1);
    K.box(x + 12, 0, z - 4, 5, 2, 1.6, '#e0a21a', 9, 0, 1);
    this.folks.stay(x, z, 40, 34, 7);
  },
  /* таунхаусы: цветные домики стена к стене, перед каждым палисадник */
  rowh(x, z, w, l, R, pick) {
    const K = Kit;
    K.land(x, z, w - 6, l * 0.3, '#86a85c', 2.8);
    for (const s of [-1, 1])
      for (let i = 0; i < 9; i++) {
        const W = w / 9,
          X = x - w / 2 + W * (i + 0.5),
          h = 9.6 + Math.floor(R() * 3) * 3.2;
        K.box(
          X,
          0,
          z + s * l * 0.33,
          W,
          h,
          13,
          pick(['#d9775a', '#e6c46a', '#7fa8bd', '#efe6d4', '#a9bf8a', '#d6a3a0', '#c9b6d6']),
          0
        );
        K.roof(X, h, z + s * l * 0.33, 14.5, 4.4, W, pick(['#8c4530', '#5b4a44', '#6d7881']), Math.PI / 2);
        if (i % 3 === 1) Grove.leaf(R, X, z + s * 9, 0.7);
      }
    if (R() < 0.5) {
      K.box(x, 0, z, 12, 3.6, 7, '#efe6d2', 0);
      K.roof(x, 3.6, z, 9, 2.6, 13, '#a34e33', Math.PI / 2);
    }
  },

  /* ---------- «Новый район» ---------- */
  /* деловой центр: башни разной формы до 170 метров и площадь между ними */
  biz(x, z, R) {
    const K = Kit,
      G = Places.G(),
      o = (...a) => this.odd(...a);
    K.land(x, z, 260, 232, '#b7b2a6', 2.6);
    for (let i = -2; i <= 2; i++) K.land(x + i * 46, z, 1.4, 232, '#a09a8c', 2.7);
    K.land(x, z, 60, 60, '#8a9aa0', 2.75);
    K.land(x, z, 38, 38, '#4f9cc4', 2.9, Math.PI / 4);
    K.box(x - 84, 0, z - 70, 40, 128, 34, '#8fb0c2', 2);
    K.box(x - 84, 128, z - 70, 26, 22, 22, '#a9c4d2', 2);
    K.box(x - 84, 150, z - 70, 1.2, 24, 1.2, '#c4342c', 9, 0, 1);
    for (let i = 0; i < 9; i++)
      K.box(
        x + 84,
        i * 17,
        z - 68,
        36 - i * 1.2,
        17,
        36 - i * 1.2,
        i % 2 ? '#6f94a8' : '#7ba2b6',
        2,
        i * 0.1
      );
    K.roof(x + 84, 153, z - 68, 24, 14, 24, '#5d7c8c');
    K.box(x - 80, 0, z + 68, 52, 96, 22, '#dfe6ea', 1);
    K.box(x - 80, 0, z + 82, 34, 74, 14, '#7fa3b5', 2);
    o(G.cyl, '#8fb3c4', x + 82, 55, z + 70, 40, 110, 40);
    for (let i = 1; i < 14; i++) o(G.cyl, '#e8eef0', x + 82, i * 7.8, z + 70, 41.4, 1.1, 41.4);
    o(G.dome, '#c9dbe3', x + 82, 110, z + 70, 40, 26, 40);
    K.block(x + 82, z + 70, 34, 34, 122);
    K.box(x, 0, z - 84, 44, 26, 26, '#cfd9de', 2);
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) Grove.add('oak3', x + s * 26, z - 30 + i * 12, 0.75);
    this.folks.stay(x, z, 150, 130, 70);
  },
  /* стройка: каркас этажей, краны крутят стрелой, вагончики и песок */
  build2(x, z, R) {
    const K = Kit,
      B = Places.G().box;
    K.land(x, z, 262, 106, '#a08f70', 2.6);
    for (const [X, n] of [
      [x - 66, 9],
      [x + 50, 5]
    ]) {
      for (let i = 0; i <= n; i++) K.box(X, i * 3.6, z, 44, 0.5, 34, '#b9b6ae', 9);
      for (const a of [-19, -6, 6, 19])
        for (const b of [-14, 14]) K.box(X + a, 0, z + b, 1.1, n * 3.6 + 3, 1.1, '#a9a69e', 9);
      K.block(X, z, 44, 34, n * 3.6);
      K.box(X - 12, 0, z, 7, n * 3.6 + 5, 7, '#c6c2b8', 9);
    }
    for (const [X, H, r] of [
      [x - 28, 62, 0.4],
      [x + 88, 44, 2.6]
    ]) {
      K.box(X, 0, z + 26, 1.8, H, 1.8, '#f0b21e', 9);
      const P = [
        [B, '#f0b21e', 17, 0, 0, 46, 1.2, 1.2],
        [B, '#8b9298', -9, -1, 0, 5, 3, 2.4],
        [B, '#f0b21e', 0, 3, 0, 1.2, 6, 1.2],
        [B, '#e9edf0', 1.4, -1.6, 1.4, 2, 2.4, 2],
        [B, '#3a4046', 30, -9, 0, 0.16, 18, 0.16],
        [B, '#c4574a', 30, -18.6, 0, 3, 1.6, 2]
      ];
      Places.turn.call(this, P, X, H + 1, z + 26, r, 'y', 0.09);
    }
    for (let i = 0; i < 6; i++)
      K.box(
        x + 6 + (i % 3) * 9,
        i > 2 ? 2.7 : 0,
        z - 36,
        8.4,
        2.6,
        3,
        ['#3f7fa8', '#e0a21a', '#d9dde0'][i % 3],
        0
      );
    K.roof(x + 112, 0, z - 30, 16, 6, 16, '#d8bd84');
    K.roof(x + 98, 0, z - 34, 11, 4, 11, '#9b9489', 0.6);
    for (let i = 0; i < 26; i++)
      K.box(x - 126 + i * 10, 0, z + 51, 9.6, 2.2, 0.2, i % 2 ? '#3f7fa8' : '#e9edf0', 9, 0, 1);
  },
  /* картинг: петля с поребриками, трибуна, гаражи */
  kart(x, z, R) {
    const K = Kit;
    K.land(x, z, 260, 232, '#86a85c', 2.6);
    const P = [],
      n = 64;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2,
        r = 1 + 0.24 * Math.sin(a * 3 + 0.6);
      P.push([x + Math.cos(a) * 92 * r, z + Math.sin(a) * 76 * r]);
    }
    P.forEach(([a, b], i) => {
      const [c, d] = P[(i + 1) % n],
        l = Math.hypot(c - a, d - b),
        g = Math.atan2(c - a, d - b),
        q = [(a + c) / 2, (b + d) / 2];
      K.land(q[0], q[1], 13, l + 3, i % 2 ? '#d9483a' : '#f2f2ee', 2.8, g);
      K.land(q[0], q[1], 10.4, l + 4, '#4a4f54', 2.9, g);
    });
    this.kartway = P;
    K.land(P[0][0], P[0][1], 10, 1.4, '#ffffff', 3);
    K.box(x, 0, z - 6, 60, 5, 12, '#e6eaec', 4);
    K.box(x, 5, z - 6, 64, 0.8, 16, '#d9483a', 9);
    for (let i = 0; i < 5; i++)
      K.box(x, 0, z + 16 + i * 2.6, 54, 1.2 + i * 1.1, 2.6, i % 2 ? '#3f7fa8' : '#dfe4e8', 9, 0, 1);
    for (const [a, b] of [
      [-108, -96],
      [108, -96],
      [-108, 96],
      [108, 96]
    ]) {
      K.box(x + a, 0, z + b, 0.8, 18, 0.8, '#9aa3ab', 9);
      K.box(x + a, 18, z + b, 5, 2.4, 1, '#f4f4ee', 9, 0, 1);
    }
    for (let i = 0; i < 26; i++)
      Grove.leaf(R, x + (R() < 0.5 ? -1 : 1) * (118 + R() * 8), z + (R() - 0.5) * 220, 0.8);
    this.folks.stay(x, z + 20, 60, 14, 26);
  },
  /* театр: колонны, широкие ступени, афиши */
  theatre(x, z) {
    const K = Kit,
      G = Places.G();
    K.land(x, z, 118, 104, '#c2b9a6', 2.6);
    K.box(x, 0, z - 10, 72, 20, 48, '#f0e4cc', 4);
    K.box(x, 20, z - 16, 44, 12, 34, '#e8d9bb', 9);
    K.roof(x, 20, z + 16, 74, 10, 8, '#d9c7a3', Math.PI);
    for (let i = 0; i < 4; i++) K.box(x, 0, z + 20 + i * 2.4, 78, 2 - i * 0.5, 2.6, '#d5ccba', 9, 0, 1);
    for (let i = 0; i < 8; i++) this.odd(G.cyl, '#fbf5e6', x - 31.5 + i * 9, 10, z + 18, 2.6, 20, 2.6);
    this.odd(G.dome, '#5f8a7c', x, 32, z - 16, 30, 26, 30);
    for (const s of [-1, 1]) {
      K.box(x + s * 50, 0, z + 36, 0.6, 7, 6, s > 0 ? '#c4342c' : '#2f6a8c', 9, 0, 1);
      K.land(x + s * 40, z + 40, 24, 14, '#6fa04c', 2.8);
    }
    this.folks.stay(x, z + 38, 70, 20, 34);
  },
  /* планетарий: большой купол и модель Сатурна */
  planet(x, z) {
    const K = Kit,
      G = Places.G();
    K.land(x, z, 118, 104, '#a9adb0', 2.6);
    this.odd(G.cyl, '#dfe4e8', x, 5, z - 6, 58, 10, 58);
    this.odd(G.dome, '#5b7f9c', x, 10, z - 6, 56, 50, 56);
    K.block(x, z - 6, 46, 46, 30);
    this.odd(G.dome, '#e0b04a', x + 42, 9, z + 34, 9, 9, 9);
    this.odd(G.dome, '#e0b04a', x + 42, 9, z + 34, 9, 9, 9, Math.PI);
    this.odd(G.cyl, '#c98f5a', x + 42, 9, z + 34, 17, 0.4, 17, 0.4);
    K.box(x + 42, 0, z + 34, 1, 5, 1, '#8b9298', 9, 0, 1);
    for (let i = 0; i < 7; i++) Grove.add('birch', x - 54, z - 44 + i * 14, 0.8);
    this.folks.stay(x, z + 36, 70, 18, 22);
  },
  /* ботанический сад: стеклянные купола, цветы полосами, аллеи */
  botan(x, z, R) {
    const K = Kit,
      G = Places.G();
    K.land(x, z, 260, 232, '#6fa04c', 2.6);
    for (const [a, b, s] of [
      [0, -40, 74],
      [-66, -28, 50],
      [66, -28, 50]
    ]) {
      this.odd(G.dome, '#a9d3cf', x + a, 0, z + b, s, s * 0.9, s);
      for (let i = 0; i < 6; i++)
        this.odd(
          G.cyl,
          '#eef4f3',
          x + a,
          s * 0.45 * Math.sin(i * 0.26),
          z + b,
          s * Math.cos(i * 0.26) + 0.5,
          0.5,
          s * Math.cos(i * 0.26) + 0.5
        );
      K.block(x + a, z + b, s * 0.7, s * 0.7, s * 0.38);
    }
    K.land(x, z + 50, 8, 120, '#d8c79c', 2.8);
    K.land(x, z + 20, 240, 7, '#d8c79c', 2.8);
    for (let i = 0; i < 9; i++)
      for (const s of [-1, 1])
        K.land(
          x + s * 62,
          z + 40 + i * 7.6,
          96,
          5,
          ['#c4425a', '#e0b13c', '#a45ab8', '#e8e4da', '#d8702c'][(i + (s > 0 ? 2 : 0)) % 5],
          2.85
        );
    K.land(x + 92, z - 86, 54, 34, '#3f7fa8', 2.8);
    for (let i = 0; i < 60; i++) {
      const a = (R() - 0.5) * 250,
        b = (R() - 0.5) * 222;
      if (Math.abs(a) < 104 && b > -80 && b < 108) continue;
      if (a > 60 && b < -60) continue;
      R() < 0.3 ? Grove.fir(R, x + a, z + b, 0.9) : Grove.leaf(R, x + a, z + b);
    }
    this.folks.stay(x, z + 40, 190, 100, 44);
  },
  /* гостиница: дуга из трёх корпусов, бассейн с шезлонгами */
  hotel(x, z) {
    const K = Kit;
    K.land(x, z, 118, 104, '#cbbf9f', 2.6);
    for (const [a, b, q] of [
      [-34, -12, 0.45],
      [0, -22, 0],
      [34, -12, -0.45]
    ])
      K.box(x + a, 0, z + b, 36, 52, 15, '#f3ead8', 3, q);
    K.box(x, 52, z - 22, 26, 5, 9, '#d06a4a', 9);
    K.box(x, 0, z - 6, 40, 6, 18, '#e6d7b8', 4);
    K.land(x, z + 30, 50, 20, '#46b0d8', 2.8);
    for (let i = 0; i < 14; i++)
      K.roof(x - 30 + (i % 7) * 10, 2.1, z + (i < 7 ? 15 : 45), 3.4, 1, 3.4, ['#f2ead6', '#e08a3c'][i % 2]);
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) Grove.add('oak2', x + s * 55, z - 42 + i * 16, 0.75);
    this.folks.stay(x, z + 30, 70, 34, 30);
  },
  /* автобусный парк: ряды автобусов под навесами */
  depo(x, z, R) {
    const K = Kit,
      L = [];
    K.land(x, z, 262, 106, '#7c8287', 2.6);
    K.box(x - 92, 0, z, 56, 12, 80, '#d6dde1', 4);
    for (let j = 0; j < 2; j++)
      for (let i = 0; i < 13; i++)
        if (R() < 0.85)
          L.push([
            x - 42 + i * 12,
            0,
            z - 26 + j * 50,
            j ? Math.PI : 0,
            1,
            ['#e0a21a', '#f2f3f4', '#3f8fb5', '#5aa86a'][Math.floor(R() * 4)]
          ]);
    for (const b of [-26, 24]) K.box(x + 30, 5.6, z + b, 162, 0.6, 14, '#aeb8bf', 9, 0, 1);
    this.scene.add(K.put(K.geo.bus, L));
    this.folks.stay(x - 40, z + 4, 60, 12, 9);
  },
  tv(x, z) {
    const K = Kit,
      G = Places.G();
    K.land(x, z, 118, 104, '#9aa58c', 2.6);
    K.box(x, 0, z, 34, 7, 34, '#c9d0d4', 4);
    this.odd(G.taper, '#e3e7ea', x, 55, z, 17, 110, 17);
    this.odd(G.cyl, '#3a5868', x, 114, z, 27, 9, 27);
    this.odd(G.cyl, '#e9edf0', x, 120, z, 22, 3, 22);
    K.box(x, 121, z, 4, 40, 4, '#e9edf0', 9);
    K.box(x, 161, z, 1.6, 30, 1.6, '#c4342c', 9);
    this.folks.stay(x, z + 34, 70, 22, 16);
  },

  /* ---------- «Премиум Сити»: самые высокие башни долины, мрамор, бассейны и золото ---------- */
  prem(x, z, w, l, R, pick, d) {
    const K = Kit,
      G = '#d2a94c',
      M = '#e9e5db',
      F = pick(['#eceae4', '#cfd6da', '#2a3036', '#d9c7a2']);
    K.land(x, z, w + 4, l + 4, M, 2.7);
    for (let i = -2; i <= 2; i++) K.land(x + i * 23, z, 0.7, l, '#c9b98e', 2.75);
    const deck = (X, Z, W, L, h) => {
        K.box(X, 0, Z, W, h, L, M, 4);
        K.box(X, h, Z, W + 1.6, 0.6, L + 1.6, G, 9);
      },
      spire = (X, y, Z, h) => {
        K.box(X, y, Z, 1.5, h * 0.6, 1.5, G, 9);
        K.box(X, y + h * 0.6, Z, 0.6, h * 0.4, 0.6, '#f4f2ec', 9, 0, 1);
      },
      pool = (X, Z, W, L) => {
        K.land(X, Z, W + 3, L + 3, '#f6f3ea', 2.8);
        K.land(X, Z, W, L, '#38a9c9', 2.9);
      },
      trees = () => {
        for (const s of [-1, 1])
          for (let i = 0; i < 6; i++)
            Grove.add(i % 2 ? 'oak3' : 'birch', x - w * 0.42 + i * w * 0.168, z + s * l * 0.46, 0.75);
      };
    if (d < 0.5) {
      /* «Корона»: самая высокая башня, видно со всей долины */ deck(x, z, 62, 62, 14);
      let y = 14,
        W = 44;
      for (const [h, k] of [
        [96, 1],
        [72, 0.84],
        [58, 0.68],
        [42, 0.52],
        [26, 0.36]
      ]) {
        K.box(x, y, z, W * k, h, W * k, '#e4e8ea', 2);
        K.box(x, y, z, W * k * 0.62, h, W * k + 2.4, '#dfe6ea', 2);
        K.box(x, y, z, W * k + 2.4, h, W * k * 0.62, '#dfe6ea', 2);
        y += h;
        K.box(x, y - 1.2, z, W * k + 3.4, 1.6, W * k + 3.4, G, 9);
      }
      spire(x, y, z, 58);
      for (const s of [-1, 1]) pool(x + s * 45, z, 12, 58);
      trees();
      this.folks.stay(x, z + l * 0.42, 80, 14, 26);
      return;
    }
    const kind = Math.floor(R() * 5.99),
      h = 118 + R() * 96 - d * 14;
    if (kind === 0) {
      /* закрученная */ deck(x - 14, z, 50, 50, 10);
      const n = 16;
      for (let i = 0; i < n; i++)
        K.box(x - 14, 10 + (i * h) / n, z, 29 - i * 0.35, h / n, 29 - i * 0.35, F, 2, i * 0.105);
      K.box(x - 14, 10 + h, z, 18, 4, 18, G, 9, n * 0.105);
      pool(x + 38, z, 22, 44);
    } else if (kind === 1) {
      /* две сестры с мостами */ deck(x, z, 88, 40, 9);
      for (const s of [-1, 1]) {
        const q = h * (s > 0 ? 1 : 0.88);
        K.box(x + s * 25, 9, z, 24, q, 26, F, 2);
        K.box(x + s * 25, 9 + q, z, 16, 9, 18, '#dfe6ea', 2);
        spire(x + s * 25, 18 + q, z, 24);
      }
      for (const k of [0.36, 0.7]) {
        K.box(x, 9 + h * k, z, 27, 6, 11, '#dfe6ea', 2);
        K.box(x, 9 + h * k + 6, z, 27, 0.7, 12, G, 9);
      }
      pool(x, z + l * 0.34, 60, 11);
    } else if (kind === 2) {
      /* парус */ deck(x, z, 74, 46, 9);
      const n = 14;
      for (let i = 0; i < n; i++) {
        const t = i / n,
          W = 58 * Math.sqrt(Math.max(0.03, 1 - t * t * 0.97));
        K.box(x - 29 + W / 2, 9 + (i * h) / n, z, W, h / n, 20 - t * 7, F, 2);
      }
      K.box(x - 30.4, 9, z, 2.6, h + 14, 5, G, 9);
      pool(x + 12, z - l * 0.34, 70, 12);
    } else if (kind === 3) {
      /* ступени с садами на крышах */ let y = 0;
      for (const [W, k, a] of [
        [70, 0.2, 0],
        [54, 0.24, -7],
        [40, 0.27, 5],
        [28, 0.29, -2]
      ]) {
        K.box(x + a, y, z, W, h * k, W * 0.72, F, 2);
        y += h * k;
        K.box(x + a, y, z, W + 1, 1.1, W * 0.72 + 1, G, 9);
        K.box(x + a, y + 1.1, z, W - 2, 0.5, W * 0.72 - 2, '#5f9a4a', 9);
      }
      spire(x - 2, y, z, 20);
      pool(x + 46, z, 13, 50);
    } else if (kind === 4) {
      /* крест из четырёх лепестков */ deck(x, z, 60, 60, 11);
      for (const [a, b, q] of [
        [1, 0, 1],
        [-1, 0, 0.84],
        [0, 1, 0.92],
        [0, -1, 0.74]
      ])
        K.box(x + a * 13, 11, z + b * 13, a ? 26 : 17, h * q, a ? 17 : 26, F, 2);
      K.box(x, 11, z, 20, h * 1.12, 20, '#dfe6ea', 2);
      K.box(x, 11 + h * 1.12, z, 22, 2, 22, G, 9);
      spire(x, 13 + h * 1.12, z, 26);
    } else {
      /* виллы на крыше и высокая игла */ deck(x, z, 80, 66, 16);
      K.box(x - 18, 16, z - 8, 25, h, 25, F, 2);
      K.box(x - 18, 16 + h, z - 8, 27, 2, 27, G, 9);
      K.box(x + 22, 16, z + 10, 22, h * 0.55, 30, F, 1);
      K.box(x + 22, 16 + h * 0.55, z + 10, 14, 5, 20, '#dfe6ea', 2);
      K.box(x + 20, 16.7, z - 20, 24, 0.5, 12, '#38a9c9', 9);
    }
    trees();
    this.folks.stay(x, z + l * 0.42, 70, 10, 9);
  },
  /* ---------- «Старая крепость» ---------- */
  /* крепость на пригорке: стены с зубцами, восемь башен, двор и главная башня */
  castle(x, z, R) {
    const K = Kit,
      G = Places.G(),
      o = (...a) => this.odd(...a),
      S = '#c9b48c',
      T = '#b89f74';
    K.land(x, z, 260, 232, '#93a864', 2.6);
    K.land(x, z, 196, 170, '#c4b48e', 2.7);
    for (const s of [-1, 1]) {
      K.box(x, 0, z + s * 82, 188, 15, 6, S, 9);
      K.box(x + s * 94, 0, z, 6, 15, 164, S, 9);
      for (let i = 0; i < 24; i++) K.box(x - 90 + i * 7.8, 15, z + s * 82, 3.4, 2.4, 6.4, T, 9, 0, 1);
      for (let i = 0; i < 21; i++) K.box(x + s * 94, 15, z - 78 + i * 7.8, 6.4, 2.4, 3.4, T, 9, 0, 1);
    }
    for (const [a, b] of [
      [-94, -82],
      [94, -82],
      [-94, 82],
      [94, 82],
      [0, -82],
      [-16, 82],
      [16, 82]
    ]) {
      o(G.taper, S, x + a, 12, z + b, 24, 24, 24);
      o(G.cyl, T, x + a, 25, z + b, 19, 3, 19);
      o(G.cone, '#a34e33', x + a, 33, z + b, 19, 13, 19);
      K.block(x + a, z + b, 18, 18, 38);
    }
    K.box(x, 0, z + 82, 18, 11, 7.4, '#5a4632', 9);
    K.box(x, 0, z - 26, 58, 22, 34, '#d8c49a', 0);
    K.roof(x, 22, z - 26, 38, 11, 60, '#a34e33', Math.PI / 2);
    K.box(x + 24, 0, z - 26, 16, 46, 16, S, 9);
    K.roof(x + 24, 46, z - 26, 18, 15, 18, '#8c4530');
    K.box(x + 24, 60, z - 26, 0.4, 9, 0.4, '#e9edf0', 9, 0, 1);
    K.box(x + 27, 65, z - 26, 6, 3.4, 0.2, '#c4342c', 9, 0, 1);
    for (let i = 0; i < 9; i++)
      K.roof(
        x - 66 + (i % 3) * 12,
        2.4,
        z + 20 + Math.floor(i / 3) * 14,
        6,
        2,
        8,
        ['#c4342c', '#e0a21a', '#2f6a8c'][i % 3]
      );
    for (let i = 0; i < 44; i++) {
      const a = (i / 44) * 6.283;
      Grove.leaf(R, x + Math.cos(a) * 122, z + Math.sin(a) * 108, 0.85);
    }
    this.folks.stay(x, z + 30, 150, 70, 60);
    this.folks.walk(x, z + 74, x, z + 112, 8);
  },
  /* цирк: полосатый шатёр и фургончики */
  circus(x, z) {
    const K = Kit,
      G = Places.G();
    K.land(x, z, 118, 104, '#c9a56b', 2.6);
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2 + 0.1;
      this.odd(
        G.box,
        i % 2 ? '#d9362c' : '#f6efe0',
        x + Math.cos(a) * 27,
        5,
        z - 4 + Math.sin(a) * 27,
        0.6,
        10,
        11.2,
        0,
        -a
      );
    }
    this.odd(G.tent, '#d9362c', x, 18, z - 4, 60, 17, 60);
    this.odd(G.tent, '#f6efe0', x, 23, z - 4, 34, 11.5, 34);
    this.odd(G.tent, '#e0a21a', x, 27, z - 4, 16, 8, 16);
    K.box(x, 28, z - 4, 0.5, 10, 0.5, '#e9edf0', 9, 0, 1);
    K.box(x + 3, 35, z - 4, 6, 3, 0.2, '#2f6a8c', 9, 0, 1);
    K.round(x, z - 4, 28.4, 26);
    for (let i = 0; i < 6; i++)
      K.box(x - 46 + i * 18, 0.6, z + 44, 9, 3.4, 4, ['#2f6a8c', '#e0a21a', '#4b8d4a'][i % 3], 0);
    this.folks.stay(x, z + 34, 90, 14, 44);
  },
  /* зоопарк: загоны, пруд, домики. Самих зверей ставит beasts.js */
  zoo(x, z, R) {
    const K = Kit;
    K.land(x, z, 260, 232, '#7fa35c', 2.6);
    K.land(x, z, 260, 8, '#d8c79c', 2.8);
    K.land(x, z, 8, 232, '#d8c79c', 2.8);
    this.pens = [];
    const F = (a, b, w, l, c) => {
      K.land(a, b, w, l, c, 2.8);
      for (const s of [-1, 1]) {
        K.box(a, 0, b + (s * l) / 2, w, 1.9, 0.25, '#8a6a42', 9, 0, 1);
        K.box(a + (s * w) / 2, 0, b, 0.25, 1.9, l, '#8a6a42', 9, 0, 1);
      }
      this.pens.push([a, b, Math.min(w, l) / 2 - 5]);
    };
    let i = 0;
    for (const a of [-94, -36, 36, 94])
      for (const b of [-80, -32, 32, 80])
        F(x + a, z + b, 50, 40, ['#c9b07a', '#8fb064', '#a8a08a', '#9fb86e'][i++ % 4]);
    K.land(x + 94, z + 80, 26, 20, '#3f7fa8', 2.95);
    for (const [a, b] of [
      [-94, -58],
      [36, 56],
      [94, -58],
      [-36, 56]
    ]) {
      K.box(x + a, 0, z + b, 14, 5, 7, '#b98a5a', 9);
      K.roof(x + a, 5, z + b, 9, 3.4, 15, '#5b4a44', Math.PI / 2);
    }
    K.box(x - 9, 0, z + 112, 5, 9, 5, '#d8c49a', 9);
    K.box(x + 9, 0, z + 112, 5, 9, 5, '#d8c49a', 9);
    K.box(x, 9, z + 112, 24, 3, 5, '#4b8d4a', 9, 0, 1);
    for (let k = 0; k < 40; k++) {
      const s = k % 2 ? 1 : -1;
      Grove.leaf(R, x + s * (124 + R() * 5), z - 110 + k * 5.6, 0.85);
    }
    this.folks.stay(x, z, 240, 12, 34);
    this.folks.stay(x, z, 12, 210, 30);
  },
  /* мельница крутит крыльями посреди поля */
  mill(x, z, R) {
    const K = Kit,
      G = Places.G(),
      B = G.box;
    K.land(x, z, 118, 104, '#cdb866', 2.6);
    for (let i = 0; i < 9; i++) K.land(x, z - 46 + i * 11.5, 112, 4, '#b89f4e', 2.7);
    this.odd(G.taper, '#efe6d2', x, 10, z, 13, 20, 13);
    this.odd(G.cone, '#7a4a34', x, 22.5, z, 10.5, 6, 10.5);
    K.block(x, z, 11, 11, 24);
    const P = [[B, '#5b4a3a', 0, 0, 0, 1.4, 1.4, 2]];
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2,
        c = Math.cos(a),
        s = Math.sin(a);
      P.push(
        [B, '#5b4a3a', c * 7.5, s * 7.5, 0, 15, 0.45, 0.3, 0, 0, a],
        [B, '#f3ecdc', c * 9 - s * 1.2, s * 9 + c * 1.2, 0, 10.5, 2.2, 0.12, 0, 0, a]
      );
    }
    Places.turn.call(this, P, x, 18.5, z + 6.4, 0, 'z', 0.55);
    for (let i = 0; i < 6; i++)
      this.odd(G.cyl, '#d8b04a', x - 40 + i * 16, 1.5, z + 40, 3, 4, 3, Math.PI / 2);
    for (const s of [-1, 1]) Grove.leaf(R, x + s * 20, z - 12, 1);
  },
  /* обсерватория: купол со щелью и телескоп */
  obser(x, z, R) {
    const K = Kit,
      G = Places.G();
    K.land(x, z, 118, 104, '#7f9a5c', 2.6);
    this.odd(G.cyl, '#eceae2', x, 8, z, 26, 16, 26);
    this.odd(G.dome, '#cfd8dd', x, 16, z, 27, 26, 27);
    this.odd(G.box, '#26313c', x, 23, z + 8, 4, 13, 12, -0.5);
    this.odd(G.cyl, '#8b9298', x, 27, z + 12, 2.6, 13, 2.6, 0.9);
    K.block(x, z, 22, 22, 28);
    K.box(x - 26, 0, z, 26, 7, 14, '#e2dccb', 0);
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * 6.283;
      Grove.fir(R, x + Math.cos(a) * 50, z + Math.sin(a) * 44, 0.75);
    }
    this.folks.stay(x, z + 30, 60, 16, 10);
  }
};
for (const k of [
  'odd',
  'turn',
  'prem',
  'newer',
  'rowh',
  'biz',
  'build2',
  'kart',
  'theatre',
  'planet',
  'botan',
  'hotel',
  'depo',
  'tv',
  'castle',
  'circus',
  'zoo',
  'mill',
  'obser',
  'finish',
  'spin'
])
  Town.prototype[k] = Places[k];
