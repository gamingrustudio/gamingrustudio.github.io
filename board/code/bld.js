/* Board 121.5 — bld.js: Bld — дома и важные здания из готовых моделей. Вдали стоит простая коробка того же размера,
   вблизи поверх неё появляется подробная модель: окна, балконы, крыши. Так большой город не тормозит */
'use strict';

const Bld = {
  L: {},
  G: null,
  tone: ['#e9e4d8', '#e3cfa2', '#d8a184', '#c9d2bf', '#b9c6d0', '#d7b9a0', '#cfc6da', '#efe9dc'],
  clear() {
    for (const k in BLD) this.L[k] = [];
    this.list = [];
  },
  /* вид, место, поворот (четверть оборота), краска стен */
  add(k, x, z, q, tint, s, rot) {
    const d = BLD[k];
    s = s || 1;
    q = (((q || 0) % 4) + 4) % 4;
    /* rot — поворот вместе с улицей */
    const spin = (q * Math.PI) / 2 + (rot || 0),
      c = Math.cos(spin),
      n = Math.sin(spin),
      at = (a, b) => [x + (a * c + b * n) * s, z + (-a * n + b * c) * s],
      C = tint || '#e9e4d8',
      col = d.k.find((v) => v[3] === 1),
      t = new THREE.Color(C),
      far =
        '#' +
        (col
          ? new THREE.Color(col[0] * t.r, col[1] * t.g, col[2] * t.b)
          : new THREE.Color(0.1, 0.12, 0.14)
        ).getHexString();
    this.L[k].push([x, z, spin, t.r, t.g, t.b, s]);
    for (const [a, y, b, w, h, l] of d.b) {
      const [X, Z] = at(a, b);
      Kit.box(
        X,
        y * s,
        Z,
        w * s,
        h * s,
        l * s,
        k === 't2' || k === 't6' ? '#262a2e' : far,
        k === 't4'
          ? 2
          : k === 'church' || k === 'bank' || k === 'museum' || k === 'mall' || k === 'fabr'
            ? 9
            : 0,
        spin
      );
    }
    /* у трёх моделей «крыша» записана от самой земли: это ошибка модели, такую не рисуем */
    if (d.r[0] !== undefined && d.r[1] > 1) {
      const [a, y, b, w, h, l] = d.r,
        [X, Z] = at(a, b),
        long = l >= w;
      Kit.roof(
        X,
        y * s,
        Z,
        (long ? w : l) * s,
        h * s,
        (long ? l : w) * s,
        '#8a4630',
        (long ? 0 : Math.PI / 2) + spin
      );
    }
  },
  /* двухэтажный дом с крышей, пристройкой, крыльцом и трубой. q — куда смотрит дверь: 0 к -z, 2 к +z, 1 к +x, 3 к -x */
  villa(x, z, q, R, pick) {
    const K = Kit,
      c = Math.cos((q * Math.PI) / 2),
      n = Math.sin((q * Math.PI) / 2),
      o = q % 2,
      put = (a, y, b, w, h, l, col, st, sm) =>
        K.box(x + a * c + b * n, y, z + (a * n - b * c) * 1, o ? l : w, h, o ? w : l, col, st, 0, sm),
      W = 12.5 + R() * 3,
      D = 9.5 + R() * 2,
      H = 6.4 + R() * 0.8,
      wall = pick([
        '#f1e9d8',
        '#e8d3a8',
        '#d9a183',
        '#cfd9c4',
        '#c4d2dc',
        '#e2c4ab',
        '#f5f3ee',
        '#d8c3a0',
        '#b9c7b0'
      ]),
      tile = pick(['#a34e33', '#8c4530', '#b0603f', '#5b4a44', '#54616b', '#7a3a2c', '#3f6a5a']),
      s = R() < 0.5 ? 1 : -1;
    put(0, 0, 0, W, H, D, wall, 0);
    K.roof(x, H, z, (o ? W : D) * 0 + D + 1.4, 3.6 + R() * 1.4, W + 1.2, tile, o ? 0 : Math.PI / 2);
    if (R() < 0.7) {
      const w = 5.5,
        h = 3.1;
      put(s * (W / 2 + w / 2 - 0.2), 0, -0.6, w, h, D * 0.75, wall, 9);
      put(s * (W / 2 + w / 2 - 0.2), h, -0.6, w + 0.5, 0.3, D * 0.75 + 0.5, tile, 9, 1);
      put(s * (W / 2 + w / 2 - 0.2), 0, D * 0.375 - 0.55, 3.6, 2.4, 0.2, '#7d868c', 9, 1);
    }
    put(-s * W * 0.2, 0, D / 2 + 0.04, 1.2, 2.2, 0.16, '#5a3d2a', 9, 1);
    put(-s * W * 0.2, 2.7, D / 2 + 0.8, 3, 0.18, 1.7, tile, 9, 1);
    for (const k of [-1, 1]) put(-s * W * 0.2 + k * 1.35, 0, D / 2 + 1.5, 0.18, 2.7, 0.18, '#f4f2ec', 9, 1);
    put(s * W * 0.26, H, -D * 0.18, 0.9, 3.6, 0.9, '#9a5a44', 9, 1);
    if (R() < 0.4) put(s * W * 0.22, 3.2, D / 2 + 0.55, 4, 0.9, 1.1, '#f4f2ec', 9, 1);
  },
  /* дома окраины: половина готовых моделей на два этажа, половина своих */
  cottage(x, z, q, R, pick) {
    const r = R();
    if (r < 0.2) this.add('h2', x, z, q, pick(this.tone), 1.42);
    else if (r < 0.36) this.add('h6', x, z, q, pick(this.tone), 1.3);
    else if (r < 0.44) this.add('h8', x, z, q, pick(this.tone), 1);
    else this.villa(x, z, q, R, pick);
  },
  /* стены со штукатуркой, черепица рядами, стёкла отражают небо, ночью горят */
  mat() {
    if (this.m) return this.m;
    const m = Paint.mix(
      new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }),
      `int k = int(vK + 0.5); float D = length(vViewPosition), near = 1.0 - smoothstep(120.0, 520.0, D); vec3 b = abs(wn); vec2 g = b.y > 0.6 ? vW.xz : b.x > b.z ? vW.zy : vW.xy; vec4 a = texture2D(tA, g / 5.3), d = texture2D(tB, g / 23.0); vec3 c = diffuseColor.rgb;
      if (k == 2) { vec3 e = normalize(vW - cameraPosition), r = reflect(e, wn); float F = 0.10 + 0.75 * pow(1.0 - abs(dot(e, wn)), 3.0), q = fract(sin(dot(floor(vW.xz / 2.6 + floor(vW.y / 3.0) * 7.0), vec2(12.98, 78.23))) * 4375.5); if (vJ > -0.5 && b.y < 0.7) { vec4 P = pane(vJ); c = mix(c, P.rgb, 0.75); F = max(P.a * 0.8, F * step(0.01, P.a)); } c *= 1.0 - F; totalEmissiveRadiance += city(normalize(r)) * F * (b.y > 0.7 ? 0.3 : 0.85); if (uNight > 0.0 && b.y < 0.7) { vec2 w0 = vec2(b.x > b.z ? vW.z : vW.x, vW.y) / vec2(2.6, 3.0), u = fract(w0), i = floor(w0); vec3 h = fract(sin(vec3(dot(i, vec2(12.98, 78.23)), dot(i, vec2(39.34, 11.13)), dot(i, vec2(73.15, 52.23)))) * 4375.5); float m = smoothstep(0.02, 0.07, u.x) * smoothstep(0.98, 0.93, u.x) * smoothstep(0.03, 0.09, u.y);
          vec3 l = vW.y < 4.6 ? shop(h.y, u) * step(0.2, h.x) : vJ > -0.5 ? desk(h.y, u) * step(0.58, mix(fract(sin(dot(vec2(floor(i.x / 4.0), i.y), vec2(12.98, 78.23))) * 4375.5), h.x, 0.25)) : room(h.y, h.z, h.x, u) * step(0.58, h.x); totalEmissiveRadiance += l * m * uNight; } }
      else if (k == 3) { float u = (b.x > b.z ? vW.z : vW.x), v = vW.y * 2.6, row = floor(v), f = fract(v), s = abs(fract(u * 1.7 + row * 0.5) - 0.5); c *= mix(1.0, (0.70 + 0.42 * f) * (0.86 + 0.28 * smoothstep(0.46, 0.30, s)), near * (1.0 - step(0.985, b.y))) * (0.84 + 0.34 * a.r); }
      else { float foot = smoothstep(0.0, 2.2, vW.y); c *= (0.86 + 0.16 * a.g + 0.20 * (d.a - 0.5)) * mix(0.80, 1.0, foot) * (1.0 - 0.10 * smoothstep(0.45, 0.75, a.r) * near); }
      diffuseColor.rgb = c; float s = uSnow * 0.95 * smoothstep(0.25, 0.7, wn.y); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.70, 0.77, 0.86), s);`,
      {
        key: 'bld',
        vh: 'attribute float aK; attribute vec3 aT; varying float vK; varying float vJ;\n',
        v: '\n vK = aK; vJ = -1.0; vec3 aC = aT;\n #ifdef USE_INSTANCING\n if (aT.x > 1.5) { aC.x -= 2.0; vJ = floor(fract(sin(dot(instanceMatrix[3].xz, vec2(12.98, 78.23))) * 4375.5) * 9.999); }\n #endif\n if (aK > 0.5 && aK < 1.5) vColor.rgb *= aC;',
        fh: Paint.air + Paint.glass + Paint.room + 'uniform float uNight; varying float vK; varying float vJ;\n'
      }
    );
    const old = m.onBeforeCompile;
    m.onBeforeCompile = (s, r) => {
      old.call(m, s, r);
      s.uniforms.uNight = Kit.light;
    };
    return (this.m = m);
  },
  geo(d) {
    const p = new Int16Array(PeopleBox.bytes(d.p)),
      c = new Uint8Array(PeopleBox.bytes(d.c)),
      n = c.length,
      P = new Float32Array(n * 3),
      C = new Float32Array(n * 3),
      K = new Float32Array(n);
    for (let i = 0; i < n * 3; i++) P[i] = p[i] / 50;
    for (let i = 0; i < n; i++) {
      const q = d.k[c[i]];
      C[i * 3] = q[0];
      C[i * 3 + 1] = q[1];
      C[i * 3 + 2] = q[2];
      K[i] = q[3];
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(P, 3));
    g.setAttribute('color', new THREE.BufferAttribute(C, 3));
    g.setAttribute('aK', new THREE.BufferAttribute(K, 1));
    g.setIndex(new THREE.BufferAttribute(new Uint16Array(PeopleBox.bytes(d.i)), 1));
    g.computeVertexNormals();
    return g;
  },
  build(scene) {
    this.sets = [];
    for (const k in BLD) {
      const L = this.L[k];
      if (!L.length) continue;
      const cap = Math.min(L.length, /^[hsbt]\d/.test(k) ? 46 : 8),
        g = this.geo(BLD[k]),
        T = new THREE.InstancedBufferAttribute(new Float32Array(cap * 3).fill(1), 3),
        m = new THREE.InstancedMesh(g, this.mat(), cap);
      T.setUsage(THREE.DynamicDrawUsage);
      g.setAttribute('aT', T);
      m.count = 0;
      m.frustumCulled = false;
      m.renderOrder = 10;
      scene.add(m);
      this.sets.push({
        m,
        T,
        L,
        cap,
        glass: /^t\d/.test(k),
        big: cap === 8 && !/^[hsbt]\d/.test(k) ? 2.4 : k[0] === 't' ? 1.9 : k[0] === 'b' ? 1.35 : 1
      });
    }
    this.left = 0;
    this.at = null;
  },
  /* три раза в секунду выбираем ближайшие дома */
  step(dt, p) {
    if ((this.left -= dt) > 0) return;
    this.left = 0.3;
    if (this.at && Math.hypot(p.x - this.at[0], p.z - this.at[1]) < 10 && Math.abs(p.y - this.at[2]) < 30)
      return;
    this.at = [p.x, p.z, p.y];
    /* подробные стены нужны с земли и из такси. Чем выше самолёт, тем их меньше, а с двухсот метров дома простые: окна рисует краска */
    const E = 1 + Kit.eco * 0.55,
      low = clamp((200 - p.y) / 150, 0, 1),
      H = p.head * RAD,
      fx = Math.sin(H) * 120,
      fz = -Math.cos(H) * 120,
      x = p.x + fx,
      z = p.z + fz;
    for (const q of this.sets) {
      const D = Math.sqrt(Math.max(0, ((640 * q.big * low) / E) ** 2 - p.y * p.y)),
        N = [];
      if (D > 0)
        for (const w of q.L) {
          const d = Math.hypot(w[0] - x, w[1] - z);
          if (d < D) N.push([d, w]);
        }
      if (N.length > q.cap) N.sort((a, b) => a[0] - b[0]);
      const n = (q.m.count = Math.min(q.cap, N.length)),
        M = q.m.instanceMatrix.array,
        T = q.T.array;
      q.m.visible = n > 0;
      for (let i = 0; i < n; i++) {
        const [X, Z, r, a, b, c, s] = N[i][1],
          o = i * 16,
          C = Math.cos(r) * s,
          S = Math.sin(r) * s;
        M[o] = C;
        M[o + 1] = 0;
        M[o + 2] = -S;
        M[o + 3] = 0;
        M[o + 4] = 0;
        M[o + 5] = s;
        M[o + 6] = 0;
        M[o + 8] = S;
        M[o + 9] = 0;
        M[o + 10] = C;
        M[o + 12] = X;
        M[o + 13] = 0;
        M[o + 14] = Z;
        M[o + 15] = 1;
        T[i * 3] = a + (q.glass ? 2 : 0);
        T[i * 3 + 1] = b;
        T[i * 3 + 2] = c;
      }
      if (n) {
        q.m.instanceMatrix.needsUpdate = true;
        q.T.needsUpdate = true;
      }
    }
  }
};
Bld.clear();
