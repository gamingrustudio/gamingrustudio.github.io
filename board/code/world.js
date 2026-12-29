/* Board 121.5 — world.js: World — альпийская долина: полоса, озеро, деревня, облака и огни. Горы стоят в alps.js.
   Одинаковое рисуется одним набором (InstancedMesh): телефону это почти ничего не стоит */
'use strict';

/* озеро: берег задан одной кривой, по ней же деревья знают, где вода */
const Lake = {
  x: -300,
  z: 5350,
  s: 0,
  edge(a, m) {
    const q = this.s,
      r =
        1 +
        0.1 * Math.sin(a * 2 + 0.7) +
        0.09 * Math.sin(a * 3 + 2.1 + q) -
        0.09 * (Math.sin(2.1 + q) - Math.sin(2.1)) +
        0.05 * Math.sin(a * 5 + 1.2) +
        0.03 * Math.sin(a * 9);
    return [
      this.x + Math.cos(a) * (330 * r + m) + Math.sin(a * 2) * 40,
      this.z + Math.sin(a) * (1150 * r + m)
    ];
  },
  wet(x, z, m) {
    return Sea.on ? Sea.d(x, z) < (m || 0) : this.pond(x, z, m);
  },
  pond(x, z, m) {
    const a = Math.atan2((z - this.z) / 1150, (x - this.x) / 330),
      e = this.edge(a, m || 0),
      f = Math.hypot((e[0] - this.x) / 330, (e[1] - this.z) / 1150);
    return Math.hypot((x - this.x) / 330, (z - this.z) / 1150) < f * 1.02;
  }
};
/* небо: верх, середина, горизонт, свет у солнца, облака на свету и в тени, дымка из перистых, солнце, сила солнца и неба. Краски линейные */
const SKIES = {
  day: {
    top: [0.045, 0.155, 0.42],
    mid: [0.17, 0.39, 0.72],
    hor: [0.56, 0.72, 0.86],
    glow: [0.9, 0.78, 0.55],
    puff: [0.98, 0.97, 0.95],
    dim: [0.45, 0.53, 0.66],
    veil: 0.2,
    sun: [1, 0.92, 0.77],
    up: [0.74, 0.87, 1],
    pow: [3.35, 1.12]
  },
  frost: {
    top: [0.12, 0.29, 0.48],
    mid: [0.33, 0.54, 0.69],
    hor: [0.7, 0.79, 0.83],
    glow: [1, 0.72, 0.52],
    puff: [1, 0.94, 0.89],
    dim: [0.52, 0.6, 0.7],
    veil: 0.62,
    sun: [1, 0.9, 0.78],
    up: [0.76, 0.88, 1],
    pow: [2.3, 1.45]
  },
  night: {
    top: [0.0025, 0.005, 0.016],
    mid: [0.006, 0.0115, 0.032],
    hor: [0.042, 0.040, 0.060],
    glow: [0.16, 0.19, 0.25],
    puff: [0.06, 0.075, 0.115],
    dim: [0.012, 0.017, 0.032],
    veil: 0.15,
    sun: [0.58, 0.72, 1],
    up: [0.56, 0.68, 1],
    pow: [0.46, 0.23]
  },
  dim: {
    top: [0.01, 0.014, 0.024],
    mid: [0.01, 0.014, 0.024],
    hor: [0.012, 0.017, 0.028],
    glow: [0, 0, 0],
    puff: [0.02, 0.025, 0.035],
    dim: [0.01, 0.014, 0.02],
    veil: 0,
    sun: [0.6, 0.7, 1],
    up: [0.6, 0.72, 1],
    pow: [0.12, 0.3]
  },
  dusk: {
    top: [0.05, 0.085, 0.23],
    mid: [0.3, 0.25, 0.35],
    hor: [0.72, 0.35, 0.18],
    glow: [2.3, 0.95, 0.28],
    puff: [1.05, 0.56, 0.34],
    dim: [0.27, 0.2, 0.32],
    veil: 0.42,
    sun: [1, 0.62, 0.36],
    up: [0.74, 0.7, 0.92],
    pow: [2.3, 0.95]
  },
  gray: {
    top: [0.15, 0.18, 0.215],
    mid: [0.205, 0.24, 0.28],
    hor: [0.33, 0.375, 0.41],
    glow: [0.02, 0.02, 0.02],
    puff: [0.44, 0.48, 0.53],
    dim: [0.17, 0.2, 0.24],
    veil: 0.95,
    sun: [0.92, 0.96, 1],
    up: [0.86, 0.93, 1],
    pow: [0.7, 1.35]
  },
  mist: {
    top: [0.5, 0.56, 0.6],
    mid: [0.53, 0.59, 0.625],
    hor: [0.55, 0.61, 0.64],
    glow: [0.1, 0.09, 0.07],
    puff: [0.6, 0.64, 0.67],
    dim: [0.5, 0.55, 0.6],
    veil: 0,
    sun: [1, 0.96, 0.9],
    up: [0.9, 0.95, 1],
    pow: [0.8, 1.9]
  },
  storm: {
    top: [0.02, 0.028, 0.042],
    mid: [0.042, 0.056, 0.076],
    hor: [0.095, 0.12, 0.145],
    glow: [0, 0, 0],
    puff: [0.17, 0.2, 0.235],
    dim: [0.04, 0.05, 0.066],
    veil: 0.95,
    sun: [0.8, 0.88, 1],
    up: [0.75, 0.85, 1],
    pow: [0.55, 0.95]
  }
};

class World {
  constructor() {
    this.pics = Paint.load();
    this.scene = new THREE.Scene();
    this.sun = new THREE.DirectionalLight(0xffffff, 2.2);
    this.sun.position.copy(Paint.u.uSun.value);
    this.sky = new THREE.HemisphereLight(0xe6f1ff, 0x8b9484, 1.6);
    this.scene.add(this.sun, this.sky);
    this.papi = [];
    this.fall = new Fall();
    this.scene.add(this.fall.m);
    this.base();
    Region.set(Region.cur);
    for (const _ of this.build());
    this.look({});
  }
  mat(c, basic) {
    return basic
      ? new THREE.MeshBasicMaterial({ color: c, fog: false })
      : new THREE.MeshLambertMaterial({ color: c, flatShading: true });
  }
  /* лежит на земле: рисуем по порядку и не спорим о глубине, поэтому полоса вдали не мерцает */
  flat(w, l, x, z, c, order) {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, l),
      Paint.flat(new THREE.MeshLambertMaterial({ color: c }))
    );
    m.rotation.x = -Math.PI / 2;
    m.position.set(x, 0, z);
    m.renderOrder = order;
    m.material.depthWrite = false;
    m.material.depthTest = false;
    m.frustumCulled = order > 0;
    this.scene.add(m);
    return m;
  }
  many(geo, mat, list) {
    const m = new THREE.InstancedMesh(geo, mat, list.length),
      o = new THREE.Object3D();
    list.forEach((q, i) => {
      o.position.set(q[0], q[1], q[2]);
      o.scale.set(q[3], q[4], q[5]);
      o.rotation.set(0, q[6] || 0, 0);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
      if (q[7]) m.setColorAt(i, new THREE.Color(q[7]));
    });
    m.frustumCulled = false;
    m.renderOrder = 10;
    this.scene.add(m);
    return m;
  }
  /* общее для всех долин: небо, дно, главная полоса, дальние горы, облака, огни PAPI */
  base() {
    const L = RUNWAY.len,
      box = new THREE.BoxGeometry(1, 1, 1);
    box.translate(0, 0.5, 0);
    this.dome = Paint.sky();
    this.scene.add(this.dome);
    this.ground = this.flat(60000, 60000, 0, 0, 0x7fa35c, 0);
    /* одна огромная плоскость даёт неточную дальность: делим её на клетки */
    this.ground.geometry = new THREE.PlaneGeometry(60000, 60000, 12, 12);
    this.ground.material = Paint.field();
    this.water0 = Paint.water();
    this.sand = Paint.flat(
      new THREE.MeshLambertMaterial({ color: 0xc9b384, depthTest: false, depthWrite: false })
    );
    this.flat(260, L + 900, 0, -L / 2, 0xa3c078, 2);
    this.flat(RUNWAY.half * 2 + 8, L + 120, 0, -L / 2, 0x8b8f93, 3);
    this.flat(RUNWAY.half * 2, L, 0, -L / 2, 0x55595e, 4);
    this.flat(24, L, 130, -L / 2, 0x74787c, 3);
    const W = 0xf4f4ee;
    /* вся разметка полосы одной сеткой: было сорок отдельных полосок, и каждую телефон рисовал отдельно */
    const S = [];
    for (const e of [-40, -L + 40]) for (let i = 0; i < 8; i++) S.push([3, 60, (i < 4 ? -1 : 1) * (4.5 + (i % 4) * 5.2), e]);
    for (let z = -140; z > -L + 80; z -= 90) S.push([1.2, 46, 0, z]);
    for (const x of [-1, 1]) {
      S.push([8, 62, x * 11, RUNWAY.spot], [1, L, x * (RUNWAY.half - 1.5), -L / 2]);
      /* зона касания: три, две и одна полоска с каждой стороны, как на настоящей полосе */
      for (const [d, k] of [[-150, 3], [-450, 3], [-600, 2], [-750, 1]]) for (let i = 0; i < k; i++) S.push([1.9, 23, x * (6 + i * 3.2), RUNWAY.spot + 120 + d]);
    }
    const one = this.flat(1, 1, 0, 0, W, 5),
      P = [];
    for (const [w, l, x, z] of S)
      for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) P.push(x + (a * w) / 2, -z + (b * l) / 2, 0);
    one.geometry = new THREE.BufferGeometry();
    one.geometry.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    one.geometry.setAttribute('normal', new THREE.Float32BufferAttribute(P.map((_, i) => (i % 3 === 2 ? 1 : 0)), 3));
    one.geometry.computeBoundingSphere();
    this.peaks = Alps.chain();
    this.scene.add(this.peaks);
    this.clouds = Paint.clouds(Paint.lite ? 66 : 84);
    this.scene.add(this.clouds, Paint.mist());
    for (let i = 0; i < 4; i++) {
      const m = new THREE.Mesh(new THREE.CircleGeometry(0.5, 20).translate(0, 0.62, 0.5), this.mat(0xffffff, true));
      m.position.set(-RUNWAY.half - 34 + i * 8, 0, RUNWAY.mark);
      this.scene.add(m);
      this.papi.push(m);
    }
    Kit.shapes();
    this.grass = new Grass();
    this.scene.add(this.grass.m, this.grass.f);
    this.mine();
  }
  /* перелетели горы: старую долину убираем из памяти, новую собираем по частям */
  async move(i, rest) {
    for (const o of this.made) {
      this.scene.remove(o);
      o.traverse((m) => {
        /* вместе с вещью отдаём видеокарте и короткие списки Slim, иначе память течёт с каждым перелётом */
        if (m.slim) Slim.free(m);
        if (m.geometry) m.geometry.dispose();
        if (m.isInstancedMesh) m.dispose();
      });
    }
    this.made = [];
    this.left = [];
    Kit.boxes = [];
    Kit.roofs = [];
    Kit.lands = [];
    Ways.clear();
    Kit.parts = [];
    Kit.grid = new Map();
    Kit.things = new Map();
    Bld.clear();
    Grove.L = [];
    Grove.S = [];
    Grove.W = [];
    Grove.at = null;
    this.grass.at = null;
    Kit.ponds = [];
    Region.set(i);
    this.sorted = 0;
    for (const t of this.build()) await rest(t);
    this.look(this.sky0 || {});
  }
  /* одна долина: озеро, горы, аэропорт, города, люди и лес */
  *build() {
    const L = RUNWAY.len,
      keep = new Set(this.scene.children);
    const lake = Lake,
      shape = (m) => {
        const q = new THREE.Shape();
        for (let i = 0; i < 90; i++) {
          const [x, z] = lake.edge((i / 90) * Math.PI * 2, m);
          i ? q.lineTo(x, -z) : q.moveTo(x, -z);
        }
        const g = new THREE.ShapeGeometry(q);
        g.rotateX(-Math.PI / 2);
        return g;
      },
      pond = (m, mat, o) => {
        const w = new THREE.Mesh(shape(m), mat);
        w.renderOrder = o;
        this.scene.add(w);
        return w;
      },
      bowl = () => {
        /* озеро кольцами: у каждого своя глубина */ const M = [0, -5, -14, -30, -62, -120, -210],
          n = 120,
          P = [],
          A = [],
          I = [];
        for (const m of M)
          for (let i = 0; i <= n; i++) {
            const [x, z] = lake.edge((i / n) * Math.PI * 2, m);
            P.push(x, 0, z);
            A.push(Math.min(1, -m / 110));
          }
        P.push(lake.x, 0, lake.z);
        A.push(1);
        const c = P.length / 3 - 1,
          w = n + 1;
        for (let r = 0; r < M.length; r++)
          for (let i = 0; i < n; i++) {
            const a = r * w + i;
            if (r < M.length - 1) I.push(a, a + w, a + 1, a + 1, a + w, a + w + 1);
            else I.push(a, c, a + 1);
          }
        for (let i = 0; i < I.length; i += 3) {
          const t = I[i + 1];
          I[i + 1] = I[i + 2];
          I[i + 2] = t;
        }
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
        g.setAttribute('aD', new THREE.Float32BufferAttribute(A, 1));
        g.setIndex(I);
        const q = new THREE.Mesh(g, this.water0);
        q.renderOrder = 1.5;
        this.scene.add(q);
        return q;
      };
    this.alps = Alps.build();
    this.scene.add(this.alps);
    yield 0.2;
    /* аэропорт и город */
    /* рисунок улиц этой долины */
    {
      const L = Region.towns(Region.cur);
      Bend.set(L, Region.cur);
      Sea.set(L);
      if (Sea.on) Sea.build(this.scene, this.water0, this.sand);
      else {
        pond(16, this.sand, 1);
        this.water = bowl();
      }
    }
    this.peaks.scale.y = Region.at.land === 'coast' ? 0.45 : 1.12;
    this.peaks.visible = Region.at.land !== 'isle';
    this.port = new Port(this.scene);
    this.row();
    const cars = (this.cars = new Traffic(this.scene)),
      folks = (this.folks = new Folks(this.scene)),
      T = (o) => new Town(this.scene, Object.assign(o, { cars, folks }));
    /* место «самые высокие башни» в каждом городе зовётся по-своему */
    TRIPS.find((q) => q[0] === 'lux')[1] = REGIONS[Region.cur].parts.lux;
    this.towns = [];
    yield 0.3;
    for (const q of Region.towns(Region.cur)) {
      this.towns.push(T(q));
      yield 0.4;
    }
    this.fields = new Fields(folks);
    this.villages = new Villages(this.scene, cars, folks);
    Roads.lay(this);
    Rail.draw(this.towns, this.scene);
    Bus.draw(this.towns);
    Home.front(this.scene);
    cars.posts(this.scene);
    this.villages.lamps.push(...Roads.lamps);
    for (const [a, g] of [
      [6.4, 150],
      [2.7, 230]
    ]) {
      cars.add(-3900, Roads.Z + a, 3900, Roads.Z + a, g, 19);
      cars.add(3900, Roads.Z - a, -3900, Roads.Z - a, g, 19);
    }
    this.life = new Life(this);
    this.zoo = new Zoo(this);
    this.wild = new Wild(this);
    yield 0.5;
    cars.build();
    this.life.build();
    folks.build();
    {
      const g = Kit.geo,
        L = this.fields.planes,
        put = (q, a) => this.scene.add(Kit.put(q, a));
      put(g.biz, L.slice(0, 2));
      put(g.small, L.slice(2));
    }
    /* дороги лежат выше дворов (слой 2.5) и ниже того, что стоит на участках */
    Ways.order = 6 + ([...new Set(Kit.lands.map((q) => q[5]))].filter((y) => y < 2.56).length - 0.5) * 0.01;
    Ways.build(this.scene);
    Sea.bridges(this.scene);
    Sea.trim();
    this.grass.mask(Kit.lands.concat(Ways.mask));
    this.grass.dry(Kit.ponds);
    Kit.build(this.scene);
    Kit.pour(this.scene, this.water0);
    Bld.build(this.scene);
    yield 0.6;
    Grove.wild((x, z, m) => this.busy(x, z, m));
    yield 0.7;
    Flora.stones(this.scene, (x, z, m) => this.busy(x, z, m));
    yield 0.75;
    Grove.build(this.scene);
    yield 0.9;
    /* огни: точки, одним рисованием */
    const P = [],
      Q = [],
      add = (x, y, z, c) => {
        P.push(x, y, z);
        const k = new THREE.Color(c);
        Q.push(k.r, k.g, k.b);
      };
    for (let z = 0; z >= -L; z -= 60) {
      add(-RUNWAY.half - 2, 0.6, z, '#fff3c4');
      add(RUNWAY.half + 2, 0.6, z, '#fff3c4');
    }
    for (let x = -24; x <= 24; x += 4) {
      add(x, 0.6, 3, '#35e06a');
      add(x, 0.6, -L - 3, '#ff3b30');
    }
    for (let z = 60; z <= 900; z += 60)
      for (const x of z === 300 ? [-20, -15, -10, -5, 0, 5, 10, 15, 20] : [-3, 0, 3]) add(x, 1, z, '#ffffff');
    this.rows = P.length / 3;
    for (const T of [...this.towns, this.villages]) for (const q of T.lamps) add(q[0], 8, q[1], '#ffd27a');
    for (const q of this.port.floods) add(q[0], 22, q[2], '#fff3d8');
    for (let z = -260; z > -2740; z -= 60) {
      add(-262, 0.6, z, '#fff3c4');
      add(-218, 0.6, z, '#fff3c4');
    }
    for (let z = SOUTH.z0; z >= SOUTH.z1; z -= 60) {
      add(SOUTH.x - 24, 0.6, z, '#fff3c4');
      add(SOUTH.x + 24, 0.6, z, '#fff3c4');
      add(217, 0.5, z, '#4f8dff');
    }
    for (let x = -20; x <= 20; x += 4) {
      add(SOUTH.x + x, 0.6, SOUTH.z0 + 3, '#35e06a');
      add(SOUTH.x + x, 0.6, SOUTH.z1 - 3, '#ff3b30');
    }
    for (let z = -200; z > -2800; z -= 50) {
      add(142, 0.5, z, '#4f8dff');
      add(118, 0.5, z, '#4f8dff');
    }
    /* огни по оси полосы: белые, за 900 метров до конца через один красные, последние 300 метров все красные. И огни зоны касания */
    for (let z = -30, i = 0; z > -L; z -= 30, i++) {
      const left = L + z;
      add(0, 0.25, z, left < 300 || (left < 900 && i % 2) ? '#ff3b30' : '#fff8e8');
      if (z > -900 && i % 2) for (const x of [-12, -9.5, 9.5, 12]) add(x, 0.25, z, '#fff8e8');
    }
    for (let z = SOUTH.z0 - 30; z > SOUTH.z1; z -= 30) add(SOUTH.x, 0.25, z, '#fff8e8');
    /* зелёная дорожка к стоянкам */
    for (let z = -210; z > -2780; z -= 25) add(130, 0.25, z, '#2fe07a');
    for (const z of [-900, -1500, -2300]) for (let x = 38; x < 205; x += 17) add(x, 0.25, z, '#2fe07a');
    for (let z = -430; z > -2040; z -= 25) add(205, 0.25, z, '#2fe07a');
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(Q, 3));
    this.lamps = new THREE.Points(g, Glow.dots());
    this.lamps.frustumCulled = false;
    this.scene.add(this.lamps);
    /* бегущий огонь: в темноте и тумане показывает, где начинается полоса */
    {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute([-1.5, 7.5, 0, 0, 7.5, 0, 1.5, 7.5, 0], 3));
      g.setAttribute('color', new THREE.Float32BufferAttribute([1, 1, 1, 1, 1, 1, 1, 1, 1], 3));
      this.run = new THREE.Points(g, Glow.dots());
      this.run.frustumCulled = false;
      this.scene.add(this.run);
    }
    Glow.build(
      this.scene,
      [...this.towns, this.villages]
        .flatMap((T) => T.lamps.map((q) => [q[0], q[1], 8]))
        .concat(
          this.port.floods.map((q) => [q[0], q[2], 22]),
          this.port.floods.map((q) => [q[0] - 60, q[2], 22]),
          Festive.spots(this.towns).map((q) => [q[0], q[1], 9, 1])
        )
    );
    Glow.flow(this.scene, this.cars.L.filter((q) => q.v >= 10 && q.l > 60));
    Festive.build(this.scene, this.towns);
    Winter.build(this);
    Desert.build(this);
    this.once();
    this.made = this.scene.children.filter((o) => !keep.has(o));
    /* всё, что стоит на месте, не пересчитываем каждый кадр */
    this.scene.updateMatrixWorld(true);
    this.scene.matrixAutoUpdate = false;
    for (const o of this.scene.children)
      if (o.isInstancedMesh && !o.children.length && o.position.lengthSq() === 0 && o.rotation.y === 0) {
        o.matrixAutoUpdate = false;
        o.matrixWorldAutoUpdate = false;
      }
  }
  /* место занято аэропортом, городом или озером: тут ни леса, ни лугов */
  busy(x, z, m) {
    if (Sea.on && Sea.d(x, z) < (m || 0) + 6) return true;
    if (Home.here && Math.abs(x - Home.X) < 44 + (m || 0) && Math.abs(z - Home.Z) < 36 + (m || 0)) return true;
    if (Math.abs(z - Roads.Z) < 24 + m) return true;
    if (this.towns.some((T) => T.covers(x, z, m))) return true;
    if (z > 8600 - m && z < (x < 690 ? 11640 : 10560) + m && x > -240 - m && x < 1130 + m) return true;
    for (const [, a, b, w, l] of FIELDS)
      if (Math.abs(x - a) < w / 2 + m + 8 && Math.abs(z - b) < l / 2 + m + 8) return true;
    if (z < 3100 + m && z > -4300 && Math.abs(x) > 560 - m && Math.abs(x) < 3860 + m && z > -2500 - m)
      return true;
    if (z < 700 + m && z > -4400 && Math.abs(x) < 1560 + m) return true;
    if (Math.abs(Math.abs(x) - 775) < 20 + m) return true;
    for (const [a, b] of VILLAGES) if (Math.abs(x - a) < 130 + m && Math.abs(z - b) < 180 + m) return true;
    return false;
  }
  /* наш самолёт: виден только снаружи */
  mine() {
    this.own = new THREE.Group();
    this.own.visible = false;
    this.scene.add(this.own);
    this.fleet = {};
    this.pick('liner');
  }
  /* какой самолёт у игрока. Строим его один раз, когда выбрали */
  pick(k) {
    if (!this.fleet[k]) {
      const J = Jet.make(FLEET[k]),
        g = new THREE.Group(),
        add = (q, m) => {
          const w = new THREE.Mesh(q, m);
          w.renderOrder = 12;
          g.add(w);
          return w;
        };
      const paint = (g.paint = Jet.gloss(new THREE.MeshPhongMaterial({ color: FLEET[k].b }), 'jettail'));
      g.part = {};
      g.mid = J.mid;
      for (const n in J.parts) {
        g.part[n] = [add(J.parts[n], Jet.mat(k))];
        if (J.tips[n]) g.part[n].push(add(J.tips[n], paint));
      }
      g.legs = add(J.legs, Kit.mat());
      g.navs = J.nav.map(([x, y, z], i) => {
        const w = add(
          new THREE.SphereGeometry(FLEET[k].D ? 0.05 : 0.15, 6, 4),
          new THREE.MeshBasicMaterial({ color: [0xff2a20, 0x22ff66, 0xff3322][i], fog: false })
        );
        w.position.set(x, y, z);
        return w;
      });
      if (!FLEET[k].old) {
        g.flare = Jet.flares(J.nav, [0, J.nav[2][1] + 2.2, 17.5 * (FLEET[k].L || 1)]);
        g.add(g.flare);
      }
      g.spin = J.props.map(([x, y, z, r]) => {
        const w = new THREE.Group();
        w.position.set(x, y, z);
        const thin = FLEET[k].D ? 1 : 0;
        for (let i = 0; i < 3 - thin * 2; i++) {
          const b = new THREE.Mesh(
            thin
              ? new THREE.BoxGeometry(0.13, r * 2, 0.05)
              : new THREE.CylinderGeometry(0.05, 0.05, r * 2, 6, 6).scale(1, 1, 0.5).translate(0, 0, 0),
            Kit.mat2 || (Kit.mat2 = new THREE.MeshLambertMaterial({ color: 0x20262c }))
          );
          if (!thin) {
            /* лопасть: узкая у втулки, широкая к концу, скруглённая */ const P =
              b.geometry.attributes.position;
            for (let q = 0; q < P.count; q++) {
              const t = Math.abs(P.getY(q)) / r,
                w = t > 0.95 ? 0.9 : 0.6 + 2.0 * Math.sin(Math.min(1, t * 1.15) * 2.6);
              P.setX(q, P.getX(q) * w);
            }
            b.geometry.computeVertexNormals();
          }
          b.rotation.z = (i * Math.PI) / (3 - thin * 2);
          b.renderOrder = 12;
          w.add(b);
        }
        const d = new THREE.Mesh(
          new THREE.CircleGeometry(r, 24),
          new THREE.MeshBasicMaterial({
            color: 0x9fb0bd,
            transparent: true,
            opacity: 0.16,
            side: THREE.DoubleSide,
            depthWrite: false
          })
        );
        d.renderOrder = 41;
        w.add(d);
        g.add(w);
        return w;
      });
      g.shades = [J.body, J.tail].map((q) => {
        const s = Paint.cast({ geometry: q }, true);
        g.add(s);
        return s;
      });
      g.door = J.door;
      this.fleet[k] = g;
      this.own.add(g);
    }
    for (const q in this.fleet) this.fleet[q].visible = q === k;
    this.craft = this.fleet[k];
    return this.craft;
  }
  /* какие самолёты можно взять: на стоянках и те, что игрок оставил */
  parked() {
    return this.port.takes.concat(this.left || []);
  }
  /* все остальные самолёты стоят в ряд у второй полосы: подойди и бери */
  row() {
    this.left = this.left || [];
    let z = -1500;
    for (const [k, gap] of [
      ['biz', 26],
      ['sea', 30],
      ['fire', 36],
      ['cargo', 50],
      ['sonic', 46],
      ['wing', 62],
      ['glide', 40],
      ['flyer', 24],
      ['mono', 20],
      ['tri', 18],
      ['po2', 20]
    ]) {
      const f = FLEET[k],
        x = f.old ? -318 : -330;
      z -= gap / 2;
      Kit.land(-330, z, 92, gap - 2, '#8f9498', 2);
      Kit.land(-330, z - gap / 2, 92, 0.4, '#e2b21f', 5);
      const J = (this.rowJ = this.rowJ || {})[k] || (this.rowJ[k] = Jet.make(f)),
        g = new THREE.Group(),
        add = (q, m) => {
          const w = new THREE.Mesh(q, m);
          w.renderOrder = 11;
          g.add(w);
          return w;
        };
      add(J.body, Jet.mat(k));
      add(J.tail, Jet.gloss(new THREE.MeshPhongMaterial({ color: f.b }), 'jettail'));
      add(J.legs, Kit.mat());
      /* винты стоят на месте */
      if (J.props.length) {
        const L = [],
          B = new THREE.CylinderGeometry(0.09, 0.15, 1, 6),
          H = new THREE.SphereGeometry(1, 10, 6);
        for (const [a, b, c, r] of J.props) {
          L.push([H, '#c9ced3', a, b, c, 0.32, 0.32, 0.5]);
          for (let i = 0; i < (f.D ? 2 : 6); i++) {
            const t = (i / (f.D ? 2 : 6)) * Math.PI * 2 + 0.3;
            L.push([B, '#20262c', a - Math.sin(t) * r * 0.5, b + Math.cos(t) * r * 0.5, c, 1.3, r, 0.5, 0, 0, t]);
          }
        }
        add(Kit.merge(L), Kit.mat());
      }
      g.add(Paint.cast({ geometry: J.body }, true));
      g.position.set(x, 0, z);
      g.rotation.set(0, Math.PI / 2, 0);
      this.scene.add(g);
      Kit.block(x, z, f.D ? 5 : 24 * f.L, f.D ? 4 : 8, 8);
      this.left.push({ x, z, head: -90, kind: k, col: '', g });
      z -= gap / 2;
    }
    this.rowZ = (-1500 + z) / 2;
  }
  /* оставить свой самолёт там, где он стоит */
  leave(p, col) {
    const g = new THREE.Group(),
      c = this.craft.clone();
    c.traverse((o) => {
      if (o.material === this.craft.paint) o.material = Jet.gloss(new THREE.MeshPhongMaterial({ color: o.material.color }), 'jettail');
    });
    c.position.set(p.x, 0, p.z);
    c.rotation.set(0, -p.head * RAD, 0);
    g.add(c);
    this.scene.add(g);
    this.made.push(g);
    Kit.block(p.x, p.z, 26, 12, 8);
    (this.left = this.left || []).push({ x: p.x, z: p.z, head: p.head, kind: p.kind, col: col || '', g });
  }
  take(t) {
    if (t.g) {
      this.scene.remove(t.g);
      this.left = this.left.filter((q) => q !== t);
      Kit.unblock(t.x, t.z);
      this.made = this.made.filter((q) => q !== t.g);
    } else this.port.gone(t);
  }
  tint(c) {
    this.craft.paint.color.set(
      c || FLEET[Object.keys(this.fleet).find((k) => this.fleet[k] === this.craft)].b
    );
  }
  show(p, on) {
    this.own.visible = on;
    if (!on) return;
    const c = this.craft;
    this.own.position.set(p.x, p.y, p.z);
    c.rotation.set(p.pitch * RAD, -p.head * RAD, -p.bank * RAD, 'YXZ');
    {
      const fl = p.k.float;
      c.legs.visible = p.gear > 0 || !!fl;
      c.legs.position.y = fl ? 0 : (1 - p.gear) * 2.2;
    }
    const own = this.hurt ? this.hurt() : 1;
    c.legs.visible = c.legs.visible && own;
    for (const w of c.spin) w.visible = !!own;
    for (const w of c.navs) w.visible = !!own;
    const n = (this.blink = (this.blink || 0) + 0.016) % 1.1 < 0.12;
    c.navs[2].visible = n && !!own;
    if (c.flare) Jet.blink(c.flare, this.blink * 1, own && p.power !== false && app.desk && app.desk.on.nav !== false);
    for (const s of c.shades) s.visible = own && p.y < 900 && Paint.u.uK.value > 0 && Alps.at(p.x, p.z) === 0;
    for (const w of c.spin) w.rotation.z += p.end && p.v < 1 ? 0 : 0.9;
  }
  step(dt, p, all) {
    Kit.thin(p);
    {
      const far = Math.hypot(p.x + 330, p.z - this.rowZ) < 1700 && p.y < 700;
      for (const q of this.left) if (q.g) q.g.visible = far || q.x > 0;
    }
    const U = Paint.u;
    U.uT.value += dt;
    if (typeof app !== 'undefined' && app.view) this.white = Paint.inside(app.view.out.position, dt, p.v || 0, this.clouds.visible && !(app.view.room && app.view.ext));
    Glow.step(p);
    this.fall.step(p, this.eye);
    if ((this.sorted = (this.sorted || 0) - dt) <= 0) {
      this.sorted = 1.5;
      Paint.sort(p);
    }
    if (this.bolts) {
      this.zt = (this.zt === undefined ? 3 : this.zt) - dt;
      if (this.zt <= 0) {
        this.zt = 7 + Math.random() * 9;
        this.zap = 1;
        if (this.boom) this.boom();
      }
    }
    if (this.zap > 0 || this.zap === 0) {
      this.zap = Math.max(0, this.zap - dt * 1.7);
      const z = this.zap * (0.6 + 0.4 * Math.sin(this.zap * 21));
      this.sky.intensity = this.sk0 + z * 2.6;
      Paint.u.uPuff.value.copy(this.pf0).multiplyScalar(1 + z * 2.2);
      if (!this.zap) this.zap = undefined;
    }
    if (this.run) {
      this.run.visible = !!(this.night || this.reach < 1e9 || U.uWet.value > 0) && p.z > -600 && p.z < 9000;
      this.run.position.z = 900 - ((U.uT.value * 1.9) % 1.25) * 640;
      if (this.run.position.z < 260) this.run.visible = false;
    }
    this.port.step(dt, p);
    for (const T of this.towns) T.step(dt, p);
    this.villages.step(p, all);
    this.cars.all = all;
    this.folks.zoo = this.zoo;
    /* с высоты не видно, что люди и машины шагают через два кадра на третий, а телефону втрое легче */
    if (p.y > 60 && p.v > 25 && !this.eager) {
      const Q = this.lag || (this.lag = [0, 0, 0]),
        i = (this.beat = ((this.beat || 0) + 1) % 3);
      Q[0] += dt;
      Q[1] += dt;
      Q[2] += dt;
      const d = Q[i];
      Q[i] = 0;
      if (i === 0) this.cars.step(d, p);
      else if (i === 1) {
        this.zoo.begin(d);
        this.folks.step(d, p);
        this.zoo.step(d, p);
      } else this.life.step(d, p);
    } else {
      this.cars.step(dt, p);
      this.zoo.begin(dt);
      this.folks.step(dt, p);
      this.zoo.step(dt, p);
      this.life.step(dt, p);
    }
    Grove.step(dt, p);
    Winter.step(dt, p);
    Desert.step(dt, p);
    this.wild.step(dt, p);
    Grove.sway(dt);
    Bld.step(dt, p);
    Flora.step(p);
    /* кочки травы нужны только пешеходу: с самолёта это тёмный круг и лишняя работа */
    this.grass.step(all && app.walk && app.walk.on ? p : this.offp || (this.offp = { x: 0, z: 0, y: 9999 }));
  }
  /* погода и время суток */
  look(w) {
    this.sky0 = w;
    if (REGIONS[Region.cur].snow) w = Object.assign({}, w, { snow: true, rain: false, storm: false });
    /* в пустыне снега не бывает */
    if (Region.dry()) w = Object.assign({}, w, { snow: false });
    const night = w.night,
      fog = w.fog,
      U = Paint.u,
      set = (q, a) => q.value.setRGB(...a),
      S = w.storm
        ? night
          ? 'night'
          : 'storm'
        : w.rain
          ? night
            ? 'night'
            : 'gray'
          : night
            ? fog
              ? 'dim'
              : 'night'
            : fog
              ? 'mist'
              : w.dusk
                ? 'dusk'
                : w.snow
                  ? 'frost'
                  : 'day',
      K = SKIES[S];
    this.mood = S;
    set(U.uTop, K.top);
    set(U.uMid, K.mid);
    set(U.uHor, K.hor);
    set(U.uGlow, K.glow);
    set(U.uPuff, K.puff);
    set(U.uDim, K.dim);
    U.uK.value = { day: 0.52, frost: 0.34, dusk: 0.42 }[S] || 0;
    if (Kit.eco > 1) U.uK.value = 0;
    U.uCl.value = { day: 0.27, dusk: 0.22, frost: 0.26 }[S] || 0;
    U.uVeil.value = w.snow && w.wind ? 1 : K.veil;
    U.uStar.value = S === 'night' ? 1 : 0;
    U.uSnow.value = w.snow ? 1 : 0;
    /* северное сияние: ясной зимней ночью */
    U.uAur.value = w.snow && night && !fog && !w.wind ? 1 : 0;
    U.uWet.value = w.rain || w.storm ? 1 : 0;
    this.fall.set(w);
    this.bolts = w.storm;
    this.sun.position.copy(U.uSun.value);
    const blizz = w.snow && w.wind && !fog,
      near = fog ? 150 : blizz ? 20 : w.storm || w.rain ? 1200 : 2600,
      far = fog ? 2300 : blizz ? 1300 : w.storm || w.rain ? 13000 : night ? 20000 : 27000;
    U.uFar.value.set(near, far);
    if (!this.scene.fog) {
      this.scene.fog = new THREE.Fog(0, 1, 2);
      this.scene.background = new THREE.Color();
    }
    /* у каждой погоды своё солнце: днём высоко, зимой ниже, на закате у самого горизонта */
    {
      const y = { dusk: 0.2, frost: 0.4 }[S] || 0.54,
        k = Math.sqrt(1 - y * y);
      if (Math.abs(U.uSun.value.y - y) > 0.01) {
        U.uSun.value.set(-0.8365 * k, y, 0.548 * k);
        this.sun.position.copy(U.uSun.value);
        Alps.relight();
      }
    }
    this.scene.background.copy(U.uHor.value);
    this.scene.fog.color.copy(U.uHor.value);
    /* после запятой спрятана высота солнца: в ту сторону дымка теплее */
    this.scene.fog.near = Math.floor(near) + U.uSun.value.y;
    this.scene.fog.far = far;
    this.sun.color.setRGB(...K.sun);
    this.sun.intensity = K.pow[0];
    this.sky.intensity = this.sk0 = K.pow[1];
    this.pf0 = U.uPuff.value.clone();
    this.zap = undefined;
    this.sky.color.setRGB(...K.up);
    this.clouds.visible = !fog && !blizz && !U.uAur.value;
    /* под сиянием снег чуть зеленеет, и ночь не чёрная */
    if (U.uAur.value) {
      this.sky.color.setRGB(0.42, 0.86, 0.8);
      this.sky.intensity = this.sk0 = K.pow[1] * 1.5;
    }
    this.clouds.position.y = 0;
    this.dome.visible = true;
    const lamp = Glow.dot.uniforms;
    lamp.uK.value = night ? 1 : fog ? 0.75 : 0.35;
    lamp.uFog.value = fog ? 2300 : w.storm || w.rain ? 9000 : 30000;
    this.lamps.geometry.setDrawRange(0, night || w.rain || w.storm || w.dusk ? 1e6 : this.rows);
    if (w.rain || w.storm || w.dusk) lamp.uK.value = Math.max(lamp.uK.value, 0.8);
    Glow.set(w, U.uWet.value);
    Festive.set(w);
    this.night = night;
    Kit.light.value = night ? 1 : w.storm ? 0.5 : w.dusk ? 0.35 : w.rain ? 0.45 : 0;
    this.reach = fog ? 2300 : 1e9;
  }
  /* лежит на земле: проверяет глубину, но всегда уступает тому, что на ней стоит */
  static lay(m) {
    Object.assign(m, { depthTest: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 6, laid: 1 });
  }
  /* Земля сложена из слоёв: поле, озеро, кварталы, дороги, разметка. Раньше телефон красил все слои друг поверх друга,
     и одна точка экрана считалась по пять раз. Теперь рисуем сверху вниз и помечаем готовые точки трафаретом:
     то, что закрыто верхним слоем, не считается совсем. Картинка та же */
  once() {
    let n = 0;
    for (const o of this.scene.children) {
      const m = o.material;
      if (!m || Array.isArray(m) || (m.depthTest !== false && !m.laid) || m.transparent || m.blending !== THREE.NormalBlending) continue;
      const sky = o === this.dome;
      if (!sky && (o.renderOrder < 0 || o.renderOrder >= 7.1 || o.flipped)) continue;
      m.stencilWrite = true;
      m.stencilRef = 2;
      m.stencilFuncMask = 2;
      m.stencilFunc = THREE.NotEqualStencilFunc;
      m.stencilZPass = sky ? THREE.KeepStencilOp : THREE.ReplaceStencilOp;
      /* внутри одного слоя верхним был тот, кто нарисован позже: теперь он идёт раньше */
      /* сначала дома и горы, потом земля: за домом и за горой телефон землю уже не считает. Небо последним */
      o.renderOrder = sky ? 31 : 30 - o.renderOrder - n++ * 0.00001;
      World.lay(m);
      o.flipped = 1;
    }
  }
  /* четыре огня: два белых и два красных — высота верная */
  lights(p) {
    /* издалека огонь крупнее, чтобы его было видно, а рядом это обычный фонарь по колено */
    const e = typeof app !== 'undefined' && app.view ? app.view.out.position : p,
      d = Math.max(20, Math.hypot(e.x + RUNWAY.half + 24, e.z - RUNWAY.mark)),
      k = clamp(d * 0.0042, 0.7, 26);
    [3.5, 3.17, 2.83, 2.5].forEach((a, i) => {
      const m = this.papi[i];
      m.material.color.set(p.slope > a ? 0xffffff : 0xff1f1f);
      m.scale.set(k * 0.9, k * 0.9, 1);
      m.position.x = -RUNWAY.half - 12 - (3 - i) * Math.max(6, k * 1.7);
      m.visible = d < this.reach * 1.5;
    });
  }
}
