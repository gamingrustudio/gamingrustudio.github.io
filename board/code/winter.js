/* Board 121.5 — winter.js: Winter — зимняя долина. Лес в снегу, домики с дымом и тёплыми окнами, горнолыжный склон
   с канаткой и лыжниками, воздушные шары. Живёт только в городе, где всегда зима. Северное сияние рисует небо (paint.js, sky) */
'use strict';

const Winter = {
  here: false,
  /* собрать фигуру из частей: [форма, цвет или правило цвета, x, y, z] */
  join(L) {
    const P = [],
      C = [],
      k = new THREE.Color(),
      v = new THREE.Vector3();
    for (const [g0, c, x, y, z] of L) {
      const g = g0.index ? g0.toNonIndexed() : g0,
        p = g.attributes.position;
      for (let i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i);
        if (typeof c === 'function') c(k, v);
        else k.set(c);
        P.push(v.x + (x || 0), v.y + (y || 0), v.z + (z || 0));
        C.push(k.r, k.g, k.b);
      }
    }
    const r = new THREE.BufferGeometry();
    r.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    r.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
    r.computeVertexNormals();
    return r;
  },
  /* ель издалека: ярусы с рваным краем. Цвет считает краска: r — высота внутри яруса, b — это ствол.
     Рядом с камерой растут подробные ели из flora.js */
  fir(h, r, tiers) {
    const L = [[new THREE.CylinderGeometry(0.35, 0.5, 3, 5, 1, true), (c) => c.setRGB(0, 0, 1), 0, 1.5, 0]];
    for (let i = 0; i < tiers; i++) {
      const k = i / tiers,
        R = r * (1 - k * 0.74),
        H = (h / tiers) * 1.7,
        g = new THREE.ConeGeometry(R, H, 10, 1, true).rotateY(i * 0.7),
        p = g.attributes.position;
      for (let q = 0; q < p.count; q++)
        if (p.getY(q) < 0) {
          const a = Math.atan2(p.getZ(q), p.getX(q)),
            w = Math.round((a - i * 0.7) / 0.6283) % 2 ? 0.72 : 1.08;
          p.setXYZ(q, p.getX(q) * w, p.getY(q) + (w < 1 ? H * 0.16 : 0), p.getZ(q) * w);
        }
      L.push([g, (c, v) => c.setRGB(clamp(v.y / H + 0.5, 0, 1), 0, 0), 0, 2 + (h - 2) * k + H / 2 - 0.6, 0]);
    }
    return this.join(L);
  },
  /* бревенчатый дом: снег на крыше, труба, крыльцо. Окна отдельно: они светятся */
  cabin() {
    const B = (w, h, d) => new THREE.BoxGeometry(w, h, d),
      roof = (c, up) => [
        [B(6.4, 0.45, 12).rotateZ(0.72), c, -2.35, 6.2 + up, 0],
        [B(6.4, 0.45, 12).rotateZ(-0.72), c, 2.35, 6.2 + up, 0]
      ],
      gable = new THREE.CylinderGeometry(0.01, 4.05, 3.4, 4, 1).rotateY(Math.PI / 4).scale(1, 1, 1.7);
    return this.join([
      [B(7.6, 4.4, 10), (c, v) => c.setRGB(...(Math.floor(v.y * 1.8) % 2 ? [0.2, 0.105, 0.05] : [0.26, 0.14, 0.07])), 0, 2.2, 0],
      [gable, '#6a4527', 0, 6.1, 0],
      ...roof('#5a3a24', 0),
      ...roof('#f4f8fc', 0.42),
      [B(1.1, 3.4, 1.1), '#7d5a4c', 2.1, 7.6, -2.6],
      [B(1.3, 0.35, 1.3), '#f4f8fc', 2.1, 9.4, -2.6],
      [B(8.4, 0.3, 2.4), '#8a6844', 0, 0.35, 6.1],
      [B(1.3, 2.5, 0.12), '#7a2f22', 0, 1.5, 5.06],
      [B(3, 0.5, 0.7), '#dfe8f0', 5.2, 0.3, 2.2],
      [B(1.3, 1.3, 3), '#80593a', 4.6, 0.7, -1.6],
      [B(1.5, 0.3, 3.2), '#f4f8fc', 4.6, 1.45, -1.6]
    ]);
  },
  panes() {
    const L = [];
    for (const s of [-1, 1]) for (const z of [-2.8, 0.4, 3.2]) L.push([new THREE.BoxGeometry(0.1, 1.5, 1.4), '#ffffff', s * 3.84, 2.6, z]);
    for (const x of [-2.4, 2.4]) L.push([new THREE.BoxGeometry(1.4, 1.5, 0.1), '#ffffff', x, 2.6, 5.05]);
    L.push([new THREE.BoxGeometry(1.4, 1.2, 0.1), '#ffffff', 0, 5.6, 5.5]);
    return this.join(L);
  },
  /* шар с дольками двух цветов и корзина */
  balloon(a, b) {
    const S = new THREE.SphereGeometry(11, 24, 18),
      p = S.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i);
      if (y < 0) {
        const k = 1 - Math.pow(-y / 11, 2) * 0.55;
        p.setXYZ(i, p.getX(i) * k, y * 1.28, p.getZ(i) * k);
      }
    }
    const A = new THREE.Color(a),
      Q = new THREE.Color(b);
    const G = S.toNonIndexed(),
      g = G.attributes.position,
      C = [];
    for (let i = 0; i < g.count; i += 3) {
      const x = (g.getX(i) + g.getX(i + 1) + g.getX(i + 2)) / 3,
        z = (g.getZ(i) + g.getZ(i + 1) + g.getZ(i + 2)) / 3,
        y = (g.getY(i) + g.getY(i + 1) + g.getY(i + 2)) / 3,
        k = Math.floor(((Math.atan2(z, x) + Math.PI) / 6.2832) * 12) % 2;
      C.push(Math.abs(y - 1) < 1.4 ? new THREE.Color('#fff4dc') : k ? A : Q);
    }
    let i = 0;
    return this.join([
      [G, (c) => c.copy(C[Math.floor(i++ / 3)]), 0, 26, 0],
      [new THREE.BoxGeometry(3, 2.2, 3), '#8a5a2e', 0, 1.6, 0],
      [new THREE.BoxGeometry(3.3, 0.4, 3.3), '#5b3a1e', 0, 2.8, 0],
      ...[-1, 1].flatMap((x) => [-1, 1].map((z) => [new THREE.CylinderGeometry(0.06, 0.06, 9.5, 4), '#caa877', x * 1.6, 7.4, z * 1.6]))
    ]);
  },
  /* лыжник: куртка своего цвета приходит от списка */
  skier() {
    const B = (w, h, d) => new THREE.BoxGeometry(w, h, d);
    return this.join([
      [B(0.12, 0.06, 2.1), '#20262c', -0.22, 0.03, 0],
      [B(0.12, 0.06, 2.1), '#20262c', 0.22, 0.03, 0],
      [B(0.24, 0.8, 0.3), '#2a3038', -0.2, 0.5, 0.05],
      [B(0.24, 0.8, 0.3), '#2a3038', 0.2, 0.5, 0.05],
      [B(0.66, 0.75, 0.42), '#ffffff', 0, 1.2, -0.1],
      [B(0.18, 0.6, 0.5), '#ffffff', -0.42, 1.2, -0.2],
      [B(0.18, 0.6, 0.5), '#ffffff', 0.42, 1.2, -0.2],
      [new THREE.SphereGeometry(0.23, 8, 6), '#ffffff', 0, 1.78, -0.14]
    ]);
  },
  chair() {
    const B = (w, h, d) => new THREE.BoxGeometry(w, h, d);
    return this.join([
      [B(0.09, 2.6, 0.09), '#4a545e', 0, -1.3, 0],
      [B(2.3, 0.14, 0.7), '#c4342c', 0, -2.65, 0.1],
      [B(2.3, 0.8, 0.12), '#c4342c', 0, -2.2, -0.28],
      [B(0.5, 0.75, 0.45), '#2f7fc4', -0.55, -2.2, 0.05],
      [B(0.5, 0.75, 0.45), '#e08a1e', 0.55, -2.2, 0.05]
    ]);
  },
  paint(key, code) {
    const M = this.M || (this.M = {});
    return M[key] || (M[key] = Paint.mix(new THREE.MeshLambertMaterial({ vertexColors: true }), code || '', { key }));
  },
  add(g, m, list, own) {
    const q = Kit.put(g, list, own);
    q.material = m;
    this.scene.add(q);
    return q;
  },
  /* свободное место: не полоса, не город, не озеро, не дорога */
  open(W, x, z, m) {
    if (Math.abs(x) < 300 + m && z < 5200 && z > -4300) return false;
    if (x > 200 && x < 760 && z < 300 && z > -3600) return false;
    if (Math.abs(x - SOUTH.x) < 420 + m && z > 7000) return false;
    if (Sea.on && Sea.d(x, z) < m + 6) return false;
    if (Math.abs(z - Roads.Z) < 30 + m || Math.abs(Math.abs(x) - 775) < 26 + m) return false;
    if (W.towns.some((T) => T.covers(x, z, m))) return false;
    for (const [, a, b, w, l] of FIELDS) if (Math.abs(x - a) < w / 2 + m + 10 && Math.abs(z - b) < l / 2 + m + 10) return false;
    for (const [a, b] of VILLAGES) if (Math.abs(x - a) < 140 + m && Math.abs(z - b) < 190 + m) return false;
    return !Kit.at(x, z, 3);
  },
  build(W) {
    this.here = REGIONS[Region.cur].land === 'snow';
    this.S = null;
    if (!this.here) return;
    this.scene = W.scene;
    const R = Forge.rnd(4217),
      H = (x, z) => Alps.at(x, z);
    this.slope(W, R);
    this.homes(W, R);
    /* лес: гуще там, где шум выше. Поляны остаются сами */
    const F = [[], [], []],
      snow =
        'float tw = texture2D(tA, vec2(vW.x + vW.z, vW.y * 1.3) / 7.0).r, t2 = texture2D(tB, vW.xz / 90.0).a; vec3 hv = mix(vec3(0.016, 0.050, 0.036), vec3(0.05, 0.115, 0.075), tw); diffuseColor.rgb = vColor.b > 0.5 ? vec3(0.10, 0.065, 0.04) : mix(hv, vec3(0.86, 0.91, 0.97), smoothstep(0.30, 0.62, vColor.r * 0.8 + (tw - 0.5) * 1.5 + (t2 - 0.5) * 0.7 + wn.y * 0.12) * 0.94);';
    for (let x = -5600; x < 5600; x += 33)
      for (let z = -7200; z < 11000; z += 33) {
        const d = Alps.noise(x / 640 + 11, z / 640 + 5) * 0.65 + Alps.noise(x / 210 + 3, z / 210 + 8) * 0.35,
          y0 = H(x, z),
          need = y0 > 6 ? 0.36 : 0.5;
        if (d < need || R() > (d - need) * 9 + 0.3) continue;
        const X = x + (R() - 0.5) * 36,
          Z = z + (R() - 0.5) * 30,
          y = H(X, Z);
        if (y > 560 + R() * 160) continue;
        /* на скалах деревья не растут */
        const up = Math.abs(H(X + 20, Z) - H(X - 20, Z)) + Math.abs(H(X, Z + 20) - H(X, Z - 20));
        if (up > 74 || !this.open(W, X, Z, 12) || this.onSlope(X, Z)) continue;
        const k = Math.floor(R() * 3);
        F[k].push([X, y - 0.8, Z, R() * 6.28, 0.75 + R() * 0.75]);
      }
    /* участками, чтобы за спиной не считать */
    const G = [this.fir(17, 4.6, 3), this.fir(22, 4.9, 4), this.fir(13, 4.1, 3)],
      m = this.paint('firs', snow);
    this.trees = 0;
    F.forEach((L, i) => {
      const M = new Map();
      for (const q of L) {
        const k = Math.floor(q[0] / 2400) + '_' + Math.floor(q[2] / 2400);
        M.has(k) ? M.get(k).push(q) : M.set(k, [q]);
      }
      for (const A of M.values()) {
        const g = G[i],
          q = new THREE.InstancedMesh(g, m, A.length);
        A.forEach((t, j) => Kit.set(q, j, t[0], t[1], t[2], t[3], t[4]));
        q.renderOrder = 10;
        q.computeBoundingSphere();
        this.scene.add(q);
        this.trees += A.length;
      }
    });
    this.fly(R);
  },
  /* домики стоят кучками на опушках */
  homes(W, R) {
    const L = [],
      put = (x, z, a) => {
        if (this.open(W, x, z, 14) && Alps.at(x, z) < 40) L.push([x, Alps.at(x, z) - 0.2, z, a, 1.15 + R() * 0.35]);
      };
    for (let n = 0, t = 0; n < 30 && t < 2500; t++) {
      const x = (R() - 0.5) * (t % 3 ? 3600 : 7600),
        z = -4200 + R() * 13500;
      if (!this.open(W, x, z, 70) || Alps.at(x, z) > 12) continue;
      n++;
      const k = 6 + Math.floor(R() * 6);
      for (let i = 0; i < k; i++) {
        const a = (i / k) * 6.28 + R() * 0.5,
          r = 30 + (i % 2) * 24 + R() * 10;
        put(x + Math.cos(a) * r, z + Math.sin(a) * r, Math.atan2(-Math.cos(a), -Math.sin(a)));
      }
    }
    const [bx, bz, dx] = this.S.base;
    for (let i = 0; i < 7; i++) L.push([bx - dx * (40 + (i % 2) * 26), Alps.at(bx - dx * 60, bz) + 0.1, bz - 75 + i * 25, dx > 0 ? 1.57 : -1.57, 1.5]);
    this.cabins = L;
    this.add(this.g1 || (this.g1 = this.cabin()), this.paint('cabin', 'float tw = texture2D(tA, vW.xz / 3.0 + vW.y * 0.4).r; diffuseColor.rgb *= 0.72 + 0.5 * tw;'), L);
    /* окна: днём отсвет, в сумерках и ночью тёплый свет */
    this.glass = this.glass || new THREE.MeshBasicMaterial({ color: '#ffb45a' });
    this.add(this.g2 || (this.g2 = this.panes()), this.glass, L);
    this.smoke(L);
  },
  /* дым из труб: мягкие точки поднимаются, растут и тают */
  smoke(L) {
    const P = [],
      Q = [];
    for (const [x, y, z, a, s] of L) {
      const X = x + (Math.cos(a) * 2.1 + Math.sin(a) * -2.6) * s,
        Z = z + (-Math.sin(a) * 2.1 + Math.cos(a) * -2.6) * s;
      for (let i = 0; i < 12; i++) {
        P.push(X, y + 9.6 * s, Z);
        Q.push(i / 12 + ((x * 0.37) % 1));
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.setAttribute('aT', new THREE.Float32BufferAttribute(Q, 1));
    const m = (this.puff =
      this.puff ||
      new THREE.ShaderMaterial({
        uniforms: { uT: Paint.u.uT, uC: { value: new THREE.Color(0.8, 0.84, 0.9) }, uH: { value: 500 } },
        transparent: true,
        depthWrite: false,
        vertexShader:
          'uniform float uT; uniform float uH; attribute float aT; varying float vA; void main() { float t = fract(aT + uT * 0.055); vec3 p = position + vec3(t * 9.0 + sin(uT * 0.5 + aT * 9.0) * 1.6 * t, t * 34.0, t * t * 14.0); vec4 v = viewMatrix * vec4(p, 1.0); vA = smoothstep(0.0, 0.10, t) * (1.0 - t) * smoothstep(2600.0, 1200.0, -v.z); gl_Position = projectionMatrix * v; gl_PointSize = clamp((2.6 + t * 15.0) * uH / max(1.0, -v.z), 0.0, 120.0); }',
        fragmentShader:
          'uniform vec3 uC; varying float vA; void main() { float r = length(gl_PointCoord - 0.5) * 2.0, a = (1.0 - smoothstep(0.1, 1.0, r)) * vA * 0.6; if (a < 0.01) discard; gl_FragColor = vec4(uC, a);' + Paint.end + '}'
      }));
    const q = new THREE.Points(g, m);
    q.frustumCulled = false;
    q.renderOrder = 42;
    this.scene.add(q);
  },
  /* склон: ищем место, где гора поднимается ровно, от долины вверх */
  slope(W, R) {
    let best = null;
    for (const dx of [-1, 1])
      for (let z = -1500; z < 6500; z += 250) {
        let x = dx * 1000;
        while (Math.abs(x) < 6000 && Alps.at(x, z) < 6) x += dx * 40;
        const P = [];
        let bad = 0;
        for (let i = 0; i <= 26; i++) {
          const h = Alps.at(x + dx * i * 50, z);
          if (i && (h < P[i - 1] + 2 || h > P[i - 1] + 34)) bad++;
          P.push(h);
        }
        const v = P[26] - bad * 60;
        if (P[26] > 180 && P[26] < 620 && this.open(W, x - dx * 60, z, 30) && (!best || v > best.v)) best = { v, x, z, dx };
      }
    if (!best) best = { x: -3600, z: 2000, dx: -1 };
    const { x, z, dx } = best,
      Y = (i) => Alps.at(x + dx * i, z);
    this.S = { x, z, dx, l: 1300, base: [x, z, dx] };
    const B = (w, h, d) => new THREE.BoxGeometry(w, h, d),
      tower = this.join([
        [new THREE.CylinderGeometry(0.4, 0.7, 14, 8), '#6b7780', 0, 7, 0],
        [B(0.5, 0.5, 9), '#56616a', 0, 13.8, 0],
        [B(1.4, 0.4, 1), '#c4342c', 0, 14.2, -4],
        [B(1.4, 0.4, 1), '#c4342c', 0, 14.2, 4]
      ]),
      T = [];
    for (let i = 0; i <= this.S.l; i += 130) T.push([x + dx * i, Y(i) - 0.5, z, 0, 1]);
    this.add(tower, this.paint('ski'), T);
    /* канаты натянуты от опоры к опоре */
    const C = [];
    const o = new THREE.Object3D(),
      cable = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 0.09, 0.09), new THREE.MeshLambertMaterial({ color: '#2a3138' }), (T.length - 1) * 2);
    let n = 0;
    for (let i = 0; i < T.length - 1; i++)
      for (const s of [-4, 4]) {
        const a = T[i],
          b = T[i + 1],
          L = Math.hypot(b[0] - a[0], b[1] - a[1]);
        o.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 14.2, z + s);
        o.rotation.set(0, 0, Math.atan2(b[1] - a[1], b[0] - a[0]));
        o.scale.set(L, 1, 1);
        o.updateMatrix();
        cable.setMatrixAt(n++, o.matrix);
      }
    cable.computeBoundingSphere();
    cable.renderOrder = 10;
    this.scene.add(cable);
    this.T = T;
    /* флажки трассы */
    const flag = (c) => this.join([[new THREE.CylinderGeometry(0.06, 0.06, 2.4, 5), c, 0, 1.2, 0], [B(0.9, 0.6, 0.05), c, 0.45, 2, 0]]),
      red = [],
      blue = [];
    for (let i = 60; i < this.S.l; i += 45) {
      const q = this.track(i, 0);
      (Math.floor(i / 45) % 2 ? red : blue).push([q[0], q[1], q[2] + (Math.floor(i / 45) % 2 ? 6 : -6), 0, 1.4]);
    }
    this.add(flag('#d9302c'), this.paint('ski'), red);
    this.add(flag('#2468c8'), this.paint('ski'), blue);
    /* кресла и лыжники двигаются каждый кадр */
    this.chairs = this.add(this.chair(), this.paint('ski'), Array.from({ length: 40 }, () => [x, 0, z, 0, 1]), 1);
    const J = ['#e23b2e', '#ffb000', '#2f8fe0', '#35b45a', '#e85aa0', '#ff7a1e', '#8a5ad0', '#f2f4f6'];
    this.men = Array.from({ length: 34 }, (_, i) => ({ s: R() * this.S.l, v: 11 + R() * 9, k: R() * 6.28, w: 10 + R() * 26, c: J[i % 8] }));
    this.ski = this.add(this.skier(), this.paint('ski'), this.men.map((q) => [x, 0, z, 0, 1.35, q.c]), 1);
  },
  /* точка трассы: i метров от подножия, w — в сторону */
  track(i, w) {
    const S = this.S,
      x = S.x + S.dx * i,
      z = S.z + 46 + w;
    return [x, Alps.at(x, z), z];
  },
  onSlope(x, z) {
    const S = this.S,
      i = (x - S.x) * S.dx;
    return i > -160 && i < S.l + 40 && z > S.z - 22 && z < S.z + 100;
  },
  /* воздушные шары висят над долиной и медленно плывут */
  fly(R) {
    const C = [
      ['#e23b2e', '#ffcf3a'],
      ['#2468c8', '#ffffff'],
      ['#ff7a1e', '#7a2f9a'],
      ['#1f9a6a', '#ffe08a'],
      ['#e85aa0', '#fff1f6'],
      ['#20a0c0', '#ff5a3a']
    ];
    this.balls = [];
    for (let i = 0; i < 12; i++) {
      const [a, b] = C[i % 6],
        m = new THREE.Mesh((this.gb || (this.gb = []))[i % 6] || (this.gb[i % 6] = this.balloon(a, b)), this.paint('ballon', 'if (uLit > 0.0) totalEmissiveRadiance += diffuseColor.rgb * vec3(1.0, 0.62, 0.3) * 0.7;')),
        s = i % 2 ? 1 : -1;
      m.position.set(s * (420 + R() * 1500), 150 + R() * 520, 4200 - i * 780 + R() * 300);
      m.scale.setScalar(1.3 + R() * 0.7);
      m.renderOrder = 10;
      m.frustumCulled = true;
      m.userData.b = [m.position.x, m.position.y, m.position.z, R() * 6.28];
      this.scene.add(m);
      this.balls.push(m);
    }
  },
  /* p — где камера: далёкий склон не двигаем */
  step(dt, p) {
    if (!this.here || !this.S) return;
    const t = (this.t = (this.t || 0) + dt),
      N = app.world.night,
      w = app.world.mood === 'dusk';
    this.glass.color.set(N ? '#ffc266' : w ? '#ffb04a' : '#8a7a5c');
    this.puff.uniforms.uC.value.setRGB(...(N ? [0.05, 0.065, 0.1] : w ? [0.5, 0.36, 0.36] : [0.74, 0.8, 0.88]));
    this.puff.uniforms.uH.value = app.view.r.domElement.height * 1.1;
    for (const m of this.balls) {
      const [x, y, z, k] = m.userData.b;
      m.position.set(x + Math.sin(t * 0.021 + k) * 130, y + Math.sin(t * 0.13 + k * 2) * 16, z + Math.cos(t * 0.017 + k) * 160);
      m.rotation.y = t * 0.03 + k;
    }
    const S = this.S,
      far = Math.hypot(p.x - S.x, p.z - S.z) > 4200;
    if (far) return;
    const T = this.T,
      n = T.length - 1,
      all = S.l * 2;
    for (let i = 0; i < 40; i++) {
      const s = (t * 4.2 + (i * all) / 40) % all,
        up = s < S.l,
        d = up ? s : all - s,
        j = Math.min(n - 1, Math.floor(d / 130)),
        f = d / 130 - j;
      Kit.set(this.chairs, i, mix(T[j][0], T[j + 1][0], f), mix(T[j][1], T[j + 1][1], f) + 14.1, S.z + (up ? 4 : -4), S.dx * (up ? 1.57 : -1.57), 1);
    }
    this.chairs.instanceMatrix.needsUpdate = true;
    this.men.forEach((q, i) => {
      q.s -= q.v * dt;
      if (q.s < 0) q.s = S.l;
      const a = q.s / 38 + q.k,
        [x, y, z] = this.track(q.s, Math.sin(a) * q.w * 0.6);
      Kit.set(this.ski, i, x, y, z, (S.dx > 0 ? -1.57 : 1.57) + Math.cos(a) * 0.7 + Math.PI, 1.35);
    });
    this.ski.instanceMatrix.needsUpdate = true;
  }
};
