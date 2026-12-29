/* Board 121.5 — desert.js: Desert — живая пустыня. Барханы, лагеря у воды с пальмами и кострами, караваны верблюдов,
   каменные столбы и арки, старые крепости с синими куполами, пыльные вихри. Только в Гулистоне */
'use strict';

const Desert = {
  here: false,
  /* бархан: пологая сторона к ветру, крутая за гребнем, рога тянутся вперёд */
  dune() {
    const P = [],
      I = [],
      N = 7,
      M = 8,
      h = (u, v) => {
        const c = 0.28 - 0.62 * v * v,
          H = Math.pow(Math.max(0, 1 - v * v), 0.8),
          top = c + 0.05;
        if (u < -1) return 0;
        const s = u < top ? smooth((u + 1) / (top + 1)) : 1 - smooth((u - top) / 0.34);
        return Math.max(0, s) * H;
      },
      smooth = (t) => {
        const q = clamp(t, 0, 1);
        return q * q * (3 - 2 * q);
      };
    for (let i = 0; i <= N; i++)
      for (let j = 0; j <= M; j++) {
        const u = -1.05 + (i / N) * 1.85,
          v = -1 + (j / M) * 2;
        P.push(u + 0.42 * v * v, h(u, v) - 0.012, v);
      }
    for (let i = 0; i < N; i++)
      for (let j = 0; j < M; j++) {
        const a = i * (M + 1) + j,
          b = a + M + 1;
        I.push(a, a + 1, b, b, a + 1, b + 1);
      }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.setIndex(I);
    g.computeVertexNormals();
    return g;
  },
  ball(rx, ry, rz) {
    return new THREE.SphereGeometry(1, 9, 7).scale(rx, ry, rz);
  },
  camel() {
    const B = (w, h, d) => new THREE.BoxGeometry(w, h, d),
      c = '#b98a55',
      k = '#94683a',
      S = (a, b, d) => this.ball(a, b, d);
    return Winter.join([
      [S(0.62, 0.68, 1.35), c, 0, 1.75, 0],
      [S(0.34, 0.6, 0.36), k, 0, 2.45, -0.5],
      [S(0.34, 0.6, 0.36), k, 0, 2.45, 0.5],
      [B(1.35, 0.7, 0.55), '#b0322c', 0, 1.95, 0],
      [B(1.45, 0.2, 0.6), '#e6b030', 0, 1.7, 0],
      [S(0.26, 0.5, 0.42).rotateX(-0.6), c, 0, 1.85, 1.45],
      [S(0.2, 0.75, 0.24), c, 0, 2.45, 1.85],
      [S(0.21, 0.22, 0.46), c, 0, 3.1, 2.1],
      [S(0.13, 0.13, 0.2), k, 0, 3.03, 2.5],
      ...[-0.34, 0.34].flatMap((x) => [-0.85, 0.85].map((z) => [B(0.2, 1.5, 0.22), k, x, 0.72, z])),
      [B(0.08, 0.7, 0.08), k, 0, 1.6, -1.4]
    ]);
  },
  tent() {
    const G = new THREE.ConeGeometry(4.6, 3.1, 10, 4, true),
      stripe = (c, v) => c.set(Math.floor((Math.atan2(v.z, v.x) + 3.15) * 3.2) % 2 ? '#f1e2c4' : '#b0402c');
    return Winter.join([
      [G, stripe, 0, 3.4, 0],
      [new THREE.CylinderGeometry(4.6, 4.8, 2, 10, 1, true), '#e8d5b0', 0, 0.95, 0],
      [new THREE.BoxGeometry(1.7, 1.75, 0.4), '#4a2c22', 0, 0.9, 4.45],
      [new THREE.CylinderGeometry(0.07, 0.07, 1.4, 5), '#6a4a2a', 0, 5.3, 0],
      [new THREE.BoxGeometry(0.9, 0.5, 0.04), '#1f9ab0', 0.5, 5.7, 0],
      [new THREE.BoxGeometry(3.4, 0.1, 2.3), '#8a2f3c', 0, 0.08, 6.3],
      [new THREE.BoxGeometry(2.8, 0.12, 1.7), '#d9a441', 0, 0.09, 6.3]
    ]);
  },
  fire() {
    return Winter.join([
      [new THREE.ConeGeometry(0.75, 2.1, 6), '#ff9a2a', 0, 1.1, 0],
      [new THREE.ConeGeometry(0.42, 1.4, 6), '#fff0a8', 0.1, 0.8, 0.1]
    ]);
  },
  /* столб: ветер объел мягкие слои, твёрдые торчат карнизами. Книзу шире, верх плоский */
  pillar(seed) {
    const R = Forge.rnd(seed),
      g = new THREE.CylinderGeometry(1, 1, 1, 11, 16, false).translate(0, 0.5, 0),
      p = g.attributes.position,
      lay = Array.from({ length: 17 }, () => 0.9 + R() * 0.2),
      lx = (R() - 0.5) * 0.12,
      s1 = R() * 6,
      C = ['#a4603a', '#b8734a', '#94512f', '#c48a5c'].map((c) => new THREE.Color(c));
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        y = p.getY(i),
        z = p.getZ(i),
        a = Math.atan2(z, x),
        r = Math.hypot(x, z) * (0.2 + 0.2 * Math.pow(1 - y, 2.2)) * lay[Math.round(y * 16)] * (1 + 0.16 * Math.sin(a * 2 + s1) + 0.1 * Math.sin(a * 5 + s1 * 2 + y * 3));
      p.setXYZ(i, Math.cos(a) * r + lx * y, y, Math.sin(a) * r);
    }
    return Winter.join([[g, (c, v) => c.copy(C[Math.floor(v.y * 15.9) % 4]), 0, 0, 0]]);
  },
  arch() {
    const g = new THREE.TorusGeometry(0.62, 0.17, 7, 18, Math.PI),
      p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        y = p.getY(i),
        z = p.getZ(i),
        k = 1 + 0.16 * Math.sin(x * 9 + y * 7) + 0.1 * Math.sin(y * 17 + z * 21) + 0.35 * clamp(1 - y * 2.2, 0, 1);
      p.setXYZ(i, x * (1 + (k - 1) * 0.35), y * 0.95 - 0.02, z * k * 1.25);
    }
    return Winter.join([[g, (c, v) => c.set(Math.sin(v.y * 34 + v.x * 3) > 0.1 ? '#a4603a' : '#be7f52'), 0, 0, 0]]);
  },
  /* крепость на караванной дороге: стены с зубцами, башни, ворота, синий купол и минарет */
  fort() {
    const B = (w, h, d) => new THREE.BoxGeometry(w, h, d),
      s = '#cda66e',
      d = '#b48a55',
      t = '#1c8f9e',
      L = [];
    for (const [x, z, w, l] of [
      [0, -40, 80, 4],
      [-40, 0, 4, 80],
      [40, 0, 4, 80],
      [-24, 40, 32, 4],
      [24, 40, 32, 4]
    ]) {
      L.push([B(w, 11, l), s, x, 5.5, z]);
      const n = Math.floor(Math.max(w, l) / 4);
      for (let i = 0; i < n; i++) L.push([B(1.9, 1.7, 1.9), d, x + (w > l ? -w / 2 + 2 + i * 4 : 0), 11.8, z + (w > l ? 0 : -l / 2 + 2 + i * 4)]);
    }
    for (const x of [-40, 40])
      for (const z of [-40, 40])
        L.push(
          [new THREE.CylinderGeometry(5.4, 6.4, 16, 12), s, x, 8, z],
          [new THREE.CylinderGeometry(6, 5.4, 1.6, 12), d, x, 16.6, z],
          [new THREE.SphereGeometry(4.6, 12, 7, 0, 6.3, 0, 1.6), t, x, 17.2, z]
        );
    L.push(
      [B(20, 19, 7), s, 0, 9.5, 41],
      [B(11, 14, 1), '#1b6f86', 0, 7.4, 44.4],
      [B(7, 11, 1.2), '#3a2a20', 0, 5.5, 44.6],
      [B(18, 1.4, 1), t, 0, 17.6, 44.5],
      [B(30, 12, 26), d, 0, 6, -14],
      [new THREE.CylinderGeometry(9.4, 9.8, 5, 16), t, 0, 14.4, -14],
      [new THREE.SphereGeometry(9.6, 18, 12, 0, 6.3, 0, 1.62).scale(1, 1.25, 1), '#22a3b4', 0, 16.8, -14],
      [new THREE.CylinderGeometry(0.2, 0.2, 5, 5), '#e6c04a', 0, 30.5, -14],
      [new THREE.CylinderGeometry(2.4, 3.6, 38, 12), s, 26, 19, -22],
      [new THREE.CylinderGeometry(3, 3, 1.4, 12), t, 26, 26, -22],
      [new THREE.CylinderGeometry(3.6, 2.6, 3.4, 12), d, 26, 39, -22],
      [new THREE.SphereGeometry(2.6, 12, 8, 0, 6.3, 0, 1.6).scale(1, 1.4, 1), t, 26, 40.6, -22]
    );
    return Winter.join(L);
  },
  open(W, x, z, m) {
    return Winter.open(W, x, z, m);
  },
  build(W) {
    this.here = REGIONS[Region.cur].land === 'sand';
    if (!this.here) return;
    const S = (this.scene = Winter.scene = W.scene),
      R = Forge.rnd(9137),
      G = this.G || (this.G = { dune: this.dune(), camel: this.camel(), tent: this.tent(), fire: this.fire(), p: [this.pillar(5), this.pillar(21), this.pillar(43)], arch: this.arch(), fort: this.fort() }),
      flat = (x, z) => Alps.at(x, z) < 1,
      put = (g, key, code, L, own) => (L.length ? Winter.add(g, Winter.paint(key, code), L, own) : null),
      brick = 'float tw = texture2D(tA, vec2(vW.x + vW.z, vW.y) / 9.0).r; diffuseColor.rgb *= 0.70 + 0.55 * tw;';
    const busy = [];
    const clear = (x, z, m) => !busy.some(([a, b, r]) => Math.hypot(x - a, z - b) < r + m);
    /* крепости: три, далеко друг от друга, одна видна с посадочной прямой */
    const F = [];
    for (const [cx, cz] of [
      [-820, 4300],
      [1500, 6200],
      [-1900, -3300],
      [1750, -3700]
    ])
      for (let t = 0; t < 90; t++) {
        const x = cx + (R() - 0.5) * 24 * t,
          z = cz + (R() - 0.5) * 24 * t;
        if (!flat(x, z) || !this.open(W, x, z, 90) || !clear(x, z, 130)) continue;
        const s = 1.25 + R() * 0.35;
        F.push([x, 0, z, Math.floor(R() * 4) * 1.5708 + 0.2, s]);
        busy.push([x, z, 100]);
        Kit.block(x, z, 84 * s, 84 * s, 13 * s, 0, F[F.length - 1][3]);
        break;
      }
    put(G.fort, 'fort', brick, F);
    /* лагеря у маленьких озёр */
    const tents = [],
      fires = [],
      palms = [],
      still = [],
      pools = [];
    for (let n = 0, t = 0; n < 17 && t < 1500; t++) {
      const x = (R() - 0.5) * (t % 3 ? 3800 : 7600),
        z = -4000 + R() * 13000;
      if (!flat(x, z) || !this.open(W, x, z, 75) || !clear(x, z, 260)) continue;
      n++;
      busy.push([x, z, 85]);
      const r = 20 + R() * 16;
      pools.push([x, z, r]);
      const k = 3 + Math.floor(R() * 4);
      for (let i = 0; i < k; i++) {
        const a = i * 0.62 + R() * 0.2 + n,
          q = r + 26 + (i % 2) * 9;
        tents.push([x + Math.cos(a) * q, 0, z + Math.sin(a) * q, Math.atan2(-Math.cos(a), -Math.sin(a)), 1.25 + R() * 0.4]);
      }
      const a0 = n + 1;
      fires.push([x + Math.cos(a0) * (r + 12), 0, z + Math.sin(a0) * (r + 12), 0, 1.1]);
      for (let i = 0; i < 4; i++) still.push([x + Math.cos(a0 + 2.4 + i * 0.22) * (r + 16 + (i % 2) * 5), 0, z + Math.sin(a0 + 2.4 + i * 0.22) * (r + 16 + (i % 2) * 5), R() * 6.28, 1.5]);
      for (let i = 0; i < 26; i++) {
        const a = R() * 6.28,
          q = r + 3 + R() * R() * 40;
        palms.push([x + Math.cos(a) * q, 0, z + Math.sin(a) * q, R() * 6.28, 0.8 + R() * 0.7]);
      }
    }
    this.pools(pools);
    put(G.tent, 'tent', brick, tents);
    put(G.camel, 'camel', '', still);
    const pm = new THREE.InstancedMesh(Grove.palm(), Grove.palmM || Winter.paint('palm2', ''), Math.max(1, palms.length));
    palms.forEach((q, i) => Kit.set(pm, i, ...q));
    pm.renderOrder = 10;
    pm.computeBoundingSphere();
    S.add(pm);
    this.flame = this.flame || new THREE.MeshBasicMaterial({ vertexColors: true });
    this.fires = Winter.add(G.fire, this.flame, fires, 1);
    this.F = fires;
    /* камни у подножий */
    const L = [[], [], []],
      A = [];
    for (let t = 0, n = 0; t < 6000 && n < 230; t++) {
      const x = (R() < 0.5 ? -1 : 1) * (1300 + R() * 3900),
        z = -6400 + R() * 16500,
        h = Alps.at(x, z),
        d = Alps.noise(x / 520 + 40, z / 520 + 7);
      if (d < 0.6 || h > 60 || !this.open(W, x, z, 40) || !clear(x, z, 30)) continue;
      n++;
      if (n % 14 === 0) A.push([x, h - 2, z, R() * 3.14, 46 + R() * 44]);
      else L[n % 3].push([x, h - 1, z, R() * 6.28, 18 + R() * R() * 66]);
    }
    const rock = 'float t1 = texture2D(tA, vec2(vW.x + vW.z, vW.y * 2.2) / 26.0).r, t2 = texture2D(tB, vW.xz / 40.0).a; diffuseColor.rgb *= 0.58 + 0.78 * t1; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.62, 0.42, 0.21), smoothstep(0.55, 0.95, wn.y) * 0.6 * t2);';
    L.forEach((q, i) => put(G.p[i], 'pillar', rock, q));
    put(G.arch, 'pillar', rock, A);
    /* барханы: целые поля, ветер у всех один */
    const D = [];
    for (let x = -5200; x < 5200; x += 92)
      for (let z = -6800; z < 11200; z += 92) {
        const d = Alps.noise(x / 1300 + 21, z / 1300 + 9) * 0.7 + Alps.noise(x / 330 + 2, z / 330 + 6) * 0.3;
        if (d < 0.5) continue;
        const X = x + (R() - 0.5) * 80,
          Z = z + (R() - 0.5) * 80,
          w = (26 + (d - 0.5) * 210) * (0.7 + R() * 0.6);
        if (!flat(X, Z) || (Math.abs(X) < 560 && Z > -400 && Z < 5200) || !this.open(W, X, Z, w) || !clear(X, Z, w)) continue;
        D.push([X, Z, 0.5 + (R() - 0.5) * 0.5, w, w * (0.16 + R() * 0.07)]);
      }
    this.heap(D, G.dune);
    this.count = { dunes: D.length, tents: tents.length, forts: F.length, rocks: L.reduce((a, q) => a + q.length, A.length) };
    /* караваны идут по долине */
    this.way = [];
    for (let i = 0; i < 6; i++) {
      const s = i % 2 ? 1 : -1;
      this.way.push({ x: s * (900 + i * 330), z: -3200 + i * 2100, a: 0.25 * s, k: R() * 6 });
    }
    this.camels = Winter.add(G.camel, Winter.paint('camel', ''), Array.from({ length: 54 }, () => [0, -50, 0, 0, 1.6]), 1);
    this.dust();
    this.glow(fires);
    /* шары тёплых цветов */
    const C = [
      ['#e8602c', '#ffd75a'],
      ['#b02a4a', '#ffe6c2'],
      ['#1c8f9e', '#fff1d6'],
      ['#7a3aa0', '#ffb84a']
    ];
    this.balls = [];
    for (let i = 0; i < 10; i++) {
      const m = new THREE.Mesh((this.gb || (this.gb = []))[i % 4] || (this.gb[i % 4] = Winter.balloon(...C[i % 4])), Winter.paint('ballon', 'if (uLit > 0.0) totalEmissiveRadiance += diffuseColor.rgb * vec3(1.0, 0.62, 0.3) * 0.7;')),
        s = i % 2 ? 1 : -1;
      m.userData.b = [s * (480 + R() * 1500), 170 + R() * 480, 4300 - i * 900 + R() * 300, R() * 6.28];
      m.scale.setScalar(1.3 + R() * 0.7);
      m.renderOrder = 10;
      S.add(m);
      this.balls.push(m);
    }
  },
  /* вода с зелёным берегом */
  pools(L) {
    const g = new THREE.CircleGeometry(1, 28).rotateX(-Math.PI / 2),
      p = g.attributes.position;
    for (let i = 1; i < p.count; i++) {
      const a = Math.atan2(p.getZ(i), p.getX(i)),
        k = 1 + 0.12 * Math.sin(a * 3 + 1) + 0.07 * Math.sin(a * 5);
      p.setX(i, p.getX(i) * k);
      p.setZ(i, p.getZ(i) * k);
    }
    const mk = (key, code, grow, y, order) => {
      const m = (this.pm || (this.pm = {}))[key] || (this.pm[key] = Paint.mix(new THREE.MeshLambertMaterial({ color: '#ffffff', polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4 }), code, { key, fh: Paint.air })),
        q = new THREE.InstancedMesh(g, m, L.length),
        o = new THREE.Object3D();
      L.forEach(([x, z, r], i) => {
        o.position.set(x, y, z);
        o.scale.set(r * grow, 1, r * grow * 0.86);
        o.rotation.set(0, i * 1.3, 0);
        o.updateMatrix();
        q.setMatrixAt(i, o.matrix);
      });
      q.renderOrder = order;
      q.computeBoundingSphere();
      this.scene.add(q);
    };
    if (!L.length) return;
    mk('oasis', 'float g1 = texture2D(tA, vW.xz / 23.0).r, g2 = texture2D(tB, vW.xz / 60.0).a; diffuseColor.rgb = mix(vec3(0.10, 0.20, 0.045), vec3(0.30, 0.34, 0.10), g1) * (0.7 + 0.5 * g2);', 1.55, 0.14, 10.1);
    mk('pool', 'vec3 e = normalize(vW - cameraPosition); vec2 n = texture2D(tB, vW.xz / 17.0 + uT * 0.008).rg - 0.5; float F = 0.05 + 0.85 * pow(clamp(1.0 - abs(e.y), 0.001, 1.0), 4.0); diffuseColor.rgb = vec3(0.02, 0.22, 0.24) * (1.0 - F); totalEmissiveRadiance += clamp(air(normalize(vec3(e.x + n.x * 0.12, abs(e.y) + 0.03, e.z + n.y * 0.12))), 0.0, 2.0) * F * 0.8;', 1, 0.24, 10.2);
  },
  /* поля барханов режем участками. Песок того же цвета, что и земля вокруг */
  heap(D, g) {
    const m = (this.sand =
        this.sand ||
        Paint.mix(
          new THREE.MeshLambertMaterial({ color: '#ffffff' }),
          `vec4 big = texture2D(tA, vW.xz / 2900.0), m2 = texture2D(tB, vW.xz / 760.0), m3 = texture2D(tA, vW.xz / 97.0); float D = length(vViewPosition), w = sin(vW.x * 0.021 + vW.z * 0.009 + (m2.a - 0.5) * 9.0 + (big.r - 0.5) * 14.0), near = 1.0 - smoothstep(60.0, 460.0, D), rp = sin((vW.x * 0.86 + vW.z * 0.42) * 1.9 + vW.y * 1.4 + m3.r * 6.0) * near;
           vec3 dn = mix(vec3(0.42, 0.265, 0.125), vec3(0.64, 0.45, 0.235), clamp(0.55 + w * 0.2 + (m2.a - 0.5) * 0.7 + (big.r - 0.5) + clamp(vW.y * 0.03, 0.0, 0.5), 0.0, 1.0)); diffuseColor.rgb = dn * (0.90 + 0.2 * m3.r + rp * 0.06);`,
          { key: 'dune' }
        )),
      M = new Map(),
      o = new THREE.Object3D();
    for (const q of D) {
      const k = Math.floor(q[0] / 2400) + '_' + Math.floor(q[1] / 2400);
      M.has(k) ? M.get(k).push(q) : M.set(k, [q]);
    }
    for (const L of M.values()) {
      const q = new THREE.InstancedMesh(g, m, L.length);
      q.small = 0.016; // дальние мелкие барханы не рисуем
      L.forEach(([x, z, a, w, h], i) => {
        o.position.set(x, 0, z);
        o.scale.set(w, h, w * 1.25);
        o.rotation.set(0, a, 0);
        o.updateMatrix();
        q.setMatrixAt(i, o.matrix);
      });
      q.renderOrder = 10;
      q.computeBoundingSphere();
      this.scene.add(q);
    }
  },
  /* пыльные вихри: столб песчинок крутится и кочует */
  dust() {
    const P = [];
    for (let i = 0; i < 260; i++) P.push(i / 260, (i * 0.618) % 1, (i * 0.377) % 1);
    this.spin = [];
    for (let k = 0; k < 4; k++) {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
      const m = new THREE.ShaderMaterial({
        uniforms: { uT: Paint.u.uT, uC: { value: new THREE.Color(0.7, 0.52, 0.32) }, uH: { value: 500 }, uK: { value: 1 } },
        transparent: true,
        depthWrite: false,
        vertexShader:
          'uniform float uT; uniform float uH; varying float vA; void main() { float h = fract(position.x + uT * 0.04), r = 2.0 + h * h * 17.0 + position.z * (2.0 + h * 5.0), a = position.y * 6.283 + uT * (3.4 - h * 2.0); vec3 p = vec3(cos(a) * r + sin(uT * 0.4 + h * 3.0) * 6.0 * h, h * 78.0, sin(a) * r); vec4 v = modelViewMatrix * vec4(p, 1.0); vA = smoothstep(0.0, 0.06, h) * (1.0 - h); gl_Position = projectionMatrix * v; gl_PointSize = clamp((3.0 + h * 9.0) * uH / max(1.0, -v.z), 0.0, 80.0); }',
        fragmentShader:
          'uniform vec3 uC; uniform float uK; varying float vA; void main() { float r = length(gl_PointCoord - 0.5) * 2.0, a = (1.0 - smoothstep(0.0, 1.0, r)) * vA * 0.26 * uK; if (a < 0.006) discard; gl_FragColor = vec4(uC, a);' + Paint.end + '}'
      });
      const q = new THREE.Points(g, m);
      q.frustumCulled = false;
      q.renderOrder = 42;
      q.userData.k = k;
      this.scene.add(q);
      this.spin.push(q);
    }
  },
  /* свет костров в темноте */
  glow(L) {
    const g = new THREE.BufferGeometry(),
      P = [],
      C = [];
    for (const [x, , z] of L) {
      P.push(x, 2.4, z);
      C.push(1, 0.52, 0.16);
    }
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
    this.lamp = new THREE.Points(g, Glow.dots());
    this.lamp.frustumCulled = false;
    this.scene.add(this.lamp);
    // тёплый круг света на песке вокруг каждого костра
    const M = [],
      K = [],
      n = 24;
    for (const [x, , z] of L)
      for (let i = 0; i < n; i++) {
        const p = (i / n) * Math.PI * 2,
          q = ((i + 1) / n) * Math.PI * 2;
        // от середины к краю свет гаснет плавно: четыре кольца
        const pt = (a, k) => (M.push(x + Math.cos(a) * 56 * k, 1.1, z + Math.sin(a) * 56 * k), K.push(0.55 * (1 - k) ** 2.4, 0.26 * (1 - k) ** 2.4, 0.07 * (1 - k) ** 2.4));
        for (let r = 0; r < 4; r++) {
          const a = r / 4,
            b = (r + 1) / 4;
          pt(p, a), pt(q, b), pt(p, b);
          if (r) pt(p, a), pt(q, a), pt(q, b);
        }
      }
    const d = new THREE.BufferGeometry();
    d.setAttribute('position', new THREE.Float32BufferAttribute(M, 3));
    d.setAttribute('color', new THREE.Float32BufferAttribute(K, 3));
    this.warm = new THREE.Mesh(d, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
    this.warm.frustumCulled = false;
    this.warm.visible = false;
    this.scene.add(this.warm);
  },
  step(dt, p) {
    if (!this.here || !this.balls) return;
    const t = (this.t = (this.t || 0) + dt),
      N = app.world.night,
      w = app.world.mood === 'dusk';
    for (const m of this.balls) {
      const [x, y, z, k] = m.userData.b;
      m.position.set(x + Math.sin(t * 0.021 + k) * 130, y + Math.sin(t * 0.13 + k * 2) * 16, z + Math.cos(t * 0.017 + k) * 160);
      m.rotation.y = t * 0.03 + k;
    }
    this.lamp.visible = N || w;
    this.warm.visible = N || w;
    this.F.forEach((q, i) => Kit.set(this.fires, i, q[0], 0, q[2], t * 2 + i, 1.1 + Math.sin(t * 11 + i * 2) * 0.13));
    this.fires.instanceMatrix.needsUpdate = true;
    for (const q of this.spin) {
      const k = q.userData.k,
        a = t * 0.011 + k * 1.7,
        x = (k % 2 ? 1 : -1) * (1250 + Math.sin(a) * 700),
        z = -1800 + k * 2300 + Math.cos(a * 1.3) * 900;
      q.position.set(x, 0, z);
      q.visible = !N && Kit.at(x, z, 20) < 1;
      q.material.uniforms.uH.value = app.view.r.domElement.height * 1.1;
      q.material.uniforms.uC.value.setRGB(...(w ? [0.62, 0.36, 0.24] : [0.7, 0.52, 0.32]));
    }
    /* верблюды идут друг за другом, след в след */
    let n = 0;
    for (const c of this.way)
      for (let i = 0; i < 9; i++) {
        const s = ((t * 1.7 + c.k * 160) % 2400) - i * 7.5 - 1200,
          at = (v) => [c.x + Math.sin(v / 260 + c.k) * 70 + v * c.a, c.z + v],
          [x, z] = at(s),
          [X, Z] = at(s + 1),
          ok = Alps.at(x, z) < 1 && Winter.open(app.world, x, z, 6);
        Kit.set(this.camels, n++, x, ok ? Math.abs(Math.sin(t * 2.6 + i * 1.1)) * 0.12 : -60, z, Math.atan2(X - x, Z - z), 1.6);
      }
    this.camels.instanceMatrix.needsUpdate = true;
  }
};
