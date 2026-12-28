/* Board 121.5 — south.js: Shed — ангары, в которые можно зайти. South — второй аэропорт в южном конце долины. LANDS — новые районы на свободной земле */
'use strict';

/* южный аэропорт: полоса на x = 100, перрон и здание справа */
const SOUTH = { x: 100, z0: 10350, z1: 8750 };

const Shed = {
  tubes: [],
  kit: [],
  /* s: куда открыт, -1 на запад, 1 на восток. Внутри верстаки, стеллажи, лестницы, лампы под крышей */
  put(x, z, s, c, logo) {
    const K = Kit,
      G = '#8a949b',
      D = '#59636b';
    for (const q of [-1, 1]) {
      K.box(x, 0, z + q * 44, 74, 21, 4, c);
      for (let i = 0; i < 6; i++) K.box(x - 31 + i * 12.4, 0, z + q * 41.6, 1.1, 20, 0.9, D, 9, 0, 1);
    }
    K.box(x - s * 35, 0, z, 4, 21, 88, c);
    K.box(x + s * 36, 16.5, z, 3, 4.5, 86, c);
    K.box(x, 21, z, 78, 1, 94, '#f0f3f4');
    K.roof(x, 22, z, 96, 9, 78, '#6d7881', -Math.PI / 2);
    for (let i = 0; i < 5; i++) {
      K.box(x - 28 + i * 14, 19.2, z, 0.7, 1.3, 84, G, 9, 0, 1);
      for (const b of [-26, 0, 26]) this.tubes.push([x - 21 + i * 14 - (i === 4 ? 14 : 0), 19.6, z + b]);
    }
    K.box(x + s * 37.8, 17, z, 0.6, 3.4, 30, logo, 9, 0, 1);
    K.land(x, z, 76, 86, '#8f9599', 4);
    K.land(x, z, 70, 0.5, '#e2b21f', 5);
    for (const q of [-1, 1]) {
      K.land(x, z + q * 33, 70, 0.4, '#c4342c', 5);
      K.land(x, z + q * 37.5, 70, 8, '#7a8186', 4.5);
    }
    for (let i = 0; i < 9; i++) K.land(x + s * 36.5, z - 38 + i * 9.5, 1.6, 4.7, '#e2b21f', 5.1);
    /* контора у задней стены и рабочие места вдоль боковых */
    K.box(x - s * 28.5, 0, z - 31, 9, 3.4, 15, '#dfe3e6', 4);
    K.box(x - s * 28.5, 3.4, z - 31, 9.6, 0.3, 15.6, D, 9, 0, 1);
    K.block(x - s * 28.5, z - 31, 9, 15, 3.3);
    this.kit.push([x, 0, z + 38.6, 0], [x, 0, z - 38.6, Math.PI]);
    K.block(x, z + 38.8, 44, 3.4, 2);
    K.block(x + s * 6, z - 38.8, 40, 3.4, 2);
    this.steps = this.steps || [];
    this.steps.push([x + s * 4, 0, z + 25, s > 0 ? 0.3 : -0.3], [x - s * 12, 0, z - 24, Math.PI]);
  },
  /* ряд у стены: верстаки с тисками, шкафы с инструментом, бочки, колёса, стеллаж */
  bench() {
    const S = Ramp.S,
      B = new THREE.CylinderGeometry(0.3, 0.3, 0.9, 12),
      T = new THREE.TorusGeometry(0.42, 0.18, 7, 16),
      L = [],
      W = '#a9835a',
      K = '#3a434b',
      R = '#c4342c';
    for (const x of [-19, -14.5, 6]) {
      L.push(
        [S(3.4, 0.1, 1.1), W, x, 0.95, 0.5],
        [S(3.2, 0.08, 0.9), K, x, 0.25, 0.5],
        [S(0.3, 0.3, 0.3), '#5d7c8c', x + 1.1, 1.15, 0.3],
        [S(3.2, 1.2, 0.06), '#6f7a82', x, 1.95, 1.05]
      );
      for (const a of [-1.55, 1.55]) L.push([S(0.12, 0.95, 0.9), K, x + a, 0.47, 0.5]);
      for (let i = 0; i < 9; i++)
        L.push([S(0.06, 0.4 + (i % 3) * 0.12, 0.05), i % 2 ? '#d5dade' : R, x - 1.4 + i * 0.35, 1.95, 1.0]);
    }
    for (const [x, c] of [
      [-10.6, R],
      [-9.2, R],
      [9.6, '#2b5c8f'],
      [11, '#2b5c8f']
    ]) {
      L.push([S(1.25, 1.5, 0.75), c, x, 0.85, 0.6]);
      for (let i = 0; i < 5; i++) L.push([S(1.0, 0.05, 0.05), '#e4e8ea', x, 0.35 + i * 0.26, 0.2]);
    }
    for (let i = 0; i < 6; i++)
      L.push([
        B,
        ['#2f6a8c', '#e0a21a', '#2f6a8c'][i % 3],
        -6.6 + (i % 3) * 0.66,
        0.45,
        0.35 + Math.floor(i / 3) * 0.66
      ]);
    for (let i = 0; i < 4; i++)
      for (const y of [0.2, 0.56, 0.92]) L.push([T, '#1d2126', -2.6 + i * 1.05, y, 0.6, Math.PI / 2]);
    for (let y = 0; y < 4; y++) {
      L.push([S(5.4, 0.08, 1.0), '#7d868c', 16.4, 0.3 + y * 0.8, 0.6]);
      for (let i = 0; i < 6; i++)
        L.push([
          S(0.62, 0.42, 0.7),
          ['#c79a45', '#8a6b3d', '#4b7d4a', '#b0523a'][(i + y) % 4],
          14.2 + i * 0.86,
          0.56 + y * 0.8,
          0.6
        ]);
    }
    for (const a of [-2.7, 2.7])
      for (const b of [0.15, 1.05]) L.push([S(0.08, 3.2, 0.08), K, 16.4 + a, 1.6, b]);
    return Forge.join(L);
  },
  /* площадка механика: лесенка на колёсах */
  stand() {
    const S = Ramp.S,
      Y = '#e6a817',
      G = '#9aa4ac',
      L = [[S(1.6, 0.1, 1.4), G, 0, 2.6, -0.9]];
    for (let i = 0; i < 9; i++) L.push([S(1.2, 0.06, 0.28), G, 0, 0.3 + i * 0.27, 1.9 - i * 0.24]);
    for (const s of [-1, 1]) {
      L.push(
        [S(0.07, 0.12, 3.3), Y, s * 0.66, 1.42, 0.9, 0.85],
        [S(0.05, 0.05, 1.4), Y, s * 0.78, 3.6, -0.9]
      );
      for (const z of [-1.5, -0.3]) L.push([S(0.08, 3.5, 0.08), Y, s * 0.72, 1.8, z]);
    }
    Forge.wheels(L, 1.5, 0.3, [-1.4, 1.7], 0.1);
    return Forge.join(L);
  },
  /* всё, что накопили, ставим одним рисованием на вид */
  build(scene) {
    const add = (g, L, m) => {
        const q = Kit.put(g, L);
        if (m) q.material = m;
        scene.add(q);
        return q;
      },
      one =
        this.geo ||
        (this.geo = {
          bench: this.bench(),
          stand: this.stand(),
          tube: new THREE.BoxGeometry(5.5, 0.12, 0.5)
        }),
      out = [
        add(one.bench, this.kit),
        add(one.stand, this.steps),
        add(
          one.tube,
          this.tubes.map((q) => [...q, 0]),
          this.glow || (this.glow = new THREE.MeshBasicMaterial({ color: 0xfff6dc }))
        )
      ];
    this.tubes = [];
    this.kit = [];
    this.steps = [];
    return out;
  }
};

const South = {
  lay(P, park, V, M, R, masts) {
    const K = Kit,
      W = '#f4f4ee',
      A = '#8f9498',
      Y = '#e2b21f',
      E = -Math.PI / 2,
      { x: X, z0, z1 } = SOUTH,
      L = z0 - z1,
      Z = (z0 + z1) / 2,
      T = JETS;
    /* полоса и рулёжки */
    K.land(X, Z, 170, L + 180, '#a3c078', 1);
    K.land(X, Z, 50, L + 40, '#8b8f93', 3);
    K.land(X, Z, 44, L, '#55595e', 4);
    for (let z = z0 - 90; z > z1 + 60; z -= 70) K.land(X, z, 1, 36, W, 5);
    for (const s of [-1, 1]) {
      K.land(X + s * 20.6, Z, 0.9, L, W, 5);
      for (const e of [z0 - 30, z1 + 30])
        for (let i = 0; i < 6; i++) K.land(X + s * (4 + i * 2.7), e, 1.7, 36, W, 5);
    }
    for (const z of [z0 - 60, 9620, z1 + 60]) {
      K.land(165, z, 100, 24, A, 2);
      K.land(165, z, 100, 0.6, Y, 5);
    }
    K.land(205, Z, 22, L, A, 2);
    K.land(205, Z, 0.6, L, Y, 5);
    K.land(345, 9560, 270, 1440, '#9a9fa3', 2);
    K.land(-20, 9200, 200, 20, A, 2);
    K.land(-110, 9250, 80, 520, '#8f9498', 2);
    /* здание: волна из трёх стеклянных корпусов, галереи, вышка, стоянка */
    for (const [z, h] of [
      [9930, 13],
      [9620, 20],
      [9310, 13]
    ]) {
      K.box(505, 0, z, 56, h, 300, '#dfe5ea', 2);
      K.box(505, h, z, 70, 1.6, 312, '#ffffff');
      K.box(505, h + 1.6, z, 40, 1.4, 270, '#b9c6cf', 9, 0, 1);
    }
    K.box(474.6, 14, 9620, 1.2, 4, 90, '#0f5a7a', 9, 0, 1);
    K.box(560, 0, 9140, 30, 8, 26, '#d5dbe0', 1);
    K.box(560, 0, 9140, 10, 40, 10, '#eceff1', 9);
    K.box(560, 40, 9140, 18, 6, 18, '#31505f', 2);
    K.box(560, 46, 9140, 21, 1.4, 21, '#0f5a7a');
    K.land(610, 9620, 120, 900, '#7f858a', 2);
    for (let r = 0; r < 4; r++)
      for (let i = 0; i < 60; i++) {
        const x = 580 + r * 18 + (r % 2 ? -4 : 0),
          z = 10000 - i * 12;
        K.land(x, z + 6, 6, 0.3, W, 5);
        if (R() < 0.55) P.parked.push([x, 0, z, E * (R() < 0.5 ? 1 : -1), 1, P.paint(R())]);
      }
    for (let z = 9180; z < 10060; z += 26) Grove.add('oak2', 664, z, 0.9);
    /* стоянки у здания */
    for (let i = 0; i < 9; i++) {
      const z = 9930 - i * 78;
      K.land(410, z, 100, 0.6, Y, 5);
      K.box(458, 4.6, z + 11, 34, 4, 4, '#cfd6dc', 1, 0, 1);
      K.box(443, 0, z + 11, 1.6, 4.6, 1.6, '#7b858d', 9, 0, 1);
      if (i % 4 === 3) continue;
      const c = T[(i * 5 + 2) % 6];
      park(432, z, E, c);
      P.takes.push({ x: 432, z, head: 90, kind: 'liner', col: c, i: P.jets.length - 1, set: 'jet' });
      V.fuel.push([424, 0, z - 17, E]);
      K.block(424, z - 17, 9, 3, 3);
      V.lift.push([436, 0, z - 6.5, Math.PI + 0.1]);
      V.carts.push([414, 0, z + 9, E]);
      V.tug.push([452, 0, z, -E]);
      M.push([425, z + 7, 0, 1.2], [427, z - 9, 2, -1], [448, z + 3, 1, E]);
    }
    /* аэроклуб за полосой */
    for (let i = 0; i < 8; i++) {
      const z = 9470 - i * 34;
      K.land(-110, z, 60, 22, '#9a9fa3', 2.2);
      P.small.push([-115, 0, z, -E]);
      P.takes.push({ x: -115, z, head: 90, kind: 'prop', col: '', i: P.small.length - 1, set: 'small' });
    }
    for (let i = 0; i < 3; i++) {
      K.box(-190, 0, 9440 - i * 80, 34, 9, 64, ['#a8b5ae', '#b9a78f', '#9fb0c4'][i], 9);
      K.roof(-190, 9, 9440 - i * 80, 66, 7, 36, '#69747c', E);
    }
    /* два ангара и машины спасателей */
    Shed.put(425, 8960, -1, '#a9c0cc', '#0f5a7a');
    Shed.put(425, 8855, -1, '#c9b99a', '#c4342c');
    park(425, 8960, -E, T[1]);
    P.takes.push({ x: 425, z: 8960, head: -90, kind: 'liner', col: T[1], i: P.jets.length - 1, set: 'jet' });
    for (const q of [-18, 18]) {
      V.biz.push([425, 0, 8855 + q, -E]);
      P.takes.push({
        x: 425,
        z: 8855 + q,
        head: -90,
        kind: 'small',
        col: '',
        i: V.biz.length - 1,
        set: 'biz'
      });
    }
    M.push([412, 8972, 1, 0.5], [436, 8948, 0, 2]);
    K.box(270, 0, 10290, 60, 9, 26, '#c9463c', 9);
    for (let i = 0; i < 3; i++) {
      V.fire.push([255 + i * 12, 0, 10262, 0]);
      M.push([262 + i * 12, 10256, 1, 0]);
    }
    V.amb.push([300, 0, 10262, 0]);
    V.police.push([310, 0, 10262, 0], [318, 0, 10262, 0]);
    for (let i = 0; i < 3; i++) V.coach.push([548, 0, 9560 - i * 16, 0]);
    /* склады к северу от площади */
    for (let i = 0; i < 6; i++) {
      const x = 850 + (i % 3) * 110,
        z = 9110 - Math.floor(i / 3) * 120;
      K.land(x, z, 100, 104, '#8f9498', 2);
      K.box(x, 0, z, 74, 12, 60, ['#b7c0c7', '#c8b99b', '#a9b7a6'][i % 3], 9);
      K.roof(x, 12, z, 64, 6, 76, '#6d7881', E);
    }
    /* поля и солнечные панели за полосой: тут самолёты заходят низко, домов нет */
    for (let i = 0; i < 6; i++)
      for (let j = 0; j < 8; j++) {
        const x = -165 + i * 142,
          z = 11560 - j * 128;
        if (z < 10640) continue;
        if (Math.abs(x - X) < 40 && z < 10900) continue;
        K.land(
          x,
          z,
          134,
          120,
          ['#a9b04a', '#7f9f57', '#c2a65a', '#6f8f3e', '#8aa962'][(i * 3 + j * 2) % 5],
          1.5
        );
        if ((i + j) % 4 === 1)
          for (let q = 0; q < 6; q++) K.box(x, 0.6, z - 45 + q * 18, 118, 1.6, 5, '#1d3f63', 2, 0, 1);
        else if ((i + j) % 3) for (let q = 0; q < 10; q++) K.land(x, z - 54 + q * 12, 128, 4, '#6b7f3a', 1.6);
        if (i % 2) Grove.row(x + 68, z, 0, 0.7);
      }
    for (let z = 10150; z > 8820; z -= 170) masts.push([474, 0, z, E]);
  },
  near(x, z) {
    return (
      (x > 40 && x < 640 && z > 8640 && z < 10470) ||
      (x > -160 && x <= 40 && z > 8900 && z < 9520) ||
      (x > 40 - 90 && x < 210 && z > SOUTH.z1 - 90 && z < SOUTH.z0 + 90)
    );
  }
};

/* новые районы. Клетка есть, только если под ней ровная земля и рядом нет посёлка */
const LANDS = {
  names: {
    bay: 'Набережная',
    green: 'Сады',
    tech: 'Технопарк',
    campus: 'Университетский',
    air: 'Аэрогородок'
  },
  /* клетка на ровном месте? */
  flat(T, i, j) {
    const x = T.x0 + (i + 0.5) * T.bx,
      z = T.z0 - (j + 0.5) * T.bz,
      X = Math.abs(x) + T.bx / 2 + 40;
    if (X > Alps.floor(z + T.bz / 2) || z - T.bz / 2 < -4290) return false;
    for (const [a, b] of VILLAGES)
      if (Math.abs(x - a) < 130 + T.bx / 2 + 14 && Math.abs(z - b) < 180 + T.bz / 2 + 14) return false;
    return !(z < -3190 && Math.abs(x) < 1580);
  },
  list(r) {
    const L = [],
      add = (q, x0, z0, nx, nz, core0, spots) => {
        const T = { q, low: true, far: 1, seed: 1000 + L.length * 777, x0, z0, nx, nz, core0, spots };
        T.has = (i, j) => i >= 0 && j >= 0 && i < nx && j < nz && LANDS.flat(T, i, j);
        L.push(T);
      };
    add(
      'bay',
      830,
      5720,
      19,
      20,
      [4, 15],
      [
        ['square', 4, 14, 1, 1],
        ['park', 7, 15, 2, 3],
        ['sport', 2, 11, 2, 2],
        ['school', 6, 13, 1, 1],
        ['market', 3, 17, 1, 1],
        ['garden', 11, 17, 2, 2],
        ['pool', 9, 18, 1, 1],
        ['clinic', 2, 18, 1, 1],
        ['stadium', 13, 18, 2, 2]
      ]
    );
    add(
      'green',
      -830 - 19 * 142,
      5720,
      19,
      20,
      [14, 15],
      [
        ['square', 14, 15, 1, 1],
        ['botan', 10, 17, 2, 2],
        ['garden', 12, 13, 2, 2],
        ['church', 15, 17, 1, 1],
        ['school', 13, 17, 1, 1],
        ['mill', 7, 18, 1, 1],
        ['mill', 5, 19, 1, 1],
        ['zoo', 8, 16, 2, 2],
        ['sport', 15, 12, 2, 2]
      ]
    );
    add(
      'tech',
      830,
      -2520,
      21,
      13,
      [11, 4],
      [
        ['works', 14, 1, 3, 4],
        ['square', 11, 4, 1, 1],
        ['depo', 8, 1, 2, 1],
        ['gas', 6, 3, 1, 1],
        ['tv', 18, 6, 1, 1],
        ['garden', 8, 7, 2, 2],
        ['obser', 19, 1, 1, 1],
        ['fire', 12, 8, 1, 1]
      ]
    );
    add(
      'campus',
      -830 - 21 * 142,
      -2520,
      21,
      13,
      [10, 4],
      [
        ['uni', 10, 4, 1, 1],
        ['libr', 11, 4, 1, 1],
        ['square', 9, 5, 1, 1],
        ['park', 6, 5, 2, 3],
        ['sport', 13, 6, 2, 2],
        ['planet', 10, 6, 1, 1],
        ['uni', 8, 2, 1, 1],
        ['pool', 14, 3, 1, 1],
        ['garden', 2, 3, 2, 2]
      ]
    );
    add(
      'air',
      -1110,
      11250,
      6,
      18,
      [2, 10],
      [
        ['square', 3, 9, 1, 1],
        ['sport', 1, 4, 2, 2],
        ['school', 4, 7, 1, 1],
        ['garden', 1, 12, 2, 2],
        ['church', 4, 13, 1, 1]
      ]
    );
    add(
      'air',
      690,
      11250,
      3,
      15,
      [1, 8],
      [
        ['hotel', 0, 8, 1, 1],
        ['gas', 1, 10, 1, 1],
        ['garden', 1, 3, 2, 2]
      ]
    );
    for (const T of L)
      T.spots = T.spots.filter(([, a, b, c, d]) => {
        T.bx = 142;
        T.bz = 128;
        for (let p = 0; p < c; p++) for (let q = 0; q < d; q++) if (!T.has(a + p, b + q)) return false;
        return true;
      });
    return L;
  },
  /* что стоит в клетке */
  kind(T, i, j) {
    const d = Math.hypot(i - T.core0[0], (j - T.core0[1]) * 0.8),
      h = Kit.hash(i * 3 + 1, j * 5 + T.seed);
    switch (T.q) {
      case 'bay':
        return d < 1.6
          ? ['core', 1.6]
          : d < 4
            ? ['newer', d]
            : d < 6.5
              ? ['slabs', d + 2]
              : h < 0.6
                ? ['rowh', d]
                : ['homes', 9];
      case 'green':
        return d < 2.2 ? ['mid', 4] : h < 0.45 ? ['homes', 9] : h < 0.7 ? ['glass', 9] : ['rowh', d];
      case 'tech':
        return d < 1.8 ? ['core', 1.8] : d < 3.6 ? ['newer', d] : h < 0.75 ? ['indus', 9] : ['slabs', 7];
      case 'campus':
        return d < 3 ? ['mid', 4] : d < 5.6 ? ['newer', d] : h < 0.5 ? ['slabs', 7] : ['rowh', 8];
      default:
        return h < 0.55 ? ['rowh', 8] : h < 0.8 ? ['slabs', 7] : ['homes', 9];
    }
  }
};
/* цеха и склады; теплицы с огородами */
Object.assign(Town.prototype, {
  indus(x, z, w, l, R, pick) {
    const K = Kit,
      c = pick(['#b7c0c7', '#c8b99b', '#a9b7a6', '#c2a79a', '#aebccb']);
    K.land(x, z, w, l, '#92979a', 2.8);
    const m = Math.floor(R() * 3);
    if (m === 0)
      for (const s of [-1, 1]) {
        K.box(x, 0, z + s * l * 0.26, w * 0.82, 13, l * 0.36, c, 9);
        K.roof(x, 13, z + s * l * 0.26, l * 0.38, 6, w * 0.84, '#6d7881', Math.PI / 2);
        for (let i = 0; i < 4; i++)
          K.box(x - w * 0.3 + i * w * 0.2, 0, z + s * l * 0.075, 7, 6, 0.5, '#59636b', 9, 0, 1);
      }
    else if (m === 1) {
      K.box(x - w * 0.2, 0, z, w * 0.46, 17, l * 0.8, c, 1);
      K.box(x - w * 0.2, 17, z, w * 0.3, 3, l * 0.5, '#8d979e', 9);
      for (let i = 0; i < 6; i++) {
        K.box(x + w * 0.2 + (i % 2) * 19, 0, z - 30 + Math.floor(i / 2) * 27, 13, 20, 13, '#e6eaec', 9);
        K.box(
          x + w * 0.2 + (i % 2) * 19,
          0,
          z - 30 + Math.floor(i / 2) * 27,
          13,
          20,
          13,
          '#dce1e4',
          9,
          Math.PI / 4,
          1
        );
      }
    } else {
      for (let i = 0; i < 3; i++) {
        K.box(x - w * 0.3 + i * w * 0.3, 0, z - l * 0.16, w * 0.26, 11, l * 0.5, c, 4);
        K.roof(x - w * 0.3 + i * w * 0.3, 11, z - l * 0.16, w * 0.27, 5, l * 0.52, '#7d8890');
      }
      for (let i = 0; i < 10; i++)
        K.box(
          x - w * 0.4 + i * 10,
          0,
          z + l * 0.34,
          7,
          2.7 + (i % 2) * 2.7,
          13,
          ['#b4452f', '#2f6a8c', '#d49a2a', '#4b7d4a'][i % 4],
          9,
          0,
          1
        );
    }
  },
  glass(x, z, w, l, R) {
    const K = Kit;
    K.land(x, z, w, l, '#86a45a', 2.8);
    const g = R() < 0.55;
    for (let i = 0; i < 5; i++) {
      const X = x - w * 0.4 + i * w * 0.2;
      if (g) {
        K.box(X, 0, z, w * 0.16, 4, l * 0.86, '#cfe3e6', 2, 0, 1);
        K.roof(X, 4, z, w * 0.17, 2.6, l * 0.87, '#b9d6dc');
      } else
        for (let q = 0; q < 4; q++)
          K.land(
            X,
            z - l * 0.36 + q * l * 0.24,
            w * 0.17,
            l * 0.2,
            ['#6f8f3e', '#a9b04a', '#5d8a3f', '#8a6b45'][(i + q) % 4],
            2.9
          );
    }
    K.block(x, z, g ? w * 0.96 : 0, g ? l * 0.86 : 0, 5);
    K.box(x + w * 0.42, 0, z + l * 0.42, 8, 4.6, 7, '#d9b08c', 0);
    K.roof(x + w * 0.42, 4.6, z + l * 0.42, 8, 3, 9, '#8c4530');
    for (let i = 0; i < 5; i++) Grove.leaf(R, x - w * 0.46 + i * w * 0.2, z + l * 0.47, 0.7);
  },
  /* занято ли место этим городом */
  covers(X, Z, m) {
    const [x, z] = Bend.back(X, Z),
      i = (x - this.x0) / this.bx,
      j = (this.z0 - z) / this.bz,
      a = m / this.bx,
      b = m / this.bz;
    if (i < -a || j < -b || i > this.nx + a || j > this.nz + b) return false;
    if (!this.has) return true;
    for (const p of [i - a, i + a])
      for (const q of [j - b, j + b]) if (this.has(Math.floor(p), Math.floor(q))) return true;
    return false;
  }
});
