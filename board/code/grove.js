/* Board 121.5 — grove.js: Grove — деревья: лес на склонах, рощи в полях, берег озера, парк, улицы и сады.
   Вдали дерево — простая фигура из восьми треугольников. Вблизи поверх неё встаёт готовая модель */
'use strict';

const Grove = {
  L: [],
  S: [],
  kinds: ['fir1', 'fir2', 'fir3', 'oak1', 'oak2', 'oak3', 'birch', 'bush'],
  tall: [15, 18, 13, 10, 11, 9, 11, 1.7],
  cap: [240, 220, 220, 150, 150, 150, 90, 110],
  /* вид, место, размер, высота земли */
  add(k, x, z, s, y) {
    this.L.push([this.kinds.indexOf(k), x, z, s || 1, y || 0]);
  },
  /* ряд из шести деревьев вдоль улицы или межи: ax 0 — вдоль z, 1 — вдоль x, дробь — под углом */
  W: [],
  row(x, z, ax, s) {
    this.W.push([x, z, ax, s]);
  },
  leaf(R, x, z, s) {
    this.add(
      ['oak1', 'oak2', 'oak3', 'birch', 'oak3'][Math.floor(R() * 5)],
      x,
      z,
      (s || 1) * (0.8 + R() * 0.45)
    );
  },
  fir(R, x, z, s, y) {
    this.add(['fir1', 'fir2', 'fir1', 'fir3'][Math.floor(R() * 4)], x, z, (s || 1) * (0.75 + R() * 0.5), y);
  },
  /* лес, рощи и берег. busy говорит, где нельзя */
  wild(busy) {
    let sd = 5151;
    const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647,
      wet = (x, z, m) => Lake.wet(x, z, m),
      road = (z) =>
        [7900, 3600, 1500].some((q) => Math.abs(z - q) < 16) || VILLAGES.some((v) => Math.abs(v[1] - z) < 14);
    for (let z = 12300; z > -7600; z -= 100)
      for (let i = 0; i < 44; i++) {
        const s = i % 2 ? 1 : -1,
          x = s * (Alps.floor(z) + 25 + R() * R() * 1900),
          y = Alps.at(x, z + R() * 90);
        if (y < 18 || y > 360 || R() < y / 620) continue;
        const Z = z + R() * 90;
        const h = Alps.at(x, Z);
        if (Math.max(Math.abs(Alps.at(x + 30, Z) - h), Math.abs(Alps.at(x, Z + 30) - h)) > 26) continue;
        this.S.push([x, h - 3, Z, R() * 6, 0.8 + R() * 0.5, R()]);
      }
    /* большие леса на дне долины: каждая точка — восемь елей */
    for (let i = 0; i < 90; i++) {
      const z = 12000 - R() * 11500,
        x = (R() - 0.5) * 2 * (Alps.floor(z) - 120),
        n = 24 + Math.floor(R() * 60),
        r0 = 60 + n * 3.4;
      if (Math.abs(x) < 190 + r0 || busy(x, z, r0 * 0.8)) continue;
      for (let k = 0; k < n; k++) {
        const a = R() * 6.3,
          r = Math.sqrt(R()) * r0,
          X = x + Math.cos(a) * r * 0.8,
          Z = z + Math.sin(a) * r * 1.4;
        if (
          Math.abs(X) < 190 ||
          Alps.at(X, Z) > 0 ||
          wet(X, Z, 45) ||
          [7900, 3600, 1500].some((q) => Math.abs(Z - q) < 50) ||
          VILLAGES.some((v) => Math.abs(v[1] - Z) < 48) ||
          Math.abs(Math.abs(X) - 775) < 52 ||
          busy(X, Z, 42)
        )
          continue;
        this.S.push([X, 0, Z, R() * 6, 0.62 + R() * 0.3, R()]);
      }
    }
    /* межи: деревья рядами по краям полей. Сетка полей та же, что в Paint.field */
    const hedge = (gx, gy, ax) => {
      const x = gx * 310.2 + gy * 176.8,
        z = -gx * 112.2 + gy * 488.8;
      if (
        z > 11900 ||
        z < -2900 ||
        Math.abs(x) > Alps.floor(z) - 60 ||
        Math.abs(x) < (z < 3400 ? 330 : 190) ||
        wet(x, z, 75) ||
        busy(x, z, 55) ||
        [7900, 3600, 1500].some((q) => Math.abs(z - q) < 62) ||
        VILLAGES.some((v) => Math.abs(v[1] - z) < 60)
      )
        return;
      this.row(x, z, ax, 0.8 + R() * 0.4);
    };
    for (let j = -14; j < 30; j++)
      for (let i = -14; i < 15; i++) {
        const sx = i - j * 0.37;
        if (R() < 0.8) for (let k = 0; k < 5; k++) if (R() < 0.9) hedge(sx, j + (k + 0.5) / 5, 0.221);
        if (R() < 0.8) for (let k = 0; k < 3; k++) if (R() < 0.9) hedge(sx + (k + 0.5) / 3, j, 1.221);
      }
    for (let i = 0; i < 620; i++) {
      const z = 11600 - R() * 15000,
        x = (R() - 0.5) * 2 * (Alps.floor(z) - 80),
        n = 10 + Math.floor(R() * 18),
        mix2 = R();
      if (busy(x, z, 40) || Math.abs(x) < (z < 3400 ? 280 : 130)) continue;
      for (let k = 0; k < n; k++) {
        const a = R() * 6.3,
          r = Math.sqrt(R()) * (30 + n * 2),
          X = x + Math.cos(a) * r,
          Z = z + Math.sin(a) * r * 1.5;
        if (wet(X, Z, 8) || road(Z) || busy(X, Z, 4) || Math.abs(X) < 120) continue;
        if (R() < mix2) this.fir(R, X, Z, 1.25);
        else this.leaf(R, X, Z, 1.25);
        if (R() < 0.2) this.add('bush', X + 6, Z + 4, 1 + R());
      }
    }
    for (let i = 0, n = 0; i < 1500 && n < 210; i++) {
      const x = -760 + R() * 960,
        z = 4100 + R() * 2600;
      if (wet(x, z, 26) || !wet(x, z, 60) || busy(x, z, 5) || road(z)) continue;
      n++;
      if (R() < 0.5) this.fir(R, x, z, 0.9);
      else this.leaf(R, x, z);
      if (n % 3 === 0) this.add('bush', x + 7, z + 5, 1.2 + R());
    }
  },
  uD: { value: 1 },
  fell: new Map(),
  big: [],
  /* простая фигура вблизи худеет и прячется внутри подробного дерева */
  thin(m) {
    const old = m.onBeforeCompile;
    m.onBeforeCompile = (s, r) => {
      old.call(m, s, r);
      s.uniforms.uD = Grove.uD;
      s.vertexShader =
        'attribute vec2 aS; uniform float uD;\n' +
        s.vertexShader.replace(
          '#include <begin_vertex>',
          '#include <begin_vertex>\n { float d = length((modelMatrix * instanceMatrix * vec4(aS.x, 0.0, aS.y, 1.0)).xyz - cameraPosition); transformed.xz = mix(aS, transformed.xz, mix(0.03, 1.0, smoothstep(uD * 0.42, uD * 0.8, d))); }'
        );
    };
    m.customProgramCacheKey = () => 'ptree-thin';
    return m;
  },
  /* пальма: изогнутый ствол и девять листьев */
  palm() {
    if (this.palmG) return this.palmG;
    const P = [],
      C = [],
      tri = (a, b, c, k) => {
        P.push(...a, ...b, ...c);
        for (let i = 0; i < 3; i++) C.push(...k);
      },
      bend = (t) => [0.09 * t * t, t, 0.03 * Math.sin(t * 3)],
      N = 5;
    for (let i = 0; i < N; i++)
      for (let q = 0; q < 5; q++) {
        const ring = (t, a) => {
            const [x, y, z] = bend(t),
              r = 0.03 - 0.013 * t;
            return [x + Math.cos(a) * r, y, z + Math.sin(a) * r];
          },
          a0 = (q / 5) * 6.2832,
          a1 = ((q + 1) / 5) * 6.2832,
          k = i % 2 ? [0.23, 0.155, 0.09] : [0.3, 0.205, 0.12],
          A = ring(i / N, a0),
          B = ring(i / N, a1),
          D = ring((i + 1) / N, a0),
          E = ring((i + 1) / N, a1);
        tri(A, D, B, k);
        tri(B, D, E, k);
      }
    const [tx, ty, tz] = bend(1);
    for (let q = 0; q < 9; q++) {
      const a = (q / 9) * 6.2832 + (q % 2) * 0.2,
        l = 0.4 + (q % 3) * 0.05,
        lift = q % 2 ? 0.12 : 0.03,
        at = (t, s) => {
          const r = l * t,
            w = s * 0.075 * Math.sin(Math.PI * Math.min(1, t * 0.85 + 0.12));
          return [tx + Math.cos(a) * r - Math.sin(a) * w, ty + lift * Math.sin(t * 2.4) - 0.34 * t * t - Math.abs(s) * 0.035, tz + Math.sin(a) * r + Math.cos(a) * w];
        };
      for (let i = 0; i < 4; i++) {
        const t0 = i / 4,
          t1 = (i + 1) / 4,
          k = i < 2 ? [0.075, 0.17, 0.045] : [0.12, 0.24, 0.06];
        for (const s of [-1, 1]) {
          tri(at(t0, 0), at(t0, s), at(t1, s), k);
          tri(at(t0, 0), at(t1, s), at(t1, 0), k);
        }
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
    g.computeVertexNormals();
    return (this.palmG = g);
  },
  /* в пустыне вместо деревьев пальмы, на островах и у моря пальмы растут вдоль воды */
  coast(scene) {
    const land = Sea.kind(),
      O = [],
      far = (x, z) => Sea.d(x, z);
    if (land === 'snow') return;
    let sd = 4177;
    const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    if (land === 'sand') {
      for (const [k, x, z, s, y] of this.L) if (k !== 7 && R() < 0.42) O.push([x, z, 0.8 + R() * 0.6 + s * 0.2, y]);
      this.L = this.L.filter((q) => q[0] === 7 && R() < 0.5);
      for (const [x, z, ax, s] of this.W) {
        const [X, Z] = [x, z];
        for (const e of [-36, 6])
          if (R() < 0.75) O.push([X + (ax ? e : 0), Z + (ax ? 0 : e), 0.85 + R() * 0.4, 0]);
      }
      this.W = [];
      this.S = [];
    } else {
      this.L = this.L.filter((q) => {
        if (q[0] === 7 || far(q[1], q[2]) > 70 || R() < 0.35) return true;
        O.push([q[1], q[2], 0.9 + R() * 0.5, q[4]]);
        return false;
      });
      /* вдоль пляжей */
      const { S, NX, NZ, X0, Z0, F } = Sea;
      for (let j = 1; j < NZ - 1; j++)
        for (let i = 1; i < NX - 1; i++) {
          const d = F[j * NX + i];
          if (d < 12 || d > 34 || R() > 0.5) continue;
          const x = X0 + i * S + (R() - 0.5) * 24,
            z = Z0 + j * S + (R() - 0.5) * 24,
            q = far(x, z);
          if (q < 11 || q > 32 || Kit.at(x, z, 3) > 0.5 || onPort(x, z) || (Math.abs(x) < 120 && z < 1500)) continue;
          if (Ways.near(x, z)) continue;
          O.push([x, z, 0.8 + R() * 0.7, 0]);
        }
    }
    if (!O.length) return;
    const m = new THREE.InstancedMesh(
        this.palm(),
        this.palmM || (this.palmM = Paint.snowy(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, flatShading: true }), 0.4, 'palm')),
        O.length
      ),
      o = new THREE.Object3D(),
      c = new THREE.Color();
    O.forEach(([x, z, s, y], i) => {
      o.position.set(x, y || 0, z);
      o.rotation.set(0, x * 1.3 + z, 0);
      o.scale.set(10 * s, 10 * s, 10 * s);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
      const t = 0.8 + R() * 0.4;
      m.setColorAt(i, c.setRGB(t, t, t));
    });
    m.computeBoundingSphere();
    m.renderOrder = 10;
    scene.add(m, Paint.cast(m));
    this.palmN = O.length;
  },
  build(scene) {
    this.coast(scene);
    const P = (list, tint) => {
      const V = [],
        C = [],
        c = new THREE.Color(tint);
      for (const [x, z, r, y0, y1, turn] of list)
        for (let i = 0; i < 4; i++) {
          const a = (i / 4) * Math.PI * 2 + turn,
            b = a + Math.PI / 2;
          V.push(
            x + Math.cos(b) * r,
            y0,
            z + Math.sin(b) * r,
            x + Math.cos(a) * r,
            y0,
            z + Math.sin(a) * r,
            x,
            y1,
            z
          );
          for (let q = 0; q < 3; q++) {
            const t = q === 2 ? 1.2 : 0.8;
            C.push(c.r * t, c.g * t, c.b * t);
          }
        }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(V, 3));
      g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
      g.computeVertexNormals();
      return g;
    };
    const mat =
        this.mat ||
        (this.mat = this.thin(
          Paint.snowy(
            new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }),
            0.8,
            'tree',
            0.02,
            0.5
          )
        )),
      pine = P(
        [
          [0, 0, 0.21, 0.1, 0.72, 0],
          [0, 0, 0.14, 0.45, 0.97, 0.8]
        ],
        0x3f6a35
      ),
      ball = new THREE.IcosahedronGeometry(0.27, 0);
    ball.scale(1.05, 0.95, 1.05);
    ball.translate(0, 0.68, 0);
    ball.setAttribute(
      'color',
      new THREE.Float32BufferAttribute(
        Array.from(
          { length: 180 },
          (_, i) =>
            [0.11, 0.2, 0.055][i % 3] * (ball.attributes.position.array[i - (i % 3) + 1] > 0.6 ? 1.15 : 0.62)
        ),
        3
      )
    );
    {
      const t = P([[0, 0, 0.05, 0, 0.55, 0]], 0x5a4030),
        a = ball.attributes,
        V = [...a.position.array, ...t.attributes.position.array],
        C = [...a.color.array, ...t.attributes.color.array];
      ball.setAttribute('position', new THREE.Float32BufferAttribute(V, 3));
      ball.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
      ball.deleteAttribute('uv');
      ball.computeVertexNormals();
    }
    const wood = P(
        (this.clump = [
          [0, 0, 9, 0, 27, 0],
          [19, 12, 8, 0, 23, 0.5],
          [-17, 15, 9, 0, 30, 1],
          [12, -20, 8, 0, 25, 0.2],
          [-22, -12, 8, 0, 22, 0.9],
          [32, -7, 7.6, 0, 24, 0.4],
          [-5, 33, 8.4, 0, 28, 0.7],
          [-34, 6, 7.6, 0, 24, 0.3]
        ]),
        0x37602f
      ),
      S = 2400,
      o = new THREE.Object3D(),
      c = new THREE.Color();
    this.far = [];
    /* ось каждого дерева: к ней прижимается простая фигура, когда рядом стоит подробная */ const slim = (
      g,
      at
    ) => {
      if (g.attributes.aS) return;
      const n = g.attributes.position.count,
        A = new Float32Array(n * 2);
      for (let i = 0; i < n; i++) A.set(at(i), i * 2);
      g.setAttribute('aS', new THREE.Float32BufferAttribute(A, 2));
    };
    slim(pine, () => [0, 0]);
    slim(ball, () => [0, 0]);
    slim(wood, (i) => this.clump[Math.floor(i / 12)].slice(0, 2));
    const lay = (list, geo, set) => {
      const M = new Map();
      for (const q of list) {
        const [x, z] = set(q),
          k = Math.floor(x / S) + '_' + Math.floor(z / S);
        if (!M.has(k)) M.set(k, []);
        M.get(k).push(q);
      }
      for (const Q of M.values()) {
        const m = new THREE.InstancedMesh(geo, mat, Q.length);
        Q.sort((a, b) => set(b)[2] - set(a)[2]);
        Q.forEach((q, i) => {
          const t = set(q, true)[3];
          m.setMatrixAt(i, o.matrix);
          m.setColorAt(i, c.setRGB(t, t, t * 0.95));
        });
        m.computeBoundingSphere();
        m.renderOrder = 10;
        scene.add(m);
        this.far.push({
          m,
          n: Q.length,
          x: m.boundingSphere.center.x,
          z: m.boundingSphere.center.z,
          slope: geo === wood
        });
      }
    };
    {
      const B = [],
        q = new THREE.Vector3();
      for (let i = 0; i < 6; i++) {
        const g = new THREE.OctahedronGeometry(0.3, 0);
        g.deleteAttribute('uv');
        g.translate(0, 0.66, 0);
        g.setAttribute(
          'color',
          new THREE.Float32BufferAttribute(
            Array.from(
              { length: 72 },
              (_, j) =>
                [0.11, 0.2, 0.055][j % 3] * (g.attributes.position.array[j - (j % 3) + 1] > 0.7 ? 1.2 : 0.7)
            ),
            3
          )
        );
        g.scale(9, 9, 9);
        g.translate(0, 0, (i - 2.5) * 17);
        B.push(g);
      }
      const V = B.flatMap((g) => Array.from(g.attributes.position.array)),
        C = B.flatMap((g) => Array.from(g.attributes.color.array)),
        a = new THREE.BufferGeometry();
      a.setAttribute('position', new THREE.Float32BufferAttribute(V, 3));
      a.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
      a.computeVertexNormals();
      this.rowG = a;
      slim(a, (i) => [0, (Math.floor(i / 24) - 2.5) * 17]);
    }
    lay(this.W, this.rowG, ([x, z, ax, s], go) => {
      if (go) {
        o.position.set(x, 0, z);
        o.rotation.set(0, (ax * Math.PI) / 2, 0);
        o.scale.set(s, s, 1);
        o.updateMatrix();
      }
      return [x, z, s, 0.85 + (Math.abs(x * 3.1 + z) % 10) / 24];
    });
    lay(this.S, wood, ([x, y, z, r, s, t], go) => {
      if (go) {
        o.position.set(x, y, z);
        o.rotation.set(0, r, 0);
        o.scale.setScalar(s);
        o.updateMatrix();
      }
      return [x, z, s, 0.8 + t * 0.5];
    });
    const one = (q, go) => {
      const [k, x, z, s, y] = q,
        h = this.tall[k] * s;
      if (go) {
        o.position.set(x, y, z);
        o.rotation.set(0, x, 0);
        o.scale.set(h, h, h);
        o.updateMatrix();
      }
      return [x, z, s, 0.85 + (Math.abs(x * 7.3 + z) % 10) / 22];
    };
    lay(
      this.L.filter((q) => q[0] < 3),
      pine,
      one
    );
    lay(
      this.L.filter((q) => q[0] > 2 && q[0] < 7),
      ball,
      one
    );
    const leaf = Flora.mat();
    this.near = (this.models || (this.models = Flora.trees())).map((g) => {
      const m = new THREE.InstancedMesh(g, leaf, 240);
      m.count = 0;
      m.frustumCulled = false;
      m.renderOrder = 10;
      scene.add(m);
      return m;
    });
    this.dark = [pine, ball].map((q) => {
      const m = new THREE.InstancedMesh(q, Paint.shadow(), 400);
      m.count = 0;
      m.frustumCulled = false;
      m.renderOrder = 38;
      scene.add(m);
      return m;
    });
    this.sortAll();
    this.left = 0;
    this.count = [this.L.length, this.S.length];
  },
  /* все деревья по клеткам 160 на 160 метров: рядом ищем только в соседних */
  sortAll() {
    const M = new Map(),
      add = (k, x, z, s, y) => {
        const c = Math.floor(x / 160) * 4096 + Math.floor(z / 160);
        let a = M.get(c);
        if (!a) M.set(c, (a = []));
        a.push(k, x, z, s, y);
      };
    for (const [k, x, z, s, y] of this.L) add(k, x, z, s, y);
    for (const [x, z, ax, s] of this.W)
      for (let i = 0; i < 6; i++) {
        const q = (i - 2.5) * 17;
        add(
          3 + ((Math.abs(Math.round(x + z)) + i) % 3),
          x + q * Math.sin((ax * Math.PI) / 2),
          z + q * Math.cos((ax * Math.PI) / 2),
          s * 0.95,
          0
        );
      }
    for (const [x, y, z, a, s] of this.S) {
      const c = Math.cos(a),
        q = Math.sin(a);
      for (const [X, Z, , , H] of this.clump)
        add(
          Math.abs(Math.round(X)) % 3,
          x + X * s * c + Z * s * q,
          z - X * s * q + Z * s * c,
          (H * s) / 15.5,
          y
        );
    }
    let n = 0;
    for (const a of M.values()) n += a.length;
    this.T = new Float32Array(n);
    this.cells = new Map();
    n = 0;
    for (const [c, a] of M) {
      this.T.set(a, n);
      this.cells.set(c, [n, n + a.length]);
      n += a.length;
    }
  },
  /* самолёт задел дерево: большое сбивает его с курса, маленькое качается, а иногда падает. Возвращает список задетых */
  /* стоит ли в точке ствол: сквозь дерево пешком не пройти. Кусты и упавшие деревья не мешают */
  trunk(x, z, r, out) {
    const T = this.T,
      G = this.cells;
    if (!G) return false;
    for (let i = Math.floor((x - 1) / 160); i <= Math.floor((x + 1) / 160); i++)
      for (let j = Math.floor((z - 1) / 160); j <= Math.floor((z + 1) / 160); j++) {
        const c = G.get(i * 4096 + j);
        if (c)
          for (let q = c[0]; q < c[1]; q += 5) {
            const X = T[q + 1] - x,
              Z = T[q + 2] - z;
            if (X * X + Z * Z > 2.2) continue;
            if (
              this.kinds[T[q]] === 'bush' ||
              T[q + 4] > 3 ||
              (this.fell && this.fell.has(q) && this.fell.get(q).down)
            )
              continue;
            const R = r + 0.34 * T[q + 3];
            if (X * X + Z * Z < R * R) {
              if (out) {
                const d = Math.sqrt(X * X + Z * Z) || 0.01;
                out[0] = x - (X / d) * (R - d);
                out[1] = z - (Z / d) * (R - d);
              }
              return true;
            }
          }
      }
    return false;
  },
  hit(p) {
    const T = this.T,
      G = this.cells,
      out = [];
    if (!G || p.y > 26) return out;
    const W = 14 * p.k.wing[0] * (p.k.D ? 0.6 : 1) + 1,
      L = 17 * p.k.L,
      h = p.head * RAD,
      fx = Math.sin(h),
      fz = -Math.cos(h),
      C0 = Math.floor(p.x / 160),
      C1 = Math.floor(p.z / 160),
      R = W + 12;
    for (let i = -1; i <= 1; i++)
      for (let j = -1; j <= 1; j++) {
        const c = G.get((C0 + i) * 4096 + C1 + j);
        if (c)
          for (let q = c[0]; q < c[1]; q += 5) {
            const dx = T[q + 1] - p.x,
              dz = T[q + 2] - p.z;
            if (Math.abs(dx) > R || Math.abs(dz) > R || this.fell.has(q)) continue;
            const along = dx * fx + dz * fz,
              side = dz * fx - dx * fz,
              H = this.tall[T[q]] * T[q + 3],
              w = Math.abs(side);
            if (
              w > W + H * 0.16 ||
              along > (w < 3 ? L : 4) ||
              along < -L ||
              T[q + 4] + H * 0.92 < p.y + (w < 3 ? 0.4 : 2)
            )
              continue;
            const small = H < 9,
              r = Math.random(),
              f = {
                q,
                k: T[q],
                x: T[q + 1],
                z: T[q + 2],
                y: T[q + 4],
                s: T[q + 3],
                t: 0,
                a: Math.atan2(fx, fz) + (Math.random() - 0.5) * 0.7,
                down: r < (small ? 0.3 : 0.55),
                pow: Math.min(1, p.v / 60)
              };
            this.fell.set(q, f);
            this.at = null;
            this.left = 0;
            out.push({ side, big: !small, down: f.down });
            if (out.length > 3) return out;
          }
      }
    return out;
  },
  /* задетые деревья: качаются и встают или падают и лежат минуту */
  sway(dt) {
    if (!this.fell.size) {
      if (this.fm) for (const m of this.fm) m.visible = false;
      return;
    }
    if (!this.fm || this.fm[0].parent !== this.near[0].parent) {
      this.fm = this.near.map((m) => {
        const q = new THREE.InstancedMesh(m.geometry, m.material, 14);
        q.count = 0;
        q.frustumCulled = false;
        q.renderOrder = 10;
        m.parent.add(q);
        return q;
      });
    }
    const o = this.o || (this.o = new THREE.Object3D()),
      n = this.fm.map(() => 0),
      X = this.ax || (this.ax = new THREE.Vector3()),
      Q = this.tq || (this.tq = new THREE.Quaternion());
    for (const [q, f] of this.fell) {
      f.t += dt;
      let a;
      if (f.down) {
        const u = Math.min(1, f.t / 1.5);
        a =
          1.5 * u * u * u + (f.t > 1.5 ? Math.exp(-(f.t - 1.5) * 4) * Math.sin((f.t - 1.5) * 14) * -0.09 : 0);
        if (f.t > 75) {
          this.fell.delete(q);
          this.at = null;
          continue;
        }
      } else {
        a = Math.exp(-f.t * 0.85) * Math.sin(f.t * 4.6 + 0.35) * 0.42 * (0.5 + f.pow * 0.5);
        if (f.t > 5) {
          this.fell.delete(q);
          this.at = null;
          continue;
        }
      }
      const m = this.fm[f.k];
      if (n[f.k] >= 14) continue;
      X.set(Math.cos(f.a), 0, -Math.sin(f.a));
      Q.setFromAxisAngle(X, a);
      o.position.set(f.x, f.y, f.z);
      o.scale.setScalar(f.s);
      o.rotation.set(0, f.x, 0);
      o.quaternion.premultiply(Q);
      o.updateMatrix();
      m.setMatrixAt(n[f.k]++, o.matrix);
    }
    this.fm.forEach((m, i) => {
      m.count = n[i];
      m.visible = n[i] > 0;
      if (n[i]) m.instanceMatrix.needsUpdate = true;
    });
  },
  /* раз в полсекунды выбираем деревья рядом и ставим на них хорошие модели */
  step(dt, p) {
    if (this.uT) this.uD.value += (this.uT - this.uD.value) * Math.min(1, dt * 2.5);
    if ((this.left -= dt) > 0 && this.at && Math.abs(p.x - this.at[0]) + Math.abs(p.z - this.at[1]) < 150)
      return;
    if (
      this.left > -1 &&
      this.at &&
      Math.hypot(p.x - this.at[0], p.z - this.at[1]) < 14 &&
      Math.abs(p.y - this.at[2]) < 40
    )
      return;
    this.at = [p.x, p.z, p.y];
    this.left = 0.3;
    const e = 1 + Kit.eco,
      D = p.y > 420 ? 0 : 620 / e,
      n = this.kinds.map(() => 0),
      F = this.fell;
    let miss = 1e9;
    const dk = [0, 0],
      go = p.v > 25 && !p.slow ? 120 : 0,
      hd = (p.head || 0) * RAD,
      fx = Math.sin(hd),
      fz = -Math.cos(hd),
      x0 = p.x + fx * go,
      z0 = p.z + fz * go,
      D2 = D * D,
      o = this.o || (this.o = new THREE.Object3D());
    for (const q of this.far) {
      const d = Math.hypot(q.x - p.x, q.z - p.z);
      q.m.count = q.slope
        ? d * e > 5600
          ? Math.ceil(q.n / 2)
          : q.n
        : d * e > 4600
          ? Math.ceil(q.n / 3.5)
          : d * e > 2600
            ? Math.ceil(q.n / 2)
            : q.n;
    }
    if (D) {
      const T = this.T,
        G = this.cells,
        C0 = Math.floor(x0 / 160),
        C1 = Math.floor(z0 / 160),
        Rm = Math.ceil(D / 160),
        sun = Paint.u.uK.value > 0;
      for (let r = 0; r <= Rm; r++)
        for (let i = -r; i <= r; i++)
          for (let j = -r; j <= r; j += Math.abs(i) === r ? 1 : 2 * r) {
            const c = G.get((C0 + i) * 4096 + C1 + j);
            if (c)
              for (let q = c[0]; q < c[1]; q += 5) {
                const k = T[q],
                  x = T[q + 1],
                  z = T[q + 2],
                  y = T[q + 4];
                const ux = x - x0,
                  uz = z - z0;
                if (ux * ux + uz * uz > D2 || y - p.y > 260 || (F.size && F.has(q))) continue;
                if (n[k] >= this.cap[k]) {
                  const a = x - p.x,
                    b = z - p.z;
                  if (k < 7 && (!go || a * fx + b * fz > 0)) miss = Math.min(miss, a * a + b * b);
                  continue;
                }
                const s = T[q + 3],
                  a = Math.cos(x) * s,
                  b = Math.sin(x) * s,
                  set = (A, o, f) => {
                    A[o] = a * f;
                    A[o + 2] = -b * f;
                    A[o + 5] = s * f;
                    A[o + 8] = b * f;
                    A[o + 10] = a * f;
                    A[o + 12] = x;
                    A[o + 13] = y;
                    A[o + 14] = z;
                    A[o + 15] = 1;
                  };
                set(this.near[k].instanceMatrix.array, n[k]++ * 16, 1);
                if (sun && y < 1) {
                  const w = k < 3 ? 0 : 1;
                  if (dk[w] < 400) set(this.dark[w].instanceMatrix.array, dk[w]++ * 16, this.tall[k]);
                }
              }
            if (!r) break;
          }
    }
    /* простые фигуры прячем только там, где точно стоит подробное дерево */
    this.uT = D ? Math.max(150, Math.min(D, Math.sqrt(miss) / 0.8)) : 1;
    if (this.uD.value < 2 || this.uT < 2) this.uD.value = this.uT;
    this.dark.forEach((m, i) => {
      m.count = dk[i];
      m.visible = dk[i] > 0;
      m.instanceMatrix.needsUpdate = true;
    });
    this.near.forEach((m, k) => {
      m.count = n[k];
      m.visible = n[k] > 0;
      m.instanceMatrix.needsUpdate = true;
    });
  }
};
