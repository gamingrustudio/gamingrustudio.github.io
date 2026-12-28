/* Board 121.5 — terminal.js: Terminal — здание аэропорта: крыша-волна на белых колоннах, стеклянные стены, галереи к самолётам,
   вышка диспетчера. Это главное место в игре, поэтому оно собрано отдельно и подробно */
'use strict';

const Terminal = {
  /* стекло от пола до крыши: отражает небо, ночью внутри горит свет */
  glass() {
    if (this.g) return this.g;
    const m = Paint.mix(
      new THREE.MeshLambertMaterial({ color: 0x16242c, side: THREE.DoubleSide }),
      `vec3 e = normalize(vW - cameraPosition), r = reflect(e, wn); r.y = abs(r.y) * 0.8 + 0.06; float D = length(vViewPosition), u = abs(wn.x) > 0.6 ? vW.z : vW.x, fr = pow(1.0 - abs(dot(e, wn)), 3.0);
      vec2 g = vec2(u / 3.0, vW.y / 3.4), f = abs(fract(g) - 0.5), w = fwidth(g); float bar = max(smoothstep(0.472 - w.x, 0.485, f.x), smoothstep(0.462 - w.y, 0.482, f.y)) * (1.0 - smoothstep(0.35, 0.9, max(w.x, w.y)));
      float q = fract(sin(dot(floor(g), vec2(12.98, 78.23))) * 4375.5); r = normalize(r + vec3(q - 0.5, 0.0, 0.5 - q) * 0.035);
      /* за стеклом видно второй этаж, потолок с лампами и дальнюю стену: луч взгляда продолжаем внутрь зала */
      vec3 dd = e / max(0.05, abs(dot(e, wn))) * 9.0, inn = vW + dd; float fl = inn.y / 6.2, lv = fract(fl), slab = smoothstep(0.90, 0.93, lv), lamps = smoothstep(0.30, 0.18, abs(fract((abs(wn.x) > 0.6 ? inn.z : inn.x) / 4.0) - 0.5)) * smoothstep(0.80, 0.84, lv) * (1.0 - slab);
      vec3 inside = mix(vec3(0.050, 0.052, 0.052), vec3(0.105, 0.100, 0.092), smoothstep(0.0, 0.8, lv)); inside = mix(inside, vec3(0.022, 0.026, 0.030), slab); float ppl = step(0.55, fract(sin(dot(floor(vec2((abs(wn.x) > 0.6 ? inn.z : inn.x) / 1.3, fl)), vec2(12.98, 78.23))) * 4375.5)) * smoothstep(0.34, 0.20, length(vec2(fract((abs(wn.x) > 0.6 ? inn.z : inn.x) / 1.3) - 0.5, max(0.0, lv * 6.2 - 1.1)))) * step(0.0, inn.y); inside = mix(inside, vec3(0.035, 0.045, 0.075), ppl * (1.0 - smoothstep(60.0, 260.0, D))); totalEmissiveRadiance += vec3(1.0, 0.86, 0.66) * lamps * (0.30 + 0.5 * uNight) * (1.0 - fr);
      diffuseColor.rgb = mix(inside, vec3(0.30, 0.32, 0.34), bar);
      totalEmissiveRadiance += city(normalize(r)) * (0.24 + 0.62 * fr) * (1.0 - bar * 0.8);
      totalEmissiveRadiance += vec3(1.0, 0.80, 0.54) * uNight * (0.26 + 0.26 * q) * (1.0 - bar) * mix(0.55, 1.15, fract(g.y)) * (1.0 - 0.55 * fr);`,
      { key: 'hallglass', dry: 1, fh: Paint.air + Paint.glass + 'uniform float uNight;\n' }
    );
    const old = m.onBeforeCompile;
    m.onBeforeCompile = (s, r) => {
      old.call(m, s, r);
      s.uniforms.uNight = Kit.light;
    };
    return (this.g = m);
  },
  /* белая крыша и колонны: гладкие, снизу ночью подсвечены */
  white() {
    if (this.w) return this.w;
    const m = Paint.snowy(
      new THREE.MeshLambertMaterial({ vertexColors: true }),
      0.8,
      'hallroof',
      0.3,
      0.75,
      `{ float D = length(vViewPosition), n = 1.0 - smoothstep(60.0, 420.0, D); vec2 g = vW.xz / vec2(3.6, 6.0), f = abs(fract(g) - 0.5); diffuseColor.rgb *= 1.0 - 0.14 * n * smoothstep(0.485, 0.497, max(f.x, f.y)) * step(0.5, abs(wn.y)); totalEmissiveRadiance += diffuseColor.rgb * vec3(1.0, 0.72, 0.42) * uNight * 0.38 * smoothstep(0.2, -0.7, wn.y); }`,
      'uniform float uNight;\n'
    );
    const old = m.onBeforeCompile;
    m.onBeforeCompile = (s, r) => {
      old.call(m, s, r);
      s.uniforms.uNight = Kit.light;
    };
    return (this.w = m);
  },
  /* изогнутая плита: y(x, z) — верх, k — толщина. Верх, низ и кромка вокруг */
  slab(P, C, y, x0, x1, nx, z0, z1, nz, k, col) {
    const c = new THREE.Color(col || '#f3f5f6'),
      d = new THREE.Color('#dfe4e8'),
      X = (i) => mix(x0, x1, i / nx),
      Z = (j) => mix(z0, z1, j / nz),
      put = (v, q) => {
        P.push(...v);
        C.push(q.r, q.g, q.b);
      },
      quad = (a, b, e, f, q) => [a, b, e, e, b, f].forEach((v) => put(v, q)),
      T = (i, j) => [X(i), y(X(i), Z(j)), Z(j)],
      B = (i, j) => {
        const v = T(i, j);
        v[1] -= k * (0.35 + 0.65 * Math.sqrt(Math.max(0, Math.sin((Math.PI * i) / nx))));
        return v;
      };
    for (let i = 0; i < nx; i++)
      for (let j = 0; j < nz; j++) {
        quad(T(i, j), T(i, j + 1), T(i + 1, j), T(i + 1, j + 1), c);
        quad(B(i, j), B(i + 1, j), B(i, j + 1), B(i + 1, j + 1), d);
      }
    for (let j = 0; j < nz; j++) {
      quad(T(0, j), B(0, j), T(0, j + 1), B(0, j + 1), c);
      quad(T(nx, j), T(nx, j + 1), B(nx, j), B(nx, j + 1), c);
    }
    for (let i = 0; i < nx; i++) {
      quad(T(i, 0), T(i + 1, 0), B(i, 0), B(i + 1, 0), c);
      quad(T(i, nz), B(i, nz), T(i + 1, nz), B(i + 1, nz), c);
    }
  },
  /* одинаковые точки склеиваем, чтобы свет по крыше тёк плавно */
  smooth(P, C) {
    const g = new THREE.BufferGeometry(),
      N = new Float32Array(P.length),
      M = new Map(),
      a = new THREE.Vector3(),
      b = new THREE.Vector3(),
      c = new THREE.Vector3(),
      F = [];
    for (let i = 0; i < P.length; i += 9) {
      a.set(P[i + 3] - P[i], P[i + 4] - P[i + 1], P[i + 5] - P[i + 2]);
      b.set(P[i + 6] - P[i], P[i + 7] - P[i + 1], P[i + 8] - P[i + 2]);
      c.crossVectors(a, b).normalize();
      F.push(c.clone());
      for (let v = 0; v < 3; v++) {
        const k = [0, 1, 2].map((q) => Math.round(P[i + v * 3 + q] * 20)).join();
        if (!M.has(k)) M.set(k, []);
        M.get(k).push(c.clone());
      }
    }
    for (let i = 0; i < P.length; i += 3) {
      const f = F[Math.floor(i / 9)],
        k = [0, 1, 2].map((q) => Math.round(P[i + q] * 20)).join();
      a.set(0, 0, 0);
      for (const n of M.get(k)) if (n.dot(f) > 0.75) a.add(n);
      a.normalize();
      N.set([a.x, a.y, a.z], i);
    }
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.setAttribute('normal', new THREE.BufferAttribute(N, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
    return g;
  },
  /* труба от точки до точки */
  bar(P, C, a, b, r, R, col) {
    const g = new THREE.CylinderGeometry(R || r, r, 1, 8, 1).toNonIndexed(),
      A = new THREE.Vector3(...a),
      B = new THREE.Vector3(...b),
      L = A.distanceTo(B),
      q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()),
      m = new THREE.Matrix4().compose(A.clone().add(B).multiplyScalar(0.5), q, new THREE.Vector3(1, L, 1)),
      p = g.attributes.position,
      v = new THREE.Vector3(),
      c = new THREE.Color(col || '#f3f5f6');
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i).applyMatrix4(m);
      P.push(v.x, v.y, v.z);
      C.push(c.r, c.g, c.b);
    }
  },
  /* стеклянная стена вокруг прямоугольника, верх идёт по форме крыши */
  wall(G, y, x0, x1, z0, z1, n) {
    const side = (ax, az, bx, bz, k) => {
      for (let i = 0; i < k; i++) {
        const X = (t) => mix(ax, bx, t / k),
          Z = (t) => mix(az, bz, t / k),
          p = [X(i), 0, Z(i)],
          q = [X(i + 1), 0, Z(i + 1)],
          P = [p[0], y(p[0], p[2]) - 0.6, p[2]],
          Q = [q[0], y(q[0], q[2]) - 0.6, q[2]];
        for (const v of [p, q, P, P, q, Q]) G.push(...v);
      }
    };
    side(x0, z0, x0, z1, n);
    side(x1, z1, x1, z0, n);
    side(x1, z0, x0, z0, 10);
    side(x0, z1, x1, z1, 10);
  },
  put(scene, P, C, G) {
    const a = new THREE.Mesh(this.smooth(P, C), this.white()),
      g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(G, 3));
    g.computeVertexNormals();
    const b = new THREE.Mesh(g, this.glass());
    for (const m of [a, b]) {
      m.renderOrder = 10;
      scene.add(m);
    }
    a.solo = b.solo = false;
    scene.add(Object.assign(Paint.cast(a, true), { frustumCulled: true }));
  },
  /* x — середина здания, zc — центр зала, W — половина длины всего здания */
  build(scene, x, zc, W, H) {
    const P = [],
      C = [],
      G = [],
      hall = 128,
      /* зал: крыша как крыло самолёта, у перрона выше и нависает */
      top = (a, z) => {
        const t = (a - (x - 56)) / 118,
          k = Math.cos(((z - zc) / hall) * 1.25);
        return H * (0.80 + 0.52 * Math.sin(Math.PI * Math.pow(clamp(t, 0, 1), 0.62)) * 0.62 + 0.10 * (1 - t)) + k * 5.5;
      },
      /* крылья здания: длинный плавный свод */
      low = (a) => 12.2 + 5.4 * Math.sin(Math.PI * clamp((a - (x - 38)) / 76, 0, 1));
    this.slab(P, C, top, x - 56, x + 62, 26, zc - hall, zc + hall, 22, 2.6);
    this.wall(G, top, x - 30, x + 31, zc - 116, zc + 116, 30);
    for (const s of [-1, 1]) {
      const a = zc + s * 117,
        b = zc + s * W,
        z0 = Math.min(a, b),
        z1 = Math.max(a, b);
      this.slab(P, C, low, x - 38, x + 38, 18, z0, z1, 12, 1.4);
      this.wall(G, low, x - 28.5, x + 28.5, z0, z1 - 0.01, 12);
      /* рёбра на своде */
      for (let z = z0 + 20; z < z1; z += 39)
        for (let i = 0; i < 12; i++) {
          const u = mix(x - 38, x + 38, i / 12),
            v = mix(x - 38, x + 38, (i + 1) / 12);
          this.bar(P, C, [u, low(u) + 0.25, z], [v, low(v) + 0.25, z], 0.42, 0.42, '#e4e9ec');
        }
      /* подпорки под свесом у перрона */
      for (let z = z0 + 20; z < z1; z += 39) this.bar(P, C, [x - 29, 5.5, z], [x - 36.5, 12, z], 0.22, 0.22);
    }
    /* колонны ветвятся вверх, как деревья */
    for (let z = zc - 105; z <= zc + 106; z += 30)
      for (const [a, k] of [
        [x - 43, 1],
        [x + 48, 1]
      ]) {
        const h = top(a, z) - 2.2,
          m = h * 0.52;
        this.bar(P, C, [a, 0, z], [a, m, z], 0.95, 0.75);
        for (const [dx, dz] of [
          [-7, -8],
          [7, -8],
          [-7, 8],
          [7, 8]
        ])
          this.bar(P, C, [a, m - 0.2, z], [a + dx * k, top(a + dx, z + dz) - 1.9, z + dz], 0.5, 0.3);
      }
    /* фонари верхнего света на крыше зала */
    for (let z = zc - 90; z <= zc + 91; z += 36) {
      const Y = (a) => top(a, z) + 0.35;
      for (let i = 0; i < 8; i++) {
        const u = x - 26 + i * 7,
          v = u + 7;
        G.push(u, Y(u), z - 3, u, Y(u), z + 3, v, Y(v), z - 3, v, Y(v), z - 3, u, Y(u), z + 3, v, Y(v), z + 3);
      }
    }
    this.put(scene, P, C, G);
    /* твёрдое: самолёт не пролетит насквозь */
    Kit.block(x, zc, 62, 236, H + 4);
    Kit.block(x, zc, 118, 256, H + 9, H * 0.8);
    for (const s of [-1, 1]) Kit.block(x, zc + s * (117 + (W - 117) / 2), 58, W - 117, 15);
  },
  /* вышка: ножка расширяется кверху, стеклянная кабина наклонена наружу, чтобы не бликовала */
  tower(scene, x, z, h) {
    const P = [],
      C = [],
      G = [],
      ring = (L, col) => {
        const g = new THREE.LatheGeometry(
            L.map(([r, y]) => new THREE.Vector2(r, y)),
            20
          ).toNonIndexed(),
          p = g.attributes.position,
          c = new THREE.Color(col);
        for (let i = 0; i < p.count; i++) {
          P.push(p.getX(i) + x, p.getY(i), p.getZ(i) + z);
          C.push(c.r, c.g, c.b);
        }
      };
    ring([[7.5, 0], [5.6, 6], [4.4, h * 0.35], [4.2, h * 0.65], [5.4, h * 0.8], [9.6, h * 0.9], [10.4, h * 0.92], [10.4, h * 0.95], [8.6, h * 0.955]], '#eef1f3');
    ring([[4.55, h * 0.3], [4.62, h * 0.3], [4.4, h * 0.42], [4.3, h * 0.42]], '#1f5fa8');
    const r0 = 8.3,
      r1 = 10.2,
      a = h * 0.955,
      b = h * 0.955 + 6.4;
    for (let i = 0; i < 16; i++) {
      const p = (k) => [Math.cos((k / 16) * 6.2832), Math.sin((k / 16) * 6.2832)],
        [c0, s0] = p(i),
        [c1, s1] = p(i + 1),
        A = [x + c0 * r0, a, z + s0 * r0],
        B = [x + c1 * r0, a, z + s1 * r0],
        E = [x + c0 * r1, b, z + s0 * r1],
        F = [x + c1 * r1, b, z + s1 * r1];
      for (const v of [A, E, B, B, E, F]) G.push(...v);
      this.bar(P, C, A, E, 0.13, 0.13, '#c9d0d6');
    }
    ring([[10.4, b - 0.1], [11.6, b + 0.3], [11.4, b + 1.1], [4, b + 2.2], [0.1, b + 2.3]], '#ffffff');
    ring([[1.6, b + 2], [1.4, b + 5], [0.1, b + 5.1]], '#d3231c');
    this.bar(P, C, [x, b + 5, z], [x, b + 15, z], 0.28, 0.08, '#d3231c');
    this.bar(P, C, [x + 3, b + 2, z + 2], [x + 3, b + 8, z + 2], 0.12, 0.06, '#e4e9ec');
    this.put(scene, P, C, G);
    Kit.block(x, z, 11, 11, h);
    Kit.block(x, z, 22, 22, b + 12, h * 0.86);
  },
  /* галерея к самолёту: круглая башенка у здания, два вложенных тоннеля, кабина с гармошкой и опора на колёсах */
  bridge() {
    const B = new THREE.BoxGeometry(1, 1, 1),
      Y = new THREE.CylinderGeometry(1, 1, 1, 14),
      L = [
        [Y, '#eef1f3', 0, 6.4, 0, 3.0, 4.6, 3.0],
        [Y, '#1f5fa8', 0, 8.9, 0, 3.15, 0.5, 3.15],
        [Y, '#8b949b', 0, 2.1, 0, 0.8, 4.2, 0.8],
        [B, '#eef1f3', -9, 6.3, 0, 14, 3.3, 3.5],
        [B, '#dfe4e8', -18.5, 6.0, 0, 9, 2.9, 3.0],
        [B, '#1f5fa8', -9, 8.05, 0, 14.1, 0.3, 3.7],
        [B, '#eef1f3', -24.4, 5.8, 0.2, 4.4, 3.5, 4.0],
        [B, '#2a333b', -26.9, 5.7, 0.2, 0.8, 3.1, 3.6],
        [B, '#3a444d', -27.5, 5.7, 0.2, 0.6, 2.9, 3.3],
        [B, '#7b858d', -19.5, 2.6, 0, 0.7, 4.2, 0.7],
        [B, '#7b858d', -19.5, 1.0, 0, 1.0, 0.5, 4.4]
      ];
    for (const s of [-1, 1]) {
      L.push([Y, '#1b1f23', -19.5, 0.6, s * 1.8, 0.6, 0.45, 0.6, Math.PI / 2]);
      L.push([B, '#21303a', -9, 6.7, s * 1.78, 12.6, 1.2, 0.06]);
      L.push([B, '#21303a', -18.5, 6.4, s * 1.53, 8.2, 1.0, 0.06]);
      for (let i = 0; i < 7; i++) L.push([B, '#c9d0d6', -15 + i * 2, 6.3, s * 1.8, 0.14, 3.3, 0.12]);
    }
    /* лестница для техников */
    for (let i = 0; i < 9; i++) L.push([B, '#8b949b', -23.4 + i * 0.32, 4.0 - i * 0.42, 2.9, 0.34, 0.08, 1.1]);
    L.push([B, '#e2b21f', -22.1, 3.2, 3.45, 3.4, 0.06, 0.06, 0, 0, -0.92]);
    return Kit.merge(L);
  }
};
