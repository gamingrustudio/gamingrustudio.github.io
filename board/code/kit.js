/* Board 121.5 — kit.js: Kit — детали для аэропорта и города: дома с окнами, крыши, машины, самолёты, люди.
   Все дома рисуются одним набором, окна рисует видеокарта прямо на стене. Поэтому целый город почти ничего не стоит телефону */
'use strict';

const Kit = {
  light: { value: 0 },
  boxes: [],
  roofs: [],
  lands: [],
  grid: new Map(),
  P: [],
  geo: {},
  dirt: [],
  hash(a, b) {
    const s = Math.sin(a * 91.7 + b * 47.3) * 24634.6345;
    return s - Math.floor(s);
  },
  /* дом: место, размеры, цвет, вид окон. 0 обычные, 1 лентой, 2 сплошное стекло, 3 с балконами, 4 витрина, 9 без окон */
  box(x, y, z, w, h, d, c, st, rot, ghost) {
    this.boxes.push([x, y, z, w, h, d, c, st === undefined ? 9 : st, rot || 0]);
    if (y < 0.95 && y + h > 1.1 && (ghost || y + h <= 6) && w < 60 && d < 60)
      this.thing(x, z, rot || 0, d / 2, w / 2);
    if (!ghost && y + h > 6)
      this.block(x, z, w, d, y + h, y > 2.5 ? y : 0, rot);
  },
  /* двускатная крыша, конёк вдоль z */
  roof(x, y, z, w, h, d, c, rot) {
    this.roofs.push([x, y, z, w, h, d, c, rot || 0]);
  },
  /* рисунок на земле: слой решает, что поверх чего */
  land(x, z, w, l, c, layer, rot) {
    const k = this.wet[c];
    if (k) this.ponds.push([x, z, w, l, rot || 0, k]);
    this.lands.push([x, z, w, l, k === 1 ? '#6fa04c' : c, layer, rot || 0]);
  },
  /* пруды и бассейны: настоящая вода. 1 пруд с неровным берегом, 2 бассейн */
  ponds: [],
  wet: { '#3f7fa8': 1, '#46b0d8': 2, '#5cc2e2': 2, '#4f9cc4': 2 },
  pour(scene, mat) {
    const o = new THREE.Object3D(),
      blob = (R, sand) => {
        const P = [],
          A = [],
          I = [],
          n = 40;
        for (const [k, d] of R)
          for (let i = 0; i <= n; i++) {
            const a = (i / n) * 6.2832,
              r = (0.5 + 0.045 * Math.sin(a * 3 + 1) + 0.03 * Math.sin(a * 5)) * k;
            P.push(Math.cos(a) * r, 0, Math.sin(a) * r);
            A.push(d);
          }
        P.push(0, 0, 0);
        A.push(R[R.length - 1][1]);
        const c = P.length / 3 - 1;
        for (let r = 0; r < R.length; r++)
          for (let i = 0; i < n; i++) {
            const a = r * (n + 1) + i,
              b = a + n + 1;
            if (r < R.length - 1) I.push(a, a + 1, b, a + 1, b + 1, b);
            else I.push(a, a + 1, c);
          }
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
        g.setAttribute(
          'normal',
          new THREE.Float32BufferAttribute(
            new Float32Array(P.length).map((_, i) => (i % 3 === 1 ? 1 : 0)),
            3
          )
        );
        g.setAttribute('aD', new THREE.Float32BufferAttribute(A, 1));
        g.setIndex(I);
        return g;
      },
      put = (g, m, L, order, k) => {
        if (!L.length) return;
        const q = new THREE.InstancedMesh(g, m, L.length);
        L.forEach(([x, z, w, l, r], i) => {
          o.position.set(x, 0, z);
          o.scale.set(w * k, 1, l * k);
          o.rotation.set(0, r, 0);
          o.updateMatrix();
          q.setMatrixAt(i, o.matrix);
        });
        q.frustumCulled = false;
        q.renderOrder = order;
        World.lay(m);
        scene.add(q);
      };
    const F = new THREE.PlaneGeometry(1, 1);
    F.rotateX(-Math.PI / 2);
    F.setAttribute('aD', new THREE.Float32BufferAttribute([0.2, 0.2, 0.2, 0.2], 1));
    const A = this.ponds.filter((q) => q[5] === 1),
      B = this.ponds.filter((q) => q[5] === 2);
    put(
      blob([[1, 0]]),
      this.shore ||
        (this.shore = Paint.flat(
          new THREE.MeshLambertMaterial({ color: 0xb3a684, depthTest: false, depthWrite: false })
        )),
      A,
      37.4,
      1.08
    );
    put(
      blob([
        [1, 0.045],
        [0.93, 0.1],
        [0.82, 0.25],
        [0.6, 0.55]
      ]),
      mat,
      A,
      37.5,
      1
    );
    put(F, mat, B, 37.5, 1);
    this.ponds = [];
  },
  /* bottom — откуда начинается: под навесом и крышей ангара пройти можно */
  /* мелкие твёрдые вещи: x, z, куда смотрит, половина длины и ширины. Самолёту они не мешают, пешеходу и машине мешают */
  things: new Map(),
  thing(x, z, r, L, W) {
    const q = [x, z, Math.sin(r), Math.cos(r), L, W],
      R = Math.max(L, W) + 1;
    for (let a = Math.floor((x - R) / 40); a <= Math.floor((x + R) / 40); a++)
      for (let b = Math.floor((z - R) / 40); b <= Math.floor((z + R) / 40); b++) {
        const k = a * 4096 + b;
        let c = this.things.get(k);
        if (!c) this.things.set(k, (c = []));
        c.push(q);
      }
  },
  near(x, z) {
    return this.things.get(Math.floor(x / 40) * 4096 + Math.floor(z / 40)) || [];
  },
  lift(x, z) {
    for (const c of this.things.values())
      for (let i = c.length - 1; i >= 0; i--)
        if (Math.abs(c[i][0] - x) + Math.abs(c[i][1] - z) < 0.6) c.splice(i, 1);
  },
  soft(x, z) {
    for (const q of this.near(x, z)) {
      const X = x - q[0],
        Z = z - q[1];
      if (Math.abs(X * q[2] + Z * q[3]) < q[4] && Math.abs(X * q[3] - Z * q[2]) < q[5]) return true;
    }
    return false;
  },
  /* твёрдый дом. Повёрнутый дом занимает ровно своё место: turn хранит центр, поворот и половины сторон */
  block(x, z, w, d, top, bottom, rot) {
    const s = 80;
    let turn = null;
    if (rot && Math.abs(Math.sin(rot)) > 0.02) {
      const c = Math.cos(rot),
        n = Math.sin(rot);
      turn = [x, z, c, n, w / 2, d / 2];
      [w, d] = [Math.abs(c) * w + Math.abs(n) * d, Math.abs(n) * w + Math.abs(c) * d];
    }
    for (let a = Math.floor((x - w / 2) / s); a <= Math.floor((x + w / 2) / s); a++)
      for (let b = Math.floor((z - d / 2) / s); b <= Math.floor((z + d / 2) / s); b++) {
        const k = a * 1000 + b;
        if (!this.grid.has(k)) this.grid.set(k, []);
        this.grid.get(k).push([x - w / 2, x + w / 2, z - d / 2, z + d / 2, top, bottom || 0, turn]);
      }
  },
  /* самолёт уехал со стоянки: место снова свободно */
  /* круглая стена: полоски, вписанные в круг */
  round(x, z, r, top) {
    for (let i = -r + 1; i < r; i += 2) this.block(x, z + i, 2 * Math.sqrt(r * r - i * i), 2, top);
  },
  unblock(x, z) {
    const L = this.grid.get(Math.floor(x / 80) * 1000 + Math.floor(z / 80));
    if (L)
      for (const q of L)
        if (q[4] === 8 && Math.abs((q[0] + q[1]) / 2 - x) < 1 && Math.abs((q[2] + q[3]) / 2 - z) < 1)
          q[4] = 0;
  },
  /* какой высоты дом в этой точке */
  at(x, z, y) {
    const L = this.grid.get(Math.floor(x / 80) * 1000 + Math.floor(z / 80));
    let h = 0;
    if (L)
      for (const q of L)
        if (
          x > q[0] &&
          x < q[1] &&
          z > q[2] &&
          z < q[3] &&
          q[4] > h &&
          (y === undefined || q[5] <= y) &&
          (!q[6] || this.inside(q[6], x, z))
        )
          h = q[4];
    return h;
  },
  inside(t, x, z) {
    const a = x - t[0],
      b = z - t[1];
    return Math.abs(a * t[2] - b * t[3]) < t[4] && Math.abs(a * t[3] + b * t[2]) < t[5];
  },
  mat() {
    return (
      this.m ||
      (this.m = Paint.snowy(
        new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }),
        0.55,
        'kit'
      ))
    );
  },
  /* несколько простых фигур в одну сетку. Часть: [фигура, цвет, x, y, z, sx, sy, sz, rx, ry, rz] */
  merge(parts) {
    const P = [],
      C = [],
      o = new THREE.Object3D(),
      k = new THREE.Color(),
      v = new THREE.Vector3();
    o.rotation.order = 'YXZ';
    for (const [g, c, x, y, z, a, b, d, rx, ry, rz] of parts) {
      const q = g.index ? g.toNonIndexed() : g,
        p = q.attributes.position;
      o.position.set(x, y, z);
      o.scale.set(a, b, d);
      o.rotation.set(rx || 0, ry || 0, rz || 0);
      o.updateMatrix();
      k.set(c);
      for (let i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i).applyMatrix4(o.matrix);
        P.push(v.x, v.y, v.z);
        C.push(k.r, k.g, k.b);
      }
    }
    const r = new THREE.BufferGeometry();
    r.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    r.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
    r.computeVertexNormals();
    return r;
  },
  /* набор одинаковых вещей: [x, y, z, поворот, размер, цвет] */
  put(geo, list, free) {
    const m = new THREE.InstancedMesh(geo, this.mat(), Math.max(1, list.length));
    m.count = list.length;
    const G = this.geo;
    if (!free && !geo.attributes.uv) {
      if (!geo.boundingBox) geo.computeBoundingBox();
      const b = geo.boundingBox,
        pole = geo === G.lamp || geo === G.flood,
        w = pole ? 0.4 : b.max.x - b.min.x,
        l = pole ? 0.4 : b.max.z - b.min.z;
      if (b.max.y > 1.2 && b.min.y < 0.5 && w < 7 && l < 13)
        for (const q of list)
          if ((q[1] || 0) < 1)
            this.thing(q[0], q[2], q[3] || 0, (l / 2) * 0.94 * (q[4] || 1), (w / 2) * 0.94 * (q[4] || 1));
    }
    if (geo === G.fire || geo === G.amb || geo === G.police || geo === G.coach || geo === G.news || geo.shiny)
      m.material = Forge.gloss();
    list.forEach((q, i) => {
      this.set(m, i, q[0], q[1], q[2], q[3], q[4] || 1);
      if (q[5]) m.setColorAt(i, new THREE.Color(q[5]));
    });
    if (free) m.frustumCulled = false;
    else m.computeBoundingSphere();
    m.renderOrder = 10;
    if (free) m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    return m;
  },
  set(m, i, x, y, z, r, s) {
    const o = this.o || (this.o = new THREE.Object3D());
    o.position.set(x, y, z);
    o.rotation.set(0, r || 0, 0);
    o.scale.setScalar(s || 1);
    o.updateMatrix();
    m.setMatrixAt(i, o.matrix);
  },
  shapes() {
    const B = new THREE.BoxGeometry(1, 1, 1),
      Cy = new THREE.CylinderGeometry(0.5, 0.5, 1, 8),
      Co = new THREE.CylinderGeometry(0.12, 0.5, 1, 8),
      W = '#ffffff',
      D = '#1c232b',
      G = '#6b747c',
      T = '#22272c',
      g = this.geo;
    B.translate(0, 0, 0);
    /* машины смотрят в сторону -z, длина в метрах */
    const wheels = (w, l) => [
      [B, T, -w / 2, 0.35, -l * 0.3, 0.25, 0.7, 0.7],
      [B, T, w / 2, 0.35, -l * 0.3, 0.25, 0.7, 0.7],
      [B, T, -w / 2, 0.35, l * 0.3, 0.25, 0.7, 0.7],
      [B, T, w / 2, 0.35, l * 0.3, 0.25, 0.7, 0.7]
    ];
    g.car = this.merge([
      [B, W, 0, 0.72, 0, 1.8, 0.62, 4.3],
      [B, D, 0, 1.25, 0.25, 1.6, 0.5, 2.2],
      [B, W, 0, 1.52, 0.3, 1.5, 0.06, 1.8],
      ...wheels(1.7, 4.3)
    ]);
    g.auto = this.merge([
      [B, W, 0, 0.78, 0, 1.8, 0.7, 4.3],
      [B, D, 0, 1.3, 0.25, 1.6, 0.5, 2.2],
      [B, T, 0, 0.32, 0, 1.86, 0.5, 3.4]
    ]);
    g.van = this.merge([
      [B, W, 0, 1.6, 0.5, 2.2, 2.4, 5],
      [B, D, 0, 1.9, -2.05, 2, 0.9, 0.3],
      [B, W, 0, 1, -2.5, 2.1, 1.2, 1.1],
      ...wheels(2.1, 6)
    ]);
    g.bus = this.merge([
      [B, W, 0, 1.7, 0, 2.6, 2.7, 12],
      [B, D, 0, 2.1, 0, 2.66, 1, 11],
      [B, D, 0, 2, -5.96, 2.3, 1.4, 0.2],
      ...wheels(2.5, 12)
    ]);
    g.fuel = this.merge([
      [Cy, '#e9edf0', 0, 2.1, 1, 2.3, 7, 2.3, Math.PI / 2],
      [B, '#e0a21a', 0, 1.6, -4, 2.4, 2.2, 2],
      [B, D, 0, 2.1, -5, 2.1, 0.9, 0.1],
      [B, G, 0, 0.9, 0.6, 2.3, 0.4, 8],
      ...wheels(2.3, 9)
    ]);
    g.fire0 = this.merge([
      [B, '#d3231c', 0, 1.9, 0.6, 2.7, 2.4, 8],
      [B, '#d3231c', 0, 1.7, -4.2, 2.6, 2.4, 1.8],
      [B, D, 0, 2.3, -5.15, 2.3, 1, 0.1],
      [B, W, 0, 1.5, 0.6, 2.76, 0.4, 7.6],
      [B, '#c4ccd2', 0, 3.3, 1, 1, 0.3, 6.5],
      ...wheels(2.6, 10)
    ]);
    g.stairs = this.merge([
      [B, '#e8c31c', 0, 0.9, 0, 2.2, 0.8, 6],
      [B, W, 0, 2.62, 0.2, 1.3, 0.16, 6.2, -0.62],
      [B, W, 0, 4.5, 3.4, 1.7, 0.16, 1.6],
      ...Array.from({ length: 13 }, (_, i) => [
        B,
        i % 2 ? '#9aa3ab' : '#aeb6bd',
        0,
        1.0 + i * 0.285,
        -2.2 + i * 0.4,
        1.3,
        0.1,
        0.42
      ]),
      ...[-0.72, 0.72].flatMap((x) => [
        [B, '#4f5962', x, 3.55, 0.2, 0.06, 0.06, 6.2, -0.62],
        [B, '#4f5962', x, 5.4, 3.4, 0.06, 0.06, 1.5],
        ...[-2.2, -0.6, 1, 2.7].map((z) => [B, '#4f5962', x, 1.55 + (z + 2.2) * 0.713, z, 0.06, 1.1, 0.06]),
        [B, '#4f5962', x, 5, 4.1, 0.06, 0.9, 0.06]
      ]),
      ...wheels(2.1, 6)
    ]);
    g.carts = this.merge([
      [B, '#e8c31c', 0, 0.9, -5, 1.4, 1, 2.6],
      [B, D, 0, 1.7, -4.8, 1.2, 0.6, 1],
      ...[-1.4, 2, 5.4].flatMap((z, i) => [
        [B, G, 0, 0.55, z, 1.5, 0.3, 2.9],
        [B, ['#8a4b34', '#35566f', '#5a7a45'][i], 0, 1.1, z, 1.3, 0.8, 2.4]
      ])
    ]);
    g.lift = this.merge([
      [B, W, 0, 1.4, -3.4, 2.4, 1.8, 1.8],
      [B, D, 0, 1.8, -4.35, 2.1, 0.7, 0.1],
      [B, G, 0, 2.2, 0.6, 1.6, 2.4, 0.3, 0, 0, 0.6],
      [B, '#dfe5ea', 0, 4.4, 0.6, 2.5, 2.4, 6],
      [B, G, 0, 0.8, 0.6, 2.3, 0.3, 7],
      ...wheels(2.3, 8)
    ]);
    g.tug = this.merge([
      [B, '#e8c31c', 0, 0.8, 0, 2.6, 0.9, 5],
      [B, D, 0, 1.5, 0.8, 1.6, 0.7, 1.4],
      ...wheels(2.5, 5)
    ]);
    /* готовые модели из things-data.js. Хвост лайнера отдельно: его красит авиакомпания */
    const get = (n, f) => PeopleBox.geo(THINGS[n], f),
      hide = (n) => /013/.test(n),
      part = (n, want) => {
        const q = get(n),
          d = THINGS[n],
          c = new Uint8Array(PeopleBox.bytes(d.c)),
          I = Array.from(q.index.array),
          J = [];
        for (let i = 0; i < I.length; i += 3)
          if (hide(d.k[c[I[i]]][0]) === want) J.push(I[i], I[i + 1], I[i + 2]);
        q.setIndex(J);
        if (want) q.attributes.color.array.fill(1);
        return q;
      };
    const jet = Jet.make();
    g.legs = jet.legs;
    g.jet = jet.body;
    g.tail = jet.tail;
    g.biz = get('biz');
    g.small = get('prop');
    for (const [a, b] of [
      ['fire', 'fire'],
      ['amb', 'amb'],
      ['van2', 'van'],
      ['cargo', 'cargo'],
      ['flat', 'flat'],
      ['trash', 'trash'],
      ['tractor', 'tugt'],
      ['taxi', 'taxi'],
      ['police', 'police'],
      ['sedan', 'sedan'],
      ['suv', 'suv'],
      ['coach', 'bus'],
      ['tram', 'tram'],
      ['fast', 'fast'],
      ['wagon', 'wagon']
    ])
      g[a] = get(b);
    const roof = {
      a: '#a34e33',
      c: '#6b4a3c',
      g: '#8c4530',
      h: '#54606a',
      i: '#7a3a2c',
      k: '#a34e33',
      m: '#5a4a40',
      r: '#b0603f'
    };
    for (const k in roof) {
      const h = new THREE.Color(roof[k]);
      g['h_' + k] = get('h_' + k, (n, r, q, b) =>
        q > r * 2 && q > b * 1.4 && q > 0.2
          ? '#' +
            h
              .clone()
              .multiplyScalar(0.75 + q * 0.6)
              .getHexString()
          : undefined
      );
    }
    g.fire = Forge.fire();
    g.amb = Forge.amb();
    g.police = Forge.model('cop');
    g.coach = Forge.bus();
    g.news = Forge.news();
    g.trash = Forge.auto(3);
    g.cargo = Forge.auto(3);
    g.van2 = Forge.auto(4);
    Ramp.dress(g);
    g.lamp = this.merge([
      [B, '#5b656e', 0, 4, 0, 0.2, 8, 0.2],
      [B, '#e9e2c8', 0.9, 8, 0, 2.2, 0.16, 0.3]
    ]);
    g.flood = this.merge([
      [B, '#5b656e', 0, 11, 0, 0.5, 22, 0.5],
      [B, '#fff1c4', 0, 22, 0, 4, 1.4, 0.5]
    ]);
  },
  /* стена с окнами: рисует видеокарта, вдали окна плавно тают и не рябят */
  wall() {
    const m = new THREE.MeshLambertMaterial({
        color: 0xffffff,
        polygonOffset: true,
        polygonOffsetFactor: 1,
        polygonOffsetUnits: 6
      }),
      L = this.light;
    m.onBeforeCompile = (s) => {
      s.uniforms.uNight = L;
      s.vertexShader =
        'attribute float aSt; varying vec3 vM; varying vec3 vS; varying vec3 vNl; varying float vSt; varying float vSd;\n' +
        s.vertexShader.replace(
          '#include <begin_vertex>',
          '#include <begin_vertex>\n vS = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz)); vM = position * vS; vNl = normal; vSt = aSt; vSd = fract(sin(dot(instanceMatrix[3].xz, vec2(12.98, 78.23))) * 4375.5);'
        );
      s.fragmentShader =
        Paint.room +
        'vec4 pane(float k); uniform float uNight; varying vec3 vM; varying vec3 vS; varying vec3 vNl; varying float vSt; varying float vSd; float sD() { return floor(vSd * 997.0 + 0.5) / 997.0; } float h21(vec2 p) { return fract(sin(dot(p, vec2(12.71, 31.17)) + sD() * 40.0) * 4375.85); }\n' +
        s.fragmentShader
          .replace(
            '#include <color_fragment>',
            `#include <color_fragment>
        vec3 glow = vec3(0.0); float gG = 0.0, gK = 0.0, gH = 0.0; if (vSt < 8.5 && abs(vNl.y) < 0.5) {
          bool sx = abs(vNl.x) > 0.5; float W = sx ? vS.z : vS.x, a = (sx ? vM.z : vM.x) + W * 0.5; vec2 cell = vSt < 0.5 ? vec2(2.9, 3.1) : vSt < 1.5 ? vec2(4.6, 3.6) : vSt < 2.5 ? vec2(1.9, 3.7) : vSt < 3.5 ? vec2(4.0, 3.0) : vec2(3.6, 4.4);
          vec2 n = max(vec2(1.0), floor(vec2(W, vS.y) / cell + 0.3)), q = vec2(a / W, vM.y / vS.y) * n, f = fract(q), id = floor(q), w = max(fwidth(q), vec2(0.001));
          vec4 r = vSt < 0.5 ? vec4(0.24, 0.26, 0.76, 0.8) : vSt < 1.5 ? vec4(0.03, 0.3, 0.97, 0.82) : vSt < 2.5 ? vec4(0.05, 0.05, 0.95, 0.95) : vSt < 3.5 ? vec4(0.12, 0.34, 0.62, 0.9) : vec4(0.06, 0.06, 0.94, 0.86);
          vec2 e = smoothstep(r.xy - w, r.xy + w, f) * (1.0 - smoothstep(r.zw - w, r.zw + w, f)); float part = (r.z - r.x) * (r.w - r.y), far = clamp(max(w.x, w.y) * 1.7 - 0.45, 0.0, 1.0), g = mix(e.x * e.y, part, far), k = h21(id);
          gG = g; gH = k * (1.0 - far); gK = vSt > 0.5 && vSt < 2.5 ? floor(fract(sD() * 7.31) * 9.999) : -1.0; vec3 tone = vSt > 0.5 && vSt < 2.5 ? pane(gK).rgb * (0.80 + 0.35 * k * (1.0 - far)) : mix(vec3(0.03, 0.06, 0.09), vec3(0.16, 0.26, 0.34), mix(k, 0.4, far));
          if (vSt > 2.5 && vSt < 3.5) { float b = step(0.64, f.x) * step(f.y, 0.36) * (1.0 - far); diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 0.55 + vec3(0.12), b); }
          /* стена не голая: цоколь, пояса между этажами, рамы, подоконники, потёки под ними, двери, балконы */
          float nf = 1.0 - far, sd = sD(); vec4 gr = texture2D(tA, vec2(a / 11.0 + sd * 7.0, vM.y / 17.0));
          diffuseColor.rgb *= 0.88 + 0.24 * gr.r; diffuseColor.rgb *= 1.0 - 0.16 * smoothstep(0.52, 0.72, gr.a) * smoothstep(0.55, 1.0, vM.y / vS.y);
          if (far < 0.985 && (vSt < 0.5 || (vSt > 2.5 && vSt < 3.5))) {
            vec2 u = (f - r.xy) / (r.zw - r.xy), au = abs(u - 0.5); float inx = step(au.x, 0.56), k2 = h21(id + 19.0), k3 = h21(id + 29.0);
            vec3 wallc = diffuseColor.rgb, trim = mix(vec3(0.62, 0.60, 0.55), wallc * 1.35, 0.35);
            /* пояс между этажами и карниз */
            float belt = step(f.y, 0.035) * step(0.5, id.y) + step(vS.y - 0.55, vM.y); diffuseColor.rgb = mix(diffuseColor.rgb, trim, belt * 0.75 * nf); diffuseColor.rgb *= 1.0 - 0.30 * nf * step(0.955, f.y) * step(vM.y, vS.y - 0.6);
            /* подоконник, тень и потёк под ним */
            float sl = inx * step(r.y - 0.055, f.y) * step(f.y, r.y), us = inx * step(f.y, r.y - 0.055) * step(r.y - 0.12, f.y), str = step(au.x, 0.5) * step(f.y, r.y - 0.055) * smoothstep(0.35, 0.65, texture2D(tA, vec2(a / 1.3, sd + id.y * 0.3)).r) * smoothstep(0.0, r.y, f.y);
            diffuseColor.rgb = mix(diffuseColor.rgb, trim * 1.05, sl * nf); diffuseColor.rgb *= 1.0 - nf * (0.34 * us + 0.20 * str * step(0.4, k3));
            /* занавески, рама и переплёт */
            if (k2 < 0.55) tone = mix(tone, mix(vec3(0.50, 0.47, 0.40), vec3(0.42, 0.30, 0.26), step(0.35, k2)), nf * 0.75 * step(0.27 + 0.12 * k3, au.x)); else if (k2 > 0.86) tone = mix(tone, vec3(0.46, 0.45, 0.42), nf * 0.7 * step(0.45 + 0.4 * k3, u.y));
            float fr = max(step(0.445, au.x), max(step(0.455, au.y), max(step(au.x, 0.022), step(abs(u.y - 0.70), 0.018) * step(sd, 0.6)))); tone = mix(tone, vec3(0.70, 0.70, 0.67), fr * nf);
            /* подъезд: яркая дверь с козырьком */
            float dr = step(id.y, 0.5) * step(h21(vec2(id.x + 3.0, sd * 91.0)), 0.17) * nf; if (dr > 0.0) { float dx = abs(f.x - 0.5) * cell.x, dy = vM.y; g *= 1.0 - dr; vec3 dc = sd < 0.25 ? vec3(0.30, 0.075, 0.05) : sd < 0.5 ? vec3(0.05, 0.16, 0.20) : sd < 0.75 ? vec3(0.22, 0.115, 0.045) : vec3(0.06, 0.15, 0.08); float ind = step(dx, 0.62) * step(dy, 2.15); diffuseColor.rgb = mix(diffuseColor.rgb, trim, dr * step(dx, 0.78) * step(dy, 2.32)); diffuseColor.rgb = mix(diffuseColor.rgb, dc * (0.8 + 0.4 * step(0.08, abs(dx - 0.33))), dr * ind); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.05, 0.09, 0.12), dr * step(dx, 0.36) * step(1.35, dy) * step(dy, 1.9)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.13, 0.14, 0.15), dr * step(dx, 1.05) * step(2.45, dy) * step(dy, 2.62)); }
            /* балконы у части домов идут столбиком */
            float bl = step(1.5, id.y) * step(0.5, fract(sd * 13.0)) * step(h21(vec2(id.x, sd * 53.0)), 0.30) * nf; if (bl > 0.0) { float ry = step(f.y, 0.36) * step(abs(f.x - 0.5), 0.47); vec3 bc = mix(trim, wallc * 0.7, step(0.5, fract(sd * 29.0))); diffuseColor.rgb = mix(diffuseColor.rgb, bc * (0.75 + 0.25 * step(0.25, fract(f.x * 9.0))), bl * ry); g *= 1.0 - bl * ry; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.5), bl * step(abs(f.y - 0.36), 0.018) * step(abs(f.x - 0.5), 0.47)); diffuseColor.rgb *= 1.0 - 0.35 * bl * step(f.y, 0.05); }
            /* цоколь */
            float so = step(vM.y, 0.75) * step(6.0, vS.y) * (1.0 - dr * step(abs(f.x - 0.5) * cell.x, 0.78)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.20, 0.19, 0.175) * (0.7 + 0.6 * gr.g) * (1.0 - 0.3 * nf * step(0.94, fract(a / 1.2))), so); g *= 1.0 - so;
          } else if (vSt > 0.5 && vSt < 2.5) { /* стеклянные башни: переплёт и технические этажи */ diffuseColor.rgb *= 1.0 - 0.25 * nf * step(f.y, 0.06); tone *= 1.0 - 0.22 * step(0.93, h21(vec2(floor(id.y / 12.0), sd))) ; }
          gG = g;
          diffuseColor.rgb = mix(diffuseColor.rgb, tone, g); if (uNight > 0.0) { vec2 u = clamp((f - r.xy) / (r.zw - r.xy), 0.0, 1.0); float h1 = h21(id + 7.0), h2 = h21(id + 3.0), h3 = h21(id + 11.0); vec3 l;
            if (vSt > 3.5) l = shop(h2, u) * step(0.12, h1); else if (vSt > 0.5 && vSt < 2.5) l = desk(h21(vec2(floor(id.x / 5.0), id.y + 2.0)), u) * step(0.60, mix(h21(vec2(floor(id.x / 5.0), id.y)), h1, 0.25)) + room(h2, h3, h1, u) * step(0.94, h1); else l = room(h2, h3, h1, u) * step(0.60, h1);
            glow = g * uNight * mix(l, vec3(0.34, 0.20, 0.09) * (0.35 + 0.8 * h21(vec2(floor(sD() * 97.0), floor(id.y / 3.0)))), far); }
        }`
          )
          .replace(
            '#include <emissivemap_fragment>',
            '#include <emissivemap_fragment>\n totalEmissiveRadiance += glow;'
          );
    };
    return m;
  },
  /* собрать всё накопленное. Режем на участки: что не попало в окно, не рисуется, а вдали пропадает мелочь */
  build(scene) {
    const o = new THREE.Object3D(),
      c = new THREE.Color(),
      B = new THREE.BoxGeometry(1, 1, 1),
      S = 2600,
      cut = (L) => {
        const M = new Map();
        for (const q of L) {
          const k = Math.floor(q[0] / S) + '_' + Math.floor(q[L === this.lands ? 1 : 2] / S);
          if (!M.has(k)) M.set(k, []);
          M.get(k).push(q);
        }
        return [...M.values()];
      };
    /* у каждой местности свой оттенок домов: песчаник в пустыне, белые стены на островах, тёплое дерево и камень в горах */
    const [hue, part] = { sand: ['#e0b880', 0.5], isle: ['#ffffff', 0.24], coast: ['#f3e3c8', 0.2], snow: ['#8a6f5e', 0.22] }[Sea.kind()] || ['#ffffff', 0],
      over = new THREE.Color(hue),
      tone = (q) => q.lerp(over, part);
    this.parts = [];
    B.translate(0, 0.5, 0);
    const I = Array.from(B.index.array);
    B.setIndex(I.slice(0, 18).concat(I.slice(24)));
    const R = new THREE.BufferGeometry();
    R.setAttribute(
      'position',
      new THREE.Float32BufferAttribute(
        [
          -0.5, 0, 0.5, 0.5, 0, 0.5, 0, 1, 0.5, 0.5, 0, -0.5, -0.5, 0, -0.5, 0, 1, -0.5, -0.5, 0, -0.5, -0.5,
          0, 0.5, 0, 1, 0.5, -0.5, 0, -0.5, 0, 1, 0.5, 0, 1, -0.5, 0.5, 0, 0.5, 0.5, 0, -0.5, 0, 1, -0.5, 0.5,
          0, 0.5, 0, 1, -0.5, 0, 1, 0.5, /* дно: снизу под свесом не видно неба */ -0.5, 0, -0.5, 0.5, 0,
          -0.5, 0.5, 0, 0.5, -0.5, 0, -0.5, 0.5, 0, 0.5, -0.5, 0, 0.5
        ],
        3
      )
    );
    R.computeVertexNormals();
    const wall = Paint.snowy(
        this.wall(),
        0.95,
        'wall',
        0.25,
        0.7,
        `if (gG > 0.01) { vec4 P = gK < -0.5 ? vec4(0.0, 0.0, 0.0, 0.12) : pane(gK); if (P.a > 0.01) { vec3 e = normalize(vW - cameraPosition), n2 = normalize(wn + vec3(gH - 0.5, (fract(gH * 7.0) - 0.5) * 0.7, fract(gH * 13.0) - 0.5) * 0.035); float F = gG * clamp(P.a + (1.0 - P.a) * pow(clamp(1.0 - dot(-e, n2), 0.001, 1.0), 4.0), 0.0, 1.0); vec3 R = city(reflect(e, n2)); if (gK > -0.5) R *= mix(vec3(1.0), P.rgb / max(0.05, max(P.r, max(P.g, P.b))), 0.55); diffuseColor.rgb *= 1.0 - F; totalEmissiveRadiance += clamp(R, 0.0, 4.0) * F * 0.85; } }\n /* на некоторых телефонах расчёт окна даёт «не число», и дом чернеет. Тогда оставляем простую стену */ { vec3 dg = clamp(diffuseColor.rgb, 0.0, 4.0); if (!(dg.r + dg.g + dg.b > 0.006)) dg = vColor.rgb * 0.62; diffuseColor.rgb = dg; }\n`,
        Paint.air + Paint.glass
      ),
      tile = Paint.snowy(new THREE.MeshLambertMaterial({ flatShading: true }), 0.97, 'tile'),
      make = (L, geo, mat, st) => {
        const size = (q) => Math.max(q[3], q[4], q[5]);
        L.sort((a, b) => size(b) - size(a));
        const m = new THREE.InstancedMesh(geo, mat, L.length),
          lo = new THREE.Vector3(1e9, 0, 1e9),
          hi = new THREE.Vector3(-1e9, 0, -1e9);
        L.forEach((q, i) => {
          const [x, y, z, w, h, d, k] = q,
            r = Math.hypot(w, d) / 2;
          o.position.set(x, y, z);
          o.scale.set(w, h, d);
          o.rotation.set(0, q[st ? 8 : 7], 0);
          o.updateMatrix();
          m.setMatrixAt(i, o.matrix);
          m.setColorAt(i, tone(c.set(k)));
          lo.x = Math.min(lo.x, x - r);
          lo.z = Math.min(lo.z, z - r);
          hi.x = Math.max(hi.x, x + r);
          hi.z = Math.max(hi.z, z + r);
          hi.y = Math.max(hi.y, y + h);
        });
        m.boundingSphere = new THREE.Box3(lo, hi).getBoundingSphere(new THREE.Sphere());
        m.renderOrder = 10;
        m.small = 0.002;
        scene.add(m);
        let big = 0,
          mid = 0;
        for (const q of L) {
          if (size(q) >= 9) big++;
          if (size(q) >= 5) mid++;
        }
        const sh = st ? Paint.cast(m) : null;
        if (sh) scene.add(sh);
        this.parts.push({
          m,
          sh,
          x: m.boundingSphere.center.x,
          z: m.boundingSphere.center.z,
          n: L.length,
          big,
          mid
        });
      };
    const full = new THREE.BoxGeometry(1, 1, 1);
    full.translate(0, 0.5, 0);
    /* у того, что висит над землёй, нужно дно: у всех коробок оно есть, так меньше вызовов рисования */ for (const L of cut(
      this.boxes
    )) {
      const g = full.clone(),
        n = L.length;
      make(L, g, wall, true);
      g.setAttribute('aSt', new THREE.InstancedBufferAttribute(new Float32Array(L.map((q) => q[7])), 1));
    }
    for (const L of cut(this.roofs)) make(L, R, tile, false);
    /* земля: слои по порядку, внутри слоя участки не мешают друг другу */
    const F = new THREE.PlaneGeometry(1, 1);
    F.rotateX(-Math.PI / 2);
    const paint = Paint.flat(new THREE.MeshLambertMaterial({ depthTest: false, depthWrite: false })),
      Y = [...new Set(this.lands.map((q) => q[5]))].sort((a, b) => a - b);
    Y.forEach((y, k) => {
      const L = this.lands.filter((q) => q[5] === y),
        f = new THREE.InstancedMesh(F, paint, L.length);
      L.forEach(([x, z, w, l, k2, , r], i) => {
        if (r.length) {
          /* косой кусок: стороны заданы двумя векторами */
          o.matrix.set(r[0], 0, r[2], x, 0, 1, 0, 0, r[1], 0, r[3], z, 0, 0, 0, 1);
        } else {
          o.position.set(x, 0, z);
          o.scale.set(w, 1, l);
          o.rotation.set(0, r, 0);
          o.updateMatrix();
        }
        f.setMatrixAt(i, o.matrix);
        f.setColorAt(i, c.set(k2));
      });
      f.frustumCulled = false;
      f.renderOrder = 6 + k * 0.01;
      scene.add(f);
      this.parts.push({ m: f, land: y, n: L.length });
    });
    this.count = [this.boxes.length, this.roofs.length, this.lands.length, this.parts.length];
    this.boxes = [];
    this.roofs = [];
    this.lands = [];
  },
  /* мелкие детали видно только вблизи */
  eco: 0,
  thin(p) {
    const e = 1 + this.eco;
    for (const q of this.parts) {
      if (q.land !== undefined) {
        if (q.land >= 5 || q.land === 3.1) q.m.visible = p.z < 3200 || p.z > 6500;
        continue;
      }
      /* с большой высоты показываем и маленькие дома, иначе город пустой */ q.m.small =
        p.y > 1100 ? 0.0019 : 0.0029;
      const d = Math.max(0, Math.hypot(q.x - p.x, q.z - p.z) - 900);
      q.m.count = d * e > 2600 ? q.big : d * e > 900 ? q.mid : q.n;
      if (q.sh) {
        q.sh.visible = Paint.u.uK.value > 0 && d * e < 1700;
        q.sh.count = d * e < 420 ? q.mid : q.big;
      }
    }
  }
};
