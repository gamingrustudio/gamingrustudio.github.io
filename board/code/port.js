/* Board 121.5 — port.js: Port — аэропорт: вторая полоса, перрон, вокзал, ангары, вышка, самолёты на стоянках,
   машины, которые их обслуживают, люди и пожарные, которые ждут борт 215 */
'use strict';

const JETS = ['#2b5c8f', '#c4342c', '#2f7d5b', '#e08a1e', '#5a3f86', '#1f8d9c'];

class Port {
  constructor(scene) {
    this.scene = scene;
    this.t = 0;
    this.takes = [];
    this.movers = [];
    this.draw();
  }
  draw() {
    const K = Kit,
      W = '#f4f4ee',
      A = '#8f9498',
      Y = '#e2b21f',
      E = -Math.PI / 2;
    let sd = 77;
    const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    /* вторая полоса слева и рулёжки между полосами */
    const X2 = -240,
      Z2 = -1500,
      L2 = 2500;
    K.land(X2, Z2, 150, L2 + 200, '#a3c078', 1);
    K.land(X2, Z2, 48, L2 + 40, '#8b8f93', 3);
    K.land(X2, Z2, 42, L2, '#5a5e63', 4);
    for (let z = Z2 + L2 / 2 - 90; z > Z2 - L2 / 2 + 70; z -= 70) K.land(X2, z, 1, 36, W, 5);
    for (const s of [-1, 1]) {
      K.land(X2 + s * 19.6, Z2, 0.9, L2, W, 5);
      for (let i = 0; i < 6; i++) K.land(X2 + s * (4 + i * 2.6), Z2 + L2 / 2 - 30, 1.7, 36, W, 5);
    }
    for (const z of [-420, -1100, -1900, -2550]) {
      K.land(-125, z, 200, 22, A, 2);
      K.land(-125, z, 200, 0.6, Y, 5);
    }
    K.land(-150, Z2, 20, 2300, A, 2);
    K.land(-150, Z2, 0.6, 2300, Y, 5);
    /* корпуса четырёх огней высоты у полосы */
    for (let i = 0; i < 4; i++) {
      K.box(-RUNWAY.half - 12 - i * 6, 0.2, RUNWAY.mark, 1.0, 0.8, 0.9, '#e07b1e', 9, 0, 1);
      K.box(-RUNWAY.half - 12 - i * 6, 0, RUNWAY.mark, 0.7, 0.2, 0.6, '#5a6066', 9, 0, 1);
    }
    /* рулёжка вдоль главной полосы, перрон, разметка стоянок */
    K.land(80, -200, 110, 26, A, 2);
    for (const z of [-900, -1500, -2300]) {
      K.land(80, z, 110, 24, A, 2);
      K.land(80, z, 110, 0.6, Y, 5);
    }
    K.land(130, -1450, 0.6, 2700, Y, 5.2);
    K.land(300, -1230, 330, 1700, '#9a9fa3', 2);
    K.land(300, -2400, 330, 620, '#9a9fa3', 2);
    /* бетон доходит до самых стен */
    K.land(471, -1200, 16, 1230, '#9a9fa3', 2.1);
    K.land(205, -1230, 0.6, 1640, Y, 5);
    K.land(168, -1230, 9, 1640, '#83888c', 3);
    for (let z = -420; z > -2040; z -= 24) K.land(168, z, 0.4, 10, W, 5);
    /* вокзал: длинный стеклянный корпус, высокий зал посередине, крылья, галереи к самолётам */
    Terminal.build(this.scene, 505, -1200, 600, 26);
    K.land(546, -1200, 26, 70, '#9a9fa3', 2.9);
    /* двери: к самолётам и на площадь */
    K.land(468, -1215, 16, 16, '#9a9fa3', 2.9);
    for (const [x, z] of [
      [474.4, -1215],
      [535.6, -1200]
    ]) {
      K.box(x, 0, z, 1.4, 3.3, 5.6, '#1d2a34', 9, 0, 1);
      K.box(x, 3.3, z, 2.6, 0.7, 7, '#ffb000', 9, 0, 1);
    }
    /* вышка диспетчера Марка */
    K.box(560, 0, -1930, 46, 9, 34, '#d5dbe0', 1);
    Terminal.tower(this.scene, 560, -1930, 58);
    /* ангары: тёмные ворота, внутри виден самолёт, крыша двускатная */
    this.jets = [];
    const park = (x, z, r, c) => {
      this.jets.push([x, 0, z, r, 1, c]);
      K.block(x, z, 28, 10, 8);
    };
    /* пожарная часть, грузовой двор с контейнерами, баки с топливом, радар */
    K.box(205, 0, -2680, 80, 9, 26, '#c9463c', 9);
    K.box(172, 0, -2680, 12, 20, 12, '#e9e2d8', 0);
    for (let i = 0; i < 5; i++) K.box(180 + i * 14, 0, -2666.6, 10, 6, 0.6, '#f4f4ee', 9, 0, 1);
    K.box(440, 0, -330, 90, 14, 150, '#b7c0c7', 9);
    K.box(440, 0, -470, 90, 11, 80, '#c8b99b', 9);
    for (let i = 0; i < 70; i++)
      K.box(
        330 + (i % 7) * 9,
        Math.floor(R() * 2) * 2.6,
        -270 - Math.floor(i / 7) * 14,
        6,
        2.6,
        12,
        ['#b4452f', '#2f6a8c', '#d49a2a', '#4b7d4a', '#8b8f94'][Math.floor(R() * 5)],
        9,
        0,
        1
      );
    for (let i = 0; i < 6; i++) {
      const x = 600 + (i % 2) * 42,
        z = -2230 - Math.floor(i / 2) * 44;
      K.box(x, 0, z, 28, 13, 28, '#eef1f2');
      K.box(x, 0, z, 28, 13, 28, '#e4e9eb', 9, Math.PI / 4, 1);
    }
    this.dish = new THREE.Mesh(
      K.merge([
        [new THREE.BoxGeometry(1, 1, 1), '#d3231c', 0, 0, 0, 12, 3.4, 0.8],
        [new THREE.BoxGeometry(1, 1, 1), '#7b858d', 0, -2.4, 0, 1, 3, 1]
      ]),
      K.mat()
    );
    this.dish.position.set(640, 24, -2060);
    this.dish.renderOrder = 10;
    this.scene.add(this.dish);
    K.box(640, 0, -2060, 7, 20, 7, '#dfe3e6');
    /* вход: площадь, козырёк, дорога к вокзалу, большая парковка, гостиница */
    K.land(640, -1230, 170, 1300, '#7f858a', 2);
    K.land(560, -1200, 16, 1240, '#5a5f64', 3);
    K.land(585, -1200, 12, 1240, '#5a5f64', 3);
    for (let z = -600; z > -1800; z -= 20) {
      K.land(572, z, 3, 12, '#6f9450', 4);
      if (z < -1290 || z > -1110) Grove.add(z % 40 ? 'oak3' : 'bush', 572, z, 0.7);
    }
        for (let i = 0; i < 6; i++) K.land(575, -1150 - i * 5, 34, 2.4, W, 5);
    this.parked = [];
    for (let r = 0; r < 6; r++)
      for (let i = 0; i < 88; i++) {
        const x = 612 + r * 18 + (r % 2 ? -4 : 0),
          z = -680 - i * 12;
        if (z < -1130 && z > -1270) continue;
        if (i % 1 === 0) K.land(x, z + 6, 6, 0.3, W, 5);
        if (R() < 0.62) this.parked.push([x, 0, z, E * (R() < 0.5 ? 1 : -1), 1, this.paint(R())]);
      }
    K.box(690, 0, -590, 42, 34, 20, '#e6d9c2', 3);
    K.box(690, 34, -590, 30, 6, 12, '#7a4c3a', 9);
    for (let z = -640; z > -1820; z -= 26)
      if (![-620, -1200, -1800].some((q) => Math.abs(q - z) < 14)) Grove.add('oak2', 733, z, 0.95);
    for (let i = 0; i < 12; i++) Grove.add(i % 2 ? 'fir1' : 'birch', 650 + i * 7, -560 - (i % 3) * 9, 0.8);
    /* стоянки: самолёт носом к вокзалу, галерея и вся бригада вокруг */
    const G = K.geo,
      V = {
        cargo: [],
        trash: [],
        tractor: [],
        van2: [],
        amb: [],
        police: [],
        coach: [],
        biz: [],
        fuel: [],
        stairs: [],
        carts: [],
        lift: [],
        tug: [],
        bus: [],
        van: []
      },
      M = [],
      T = JETS,
      bridges = [];
    for (let i = 0; i < 15; i++) {
      const z = -640 - i * 78,
        far = i % 5 === 4;
      K.land(410, z, 100, 0.6, Y, 5);
      K.land(352, z - 39, 70, 0.3, '#c4342c', 5);
      bridges.push([470, 0, z + 11, 0]);
      K.block(457, z + 11, 28, 4, 8, 4.2);
      if (far) {
        V.tug.push([468, 0, z - 20, E]);
        M.push([466, z - 14, 1, 0]);
        continue;
      }
      park(432, z, E, T[(i * 5) % 6]);
      this.takes.push({
        x: 432,
        z,
        head: 90,
        kind: 'liner',
        col: T[(i * 5) % 6],
        i: this.jets.length - 1,
        set: 'jet'
      });
      V.fuel.push([424, 0, z - 17, E]);
      K.block(424, z - 17, 9, 3, 3);
      if (i % 3 === 0) {
        V.cargo.push([401, 0, z - 24, 0.3]);
        K.block(401, z - 24, 4, 8, 3);
      }
      if (i % 4 === 1) {
        V.trash.push([462, 0, z - 22, 0]);
        K.block(462, z - 22, 3, 8, 3);
      }
      V.tractor.push([441, 0, z + 24, E]);
      K.block(441, z + 24, 5, 3, 3);
      V.lift.push([436, 0, z - 6.5, Math.PI + 0.1]);
      V.carts.push([414, 0, z + 9, E]);
      if (i % 2) V.stairs.push([420.5, 0, z + 8.5, 0]);
      V.tug.push([452, 0, z, -E]);
      V.van2.push([398, 0, z + 20, E]);
      M.push(
        [425, z + 7, 0, 1.2],
        [427, z - 9, 2, -1],
        [448, z + 3, 1, E],
        [447, z - 3.5, 0, E],
        [413, z + 6, 2, 2],
        [402, z - 14, 3, R() * 6]
      );
    }
    /* малая авиация за второй полосой */
    for (let i = 0; i < 9; i++) {
      K.land(-330, -900 - i * 30, 60, 22, '#8f9498', 2);
      this.small = this.small || [];
      this.small.push([-335, 0, -900 - i * 30, -E + (R() - 0.5) * 0.2]);
      this.takes.push({ x: -335, z: -900 - i * 30, head: -90, kind: 'prop', col: '', i, set: 'small' });
    }
    for (let i = 0; i < 4; i++) {
      K.land(-335, -1290 - i * 42, 70, 34, '#8f9498', 2);
      V.biz.push([-335, 0, -1290 - i * 42, -E]);
      this.takes.push({ x: -335, z: -1290 - i * 42, head: -90, kind: 'small', col: '', i, set: 'biz' });
    }
    for (let i = 0; i < 4; i++) V.coach.push([567, 0, -1100 - i * 15, 0]);
    for (let i = 0; i < 4; i++) {
      K.box(-390, 0, -880 - i * 75, 34, 8, 60, ['#a8b5ae', '#b9a78f'][i % 2], 9);
      K.roof(-390, 8, -880 - i * 75, 62, 6, 36, '#69747c', E);
    }
    K.box(-392, 0, -1210, 24, 7, 40, '#e8dcc6', 1);
    K.roof(-392, 7, -1210, 42, 5, 28, '#7a4c3a', E);
    /* пожарные и скорая ждут борт 215 у полосы, мачты со светом, люди */
    V.fire = [];
    for (let i = 0; i < 7; i++) {
      V.fire.push([58 + (i % 2) * 7, 0, -560 - i * 120, 0.25]);
      M.push([53, -566 - i * 120, 1, E], [55, -574 - i * 120, 0, E]);
    }
    for (let i = 0; i < 3; i++) {
      (i < 2 ? V.amb : V.police).push([60, 0, -1480 - i * 40, 0.2]);
      M.push([56, -1486 - i * 40, 1, E]);
    }
    for (let i = 0; i < 46; i++) M.push([566 + R() * 12, -720 - R() * 960, 3 + (i % 3), R() * 6]);
    for (let i = 0; i < 14; i++) M.push([200 + R() * 170, -620 - R() * 1100, i % 3, R() * 6]);
    /* ангары открыты: внутри самолёты, верстаки и механики. Любой самолёт можно взять */
    [
      ['#aebac4', -2130],
      ['#c5b28a', -2235],
      ['#9fb0a2', -2340],
      ['#aebac4', -2445],
      ['#b79a8c', -2550]
    ].forEach(([c, z], i) => {
      Shed.put(425, z, -1, c, ['#2b5c8f', '#c4342c', '#2f7d5b', '#e08a1e', '#5a3f86'][i]);
      if (i % 2 === 0) {
        park(425, z, -E, JETS[i]);
        this.takes.push({
          x: 425,
          z,
          head: -90,
          kind: 'liner',
          col: JETS[i],
          i: this.jets.length - 1,
          set: 'jet'
        });
        M.push([410, z + 12, 1, 0.6], [437, z - 14, 0, 2.4], [404, z - 20, 2, 1]);
      } else {
        for (const q of [-19, 19]) {
          V.biz.push([425, 0, z + q, -E]);
          this.takes.push({
            x: 425,
            z: z + q,
            head: -90,
            kind: 'small',
            col: '',
            i: V.biz.length - 1,
            set: 'biz'
          });
        }
        this.small.push([402, 0, z, -E]);
        this.takes.push({
          x: 402,
          z,
          head: 90,
          kind: 'prop',
          col: '',
          i: this.small.length - 1,
          set: 'small'
        });
        M.push([414, z + 6, 0, 1], [435, z - 3, 1, 4]);
      }
    });
    const masts = [];
    for (let z = -500; z > -2050; z -= 170) masts.push([474, 0, z, E]);
    for (let z = -2100; z > -2650; z -= 170) masts.push([470, 0, z, E]);
    South.lay(this, park, V, M, R, masts);
    this.small3 = [];
    const add = (g, L, free, far) => {
      const m = K.put(g, L, free);
      if (g === G.carts || g === G.lift || g === G.stairs || g === G.tug || g === G.tractor || g === G.fuel)
        m.userData.L = L;
      this.scene.add(m);
      if (!far) this.small3.push(m);
      return m;
    };
    this.scene.add(K.put(this.tube || (this.tube = Terminal.bridge()), bridges, true));
    add(G.flood, masts);
    this.floods = masts;
    this.small3.push(...Shed.build(this.scene));
    this.sets = { jet: [] };
    for (const k in V)
      if (V[k].length) {
        const m = add(G[k], V[k]);
        if (RIDES[k])
          V[k].forEach((q, i) => Drive.list(this).push({ k, m, i, x: q[0], z: q[2], r: q[3] || 0 }));
        if (k === 'biz') this.sets.biz = [m];
      }
    {
      /* на стоянках стоят разные машины */
      const F = ['sedan', 'cross', 'hatch', 'suv', 'wagon', 'city'];
      F.forEach((kind, n) => {
        const P = this.parked.filter((_, i) => i % F.length === n);
        if (!P.length) return;
        const m = add(Forge.model(kind + '_'), P);
        P.forEach((q, i) =>
          Drive.list(this).push({ k: 'car', kind, m, i, x: q[0], z: q[2], r: q[3] || 0, c: q[5] })
        );
      });
    }
    {
      const m = add(
        G.jet,
        this.jets.map((q) => q.slice(0, 5)),
        false,
        true
      );
      m.material = Jet.mat();
      this.scene.add(Paint.cast(m, true));
      this.sets.jet.push(m);
    }
    this.sets.jet.push(
      add(
        G.legs,
        this.jets.map((q) => q.slice(0, 5))
      ),
      add(
        G.tail,
        this.jets.map((q) => q.slice(0, 5).concat(q[5])),
        false,
        true
      )
    );
    this.sets.jet[2].material = Jet.gloss(new THREE.MeshPhongMaterial({ vertexColors: true }), 'jettails');
    this.sets.small = [add(G.small, this.small)];
    this.men = [];
    const P = PeopleBox,
      set = ['g1', 'g2', 'g3', 'g4', 'g5', 'g6'];
    this.crowd = set.map((k, i) => {
      const L = M.filter((q) => q[2] === i).map((q) => [q[0], 0, q[1], q[3]]),
        m = K.put(P.geo(PEOPLE[k]), L);
      m.material = P.mat(PEOPLE[k].x);
      this.scene.add(m);
      L.forEach((q, j) =>
        this.men.push({ m, j, x: q[0], z: q[2], r: q[3], X: q[0], Z: q[2], R: q[3], k: 0 })
      );
      return m;
    });
    this.legs = [Crew.mesh('runner', 14), Crew.mesh('goback', 14)];
    for (const m of this.legs) this.scene.add(m);
    for (const [k, w, d, h] of [
      ['fire', 3.2, 10, 3.5],
      ['amb', 3, 7, 3],
      ['police', 2.4, 5, 2]
    ])
      for (const q of V[k]) K.block(q[0], q[2], w, d, h);
    /* дежурные у полосы: их стенки запоминаем, чтобы убирать вместе с машинами */
    this.wall = [];
    for (const L of K.grid.values())
      for (const q of L) if (q[0] > 54 && q[1] < 70 && q[2] > -1600 && q[3] < -540 && !this.wall.some((w) => w[0] === q)) this.wall.push([q, q[4]]);
    this.gear = [];
    for (const m of this.small3)
      if (m.userData.L)
        for (const [i, q] of m.userData.L.entries())
          this.gear.push({ m, i, x: q[0], z: q[2], r: q[3] || 0, c: q[4] || 1 });
    /* мигалки: круглый огонёк, а не квадрат */
    const lamp2 = document.createElement('canvas'),
      pen2 = (lamp2.width = lamp2.height = 32) && lamp2.getContext('2d'),
      glow2 = pen2.createRadialGradient(16, 16, 1, 16, 16, 16);
    glow2.addColorStop(0, '#fff');
    glow2.addColorStop(0.25, 'rgba(255,255,255,.7)');
    glow2.addColorStop(1, 'rgba(255,255,255,0)');
    pen2.fillStyle = glow2;
    pen2.fillRect(0, 0, 32, 32);
    const B = [];
    for (const q of V.fire) B.push(q[0], 4, q[2] - 4);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(B, 3));
    this.beacon = new THREE.Points(
      g,
      new THREE.PointsMaterial({ color: 0x5f93ff, size: 26, sizeAttenuation: false, fog: false, map: new THREE.CanvasTexture(lamp2), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })
    );
    this.beacon.frustumCulled = false;
    this.beacon.renderOrder = 11;
    this.scene.add(this.beacon);
    /* кто ездит: тележки, автобусы, машина сопровождения и лайнер на рулёжке */
    const lane = (n, g, x, z0, z1, v, c) => {
      for (let i = 0; i < n; i++)
        (
          this.movers.find((q) => q.g === g) ||
          (this.movers.push({ g, L: [] }), this.movers[this.movers.length - 1])
        ).L.push({ x, a: z0, b: z1, v, s: i / n, c });
    };
    lane(4, 'carts', 170, -420, -2040, 6);
    lane(4, 'carts', 166, -2040, -420, 7);
    lane(3, 'coach', 170, -420, -2040, 9);
    lane(2, 'van2', 166, -2040, -420, 11);
    lane(1, 'police', 166, -2040, -420, 12);
    lane(3, 'coach', 564.5, -580, -1820, 8);
    lane(5, 'taxi', 585, -1820, -580, 10);
    lane(3, 'suv', 584, -1820, -580, 11);
    for (const q of this.movers) {
      q.m = add(
        G[q.g],
        q.L.map((l) => [l.x, 0, l.a, 0, 1, l.c]),
        true
      );
    }
    this.taxi = [
      Object.assign(add(G.jet, [[130, 0, -2600, 0]], true), { material: Jet.mat() }),
      add(G.legs, [[130, 0, -2600, 0]], true),
      add(G.tail, [[130, 0, -2600, 0, 1, '#1f8d9c']], true)
    ];
  }
  /* этот самолёт взял игрок */
  /* техника вокруг самолёта, который взял игрок, отъезжает к зданию */
  clear(t) {
    if (t.set !== 'jet') return;
    let n = 0;
    for (const q of this.gear)
      if (Math.abs(q.x - t.x) < 42 && Math.abs(q.z - t.z) < 24 && !q.go)
        q.go = [q.x, q.z, 474 + (n % 2) * 7, t.z - 34 + n++ * 6, 0];
    for (const L of Kit.grid.values())
      for (const b of L)
        if (b[4] === 3 && Math.abs((b[0] + b[1]) / 2 - t.x) < 42 && Math.abs((b[2] + b[3]) / 2 - t.z) < 24)
          b[4] = 0;
  }
  gone(t) {
    this.clear(t);
    for (const m of this.sets[t.set]) {
      Kit.set(m, t.i, 0, -90, 0, 0, 0.001);
      m.instanceMatrix.needsUpdate = true;
    }
    Kit.unblock(t.x, t.z);
    this.takes = this.takes.filter((q) => q !== t);
  }
  paint(r) {
    return ['#f2f3f4', '#c9ced2', '#30363c', '#8d959b', '#b4302a', '#2c5a8c', '#e3d9c6', '#46664a'][
      Math.floor(r * 8)
    ];
  }
  /* dt и самолёт игрока: вдали ничего не двигаем и людей не рисуем */
  step(dt, p) {
    this.t += dt;
    const south = p.z > 7200,
      near = ((p.z < 2100 && p.z > -4000) || south) && p.y < 420,
      t = this.t;
    for (const m of this.small3) m.visible = near;
    for (const m of this.crowd) m.visible = near && (p.z < 900 || south) && Kit.eco < 2;
    this.duty(!p.free);
    this.beacon.visible = near && !p.free && (p.z < 200 || south) && t % 0.5 < 0.28;
    if (!near) return;
    this.dish.rotation.y = t * 1.6;
    /* пешеход: машина тормозит перед ним, а сквозь борт пройти нельзя */
    const W = app.walk,
      me = W && W.on && W.place === 'out' && !W.ride ? W : null;
    for (const q of this.movers) {
      const long = q.g === 'coach' ? 6.4 : q.g === 'carts' ? 5 : 3,
        wide = q.g === 'coach' ? 1.75 : 1.45;
      q.L.forEach((l, i) => {
        const d = Math.sign(l.b - l.a),
          z = mix(l.a, l.b, l.s),
          far = (p.z - z) * d,
          stop = p.free && p.gnd && Math.abs(p.x - l.x) < 26 && far > -14 && far < 46,
          man = me && Math.abs(me.x - l.x) < 3 && (me.z - z) * d > -long && (me.z - z) * d < long + 9;
        if (me && Math.abs(me.x - l.x) < wide && Math.abs(me.z - z) < long + 0.4) {
          const x = l.x + (me.x < l.x ? -wide : wide);
          me.x = x;
          if (me.far) me.far.x = x;
        }
        l.k = clamp((l.k === undefined ? 1 : l.k) + (stop || man ? -dt * 1.6 : dt * 0.7), 0, 1);
        l.s = (l.s + (dt * l.v * l.k) / Math.abs(l.b - l.a)) % 1;
        Kit.set(q.m, i, l.x, 0, mix(l.a, l.b, l.s), l.b < l.a ? 0 : Math.PI);
      });
      q.m.instanceMatrix.needsUpdate = true;
    }
    const s = (t * 7) % 2100;
    for (const m of this.taxi) {
      m.visible = !p.free;
      Kit.set(m, 0, 130, 0, -250 - s, 0);
      m.instanceMatrix.needsUpdate = true;
    }
    this.scare(dt, p);
  }
  /* пожарные и врачи стоят у полосы только тогда, когда ждут аварийный борт 215 */
  duty(on) {
    if (this.onDuty === on) return;
    this.onDuty = on;
    const here = (q) => q.x > 50 && q.x < 68 && q.z > -1600 && q.z < -540;
    for (const q of [...this.gear.filter(here), ...this.men.filter(here)]) {
      const i = q.i === undefined ? q.j : q.i;
      if (!q.was) q.m.getMatrixAt(i, (q.was = new THREE.Matrix4()));
      q.m.setMatrixAt(i, on ? q.was : new THREE.Matrix4().makeScale(0, 0, 0));
      q.m.instanceMatrix.needsUpdate = true;
    }
    for (const [q, top] of this.wall) q[4] = on ? top : 0;
  }
  /* самолёт едет — люди отбегают в сторону, а когда он проехал, возвращаются. Техника уступает дорогу */
  scare(dt, p) {
    const on = p.free && p.gnd && Math.abs(p.v) > 0.6,
      h = p.head * RAD,
      fx = Math.sin(h),
      fz = -Math.cos(h),
      n = [0, 0];
    for (const q of this.men) {
      const dx = q.x - p.x,
        dz = q.z - p.z,
        along = dx * fx + dz * fz,
        side = -dx * fz + dz * fx,
        d = Math.sign(p.v) || 1,
        bad = on && Math.abs(side) < 24 && along * d > -22 && along * d < 34 + Math.abs(p.v) * 1.6;
      if (!q.k && !bad) continue;
      if (bad && q.k !== 1) {
        q.k = 1;
        q.s = Math.sign(side) || 1;
      }
      let vx = 0,
        vz = 0;
      if (q.k === 1) {
        if (bad) {
          vx = -fz * q.s * 5.2;
          vz = fx * q.s * 5.2;
          if (q.x + vx * dt > 481 || Kit.at(q.x + vx * dt * 3, q.z + vz * dt * 3) > 1) {
            vx = 0;
            vz = (q.z > p.z ? 1 : -1) * 5.2;
          }
        } else if (dx * dx + dz * dz > 3000 || !p.free) q.k = 2;
      }
      if (q.k === 2) {
        const a = q.X - q.x,
          b = q.Z - q.z,
          l = Math.hypot(a, b);
        if (l < 0.3) {
          q.k = 0;
          q.x = q.X;
          q.z = q.Z;
          Kit.set(q.m, q.j, q.x, 0, q.z, q.R);
          q.m.instanceMatrix.needsUpdate = true;
          continue;
        }
        vx = (a / l) * 1.3;
        vz = (b / l) * 1.3;
      }
      q.x += vx * dt;
      q.z += vz * dt;
      const go = vx || vz,
        L = this.legs[q.k === 1 ? 0 : 1],
        w = q.k - 1;
      if (go) q.r = Math.atan2(vx, vz);
      if (go && n[w] < 14) {
        Kit.set(L, n[w]++, q.x, 0, q.z, q.r);
        Kit.set(q.m, q.j, 0, -90, 0, 0, 0.001);
      } else Kit.set(q.m, q.j, q.x, 0, q.z, q.r);
      q.m.instanceMatrix.needsUpdate = true;
    }
    this.legs.forEach((m, i) => {
      m.count = n[i];
      m.visible = n[i] > 0;
      m.instanceMatrix.needsUpdate = true;
    });
    for (const q of this.gear)
      if (q.go && q.go[4] < 1) {
        const g = q.go;
        g[4] = Math.min(1, g[4] + dt / 9);
        const e = g[4] * g[4] * (3 - 2 * g[4]),
          x = mix(g[0], g[2], Math.min(1, e * 1.6)),
          z = mix(g[1], g[3], Math.max(0, e * 1.6 - 0.6));
        Kit.set(q.m, q.i, x, 0, z, e > 0.4 ? (g[3] > g[1] ? Math.PI : 0) : -Math.PI / 2, q.c);
        q.m.instanceMatrix.needsUpdate = true;
      }
  }
}
