/* Board 121.5 — wild.js: Wild — птицы и дикие звери. Гуси летят клином, орлы кружат у вершин, чайки над озером, голуби на площадях
   взлетают, если подойти или пролететь низко. В лесу олени, лисы и лошади, на склонах горные альпаки. Всё считается по часам */
'use strict';

class Wild {
  constructor(world) {
    this.w = world;
    const S = world.scene;
    this.T = (Date.now() / 1000) % 100000;
    this.scare = {};
    this.sq = Festive.spots(world.towns).slice(1);
    const mk = (g, n, amp, hz) => {
        const m = new THREE.InstancedMesh(g, Wild.mat(amp, hz), n);
        m.count = 0;
        m.frustumCulled = false;
        m.whole = true;
        m.renderOrder = 10;
        S.add(m);
        return m;
      },
      B = Wild.bird;
    this.o = new THREE.Object3D();
    this.o.rotation.order = 'YXZ';
    this.M = {
      goose: mk(B(1.7, 0.42, 0.95, '#8d8375', '#6b6257', '#3a3733', 0.55), 15, 0.62, 7),
      eagle: mk(B(2.4, 0.62, 0.95, '#4a3423', '#3a281b', '#e9e2d2', 0.2), 6, 0.1, 1.1),
      gull: mk(B(1.2, 0.28, 0.5, '#f2f4f5', '#c9d2d8', '#f2f4f5', 0.12), 16, 0.42, 5),
      pig: mk(B(0.62, 0.2, 0.32, '#8a93a0', '#6d7683', '#5a6f6a', 0.05), 36, 0.8, 17),
      sit: mk(Wild.sitting(), 36, 0, 1)
    };
    this.beasts();
  }
  /* птица: тело, шея с головой, хвост и крылья из четырёх кусков — изгиб делает видеокарта */
  static wing(span, chord) {
    const g = new THREE.BoxGeometry(span, 0.03, chord, 4, 1, 1),
      P = g.attributes.position;
    for (let i = 0; i < P.count; i++) {
      const t = (Math.abs(P.getX(i)) / span) * 2;
      P.setZ(i, P.getZ(i) * (1 - 0.65 * t * t) - t * t * chord * 0.55);
    }
    return g;
  }
  static bird(span, chord, len, c, w, h, neck) {
    return Forge.join([
      [new THREE.SphereGeometry(0.5, 7, 5), c, 0, 0, 0, 0, 0, 0, len * 0.34, len * 0.3, len],
      [
        new THREE.CylinderGeometry(0.05 * len, 0.09 * len, neck + 0.1, 5),
        h,
        0,
        0.03,
        len * 0.46 + neck / 2,
        Math.PI / 2
      ],
      [new THREE.SphereGeometry(0.1 * len, 6, 5), h, 0, 0.05, len * 0.5 + neck],
      [new THREE.ConeGeometry(0.04 * len, 0.2 * len, 4), '#d98a2b', 0, 0.04, len * 0.66 + neck, Math.PI / 2],
      [new THREE.BoxGeometry(0.3 * len, 0.02, 0.42 * len), w, 0, 0.02, -len * 0.6],
      [Wild.wing(span, chord), w, 0, 0.08, 0.05]
    ]);
  }
  static sitting() {
    return Forge.join([
      [new THREE.SphereGeometry(0.5, 7, 5), '#8a93a0', 0, 0.14, 0, -0.3, 0, 0, 0.15, 0.15, 0.3],
      [new THREE.SphereGeometry(0.045, 6, 5), '#5a6f6a', 0, 0.27, 0.12],
      [new THREE.ConeGeometry(0.014, 0.05, 4), '#3a3f45', 0, 0.265, 0.18, Math.PI / 2],
      [new THREE.BoxGeometry(0.09, 0.015, 0.17), '#6d7683', 0, 0.1, -0.2, 0.2],
      [new THREE.BoxGeometry(0.07, 0.06, 0.02), '#c4563f', 0, 0.03, 0.02]
    ]);
  }
  static mat(amp, hz) {
    const m = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
    m.onBeforeCompile = (s) => {
      s.uniforms.uT = Paint.u.uT;
      s.vertexShader =
        'uniform float uT;\n' +
        s.vertexShader.replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>\n { float f = sin(uT * ${hz.toFixed(2)} + float(gl_InstanceID) * 1.7), a = abs(position.x); transformed.y += a * f * ${amp.toFixed(2)} + a * a * f * ${(amp * 0.25).toFixed(3)}; }`
        );
    };
    m.customProgramCacheKey = () => 'wild' + amp + '_' + hz;
    return m;
  }
  put(k, x, y, z, dx, dz, roll, s) {
    const m = this.M[k],
      o = this.o;
    if (m.count >= m.instanceMatrix.count) return;
    o.position.set(x, y, z);
    o.rotation.set(0, Math.atan2(dx, dz), roll || 0);
    o.scale.setScalar(s || 1);
    o.updateMatrix();
    m.setMatrixAt(m.count++, o.matrix);
  }
  /* лесные поляны и склоны ищем один раз для каждой долины */
  beasts() {
    const Z = this.w.zoo,
      w = this.w,
      r = Region.cur,
      h = (a, b) => Kit.hash(a + 31, b + r * 7),
      snow = REGIONS[r].snow,
      ok = (x, z) => !w.busy(x, z, 16) && !Lake.wet(x, z, 30) && Alps.at(x, z) <= 0;
    let n = 0;
    for (let i = 0; i < 90 && n < 12; i++) {
      const x = (h(i, 1) - 0.5) * 6400,
        z = 3500 + h(i, 2) * 6800;
      if (Math.abs(x) < 420 || !ok(x, z)) continue;
      const k = n % 4;
      Z.graze(
        k === 0
          ? ['deer', 'deer', 'deer', 'deer']
          : k === 1
            ? ['fox', 'fox']
            : k === 2
              ? ['deer', 'deer', 'deer']
              : snow
                ? ['husky', 'husky', 'husky', 'husky']
                : ['horseb', 'horser', 'horse', 'horsew', 'horse'],
        x,
        z,
        k === 1 ? 9 : 22,
        900 + i,
        k === 1 ? 1.2 : 0.9
      );
      n++;
    }
    n = 0;
    for (let i = 0; i < 260 && n < 7; i++) {
      const x = (h(i, 5) - 0.5) * 9000,
        z = -5200 + h(i, 6) * 14500,
        a = Alps.at(x, z);
      if (a < 60 || a > 620) continue;
      let bad = 0;
      for (const [p, q] of [
        [14, 0],
        [-14, 0],
        [0, 14],
        [0, -14]
      ])
        if (Math.abs(Alps.at(x + p, z + q) - a) > 7) bad = 1;
      if (bad) continue;
      const L = Z.H.length;
      Z.graze(['alpb', 'alpb', 'alp', 'alpb', 'alpb'], x, z, 11, 1300 + i, 0.7);
      Z.H[L].up = a;
      n++;
    }
    /* утки на озере */
    if (!snow)
      for (let g = 0; g < 4; g++) {
        const a = h(g, 11) * 6.28,
          X = Lake.x + Math.cos(a) * 170,
          Q = Lake.z + Math.sin(a) * 760;
        Z.add(X, Q, 60, (T) => {
          if (Paint.u.uSnow.value > 0.5) return;
          for (let i = 0; i < 6; i++) {
            const q = T * 0.05 + g * 2 - i * 0.05,
              R = 34 + (i % 2) * 3,
              x = X + Math.cos(q) * R,
              z = Q + Math.sin(q * 1.3) * R;
            Z.put(
              'goose',
              '',
              x,
              -0.3 + Math.sin(T * 1.4 + i) * 0.03,
              z,
              -Math.sin(q),
              Math.cos(q * 1.3),
              i ? 0.5 : 0.75,
              Math.sin(T * 1.1 + i) * 0.04
            );
          }
        });
      }
  }
  /* кого пугаться: игрок пешком или самолёт */
  flee(x, y, z, P, r) {
    const dx = x - P[0],
      dy = y - P[1],
      dz = z - P[2],
      d = Math.hypot(dx, dy, dz) || 1;
    if (d > r) return [x, y, z];
    const k = (r - d) / d;
    return [x + dx * k, Math.max(1, y + (dy + 6) * k * 0.6), z + dz * k];
  }
  step(dt, p) {
    const T = (this.T += dt),
      M = this.M;
    for (const k in M) M[k].count = 0;
    const P = [p.x, p.y + 2, p.z],
      hush = Paint.u.uDark && Paint.u.uDark.value;
    /* клин гусей обходит долину */
    {
      const at = (q) => [Math.cos(q) * 460 + 40, 215 + Math.sin(q * 3) * 22, 3400 + Math.sin(q) * 5200],
        q = T * 0.0042,
        [x, y, z] = at(q),
        n = at(q + 0.002),
        l = Math.hypot(n[0] - x, n[2] - z),
        dx = (n[0] - x) / l,
        dz = (n[2] - z) / l;
      if (Math.hypot(x - p.x, z - p.z) < 1500)
        for (let i = 0; i < 15; i++) {
          const s = i % 2 ? 1 : -1,
            r = Math.ceil(i / 2),
            a = s * r * 1.9,
            b = -r * 2.1;
          const [X, Y, Z] = this.flee(
            x + dz * a + dx * b,
            y + Math.sin(T * 1.3 + i) * 0.3,
            z - dx * a + dz * b,
            P,
            42
          );
          this.put('goose', X, Y, Z, dx, dz, 0, 1.25);
        }
    }
    /* орлы у ближайших вершин */
    {
      let c = 0;
      for (const h of Alps.horns) {
        if (c >= 2 || Math.hypot(h[0] - p.x, h[1] - p.z) > 1900) continue;
        c++;
        const y = Math.min(h[2] * 0.62, 1500);
        for (let i = 0; i < 3; i++) {
          const q = T * (0.16 + i * 0.02) + i * 2.1,
            R = h[2] * 0.32 + 130 + i * 40,
            [X, Y, Z] = this.flee(h[0] + Math.cos(q) * R, y + i * 26, h[1] + Math.sin(q) * R, P, 40);
          this.put('eagle', X, Y, Z, -Math.sin(q), Math.cos(q), 0.45, 1.5);
        }
      }
    }
    /* чайки над озером, зимой их нет */
    if (Paint.u.uSnow.value < 0.5 && Math.hypot(p.x - Lake.x, (p.z - Lake.z) * 0.4) < 700)
      for (let i = 0; i < 16; i++) {
        const g = i % 4,
          q = T * (0.22 + (i % 5) * 0.03) + i * 1.9,
          R = 24 + (i % 7) * 9,
          x = Lake.x - 120 + g * 90,
          z = Lake.z - 780 + g * 480,
          [X, Y, Z] = this.flee(
            x + Math.cos(q) * R,
            9 + (i % 6) * 3.2 + Math.sin(q * 2) * 2,
            z + Math.sin(q) * R,
            P,
            32
          );
        this.put('gull', X, Y, Z, -Math.sin(q), Math.cos(q), 0.35);
      }
    /* голуби на ближней площади */
    let b = null,
      bd = 330;
    for (const s of this.sq) {
      const d = Math.hypot(s[0] - p.x, s[1] - p.z);
      if (d < bd) {
        bd = d;
        b = s;
      }
    }
    if (b && p.y < 260)
      for (let f = 0; f < 2; f++) {
        const x = b[0] + (f ? 30 : -31),
          z = b[1] + (f ? -8 : 12),
          key = Math.round(x) + '_' + f,
          S = this.scare,
          d = Math.hypot(x - p.x, z - p.z);
        if ((p.y < 6 && d < 9) || (p.y >= 6 && p.y < 75 && d < 130)) {
          if (!S[key] || T - S[key] > 15) S[key] = T;
          else if (T - S[key] > 9) S[key] = T - 3;
        }
        const t = S[key] ? T - S[key] : 99,
          e = clamp(t / 2.2, 0, 1),
          down = clamp((t - 11) / 3.5, 0, 1),
          k = t < 14.5 ? e * e * (3 - 2 * e) * (1 - down * down * (3 - 2 * down)) : 0;
        for (let i = 0; i < 18; i++) {
          const a = i * 2.4,
            r = 1.2 + Math.sqrt(i) * 1.15,
            n = Math.floor(T * 0.5 + i * 0.37),
            j = Kit.hash(i, n) * 0.5,
            gx = x + Math.cos(a) * r + j,
            gz = z + Math.sin(a) * r - j,
            A = i * 1.1 + Kit.hash(n, i) * 1.4;
          if (k < 0.02) {
            this.put('sit', gx, Math.abs(Math.sin(T * 5 + i)) * 0.02, gz, Math.sin(A), Math.cos(A), 0, 1.15);
            continue;
          }
          const q = T * 1.15 + i * 0.35,
            R = 13 + (i % 5) * 1.6,
            X = x + Math.cos(q) * R,
            Z = z + Math.sin(q) * R,
            Y = 9 + (i % 6) * 1.1 + Math.sin(q * 1.7) * 1.4;
          this.put(
            'pig',
            mix(gx, X, k),
            mix(0.2, Y, k),
            mix(gz, Z, k),
            -Math.sin(q),
            Math.cos(q),
            0.3 * k,
            1.1
          );
        }
      }
    for (const k in M) {
      M[k].visible = M[k].count > 0;
      if (M[k].count) M[k].instanceMatrix.needsUpdate = true;
    }
  }
}
