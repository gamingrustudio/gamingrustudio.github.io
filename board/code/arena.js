/* Board 121.5 — arena.js: Arena — наши спортивные модели из кода: большой стадион с трибунами и крышей, теннисный корт с сеткой и вышкой судьи */
'use strict';

const Arena = {
  rows: 16,
  /* ряд трибуны: на сколько он дальше от поля и на какой высоте. После восьмого ряда проход и второй ярус выше */
  row(r) {
    const up = r > 7;
    return [r * 1.75 + (up ? 4 : 0), 1.6 + r * 1.02 + (up ? 3.4 : 0)];
  },
  /* точка на скруглённом прямоугольнике вокруг поля: q от 0 до 1, off — отступ от поля */
  ring(q, off) {
    const A = 58,
      B = 40,
      r = 13,
      R = r + off,
      a = A - r,
      b = B - r,
      c = (R * Math.PI) / 2,
      P = 4 * (a + b) + 4 * c;
    let s = (((q % 1) + 1) % 1) * P;
    const arc = (cx, cz, t0, k) => [
      cx + Math.cos(t0 + (k * Math.PI) / 2) * R,
      cz + Math.sin(t0 + (k * Math.PI) / 2) * R
    ];
    for (const [l, f] of [
      [2 * a, (k) => [-a + 2 * a * k, -b - R]],
      [c, (k) => arc(a, -b, -Math.PI / 2, k)],
      [2 * b, (k) => [a + R, -b + 2 * b * k]],
      [c, (k) => arc(a, b, 0, k)],
      [2 * a, (k) => [a - 2 * a * k, b + R]],
      [c, (k) => arc(-a, b, Math.PI / 2, k)],
      [2 * b, (k) => [-a - R, b - 2 * b * k]],
      [c, (k) => arc(-a, -b, Math.PI, k)]
    ]) {
      if (s <= l) return f(s / l);
      s -= l;
    }
    return [-a, -b - R];
  },
  /* одна и та же доля пути на разных отступах должна смотреть в одну сторону: идём по прямому направлению */
  spot(i, n, off) {
    const base = this.ring(i / n, 0),
      next = this.ring(i / n + 0.002, 0),
      prev = this.ring(i / n - 0.002, 0),
      dx = next[0] - prev[0],
      dz = next[1] - prev[1],
      l = Math.hypot(dx, dz) || 1;
    return [base[0] + (dz / l) * off, base[1] - (dx / l) * off];
  },
  stadium() {
    const n = 88,
      P = [],
      C = [],
      K = [],
      c = new THREE.Color(),
      quad = (a, b, d, e, col, k) => {
        c.set(col);
        for (const v of [a, d, b, a, e, d]) {
          P.push(...v);
          C.push(c.r, c.g, c.b);
          K.push(k || 0);
        }
      },
      S = Array.from({ length: n + 1 }, (_, i) => (off, y) => {
        const [x, z] = this.spot(i, n, off);
        return [x, y, z];
      }),
      band = (i, o1, y1, o2, y2, col, k, back) => {
        const a = S[i](o1, y1),
          b = S[i + 1](o1, y1),
          d = S[i + 1](o2, y2),
          e = S[i](o2, y2);
        back ? quad(a, e, d, b, col, k) : quad(a, b, d, e, col, k);
      };
    for (let i = 0; i < n; i++) {
      const sector = Math.floor(i / 4),
        gate = i % 11 === 5,
        aisle = i % 4 === 3,
        seat = ['#23568c', '#23568c', '#e4e8ea', '#23568c', '#b33a2e'][sector % 5];
      band(i, 2, 0, 2, 1.6, i % 4 < 2 ? '#d9a127' : ['#c4342c', '#2f7d5b', '#23568c'][sector % 3], 0, 1);
      for (let r = 0; r < this.rows; r++) {
        const [o, y] = this.row(r),
          [o2, y2] = r === 7 ? [o + 5.75, y] : this.row(Math.min(r + 1, 99)),
          col = aisle ? '#9aa1a6' : seat;
        band(i, 2 + o, y, 2 + o + (r === 7 ? 5.75 : 1.75), y, aisle ? '#aeb4b8' : '#8d959b', 0, 1);
        if (!aisle) {
          band(i, 2.5 + o, y + 0.42, 3.05 + o, y + 0.42, col, 0, 1);
          band(i, 3.05 + o, y + 0.42, 3.2 + o, y + 0.95, col, 0, 1);
        }
        if (r < this.rows - 1)
          band(
            i,
            r === 7 ? 2 + o + 5.75 : 2 + o2,
            y,
            r === 7 ? 2 + o + 5.75 : 2 + o2,
            r === 7 ? this.row(8)[1] : y2,
            r === 7 ? '#1d2a34' : '#7d858b',
            r === 7 ? 2 : 0,
            1
          );
      }
      /* снаружи: стекло, рёбра, входы, наружная сторона крыши */
      const E = 38,
        H = 26;
      band(i, E, 0, E, 5, gate ? '#e0a21a' : '#c9cfd3', 0);
      band(i, E, 5, E, 13, '#0e1c28', 2);
      band(i, E, 13, E, 15, '#e9edf0', 0);
      band(i, E, 15, E, 23, i % 2 ? '#dfe4e7' : '#23568c', 0);
      band(i, E, 23, E, H, '#e9edf0', 0);
      {
        const [o, y] = this.row(this.rows - 1);
        band(i, 2 + o + 1.75, y, E, y, '#8d959b', 0, 1);
        band(i, E - 0.3, y, E - 0.3, H, '#a5adb2', 0, 1);
      }
      /* крыша: белая, приподнята к полю, снизу фермы */
      band(i, 13, 31, E + 2.5, H + 0.6, i % 4 === 0 ? '#c9d2d8' : '#f1f4f5', 0, 1);
      band(i, 13, 30.3, E + 2.5, H, '#8f999f', 0);
      band(i, 13, 30.3, 13, 31, '#c4342c', 0, 1);
      band(i, E + 2.5, H, E + 2.5, H + 0.6, '#c9d2d8', 0);
      if (i % 4 === 0)
        for (const [o1, y1, o2, y2] of [
          [E - 0.6, 18, 26, 28],
          [E, 0, E + 1.2, H]
        ]) {
          const a = S[i](o1, y1),
            b = S[i](o2, y2),
            t = S[i](o1 + 0.7, y1),
            u = S[i](o2 + 0.7, y2);
          quad(a, b, u, t, '#eef1f3');
          quad(a, t, u, b, '#eef1f3');
        }
      if (i % 6 === 2) {
        const a = S[i](13, 29),
          b = S[i + 1](13, 29),
          d = S[i + 1](13, 30.2),
          e = S[i](13, 30.2);
        quad(a, e, d, b, '#fff6d8', 2);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
    g.setAttribute('aK', new THREE.Float32BufferAttribute(K, 1));
    g.setAttribute('aT', new THREE.Float32BufferAttribute(new Float32Array(P.length).fill(1), 3));
    g.computeVertexNormals();
    g.computeBoundingSphere();
    return g;
  },
  /* два табло над полем за воротами */
  screen() {
    const B = (w, h, d, r) => Paint.soft(w, h, d, r || 0.1);
    return Forge.join([
      [B(17, 8, 0.8), '#1a2229', 0, 0, 0],
      [B(16, 7, 0.1), '#123a5c', 0, 0, 0.42],
      [B(5, 3.4, 0.1), '#ffb000', -4, 0.4, 0.5],
      [B(5, 3.4, 0.1), '#e9edf0', 4, 0.4, 0.5],
      [B(1, 0.6, 0.1), '#ffffff', 0, 0.8, 0.5],
      [B(1, 0.6, 0.1), '#ffffff', 0, -0.4, 0.5],
      [B(0.5, 9, 0.5), '#8f999f', -7, 6, -0.6],
      [B(0.5, 9, 0.5), '#8f999f', 7, 6, -0.6]
    ]);
  },
  put(scene, x, z) {
    const m = new THREE.Mesh(this.sg || (this.sg = this.stadium()), Bld.mat());
    m.position.set(x, 0, z);
    m.renderOrder = 10;
    scene.add(m);
    for (const s of [-1, 1]) {
      const q = new THREE.Mesh(this.cg || (this.cg = this.screen()), Kit.mat());
      q.position.set(x + s * 78, 26, z);
      q.rotation.y = (-s * Math.PI) / 2;
      q.renderOrder = 10;
      scene.add(q);
    }
    const A = 58 + 26,
      B = 40 + 26;
    for (const s of [-1, 1]) {
      Kit.block(x, z + s * (B + 4), A * 2 + 20, 22, 30);
      Kit.block(x + s * (A + 4), z, 22, B * 2, 30);
    }
  },
  /* где сидят болельщики */
  seats(R, n) {
    const Q = [];
    for (let k = 0; k < n; k++) {
      const r = Math.floor(R(k, 3) * this.rows),
        i = Math.floor(R(5, k) * 88) + R(k, 9) * 0.98,
        [o, y] = this.row(r);
      if (Math.floor(i) % 4 === 3) continue;
      const [x, z] = this.spot(i, 88, 2.7 + o);
      Q.push([x, y + 0.36, z]);
    }
    return Q;
  },
  /* теннисный корт: сетка со столбами, вышка судьи, скамейки, ограда из сетки, мачты со светом */
  court() {
    const B = (w, h, d) => new THREE.BoxGeometry(w, h, d),
      Cy = new THREE.CylinderGeometry(0.06, 0.06, 1, 6),
      W = '#eef1f2',
      G = '#5f6a72',
      L = [
        [B(0.06, 0.95, 12.8), '#20272d', 0, 0.5, 0],
        [B(0.09, 0.09, 12.8), W, 0, 1, 0]
      ];
    for (const s of [-1, 1]) L.push([Cy, G, 0, 0.55, s * 6.4, 0, 0, 0, 1.2, 1.1, 1.2]);
    for (const [a, b] of [
      [-0.45, -0.45],
      [0.45, -0.45],
      [-0.45, 0.45],
      [0.45, 0.45]
    ])
      L.push([Cy, G, a, 0.95, 8.3 + b, 0, 0, 0, 0.8, 1.9, 0.8]);
    L.push([B(0.9, 0.08, 0.9), '#23568c', 0, 1.9, 8.3], [B(0.9, 0.7, 0.08), '#23568c', 0, 2.3, 8.75]);
    for (const s of [-3.4, 3.4])
      L.push(
        [B(2.4, 0.08, 0.5), '#a8763f', s, 0.46, 8.6],
        [B(2.4, 0.4, 0.07), '#a8763f', s, 0.8, 8.85],
        [B(0.1, 0.46, 0.4), G, s - 1, 0.23, 8.6],
        [B(0.1, 0.46, 0.4), G, s + 1, 0.23, 8.6]
      );
    for (const s of [-1, 1]) {
      for (let i = -4; i <= 4; i++) L.push([Cy, G, i * 4.5, 1.6, s * 11, 0, 0, 0, 1, 3.2, 1]);
      for (let i = -2; i <= 2; i++) L.push([Cy, G, s * 18, 1.6, i * 5.5, 0, 0, 0, 1, 3.2, 1]);
      for (const y of [0.1, 1.6, 3.2])
        L.push([B(36, 0.05, 0.05), G, 0, y, s * 11], [B(0.05, 0.05, 22), G, s * 18, y, 0]);
      for (const t of [-1, 1])
        L.push(
          [Cy, G, s * 18, 4.5, t * 11, 0, 0, 0, 1.8, 9, 1.8],
          [B(1.4, 0.5, 0.5), '#fff6d8', s * 17.6, 9, t * 10.6]
        );
    }
    return Forge.join(L);
  },
  mesh() {
    const g = new THREE.BoxGeometry(1, 1, 1);
    return g;
  }
};
