/* Board 121.5 — family.js: Family — бабушки, дедушки и дети. Берём готового человека из толпы, немного меняем осанку
   и надеваем вещи: платок, кепку, рюкзак, трость. Новых картинок не нужно, поэтому память телефона не растёт */
'use strict';

const Family = {
  /* имя: от кого, походка, рост, наклон спины, вещи с цветами */
  K: {
    oma: ['a1', 'stroll', 0.93, 0.13, { scarf: '#b8433f', cane: '#6a4a2e' }],
    oma2: ['a1', 'stroll', 0.92, 0.1, { scarf: '#e8dcc0', bag: '#4a3a5a' }],
    oma3: ['p4', 'stroll', 0.92, 0.12, { scarf: '#3f6a8c', cane: '#4a3a2c' }],
    opa: ['p3', 'stroll', 0.96, 0.12, { cap: '#4a4640', cane: '#5a3c22' }],
    opa2: ['a4', 'stroll', 0.95, 0.1, { hat: '#d8cba8', cane: '#3f3226' }],
    kid: ['a8', 'walk', 0.86, 0, { peak: '#d9362c', pack: '#2f6a8c' }],
    kid2: ['a7', 'fwalk', 0.86, 0, { knit: '#e08a3c', pack: '#b45ab0' }],
    kid3: ['a8', 'walk', 1, 0, { pack: '#4b8d4a' }],
    kid4: ['a7', 'fwalk', 0.98, 0, { bow: '#e0405a', pack: '#e0a21a' }]
  },
  /* добавить всех в список толпы. Имя движения — то же самое имя */
  join() {
    for (const k in this.K) Crew.K[k] = [k, this.K[k][1]];
  },
  /* вещи: форма, место на теле. h — голова, c — грудь, r — правая кисть */
  parts: {
    scarf: (h) => [
      [new THREE.SphereGeometry(0.118, 12, 8), 'Head', h[0], h[1] + 0.112, h[2] + 0.018, 0.96, 1.16, 1.02, 'face'],
      [new THREE.ConeGeometry(0.1, 0.15, 8), 'Neck', h[0], h[1] - 0.035, h[2] - 0.02, 1.15, 1, 1.05]
    ],
    cap: (h) => [
      [new THREE.SphereGeometry(0.128, 12, 5, 0, 6.283, 0, 1.45), 'Head', h[0], h[1] + 0.155, h[2] + 0.03, 0.96, 0.62, 1.12],
      [new THREE.CylinderGeometry(0.075, 0.08, 0.014, 10), 'Head', h[0], h[1] + 0.165, h[2] + 0.145, 1.05, 1, 0.75]
    ],
    peak: (h) => [
      [new THREE.SphereGeometry(0.118, 12, 5, 0, 6.283, 0, 1.55), 'Head', h[0], h[1] + 0.13, h[2] + 0.02, 0.98, 0.98, 1.08],
      [new THREE.CylinderGeometry(0.075, 0.08, 0.014, 10), 'Head', h[0], h[1] + 0.14, h[2] + 0.145, 1.05, 1, 1]
    ],
    knit: (h) => [
      [new THREE.SphereGeometry(0.122, 12, 6, 0, 6.283, 0, 1.6), 'Head', h[0], h[1] + 0.12, h[2] + 0.015, 0.98, 1.1, 1.08],
      [new THREE.IcosahedronGeometry(0.036, 1), 'Head', h[0], h[1] + 0.27, h[2] + 0.015, 1, 1, 1]
    ],
    hat: (h) => [
      [new THREE.CylinderGeometry(0.1, 0.115, 0.1, 12), 'Head', h[0], h[1] + 0.2, h[2] + 0.02, 1, 1, 1.12],
      [new THREE.CylinderGeometry(0.2, 0.2, 0.012, 14), 'Head', h[0], h[1] + 0.155, h[2] + 0.02, 1, 1, 1.08]
    ],
    bow: (h) =>
      [-1, 1].map((s) => [new THREE.IcosahedronGeometry(0.045, 0), 'Head', h[0] + s * 0.045, h[1] + 0.245, h[2], 1.1, 0.8, 0.5]),
    pack: (h, c) => [
      [Paint.soft(0.27, 0.36, 0.14, 0.05), 'Chest', c[0], c[1] - 0.04, c[2] - 0.13, 1, 1, 1],
      [Paint.soft(0.2, 0.15, 0.05, 0.02), 'Chest', c[0], c[1] - 0.12, c[2] - 0.215, 1, 1, 1]
    ],
    bag: (h, c, r) => [[Paint.soft(0.2, 0.3, 0.12, 0.04), 'HandR', r[0] - 0.24, r[1], r[2], 1, 1, 1]],
    /* руки в исходной позе разведены, поэтому трость лежит вдоль руки, а при ходьбе смотрит вниз */
    cane: (h, c, r) => [
      [new THREE.BoxGeometry(0.72, 0.022, 0.022), 'HandR', r[0] - 0.42, r[1], r[2] + 0.02, 1, 1, 1],
      [new THREE.BoxGeometry(0.024, 0.024, 0.13), 'HandR', r[0] - 0.07, r[1], r[2] + 0.02, 1, 1, 1]
    ]
  },
  geo(k, fine) {
    const [from, , , lean, wear] = this.K[k],
      B = PEOPLE['c_' + from].b,
      g = PeopleBox.geo(PEOPLE[(fine ? 'm_' : 'c_') + from]),
      at = (n) => B.find((b) => b[0] === n).slice(2),
      id = (n) => B.findIndex((b) => b[0] === n),
      p = g.attributes.position,
      P = [...p.array],
      N = [],
      U = [],
      C = [],
      J = [...g.attributes.skinIndex.array],
      W = [],
      I = [...g.index.array],
      col = new THREE.Color();
    for (let i = 0; i < p.count; i++) {
      N.push(g.attributes.normal.getX(i), g.attributes.normal.getY(i), g.attributes.normal.getZ(i));
      U.push(g.attributes.uv.getX(i), g.attributes.uv.getY(i));
      C.push(1, 1, 1);
      for (const a of ['getX', 'getY', 'getZ', 'getW']) W.push(g.attributes.skinWeight[a](i));
    }
    const extra = [];
    for (const w in wear) {
      col.set(wear[w]);
      for (const [e, bone, x, y, z, sx, sy, sz, cut] of this.parts[w](at('Head'), at('Chest'), at('HandR'))) {
        const o = P.length / 3,
          q = e.attributes.position,
          n = e.attributes.normal,
          b = id(bone);
        for (let i = 0; i < q.count; i++) {
          let Z = q.getZ(i) * sz;
          /* платок открывает лицо */
          if (cut && Z > 0.045 && Math.abs(q.getX(i)) < 0.085 && q.getY(i) < 0.075) Z = -0.02;
          P.push(x + q.getX(i) * sx, y + q.getY(i) * sy, z + Z);
          N.push(n.getX(i), n.getY(i), n.getZ(i));
          U.push(0, 0);
          C.push(col.r, col.g, col.b);
          J.push(b, 0, 0, 0);
          W.push(1, 0, 0, 0);
          extra.push(o + i);
        }
        if (e.index) for (const i of e.index.array) I.push(o + i);
        else for (let i = 0; i < q.count; i++) I.push(o + i);
      }
    }
    /* сутулость: всё выше пояса чуть уходит вперёд */
    const hip = at('Hips')[1];
    if (lean) for (let i = 0; i < P.length; i += 3) if (P[i + 1] > hip) P[i + 2] += Math.pow(P[i + 1] - hip, 1.3) * lean * 1.4;
    const F = THREE.Float32BufferAttribute,
      r = new THREE.BufferGeometry();
    r.setAttribute('position', new F(P, 3));
    r.setAttribute('normal', new F(N, 3));
    r.setAttribute('uv', new F(U, 2));
    r.setAttribute('color', new F(C, 3));
    r.setAttribute('aJ', new F(J, 4));
    r.setAttribute('aW', new F(W, 4));
    r.setIndex(I);
    this.tint(r, PEOPLE['c_' + from].x, extra);
    return r;
  },
  /* вещи красятся цветом вершин. Находим на картинке человека самое светлое место и делим цвет на него */
  tint(g, x, list) {
    const map = PeopleBox.mat(x).map;
    if (!map) return;
    const go = () => {
      const n = 48,
        c = document.createElement('canvas');
      c.width = c.height = n;
      const q = c.getContext('2d', { willReadFrequently: true });
      q.drawImage(map.image, 0, 0, n, n);
      const D = q.getImageData(0, 0, n, n).data;
      let best = -1,
        at = 0;
      for (let i = 0; i < n * n; i++) {
        const v = D[i * 4 + 3] < 255 ? -1 : Math.min(D[i * 4], D[i * 4 + 1], D[i * 4 + 2]);
        if (v > best) {
          best = v;
          at = i;
        }
      }
      const s = [0, 1, 2].map((k) => Math.max(0.02, Math.pow(D[at * 4 + k] / 255, 2.2))),
        U = g.attributes.uv,
        C = g.attributes.color;
      for (const i of list) {
        U.setXY(i, ((at % n) + 0.5) / n, (Math.floor(at / n) + 0.5) / n);
        C.setXYZ(i, C.getX(i) / s[0], C.getY(i) / s[1], C.getZ(i) / s[2]);
      }
      U.needsUpdate = C.needsUpdate = true;
    };
    if (map.image.complete && map.image.naturalWidth) go();
    else map.image.addEventListener('load', go, { once: true });
  }
};
