/* Board 121.5 — forge.js: Forge — наши модели из кода: деревья вблизи и машины спасателей. Картинок на них нет, только форма, цвет и шейдер */
'use strict';

const Forge = {
  /* сложить части с гладкими нормалями в одну сетку. Часть: [фигура, цвет или функция от высоты, x, y, z, rx, ry, rz, sx, sy, sz] */
  join(L) {
    const P = [],
      N = [],
      U = [],
      C = [],
      I = [],
      o = new THREE.Object3D(),
      v = new THREE.Vector3(),
      c = new THREE.Color(),
      nm = new THREE.Matrix3();
    for (const [g, k, x, y, z, rx, ry, rz, sx, sy, sz] of L) {
      const b = P.length / 3,
        p = g.attributes.position,
        n = g.attributes.normal,
        u = g.attributes.uv;
      o.position.set(x || 0, y || 0, z || 0);
      o.rotation.set(rx || 0, ry || 0, rz || 0);
      o.scale.set(sx || 1, sy || sx || 1, sz || sx || 1);
      o.updateMatrix();
      nm.getNormalMatrix(o.matrix);
      if (typeof k !== 'function') c.set(k);
      for (let i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i);
        if (typeof k === 'function') k(c, v, i);
        v.applyMatrix4(o.matrix);
        P.push(v.x, v.y, v.z);
        v.fromBufferAttribute(n, i).applyMatrix3(nm).normalize();
        N.push(v.x, v.y, v.z);
        U.push(u ? u.getX(i) : 0.5, u ? u.getY(i) : 0.5);
        C.push(c.r, c.g, c.b);
      }
      if (g.index) for (const i of g.index.array) I.push(i + b);
      else for (let i = 0; i < p.count; i++) I.push(i + b);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
    g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
    g.setIndex(I);
    return g;
  },
  rnd(s) {
    return () => (s = (s * 16807) % 2147483647) / 2147483647;
  },
  /* ель: этажи веток, каждый — зубчатая юбка с опущенными концами */
  fir(seed, h, slim) {
    const R = this.rnd(seed),
      L = [],
      n = 9,
      w = h * (slim || 0.235),
      T = new THREE.CylinderGeometry(h * 0.006, h * 0.022, h * 0.9, 6);
    L.push([T, '#4a3626', 0, h * 0.45, 0]);
    for (let i = 0; i < n; i++) {
      const k = i / (n - 1),
        y = h * (0.1 + 0.78 * k),
        r = w * (1 - k * 0.86) * (0.9 + R() * 0.2),
        H = h * (0.2 - 0.075 * k),
        m = 14,
        V = [],
        N = [],
        C = [],
        I = [];
      V.push(0, y + H * 0.78, 0);
      N.push(0, 1, 0);
      C.push(0.075, 0.15, 0.06);
      const tw = R() * 6;
      for (let j = 0; j <= m; j++) {
        const a = (j / m) * Math.PI * 2 + tw,
          big = j % 2 ? 1 : 0.62,
          q = r * big * (0.86 + 0.28 * (j === m ? 0.5 : j === 0 ? 0.5 : R()));
        V.push(Math.cos(a) * q, y - (big === 1 ? H * 0.22 : -H * 0.02), Math.sin(a) * q);
        N.push(Math.cos(a) * 0.75, 0.62, Math.sin(a) * 0.75);
        const l = big === 1 ? 1 : 0.42;
        C.push(0.045 + 0.075 * l, 0.105 + 0.125 * l, 0.045 + 0.035 * l);
        if (j) {
          I.push(0, j + 1, j);
        }
      }
      const s = V.length / 3;
      V.push(0, y + H * 0.12, 0);
      N.push(0, -1, 0);
      C.push(0.012, 0.026, 0.014);
      for (let j = 1; j <= m; j++) I.push(s, j, j + 1);
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(V, 3));
      g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
      g.setIndex(I);
      L.push([g, (c, v, z) => c.setRGB(C[z * 3], C[z * 3 + 1], C[z * 3 + 2])]);
    }
    return this.join(L);
  },
  /* лиственное: ствол, ветки и крона из нескольких лохматых шаров */
  oak(seed, h, wide, tint, white, few) {
    const R = this.rnd(seed),
      bark = white ? '#d9d6cc' : '#5a4431',
      L = [[new THREE.CylinderGeometry(h * 0.016, h * 0.032, h * 0.55, 7), bark, 0, h * 0.27, 0]],
      n = few || 5,
      B = new THREE.IcosahedronGeometry(1, 1),
      cen = h * 0.66;
    for (let i = 0; i < 3; i++) {
      const a = i * 2.1 + R();
      L.push([
        new THREE.CylinderGeometry(h * 0.007, h * 0.014, h * 0.3, 5),
        bark,
        Math.cos(a) * h * 0.07,
        h * 0.5,
        Math.sin(a) * h * 0.07,
        Math.sin(a) * 0.55,
        0,
        -Math.cos(a) * 0.55
      ]);
    }
    for (let i = 0; i < n; i++) {
      const a = i * 1.7 + R() * 0.7,
        k = i === 0 ? 0 : 1,
        y = cen + (i === 0 ? 0.12 : (R() - 0.45) * 0.3) * h,
        r = h * (i === 0 ? 0.24 : 0.15 + R() * 0.05) * (0.7 + wide),
        x = Math.cos(a) * h * 0.17 * wide * k,
        z = Math.sin(a) * h * 0.17 * wide * k,
        sq = 0.82 + R() * 0.2,
        ph = R() * 9,
        g = B.clone(),
        p = g.attributes.position,
        N = [],
        v = new THREE.Vector3();
      for (let j = 0; j < p.count; j++) {
        v.fromBufferAttribute(p, j).normalize();
        const d =
          1 +
          0.13 * Math.sin(v.x * 5 + ph) * Math.cos(v.y * 6 + ph) +
          0.09 * Math.sin(v.z * 9 + v.y * 7 + ph);
        N.push(v.x, v.y, v.z);
        v.multiplyScalar(d);
        p.setXYZ(j, v.x, v.y * sq, v.z);
      }
      g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
      g.deleteAttribute('uv');
      L.push([
        g,
        (c, q) => {
          const l = clamp(0.5 + (q.y * r + y - cen) / (h * 0.5), 0, 1);
          c.setRGB(tint[0] * (0.42 + 0.85 * l), tint[1] * (0.42 + 0.85 * l), tint[2] * (0.42 + 0.7 * l));
        },
        x,
        y,
        z,
        0,
        0,
        0,
        r
      ]);
    }
    return this.join(L);
  },
  bush(seed, h) {
    const g = this.oak(seed, h * 1.6, 1.1, [0.13, 0.23, 0.07], 0, 3);
    g.translate(0, -h * 0.62, 0);
    return g;
  },
  trees() {
    return [
      this.fir(11, 15),
      this.fir(29, 18, 0.2),
      this.fir(47, 13, 0.26),
      this.oak(5, 10, 1, [0.15, 0.255, 0.07]),
      this.oak(17, 11, 1.1, [0.115, 0.215, 0.06]),
      this.oak(31, 9, 0.95, [0.185, 0.275, 0.08]),
      this.oak(53, 11, 0.72, [0.205, 0.3, 0.095], 1),
      this.bush(71, 1.7)
    ];
  },
  /* листва: узор крон, рваный край и свет насквозь */
  leaf() {
    return Paint.mix(
      new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }),
      `vec3 b = abs(wn); vec2 g = b.y > 0.6 ? vW.xz : b.x > b.z ? vW.zy : vW.xy; vec4 a = texture2D(tA, g / 6.5), d = texture2D(tA, g / 1.9); float wood = step(vColor.g, vColor.r * 1.02), D = length(vViewPosition); vec3 e = normalize(cameraPosition - vW); float rim = 1.0 - abs(dot(wn, e)), cut = (0.52 * smoothstep(0.35, 1.0, rim) + 0.10) * (1.0 - smoothstep(120.0, 420.0, D)); if (wood < 0.5 && mix(d.b, a.b, 0.4) < cut) discard;
      diffuseColor.rgb *= mix(0.45 + 1.05 * mix(a.b, d.b, 0.55 * (1.0 - smoothstep(60.0, 260.0, D))), 0.7 + 0.5 * a.g, wood); if (!gl_FrontFacing) diffuseColor.rgb *= 0.6; diffuseColor.rgb = mix(fall(diffuseColor.rgb, 0.5 + 0.5 * sin(floor(vW.x / 9.0) * 1.7 + floor(vW.z / 9.0) * 2.9)), diffuseColor.rgb, wood); float s = uSnow * 0.85 * smoothstep(0.05, 0.55, abs(wn.y) + (a.b - 0.5) * 0.5) * (1.0 - wood); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.70, 0.77, 0.86), s);`,
      { key: 'leaf' }
    );
  },
  /* машины смотрят в сторону -z, размеры в метрах */
  wheels(L, w, d, zs, t) {
    const C = new THREE.CylinderGeometry(0.5, 0.5, 1, 14),
      H = new THREE.CylinderGeometry(0.28, 0.31, 1, 8);
    for (const z of zs)
      for (const s of [-1, 1])
        L.push(
          [C, '#17191c', s * (w / 2 - t / 2), d / 2, z, 0, 0, Math.PI / 2, d, t, d],
          [H, '#a9b1b8', s * (w / 2 - t / 2 + 0.012), d / 2, z, 0, 0, Math.PI / 2, d, t, d]
        );
  },
  fire() {
    const S = Paint.soft,
      R = '#c8201a',
      D = '#10171d',
      W = '#eef0ee',
      G = '#9aa3aa',
      K = '#22272c',
      L = [
        [S(2.86, 1.75, 6.7, 0.1), R, 0, 2.15, 1.75],
        [S(2.8, 1.25, 2.9, 0.18), R, 0, 1.75, -3.25],
        [S(2.66, 1.05, 2.45, 0.22), R, 0, 2.72, -3.05],
        [S(2.5, 0.72, 0.1, 0.04), D, 0, 2.72, -4.28, 0.05],
        [S(2.5, 0.7, 0.7, 0.05), D, 0, 2.75, -3.75],
        [S(2.71, 0.62, 1.5, 0.05), D, 0, 2.78, -2.95],
        [S(2.9, 0.16, 6.72, 0.03), W, 0, 1.62, 1.75],
        [S(2.84, 0.16, 2.94, 0.03), W, 0, 1.62, -3.25],
        [S(2.6, 0.5, 9.6, 0.05), K, 0, 0.85, 0.2],
        [S(2.8, 0.34, 0.3, 0.08), W, 0, 0.98, -4.72],
        [S(1.6, 0.4, 0.06, 0.02), K, 0, 1.55, -4.72],
        [S(2.4, 0.3, 5.6, 0.06), '#b81c17', 0, 3.12, 1.9],
        [S(0.6, 0.3, 0.9, 0.08), K, 0, 3.38, -2.6],
        [new THREE.CylinderGeometry(0.09, 0.12, 1.5, 12), G, 0, 3.55, -3.3, Math.PI / 2 - 0.1],
        [S(1.9, 0.14, 0.3, 0.05), '#1c4fd0', 0, 3.33, -3.75],
        [S(1.8, 0.12, 0.24, 0.04), '#1c4fd0', 0, 3.1, 4.9]
      ];
    for (const s of [-1, 1]) {
      for (let i = 0; i < 4; i++) {
        L.push([S(0.04, 1.2, 1.36, 0.015), '#b9c0c6', s * 1.44, 2.32, -0.72 + i * 1.5]);
        for (let j = 0; j < 6; j++)
          L.push([S(0.02, 0.02, 1.3, 0.005), '#8b949b', s * 1.465, 1.86 + j * 0.19, -0.72 + i * 1.5]);
      }
      L.push(
        [S(0.05, 0.05, 4.8, 0.02), G, s * 0.42, 3.4, 2.2],
        [S(0.3, 0.22, 0.05, 0.03), '#fff6d8', s * 1.0, 1.35, -4.72],
        [S(0.09, 0.42, 0.24, 0.04), K, s * 1.5, 2.6, -4.2],
        [S(0.02, 0.9, 0.04, 0.005), '#8e1512', s * 1.41, 1.9, -2.3]
      );
    }
    for (let i = 0; i < 9; i++) L.push([S(0.84, 0.035, 0.05, 0.01), G, 0, 3.4, 0 + i * 0.55]);
    this.wheels(L, 2.86, 1.22, [-3.2, 1.6, 3.4], 0.42);
    return this.join(L);
  },
  amb() {
    const S = Paint.soft,
      W = '#f1f3f2',
      R = '#d0281f',
      D = '#111920',
      K = '#23282d',
      L = [
        [S(2.12, 1.95, 3.9, 0.14), W, 0, 1.72, 1.05],
        [S(2.02, 0.95, 1.9, 0.2), W, 0, 1.12, -1.75],
        [S(1.92, 0.95, 1.5, 0.24), W, 0, 1.95, -1.15],
        [S(1.76, 0.72, 0.1, 0.04), D, 0, 1.98, -1.86, 0.42],
        [S(1.97, 0.55, 0.95, 0.06), D, 0, 2.05, -1.15],
        [S(2.15, 0.26, 3.92, 0.03), R, 0, 1.35, 1.05],
        [S(2.06, 0.2, 1.92, 0.03), R, 0, 1.3, -1.75],
        [S(2.15, 0.09, 3.92, 0.02), '#e8c21c', 0, 1.12, 1.05],
        [S(1.95, 0.4, 5.6, 0.05), K, 0, 0.6, 0.1],
        [S(2.0, 0.26, 0.24, 0.08), K, 0, 0.62, -2.72],
        [S(1.2, 0.2, 0.05, 0.02), K, 0, 1.05, -2.7],
        [S(1.5, 0.14, 0.3, 0.05), '#1c4fd0', 0, 2.52, -1.0],
        [S(1.5, 0.12, 0.2, 0.04), '#1c4fd0', 0, 2.74, 2.8]
      ];
    for (const s of [-1, 1])
      L.push(
        [S(0.03, 0.5, 0.9, 0.012), D, s * 1.062, 2.2, 0.5],
        [S(0.3, 0.18, 0.06, 0.03), '#fff6d8', s * 0.76, 1.12, -2.68],
        [S(0.08, 0.3, 0.18, 0.03), K, s * 1.12, 1.85, -1.75],
        [S(0.02, 1.5, 0.03, 0.005), '#aab2b8', s * 1.066, 1.7, 1.4],
        [S(0.7, 0.6, 0.03, 0.012), D, s * 0.4, 2.15, 3.0],
        [S(0.2, 0.3, 0.04, 0.012), '#a3181a', s * 0.92, 1.2, 3.0]
      );
    this.wheels(L, 2.05, 0.74, [-1.75, 1.75], 0.26);
    return this.join(L);
  },
  car(police) {
    const S = Paint.soft,
      W = '#f2f4f5',
      D = '#0f161c',
      K = '#22272c',
      L = [
        [S(1.82, 0.52, 4.6, 0.17), W, 0, 0.68, 0],
        [S(1.76, 0.2, 1.5, 0.08), W, 0, 0.92, -1.45, 0.05],
        [S(1.56, 0.5, 2.35, 0.2), D, 0, 1.14, 0.35],
        [S(1.44, 0.09, 1.45, 0.04), W, 0, 1.38, 0.4],
        [S(1.7, 0.26, 4.4, 0.05), K, 0, 0.38, 0],
        [S(1.8, 0.2, 0.2, 0.07), K, 0, 0.5, -2.25],
        [S(1.8, 0.2, 0.2, 0.07), K, 0, 0.5, 2.25],
        [S(0.9, 0.12, 0.05, 0.02), K, 0, 0.72, -2.29]
      ];
    for (const s of [-1, 1])
      L.push(
        [S(0.36, 0.13, 0.08, 0.03), '#fff6d8', s * 0.66, 0.78, -2.25],
        [S(0.34, 0.12, 0.08, 0.03), '#a3181a', s * 0.68, 0.8, 2.26],
        [S(0.06, 0.5, 0.06, 0.02), W, s * 0.72, 1.14, 0.45],
        [S(0.16, 0.11, 0.09, 0.03), W, s * 0.96, 1.02, -0.55],
        [S(0.02, 0.03, 0.16, 0.005), '#9aa3aa', s * 0.915, 0.82, 0.1]
      );
    if (police)
      L.push(
        [S(1.845, 0.15, 3.9, 0.02), '#1b46b0', 0, 0.72, 0],
        [S(1.15, 0.12, 0.26, 0.05), '#1c4fd0', 0, 1.49, 0.2],
        [S(0.3, 0.13, 0.27, 0.05), '#d02a20', 0.42, 1.49, 0.2]
      );
    this.wheels(L, 1.8, 0.66, [-1.42, 1.4], 0.22);
    return this.join(L);
  },
  bus() {
    const S = Paint.soft,
      W = '#f0f2f1',
      D = '#121b22',
      K = '#23282d',
      L = [
        [S(2.56, 1.25, 12, 0.16), W, 0, 1.05, 0],
        [S(2.5, 1.35, 11.8, 0.2), D, 0, 2.05, 0],
        [S(2.56, 0.34, 12, 0.14), W, 0, 2.88, 0],
        [S(2.58, 0.18, 11.7, 0.03), '#1f6aa8', 0, 1.2, 0],
        [S(2.4, 0.4, 11.4, 0.05), K, 0, 0.52, 0],
        [S(1.5, 0.22, 0.05, 0.02), '#e0a21a', 0, 2.72, -5.98]
      ];
    for (const s of [-1, 1]) {
      for (let i = 0; i < 8; i++) L.push([S(0.03, 1.3, 0.09, 0.01), W, s * 1.255, 2.05, -5.1 + i * 1.46]);
      L.push(
        [S(0.36, 0.2, 0.06, 0.03), '#fff6d8', s * 0.95, 0.95, -5.99],
        [S(0.08, 0.5, 0.2, 0.03), K, s * 1.38, 2.3, -5.8]
      );
    }
    this.wheels(L, 2.5, 0.98, [-3.7, 3.3], 0.3);
    return this.join(L);
  },
  /* электромобиль: гладкая капля, стеклянная крыша, световая полоса спереди */
  ev() {
    const S = Paint.soft,
      W = '#f2f4f5',
      D = '#0f161c',
      K = '#22272c',
      L = [
        [S(1.84, 0.5, 4.5, 0.2), W, 0, 0.66, 0],
        [S(1.7, 0.3, 3.4, 0.14), W, 0, 0.95, 0.15],
        [S(1.56, 0.46, 2.7, 0.22), D, 0, 1.2, 0.25],
        [S(1.3, 0.05, 2.0, 0.02), '#1b2a36', 0, 1.44, 0.3],
        [S(1.7, 0.24, 4.3, 0.05), K, 0, 0.36, 0],
        [S(1.5, 0.05, 0.06, 0.02), '#eafcff', 0, 0.76, -2.24],
        [S(1.5, 0.05, 0.06, 0.02), '#ff3328', 0, 0.84, 2.24]
      ];
    this.wheels(L, 1.82, 0.68, [-1.45, 1.42], 0.22);
    return this.join(L);
  },
  /* ещё машины: 0 внедорожник, 1 пикап, 2 спортивная, 3 грузовик, 4 микроавтобус */
  auto(k) {
    const S = Paint.soft,
      W = '#f2f4f5',
      D = '#0f161c',
      K = '#22272c',
      G = '#9aa3aa',
      L = [],
      eye = (w, y, z0, z1) => {
        for (const s of [-1, 1])
          L.push(
            [S(0.4, 0.14, 0.08, 0.03), '#fff6d8', s * w * 0.36, y, -z0],
            [S(0.3, 0.2, 0.08, 0.03), '#a3181a', s * w * 0.4, y + 0.06, z1],
            [S(0.14, 0.14, 0.1, 0.03), W, s * w * 0.54, y + 0.36, -z0 * 0.32]
          );
      };
    if (k === 0) {
      L.push(
        [S(1.96, 0.62, 4.7, 0.16), W, 0, 0.84, 0],
        [S(1.8, 0.18, 1.3, 0.07), W, 0, 1.18, -1.55],
        [S(1.74, 0.56, 3.0, 0.16), D, 0, 1.44, 0.6],
        [S(1.66, 0.09, 2.6, 0.04), W, 0, 1.74, 0.62],
        [S(1.9, 0.3, 4.6, 0.05), K, 0, 0.48, 0]
      );
      for (const s of [-1, 1]) L.push([S(0.05, 0.05, 2.4, 0.02), G, s * 0.72, 1.82, 0.62]);
      eye(1.96, 0.94, 2.33, 2.35);
      this.wheels(L, 1.94, 0.78, [-1.48, 1.46], 0.25);
    }
    if (k === 1) {
      L.push(
        [S(1.94, 0.56, 5.3, 0.13), W, 0, 0.84, 0],
        [S(1.76, 0.18, 1.4, 0.07), W, 0, 1.16, -1.75],
        [S(1.68, 0.56, 1.75, 0.16), D, 0, 1.4, -0.2],
        [S(1.6, 0.09, 1.4, 0.04), W, 0, 1.69, -0.15],
        [S(1.6, 0.06, 1.9, 0.02), K, 0, 1.13, 1.65],
        [S(1.94, 0.3, 0.1, 0.03), W, 0, 1.22, 2.6],
        [S(1.88, 0.3, 5.2, 0.05), K, 0, 0.48, 0],
        [S(0.9, 0.5, 0.9, 0.04), '#a8763f', -0.2, 1.36, 1.7]
      );
      for (const s of [-1, 1]) L.push([S(0.12, 0.32, 2.0, 0.03), W, s * 0.9, 1.2, 1.62]);
      eye(1.94, 0.94, 2.63, 2.64);
      this.wheels(L, 1.92, 0.8, [-1.7, 1.65], 0.26);
    }
    if (k === 2) {
      L.push(
        [S(1.9, 0.42, 4.4, 0.17), W, 0, 0.56, 0],
        [S(1.7, 0.2, 1.7, 0.09), W, 0, 0.76, -1.2, 0.09],
        [S(1.5, 0.42, 1.9, 0.19), D, 0, 0.96, 0.35],
        [S(1.34, 0.07, 0.9, 0.03), W, 0, 1.16, 0.4],
        [S(1.8, 0.2, 4.2, 0.05), K, 0, 0.32, 0],
        [S(1.6, 0.05, 0.34, 0.02), K, 0, 1.06, 2.05],
        [S(0.05, 0.24, 0.1, 0.02), K, -0.6, 0.94, 2.02],
        [S(0.05, 0.24, 0.1, 0.02), K, 0.6, 0.94, 2.02],
        [S(0.3, 0.02, 4.3, 0.01), K, 0, 0.79, -0.05]
      );
      eye(1.9, 0.62, 2.18, 2.2);
      this.wheels(L, 1.88, 0.66, [-1.36, 1.34], 0.27);
    }
    if (k === 3) {
      L.push(
        [S(2.4, 1.5, 1.9, 0.16), W, 0, 1.55, -3.1],
        [S(2.2, 0.75, 0.2, 0.05), D, 0, 2.0, -4.02],
        [S(2.44, 0.6, 0.9, 0.05), D, 0, 2.05, -3.3],
        [S(2.3, 0.3, 0.25, 0.06), K, 0, 0.7, -4.05],
        [S(2.5, 2.5, 5.9, 0.06), '#e4e8ea', 0, 2.35, 1.1],
        [S(2.52, 0.5, 5.92, 0.03), '#23568c', 0, 1.6, 1.1],
        [S(1.9, 0.3, 7.8, 0.04), K, 0, 0.75, 0.1]
      );
      eye(2.4, 0.98, 4.05, 4.05);
      this.wheels(L, 2.4, 0.98, [-3.0, 1.9, 3.0], 0.32);
    }
    if (k === 4) {
      L.push(
        [S(2.04, 1.2, 5.2, 0.24), W, 0, 1.12, 0],
        [S(1.94, 0.62, 5.0, 0.22), D, 0, 1.78, 0.06],
        [S(1.96, 0.16, 4.7, 0.07), W, 0, 2.14, 0.16],
        [S(1.96, 0.3, 5.1, 0.05), K, 0, 0.48, 0]
      );
      for (const s of [-1, 1])
        for (const z of [-0.9, 0.5, 1.9]) L.push([S(0.03, 0.62, 0.12, 0.01), W, s * 0.97, 1.78, z]);
      eye(2.04, 0.9, 2.6, 2.6);
      this.wheels(L, 2.0, 0.74, [-1.65, 1.6], 0.26);
    }
    return this.join(L);
  },
  /* готовая модель из cars-data.js. Кузов белый, краску даёт сам список машин */
  model(k) {
    if (Autos.is(k)) return Autos.model(k);
    const d = CARS[k],
      B = PeopleBox.bytes,
      p = new Int16Array(B(d.p)),
      n = new Int8Array(B(d.n)),
      c = new Uint8Array(B(d.c)),
      m = c.length,
      P = new Float32Array(m * 3),
      C = new Float32Array(m * 3),
      T = { Blue: 1, LightBlue: 1, Orange: 1, DarkOrange: 0.72, 'Material.007': 0.8, White: 1 },
      own = /^(n1|n2|suv|s1|s2)/.test(k),
      K = d.k.map(([a, r, g, b]) =>
        own && T[a]
          ? [T[a], T[a], T[a]]
          : a === 'Windows'
            ? [0.012, 0.02, 0.028]
            : a === 'Headlights'
              ? [1, 0.93, 0.72]
              : a === 'White'
                ? [0.86, 0.88, 0.9]
                : [r, g, b]
      );
    for (let i = 0; i < m * 3; i++) P[i] = p[i] / d.q;
    for (let i = 0; i < m; i++) C.set(K[c[i]], i * 3);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(P, 3));
    g.setAttribute('normal', new THREE.BufferAttribute(n, 3, true));
    g.setAttribute('color', new THREE.BufferAttribute(C, 3));
    g.setIndex(new THREE.BufferAttribute(new Uint16Array(B(d.i)), 1));
    return g;
  },
  /* электробус: батареи на крыше */
  ebus() {
    const S = Paint.soft,
      W = '#f0f2f1',
      D = '#121b22',
      K = '#23282d',
      L = [
        [S(2.56, 1.3, 12, 0.2), W, 0, 1.0, 0],
        [S(2.5, 1.35, 11.85, 0.22), D, 0, 2.0, 0],
        [S(2.56, 0.3, 12, 0.14), W, 0, 2.8, 0],
        [S(2.0, 0.34, 7, 0.1), '#c9d1d6', 0, 3.05, 0.8],
        [S(2.4, 0.36, 11.4, 0.05), K, 0, 0.48, 0],
        [S(1.7, 0.24, 0.05, 0.02), '#ffb000', 0, 2.66, -5.98]
      ];
    for (const s of [-1, 1]) L.push([S(0.36, 0.14, 0.06, 0.03), '#eafcff', s * 0.95, 0.92, -5.99]);
    this.wheels(L, 2.5, 0.96, [-3.7, 3.4], 0.3);
    return this.join(L);
  },
  bike() {
    const T = new THREE.TorusGeometry(0.33, 0.025, 5, 14),
      C = new THREE.CylinderGeometry(0.02, 0.02, 1, 5),
      L = [];
    for (const z of [-0.52, 0.52]) L.push([T, '#1c2126', 0, 0.35, z, 0, Math.PI / 2]);
    for (const [y, z, l, r] of [
      [0.55, 0.02, 0.62, 0.95],
      [0.62, -0.42, 0.62, -0.25],
      [0.8, 0.0, 0.7, 1.57],
      [0.6, 0.26, 0.52, 0.2],
      [0.35, 0.3, 0.5, 1.57]
    ])
      L.push([C, '#ffffff', 0, y, z, r, 0, 0, 1, l, 1]);
    L.push(
      [Paint.soft(0.14, 0.05, 0.26, 0.02), '#22272c', 0, 0.9, 0.3],
      [C, '#22272c', 0, 0.98, -0.42, 0, 0, Math.PI / 2, 1, 0.5, 1]
    );
    return this.join(L);
  },
  /* лодка: 0 весельная, 1 с парусом, 2 моторная */
  boat(k) {
    const S = Paint.soft,
      W = '#ffffff',
      B = '#8a5a34',
      n = 9,
      P = [],
      l = k === 2 ? 3.2 : k ? 3 : 2.2,
      w = k === 2 ? 1.05 : k ? 0.95 : 0.7;
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1),
        z = -l + t * 2 * l,
        a = w * Math.pow(Math.sin(Math.PI * Math.min(1, 0.06 + t * 0.62)), 0.8),
        h = 0.5 + 0.35 * (1 - t);
      P.push([
        [-a, h, z],
        [-a * 0.8, 0.1, z],
        [0, -0.12, z],
        [a * 0.8, 0.1, z],
        [a, h, z],
        [a * 0.86, h, z],
        [a * 0.6, 0.24, z],
        [0, 0.18, z],
        [-a * 0.6, 0.24, z],
        [-a * 0.86, h, z],
        [-a, h, z]
      ]);
    }
    const L = [
      [Jet.loft(P, null, '#ffffff', true), W],
      [S(w * 1.5, 0.07, 0.3, 0.02), B, 0, 0.4, 0.5],
      [S(w * 1.3, 0.07, 0.3, 0.02), B, 0, 0.4, -0.7]
    ];
    if (k === 1) {
      const sail = (a) => {
        const g = new THREE.BufferGeometry(),
          v = [];
        for (const s of [1, -1]) v.push(...(s > 0 ? a : [a[0], a[2], a[1]]).flat());
        g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
        g.computeVertexNormals();
        return g;
      };
      L.push(
        [new THREE.CylinderGeometry(0.05, 0.06, 6.4, 6), '#c9d0d5', 0, 3.5, -0.4],
        [
          sail([
            [0, 0.9, -0.3],
            [0.5, 1.0, 2.7],
            [0, 6.5, -0.35]
          ]),
          '#fbfaf4'
        ],
        [
          sail([
            [0, 0.8, -0.6],
            [0, 5.6, -0.45],
            [0.35, 0.9, -2.7]
          ]),
          '#e9edf0'
        ]
      );
    }
    if (k === 2)
      L.push(
        [S(1.3, 0.5, 0.08, 0.03), '#1b2a36', 0, 0.98, -0.9, -0.5],
        [S(0.4, 0.8, 0.4, 0.08), '#22272c', 0, 0.5, 3.2],
        [S(1.9, 0.12, 5, 0.04), '#c4342c', 0, 0.42, 0.2]
      );
    return this.join(L);
  },
  /* пляжный зонт */
  umb() {
    return this.join([
      [new THREE.ConeGeometry(1.9, 0.75, 10, 1, true), '#ffffff', 0, 2.45, 0],
      [new THREE.CylinderGeometry(0.035, 0.035, 2.6, 6), '#d9dcde', 0, 1.3, 0]
    ]);
  },
  rod() {
    return this.join([
      [new THREE.CylinderGeometry(0.008, 0.018, 3.4, 5), '#3a2e22', 0, 0, 1.6, Math.PI / 2],
      [new THREE.CylinderGeometry(0.006, 0.006, 2.4, 3), '#dfe6ea', 0, -1.2, 3.3]
    ]);
  },
  /* вертолёт: белый, цвет даёт хозяин */
  heli() {
    const S = Paint.soft,
      W = '#ffffff',
      D = '#10181f',
      K = '#2a3138',
      b = new THREE.SphereGeometry(1, 18, 12),
      L = [
        [b, W, 0, 1.55, -0.3, 0, 0, 0, 1.05, 1.1, 2.3],
        [b, D, 0, 1.68, -1.1, 0, 0, 0, 0.98, 0.92, 1.72],
        [new THREE.CylinderGeometry(0.16, 0.42, 4.6, 10), W, 0, 1.95, 3.9, Math.PI / 2],
        [S(0.12, 1.5, 0.9, 0.05), W, 0, 2.5, 6.2, 0.3],
        [S(1.8, 0.08, 0.5, 0.03), W, 0, 2.0, 5.6],
        [S(0.05, 1.5, 0.14, 0.02), K, 0.16, 2.5, 6.3],
        [S(0.8, 0.5, 1.5, 0.15), W, 0, 2.6, 0.1],
        [new THREE.CylinderGeometry(0.08, 0.1, 0.6, 8), K, 0, 2.85, 0]
      ];
    for (const s of [-1, 1]) {
      L.push([new THREE.CylinderGeometry(0.05, 0.05, 3.6, 6), K, s * 0.95, 0.12, -0.2, Math.PI / 2]);
      for (const z of [-1.1, 0.8])
        L.push([new THREE.CylinderGeometry(0.035, 0.035, 0.8, 5), K, s * 0.8, 0.45, z, 0, 0, s * 0.35]);
    }
    return this.join(L);
  },
  rotor() {
    const g = new THREE.CircleGeometry(5, 26);
    g.rotateX(-Math.PI / 2);
    return this.join([
      [g, '#ffffff'],
      [new THREE.BoxGeometry(10, 0.04, 0.26), '#101418'],
      [new THREE.BoxGeometry(0.26, 0.04, 10), '#101418']
    ]);
  },
  /* фургон новостей с тарелкой */
  news() {
    const S = Paint.soft,
      W = '#f1f3f5',
      B = '#17406b',
      D = '#111920',
      K = '#23282d',
      L = [
        [S(2.1, 1.85, 4.0, 0.14), W, 0, 1.62, 1.0],
        [S(2.0, 0.9, 1.9, 0.2), W, 0, 1.08, -1.75],
        [S(1.9, 0.9, 1.5, 0.24), W, 0, 1.86, -1.15],
        [S(1.74, 0.68, 0.1, 0.04), D, 0, 1.9, -1.86, 0.42],
        [S(1.95, 0.52, 0.95, 0.06), D, 0, 1.95, -1.15],
        [S(2.14, 0.6, 2.9, 0.03), B, 0, 1.6, 1.3],
        [S(2.145, 0.16, 2.2, 0.02), '#ffb000', 0, 1.6, 1.3],
        [S(1.95, 0.4, 5.6, 0.05), K, 0, 0.58, 0.1],
        [new THREE.CylinderGeometry(0.07, 0.09, 0.9, 8), '#9aa3aa', 0, 2.95, 1.6],
        [new THREE.ConeGeometry(0.8, 0.4, 18, 1, true), '#e4e8eb', 0, 3.5, 1.4, -1.0],
        [new THREE.CylinderGeometry(0.03, 0.03, 0.7, 6), '#9aa3aa', 0, 3.7, 1.15, 0.57]
      ];
    for (const s of [-1, 1]) L.push([S(0.3, 0.18, 0.06, 0.03), '#fff6d8', s * 0.76, 1.08, -2.68]);
    this.wheels(L, 2.05, 0.72, [-1.75, 1.75], 0.26);
    return this.join(L);
  },
  camera() {
    const S = Paint.soft,
      K = '#1c2126';
    return this.join([
      [S(0.17, 0.2, 0.46, 0.03), K],
      [new THREE.CylinderGeometry(0.06, 0.075, 0.2, 12), '#2d343a', 0, 0, 0.32, Math.PI / 2],
      [new THREE.CylinderGeometry(0.055, 0.055, 0.01, 12), '#6f8aa0', 0, 0, 0.425, Math.PI / 2],
      [S(0.05, 0.08, 0.3, 0.015), K, 0, 0.14, 0],
      [S(0.03, 0.03, 0.03, 0.008), '#ff2a20', 0.06, 0.11, 0.2]
    ]);
  },
  mic() {
    return this.join([
      [new THREE.CylinderGeometry(0.014, 0.017, 0.2, 8), '#1c2126', 0, -0.1, 0],
      [new THREE.SphereGeometry(0.034, 10, 8), '#3a4249', 0, 0.02, 0],
      [Paint.soft(0.055, 0.055, 0.055, 0.012), '#17406b', 0, -0.05, 0]
    ]);
  },
  /* лак: небо отражается в кузове и стёклах */
  gloss() {
    return (
      this.gm ||
      (this.gm = Paint.mix(
        new THREE.MeshPhongMaterial({ vertexColors: true, specular: 0x4a5258, shininess: 60 }),
        'vec3 vv = normalize(vW - cameraPosition), rr = reflect(vv, wn); float ff = 0.05 + 0.5 * pow(clamp(1.0 - dot(-vv, wn), 0.001, 1.0), 4.0), gl = (1.0 - smoothstep(0.011, 0.016, dot(diffuseColor.rgb, vec3(0.333)))) * smoothstep(0.76, 0.84, vW.y); ff = mix(ff, max(ff, 0.34), gl); vec3 gr = vec3(0.10, 0.11, 0.10) * dot(uMid, vec3(0.7)), sk = air(vec3(rr.x, max(rr.y, 0.0), rr.z)); float cl = texture2D(tB, rr.xz / (max(rr.y, 0.0) + 0.25) * 0.35).a; sk = mix(sk, uPuff, smoothstep(0.50, 0.70, cl) * 0.6 * smoothstep(0.04, 0.3, rr.y)); totalEmissiveRadiance += mix(gr, sk, smoothstep(-0.10, 0.12, rr.y)) * ff; float s = uSnow * 0.35 * smoothstep(0.6, 0.95, wn.y); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.70, 0.77, 0.86), s);',
        { key: 'gloss', fh: Paint.air + 'uniform vec3 uPuff;\n', v: 'if (color.r < 0.0) vColor.xyz = -color.xyz;' }
      ))
    );
  }
};
