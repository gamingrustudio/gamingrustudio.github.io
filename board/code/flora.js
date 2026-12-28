/* Board 121.5 — flora.js: Flora — деревья с настоящей листвой, трава, цветы и камни. Листья и хвою рисуем сами при запуске на одной картинке 512 на 512.
   Grass — трава вокруг игрока: растёт только на лугах и газонах, качается на ветру */
'use strict';

const Flora = {
  /* картинка из четырёх частей: крупные листья, мелкие листья, еловая лапа, травинки */
  tex() {
    if (this.t) return this.t;
    const N = 512,
      H = 256,
      cv = document.createElement('canvas');
    cv.width = cv.height = N;
    const x = cv.getContext('2d', { willReadFrequently: true });
    let sd = 9;
    const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647,
      g = (v, a) => `rgba(${v},${v},${v},${a === undefined ? 1 : a})`;
    const leaf = (a, b, l, w, r, v) => {
      x.save();
      x.translate(a, b);
      x.rotate(r);
      x.fillStyle = g(v);
      x.beginPath();
      x.moveTo(0, 0);
      x.quadraticCurveTo(w, l * 0.45, 0, l);
      x.quadraticCurveTo(-w, l * 0.45, 0, 0);
      x.fill();
      x.strokeStyle = g(Math.min(255, v + 34));
      x.lineWidth = 1;
      x.beginPath();
      x.moveTo(0, 2);
      x.lineTo(0, l * 0.9);
      x.stroke();
      x.restore();
    };
    const clump = (ox, oy, n, l, w) => {
      x.save();
      x.beginPath();
      x.rect(ox, oy, H, H);
      x.clip();
      x.strokeStyle = g(80);
      for (let i = 0; i < 9; i++) {
        const a = R() * 6.28,
          d = 60 + R() * 44;
        x.lineWidth = 2.4;
        x.beginPath();
        x.moveTo(ox + 128, oy + 128);
        x.lineTo(ox + 128 + Math.cos(a) * d, oy + 128 + Math.sin(a) * d);
        x.stroke();
      }
      for (let i = 0; i < n; i++) {
        const a = R() * 6.28,
          d = Math.sqrt(R()) * 100,
          k = i / n;
        leaf(
          ox + 128 + Math.cos(a) * d,
          oy + 128 + Math.sin(a) * d,
          l * (0.7 + R() * 0.6),
          w * (0.7 + R() * 0.6),
          a + (R() - 0.5) * 2.4 - 1.57,
          Math.round(96 + 110 * k + R() * 46)
        );
      }
      x.restore();
    };
    clump(0, 0, 210, 34, 15);
    clump(H, 0, 300, 20, 10);
    /* еловая лапа: ветка снизу вверх, от неё веточки с иголками */
    {
      const cx = 128,
        y0 = H + 252,
        y1 = H + 8;
      const needle = (a, b, r, l, v) => {
        x.strokeStyle = g(v);
        x.lineWidth = 1.7;
        x.beginPath();
        x.moveTo(a, b);
        x.lineTo(a + Math.sin(r) * l, b - Math.cos(r) * l);
        x.stroke();
      };
      for (let i = 0; i <= 26; i++) {
        const k = i / 26,
          y = mix(y0, y1, k),
          len = (1 - k * 0.92) * 104 * (0.85 + R() * 0.25);
        for (const s of [-1, 1]) {
          const a = s * (1.05 - k * 0.3),
            n = Math.ceil(len / 3.4);
          for (let j = 0; j < n; j++) {
            const d = (j / n) * len,
              X = cx + Math.sin(a) * d,
              Y = y - Math.cos(a) * d;
            for (const t of [-0.75, 0.75])
              needle(X, Y, a + t, 11 + R() * 5, Math.round(100 + 95 * (j / n) + R() * 50));
          }
          x.strokeStyle = g(84);
          x.lineWidth = 2;
          x.beginPath();
          x.moveTo(cx, y);
          x.lineTo(cx + Math.sin(a) * len, y - Math.cos(a) * len);
          x.stroke();
        }
      }
      x.strokeStyle = g(74);
      x.lineWidth = 4;
      x.beginPath();
      x.moveTo(cx, y0);
      x.lineTo(cx, y1 + 8);
      x.stroke();
    }
    /* травинки */
    for (let i = 0; i < 74; i++) {
      const a = H + 14 + R() * 228,
        l = 90 + R() * 148,
        b = (R() - 0.5) * 70,
        w = 3 + R() * 3.4,
        v = Math.round(110 + R() * 130);
      x.fillStyle = g(v);
      x.beginPath();
      x.moveTo(a - w, N);
      x.quadraticCurveTo(a - w * 0.6 + b * 0.25, N - l * 0.6, a + b, N - l);
      x.quadraticCurveTo(a + w * 0.8 + b * 0.25, N - l * 0.6, a + w, N);
      x.fill();
    }
    /* прозрачное красим в серый, иначе у листьев появится тёмный край */
    const D = x.getImageData(0, 0, N, N),
      d = D.data;
    for (let i = 0; i < d.length; i += 4)
      if (d[i + 3] < 200) {
        d[i] = d[i + 1] = d[i + 2] = 130;
      }
    const t = (this.t = new THREE.DataTexture(new Uint8Array(d.buffer), N, N));
    t.flipY = false;
    t.magFilter = THREE.LinearFilter;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.generateMipmaps = true;
    t.anisotropy = 2;
    t.needsUpdate = true;
    return t;
  },
  /* сборка: ствол обычный, листва карточками. Нормали листвы смотрят от середины кроны, поэтому крона мягкая */
  make() {
    const P = [],
      N = [],
      C = [],
      U = [],
      I = [],
      v = new THREE.Vector3(),
      c = new THREE.Color(),
      o = new THREE.Object3D();
    o.rotation.order = 'YXZ';
    return {
      solid(g, col, x, y, z, rx, ry, rz) {
        const b = P.length / 3,
          p = g.attributes.position,
          n = g.attributes.normal;
        o.position.set(x, y, z);
        o.rotation.set(rx || 0, ry || 0, rz || 0);
        o.scale.set(1, 1, 1);
        o.updateMatrix();
        c.set(col);
        for (let i = 0; i < p.count; i++) {
          v.fromBufferAttribute(p, i).applyMatrix4(o.matrix);
          P.push(v.x, v.y, v.z);
          v.fromBufferAttribute(n, i).applyEuler(o.rotation);
          N.push(v.x, v.y, v.z);
          C.push(c.r, c.g, c.b);
          U.push(-1, -1);
        }
        for (const i of g.index.array) I.push(i + b);
      },
      /* карточка: середина или основание, размер, поворот, часть картинки, краска снизу и сверху, центр кроны */
      card(x, y, z, w, h, rx, ry, rz, q, a, b, cen, foot) {
        const n0 = P.length / 3;
        o.position.set(x, y, z);
        o.rotation.set(rx, ry, rz);
        o.scale.set(1, 1, 1);
        o.updateMatrix();
        for (const [s, t] of [
          [0, 0],
          [1, 0],
          [1, 1],
          [0, 1]
        ]) {
          v.set((s - 0.5) * w, (foot ? t : t - 0.5) * h, 0).applyMatrix4(o.matrix);
          P.push(v.x, v.y, v.z);
          const k = foot ? t : clamp(((v.y - cen[1]) / cen[3]) * 0.5 + 0.5, 0, 1);
          C.push(mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k));
          v.set(v.x - cen[0], (v.y - cen[1]) * 0.8 + cen[3] * 0.45, v.z - cen[2]).normalize();
          N.push(v.x, v.y, v.z);
          const u0 = (q % 2) * 0.5,
            v0 = Math.floor(q / 2) * 0.5;
          U.push(u0 + 0.004 + s * 0.492, v0 + 0.004 + (1 - t) * 0.492);
        }
        I.push(n0, n0 + 1, n0 + 2, n0, n0 + 2, n0 + 3);
      },
      done() {
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
        g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
        g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
        g.setAttribute('aU', new THREE.Float32BufferAttribute(U, 2));
        g.setIndex(I);
        return g;
      }
    };
  },
  oak(seed, h, wide, tint, white, q, n) {
    const R = Forge.rnd(seed),
      M = this.make(),
      bark = white ? '#d6d3c9' : '#5b4633',
      cy = h * 0.66,
      r = h * 0.3 * (0.75 + wide * 0.3),
      D = [tint[0] * 0.4, tint[1] * 0.42, tint[2] * 0.4],
      L = [tint[0] * 1.0, tint[1] * 1.02, tint[2] * 0.9],
      cen = [0, cy, 0, h * 0.34];
    M.solid(new THREE.CylinderGeometry(h * 0.013, h * 0.03, h * 0.62, 7, 1, true), bark, 0, h * 0.31, 0);
    for (let i = 0; i < 5; i++) {
      const a = i * 1.26 + R(),
        t = 0.6 + R() * 0.3;
      M.solid(
        new THREE.CylinderGeometry(h * 0.004, h * 0.011, h * 0.34, 5, 1, true),
        bark,
        Math.cos(a) * h * 0.09,
        h * (0.46 + i * 0.035),
        Math.sin(a) * h * 0.09,
        Math.sin(a) * t,
        0,
        -Math.cos(a) * t
      );
    }
    const K = n || 34;
    for (let i = 0; i < K; i++) {
      const u = 1 - (2 * (i + 0.5)) / K,
        a = i * 2.39996 + R() * 0.5,
        s = Math.sqrt(1 - u * u),
        d = 0.62 + 0.3 * R(),
        x = Math.cos(a) * s * r * d * (0.9 + wide * 0.2),
        y = cy + u * h * 0.27 * d + 0.02 * h,
        z = Math.sin(a) * s * r * d * (0.9 + wide * 0.2),
        w = h * (0.27 + R() * 0.09);
      M.card(
        x,
        y,
        z,
        w,
        w,
        (R() - 0.5) * 1.5 - u * 0.7,
        a + (R() - 0.5) * 1.4 + 1.57,
        R() * 6.28,
        q || 0,
        D,
        L,
        cen
      );
    }
    return M.done();
  },
  fir(seed, h, slim) {
    const R = Forge.rnd(seed),
      M = this.make(),
      D = [0.03, 0.066, 0.034],
      L = [0.115, 0.205, 0.085];
    M.solid(
      new THREE.CylinderGeometry(h * 0.004, h * 0.019, h * 0.96, 6, 1, true),
      '#4d3a2a',
      0,
      h * 0.48,
      0
    );
    const T = 10;
    for (let i = 0; i < T; i++) {
      const k = i / (T - 1),
        y = h * (0.12 + 0.8 * k),
        l = h * (slim || 0.235) * (1 - k * 0.84) * 1.28,
        m = i < 5 ? 6 : 5;
      for (let j = 0; j < m; j++) {
        const a = (j / m) * 6.283 + i * 0.7 + R() * 0.3;
        M.card(
          Math.sin(a) * h * 0.004,
          y,
          Math.cos(a) * h * 0.004,
          l * 0.95,
          l,
          1.98 - k * 0.55 + R() * 0.12,
          a,
          0,
          2,
          [D[0] * (0.8 + k * 0.5), D[1] * (0.8 + k * 0.5), D[2] * (0.8 + k * 0.5)],
          [L[0] * (0.8 + k * 0.3), L[1] * (0.8 + k * 0.3), L[2] * (0.8 + k * 0.3)],
          [0, y - h * 0.16, 0, h * 0.2],
          1
        );
      }
    }
    for (let j = 0; j < 3; j++)
      M.card(0, h * 0.84, 0, h * 0.075, h * 0.17, 0, j * 1.05, 0, 2, D, L, [0, h * 0.8, 0, h * 0.1], 1);
    return M.done();
  },
  bush(seed, h) {
    const R = Forge.rnd(seed),
      M = this.make();
    for (let i = 0; i < 13; i++) {
      const a = i * 2.4,
        d = i ? h * 0.42 * Math.sqrt(R()) : 0,
        w = h * (0.75 + R() * 0.3);
      M.card(
        Math.cos(a) * d,
        h * (0.38 + R() * 0.24),
        Math.sin(a) * d,
        w,
        w,
        (R() - 0.5) * 1.2,
        a,
        R() * 6,
        1,
        [0.045, 0.085, 0.028],
        [0.17, 0.28, 0.085],
        [0, h * 0.35, 0, h * 0.6]
      );
    }
    return M.done();
  },
  trees() {
    return [
      this.fir(11, 15),
      this.fir(29, 18, 0.2),
      this.fir(47, 13, 0.26),
      this.oak(5, 10, 1, [0.15, 0.255, 0.07]),
      this.oak(17, 11, 1.1, [0.115, 0.215, 0.06]),
      this.oak(31, 9, 0.95, [0.185, 0.275, 0.08]),
      this.oak(53, 11, 0.55, [0.205, 0.3, 0.095], 1, 1, 30),
      this.bush(71, 1.7)
    ];
  },
  /* лист просвечивает на солнце и чуть качается. Кора берёт рисунок дерева из общей картинки */
  mat() {
    if (this.m) return this.m;
    const T = { value: this.tex() },
      m = Paint.mix(
        new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }),
        `float D = length(vViewPosition); if (vF.x < -0.5) { vec4 a = texture2D(tA, vec2(vW.x + vW.z, vW.y) / 1.7); diffuseColor.rgb *= 0.55 + 0.9 * a.b; } else { vec4 q = texture2D(tF, vF); if (q.a < 0.42 - 0.20 * smoothstep(30.0, 240.0, D)) discard; vec3 e = normalize(vW - cameraPosition); float back = pow(max(dot(e, uSun), 0.0), 3.0); diffuseColor.rgb *= 0.22 + 1.16 * q.r; diffuseColor.rgb = fall(diffuseColor.rgb, 0.5 + 0.5 * sin(floor(vW.x / 9.0) * 1.7 + floor(vW.z / 9.0) * 2.9)); diffuseColor.rgb += diffuseColor.rgb * back * q.r * vec3(1.0, 1.1, 0.4); float s = uSnow * 0.9 * smoothstep(0.05, 0.6, vN.y + (q.r - 0.5) * 0.7); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.70, 0.77, 0.86), s); normal = normalize((viewMatrix * vec4(vN, 0.0)).xyz); }`,
        {
          key: 'flora',
          vh: 'attribute vec2 aU; varying vec2 vF; varying vec3 vN; uniform float uT;\n',
          v: '\n vF = aU; { vec4 nn = vec4(objectNormal, 0.0);\n #ifdef USE_INSTANCING\n nn = instanceMatrix * nn;\n #endif\n vN = normalize((modelMatrix * nn).xyz); } if (aU.x > -0.5) { float w = sin(uT * 1.7 + vW.x * 0.31 + vW.z * 0.27) * 0.06 + sin(uT * 4.1 + vW.x * 1.9 + position.y) * 0.025; mvPosition.x += w; gl_Position = projectionMatrix * mvPosition; }',
          fh: 'uniform sampler2D tF; uniform vec3 uSun; varying vec2 vF; varying vec3 vN;\n'
        }
      ),
      old = m.onBeforeCompile;
    m.onBeforeCompile = (s, r) => {
      old.call(m, s, r);
      s.uniforms.tF = T;
    };
    return (this.m = m);
  },
  /* камень: помятый шар с плоскими сколами */
  stone(seed) {
    const R = Forge.rnd(seed),
      g = new THREE.IcosahedronGeometry(1, 2),
      p = g.attributes.position,
      cut = Array.from({ length: 7 }, () => {
        const a = R() * 6.28,
          u = R() * 1.6 - 0.6,
          s = Math.sqrt(Math.max(0, 1 - u * u));
        return [Math.cos(a) * s, u, Math.sin(a) * s, 0.58 + R() * 0.26];
      }),
      v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      for (const c of cut) {
        const d = v.x * c[0] + v.y * c[1] + v.z * c[2];
        if (d > c[3]) {
          v.x -= c[0] * (d - c[3]);
          v.y -= c[1] * (d - c[3]);
          v.z -= c[2] * (d - c[3]);
        }
      }
      const w =
        1 +
        0.09 * Math.sin(v.x * 5.1 + seed) * Math.cos(v.z * 4.3 - seed) +
        0.06 * Math.sin(v.y * 9 + v.x * 6 + seed);
      p.setXYZ(i, v.x * w * (1 + 0.1 * Math.sin(seed)), v.y * w * 0.72 + 0.32, v.z * w);
    }
    g.deleteAttribute('uv');
    g.computeVertexNormals();
    return g;
  },
  rockMat() {
    return (
      this.rm ||
      (this.rm = Paint.mix(
        new THREE.MeshLambertMaterial({ color: 0xffffff, flatShading: true }),
        `vec3 a = abs(wn); vec2 g = a.y > 0.6 ? vW.xz : a.x > a.z ? vW.zy : vW.xy; vec4 r = texture2D(tA, g / 7.0), q = texture2D(tA, g / 31.0), n = texture2D(tB, g / 3.1); float moss = smoothstep(0.55, 0.85, wn.y + (q.r - 0.5) * 0.8) * (1.0 - smoothstep(260.0, 520.0, vW.y)); vec3 c = mix(vec3(0.13, 0.13, 0.135), vec3(0.42, 0.405, 0.38), clamp(r.g * 0.8 + q.g * 0.35 + (n.r - 0.5) * 0.5, 0.0, 1.0)); c *= 0.62 + 0.38 * smoothstep(-0.7, 0.6, wn.y); c = mix(c, fall(vec3(0.12, 0.19, 0.05), 0.2) * (0.6 + 0.8 * r.r), moss * 0.75); diffuseColor.rgb = c * diffuseColor.rgb; float s = max(uSnow, smoothstep(640.0, 860.0, vW.y)) * smoothstep(0.25, 0.7, wn.y); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.70, 0.77, 0.86), s);`,
        { key: 'stone' }
      ))
    );
  },
  /* валуны: на склонах, у озера, на лугах. busy говорит, где занято */
  stones(scene, busy) {
    const R = Forge.rnd(777 + Region.cur * 31),
      Q = [],
      put = (x, y, z, s) => {
        if (y > 1 && s > 1)
          y = Math.min(
            y,
            ...[
              [1, 0],
              [-1, 0],
              [0, 1],
              [0, -1]
            ].map(([a, b]) => Alps.at(x + a * s * 0.8, z + b * s * 0.8) - s * 0.1)
          );
        Q.push([x, y, z, s, R() * 6.28, 0.7 + R() * 0.5]);
      };
    for (let i = 0; i < 5200 && Q.length < 1500; i++) {
      const s = R() < 0.5 ? 1 : -1,
        z = 12000 - R() * 20500,
        x = s * (Alps.floor(z) + 10 + Math.pow(R(), 1.6) * 3000),
        y = Alps.at(x, z);
      if (y < 2 || Math.abs(x) > 6600) continue;
      const k = 1.6 + Math.pow(R(), 3) * (y > 200 ? 26 : 10);
      put(x, y - k * 0.22, z, k);
      if (R() < 0.5)
        for (let j = 0; j < 3; j++) {
          const X = x + (R() - 0.5) * k * 6,
            Z = z + (R() - 0.5) * k * 6;
          put(X, Alps.at(X, Z) - k * 0.08, Z, k * (0.2 + R() * 0.3));
        }
    }
    for (let i = 0; i < 260; i++) {
      const [x, z] = Lake.edge(R() * 6.283, 2 + R() * 14);
      if (x > 20 && Math.abs(z - Lake.z) < 190) continue;
      put(x, -0.2, z, 0.5 + Math.pow(R(), 2) * 2.6);
    }
    for (let i = 0; i < 700; i++) {
      const z = 11600 - R() * 15000,
        x = (R() - 0.5) * 2 * Alps.floor(z);
      if (Math.abs(x) < 170 || busy(x, z, 12) || Lake.wet(x, z, 20)) continue;
      put(x, -0.15, z, 0.5 + Math.pow(R(), 3) * 3.4);
    }
    const G = [3, 8, 21].map((s) => this.stone(s)),
      S = 2400,
      M = new Map(),
      o = new THREE.Object3D(),
      c = new THREE.Color();
    Q.forEach((q, i) => {
      const k = (i % 3) + '_' + Math.floor(q[0] / S) + '_' + Math.floor(q[2] / S);
      if (!M.has(k)) M.set(k, []);
      M.get(k).push(q);
    });
    this.sets = [];
    for (const [k, L] of M) {
      L.sort((a, b) => b[3] - a[3]);
      const m = new THREE.InstancedMesh(G[+k[0]], this.rockMat(), L.length);
      L.forEach((q, i) => {
        o.position.set(q[0], q[1], q[2]);
        o.rotation.set(Math.sin(q[4] * 3) * 0.3, q[4], Math.cos(q[4] * 5) * 0.3);
        o.scale.set(q[3], q[3] * q[5], q[3] * (1.6 - q[5] * 0.7));
        o.updateMatrix();
        m.setMatrixAt(i, o.matrix);
        const t = 0.8 + ((i * 7) % 10) / 22;
        m.setColorAt(i, c.setRGB(t, t * 0.985, t * 0.95));
      });
      m.computeBoundingSphere();
      m.renderOrder = 10;
      scene.add(m);
      this.sets.push({
        m,
        L,
        x: m.boundingSphere.center.x,
        z: m.boundingSphere.center.z,
        big: L.filter((q) => q[3] > 5).length
      });
    }
    this.count = Q.length;
  },
  step(p) {
    const e = 1 + Kit.eco;
    for (const q of this.sets) {
      const d = Math.hypot(q.x - p.x, q.z - p.z) * e;
      q.m.count = d > 5200 ? 0 : d > 2600 ? q.big : q.m.instanceMatrix.count;
      q.m.visible = q.m.count > 0;
    }
  }
};

/* трава: клетки вокруг игрока, место каждой кочки считается от её клетки, поэтому трава не прыгает */
class Grass {
  constructor() {
    const M = Flora.make(),
      D = [0.055, 0.105, 0.028],
      L = [0.2, 0.32, 0.085];
    for (let i = 0; i < 3; i++)
      M.card(0, -0.03, 0, 1.25, 0.62, 0.12, i * 1.05, 0, 3, D, L, [0, -1.2, 0, 1.4], 1);
    const g = M.done(),
      F = Flora.make(),
      O = new THREE.OctahedronGeometry(0.075, 0);
    O.setIndex(Array.from({ length: O.attributes.position.count }, (_, k) => k));
    for (const [x, y, z] of [
      [0, 0.52, 0],
      [0.22, 0.44, 0.1],
      [-0.14, 0.47, 0.2]
    ])
      F.solid(O, '#e8e8e8', x, y, z, 0.3, x * 9, 0);
    const mk = (q, n) => {
      const m = new THREE.InstancedMesh(q, Flora.mat(), n);
      m.count = 0;
      m.frustumCulled = false;
      m.renderOrder = 10;
      m.setColorAt(0, new THREE.Color(1, 1, 1));
      return m;
    };
    this.m = mk(g, 3600);
    this.f = mk(F.done(), 420);
    this.at = null;
  }
  /* где трава: 4 на 4 метра, красим по тем же прямоугольникам, что и землю */
  mask(L) {
    const X0 = (this.X0 = -4000),
      Z0 = (this.Z0 = -4500),
      W = (this.W = 2000),
      H = (this.H = 4100),
      A = this.A || (this.A = new Uint8Array(W * H));
    A.fill(1);
    const c = new THREE.Color();
    for (const [x, z, w, l, k, , r] of L.slice().sort((a, b) => a[5] - b[5])) {
      if (w < 2.4 || l < 2.4) continue;
      c.set(k);
      const g = /4f9a45|5aa84f|58a24c|66b058|4fa46c|3f8a5a/.test(k)
          ? 0
          : c.g > c.r * 1.08 && c.g > c.b * 1.25
            ? 2
            : 0,
        /* r — угол или четыре числа: две косые стороны куска */
        V = r.length
          ? r
          : [Math.cos(r) * w, -Math.sin(r) * w, Math.sin(r) * l, Math.cos(r) * l],
        det = V[0] * V[3] - V[2] * V[1] || 1,
        R = r ? Math.hypot(w, l) * 0.62 : 0,
        a = r ? R : w / 2,
        b = r ? R : l / 2,
        e = g ? -1.5 : 1.5;
      for (
        let j = Math.max(0, Math.ceil((z - b - e - Z0) / 4 - 0.5));
        j <= Math.min(H - 1, Math.floor((z + b + e - Z0) / 4 - 0.5));
        j++
      ) {
        const i0 = Math.max(0, Math.ceil((x - a - e - X0) / 4 - 0.5)),
          i1 = Math.min(W - 1, Math.floor((x + a + e - X0) / 4 - 0.5));
        if (!r) {
          if (i1 >= i0) A.fill(g, j * W + i0, j * W + i1 + 1);
          continue;
        }
        for (let i = i0; i <= i1; i++) {
          const u = X0 + i * 4 + 2 - x,
            v = Z0 + j * 4 + 2 - z;
          if (
            Math.abs((u * V[3] - v * V[2]) / det) < 0.5 + e / w &&
            Math.abs((v * V[0] - u * V[1]) / det) < 0.5 + e / l
          )
            A[j * W + i] = g;
        }
      }
    }
  }
  /* на прудах трава не растёт */
  dry(L) {
    for (const [x, z, w, l] of L) {
      const R = Math.max(w, l) * 0.6;
      for (
        let j = Math.max(0, Math.floor((z - R - this.Z0) / 4));
        j < Math.min(this.H, (z + R - this.Z0) / 4);
        j++
      )
        for (
          let i = Math.max(0, Math.floor((x - R - this.X0) / 4));
          i < Math.min(this.W, (x + R - this.X0) / 4);
          i++
        )
          if (Math.hypot((this.X0 + i * 4 + 2 - x) / w, (this.Z0 + j * 4 + 2 - z) / l) < 0.6)
            this.A[j * this.W + i] = 0;
    }
  }
  ok(x, z) {
    if (Math.abs(x) < 33 && z < 62 && z > -3062) return 0;
    const q = Math.abs(z - Roads.Z);
    if (q < 16 || (q < 54 && Math.abs(x) > 4290)) return 0;
    let g = 1;
    const i = Math.floor((x - this.X0) / 4),
      j = Math.floor((z - this.Z0) / 4);
    if (i >= 0 && j >= 0 && i < this.W && j < this.H && !(g = this.A[j * this.W + i])) return 0;
    return !Lake.wet(x, z, 9) && Kit.at(x, z) < 1 ? g : 0;
  }
  step(p) {
    const on = p.y < 46 && Kit.eco < 1.9 && Paint.u.uSnow.value < 0.5;
    this.m.visible = this.f.visible = on;
    if (!on) return;
    if (this.at && Math.hypot(p.x - this.at[0], p.z - this.at[1]) < 3) return;
    this.at = [p.x, p.z];
    const H = p.head * RAD,
      far = p.y > 6,
      S = far ? 3.4 : 1.35,
      N = Math.round((far ? 78 : 30) / S / (1 + Kit.eco * 0.3)),
      cx = p.x + Math.sin(H) * N * S * 0.5,
      cz = p.z - Math.cos(H) * N * S * 0.5,
      a0 = Math.round(cx / S),
      b0 = Math.round(cz / S),
      A = this.m.instanceMatrix.array,
      B = this.f.instanceMatrix.array,
      C = this.m.instanceColor.array,
      E = this.f.instanceColor.array,
      h = Kit.hash,
      snow = Paint.u.uSnow.value > 0.5;
    let n = 0,
      f = 0;
    const set = (M, i, x, y, z, s, t) => {
      const q = i * 16,
        c = Math.cos(t) * s,
        d = Math.sin(t) * s;
      M[q] = c;
      M[q + 1] = 0;
      M[q + 2] = -d;
      M[q + 3] = 0;
      M[q + 4] = 0;
      M[q + 5] = s;
      M[q + 6] = 0;
      M[q + 7] = 0;
      M[q + 8] = d;
      M[q + 9] = 0;
      M[q + 10] = c;
      M[q + 11] = 0;
      M[q + 12] = x;
      M[q + 13] = y;
      M[q + 14] = z;
      M[q + 15] = 1;
    };
    for (let b = -N; b <= N && n < 3600; b++)
      for (let a = -N; a <= N && n < 3600; a++) {
        if (a * a + b * b > N * N) continue;
        const i = a0 + a,
          j = b0 + b,
          r = h(i, j);
        if (r > 0.88) continue;
        const r2 = h(j + 7, i),
          x = (i + r - 0.5) * S,
          z = (j + r2 - 0.5) * S;
        const kind = this.ok(x, z);
        if (!kind) continue;
        const y = Alps.at(x, z);
        if (y > 420) continue;
        const s = (0.6 + r2 * 0.75) * (far ? 1.7 : 1) * (snow ? 0.6 : 1) * (kind === 2 ? 0.55 : 1),
          t = 0.8 + r * 0.45,
          lawn = kind === 2 ? 0.55 : 1;
        set(A, n, x, y, z, s, r * 40);
        C[n * 3] = t * (0.9 + r2 * 0.35) * lawn;
        C[n * 3 + 1] = t;
        C[n * 3 + 2] = t * 0.9;
        n++;
        if (!snow && r2 > (kind === 2 ? 0.96 : 0.9) && f < 420) {
          set(B, f, x + 0.3, y, z + 0.2, s * (kind === 2 ? 1.5 : 1.05), r2 * 30);
          const k = [
            [1.6, 1.5, 1.3],
            [1.7, 1.3, 0.2],
            [1.2, 0.4, 1.5],
            [1.7, 0.35, 0.3]
          ][Math.floor(r * 4.5) % 4];
          E[f * 3] = k[0];
          E[f * 3 + 1] = k[1];
          E[f * 3 + 2] = k[2];
          f++;
        }
      }
    this.m.count = n;
    this.f.count = f;
    for (const m of [this.m, this.f]) m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true;
  }
}
