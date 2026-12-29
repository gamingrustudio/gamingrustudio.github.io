/* Board 121.5 — alps.js: Alps — альпийские склоны. Высоту в узлах сетки считаем один раз при запуске:
   по этим же числам рисуем горы и проверяем, не задел ли самолёт склон */
'use strict';

const Alps = {
  /* ширина плоского дна долины в обе стороны от оси: у полосы уже, вдали шире */
  floor(z) {
    return mix(4000, 1180, clamp((z - 3300) / 2700, 0, 1));
  },
  s: 0,
  hash(x, z) {
    const s = Math.sin(x * 127.1 + z * 311.7 + Alps.s) * 43758.5453;
    return s - Math.floor(s);
  },
  noise(x, z) {
    const a = Math.floor(x),
      b = Math.floor(z),
      u = x - a,
      v = z - b,
      p = u * u * (3 - 2 * u),
      q = v * v * (3 - 2 * v),
      H = this.hash;
    return mix(mix(H(a, b), H(a + 1, b), p), mix(H(a, b + 1), H(a + 1, b + 1), p), q);
  },
  /* гребни: острые хребты, на них хребты поменьше */
  ridge(x, z, o) {
    let s = 0,
      a = 0.56,
      g = 1;
    for (let i = 0; i < o; i++) {
      let n = 1 - Math.abs(2 * this.noise(x, z) - 1);
      n *= n;
      s += a * n * g;
      g = clamp(n * 1.7, 0.25, 1);
      a *= 0.5;
      const X = x * 1.7 - z * 1.15 + 5.3;
      z = x * 1.15 + z * 1.7 + 1.9;
      x = X;
    }
    return s;
  },
  /* острые вершины: рог над долиной за полосой и ещё шесть */
  horns: [
    [-1100, -8000, 3000, 1.15],
    [2300, -8700, 2000, 0.95],
    [4000, -3600, 2050, 1.0],
    [-4000, 1200, 2100, 1.0],
    [4200, 4800, 2150, 1.0],
    [-4300, 7600, 1950, 1.0],
    [-3800, -4600, 1900, 1.0]
  ],
  raw(x, z) {
    return Roads.notch(x, z, this.wild(x, z));
  },
  /* острова и берег: гор внизу нет, из моря торчат скалы */
  rocks: [
    [-5700, -5200, 620, 900],
    [5600, -6900, 760, 1100],
    [6100, 600, 540, 800],
    [-6000, 900, 480, 760],
    [5900, 7900, 900, 1300],
    [-5600, 6900, 560, 900],
    [-300, -7600, 1050, 1500],
    [5450, 3060, 420, 1080],
    [-5450, 3060, 420, 1080]
  ],
  isle(x, z) {
    let h = 0,
      under = 0;
    for (const [a, b, top, R] of this.rocks) {
      if (this.kind === 'coast' && (a > 0 || b === 3060)) continue;
      const q = Math.atan2(z - b, x - a),
        /* берег с бухтами и мысами, а не круг */
        r = (Math.hypot(x - a, z - b) / R) * (1 + 0.16 * Math.sin(3 * q + a) + 0.1 * Math.sin(5 * q + b) + 0.06 * Math.sin(9 * q));
      if (r >= 1.35) continue;
      /* за берегом дно уходит вниз: край у воды получается ровным */
      if (r >= 1) {
        under = -60 * (r - 1) - 3;
        continue;
      }
      const n = this.ridge(x / 900 + a, z / 900 + b, 4),
        s = this.ridge(x / 330 + b, z / 330 + a, 3),
        k = 1 - r;
      h = Math.max(h, top * Math.pow(k, 1.12) * (0.34 + 1.22 * n) + (s - 0.4) * 300 * Math.pow(k, 0.8) * clamp(k * 5, 0, 1) + 60 * Math.min(k, 0.12));
    }
    return h || under;
  },
  /* пустыня: плоские красные горы ступенями */
  mesa(x, z) {
    const h = this.steep(x, z) * 0.5;
    if (h <= 0) return 0;
    const t = h / 120,
      f = Math.floor(t),
      a = t - f,
      k = a < 0.3 ? a * 0.35 : a < 0.62 ? 0.105 + ((a - 0.3) / 0.32) * 0.83 : 0.935 + (a - 0.62) * 0.17;
    return (f + k) * 120;
  },
  wild(x, z) {
    if (this.kind === 'sand') return this.mesa(x, z);
    return this.steep(x, z);
  },
  /* край долины у каждой местности свой: где-то горы отступают, где-то подходят ближе. У дороги в тоннель всё как было */
  wide(x, z) {
    const s = x > 0 ? 0 : 2.1,
      w = clamp((Math.abs(z - Roads.Z) - 450) / 700, 0, 1),
      /* подножие идёт волнами, а не по линейке */
      foot = w * 420 * this.noise(z / 540 + s, 7.3);
    if (this.kind === 'sand') return w * 1250 * (0.5 + 0.5 * Math.sin(z / 1500 + s)) + foot;
    if (this.kind === 'snow') return w * 760 * (0.5 + 0.5 * Math.sin(z / 640 + s * 1.7)) + foot;
    if (this.kind === 'coast') return w * 900 * (0.5 + 0.5 * Math.cos(z / 2100 + s)) + foot;
    return foot;
  },
  steep(x, z) {
    if (this.kind === 'isle') return this.isle(x, z);
    /* у моря хребет не обрывается стеной, а спускается к берегу */
    const shore = this.kind === 'coast' ? (x + 1500 + 700 * (this.noise(z / 700 + 5, 1.7) - 0.5)) * 1.25 : 1e5;
    if (shore <= 0) return this.isle(x, z);
    return Math.max(this.range(x, z, shore), this.kind === 'coast' && x < 1600 ? this.isle(x, z) : 0);
  },
  range(x, z, shore) {
    const t = Math.min(shore, Math.max(Math.abs(x) - this.floor(z) - this.wide(x, z), (-4300 - 520 * this.noise(x / 610 + 2, 3.1) - z) * 0.8));
    if (t <= 0) return 0;
    const wx = (this.noise(x / 900 + 3, z / 900) - 0.5) * 520,
      wz = (this.noise(x / 900, z / 900 + 9) - 0.5) * 520,
      k = clamp(t / mix(2700, 3900, clamp((z - 3300) / 2700, 0, 1)), 0, 1),
      n = this.ridge((x + wx) / 2300 + 7, (z + wz) / 2300, 5);
    let h =
      Math.pow(k, 1.3) * (160 + 1750 * n) +
      Math.min(t, 900) * 0.16 * (0.4 + 1.2 * this.noise(x / 520, z / 520)) +
      (n - 0.35) * 420 * Math.sqrt(k);
    for (const [a, b, top, s] of this.horns) {
      const dx = x + wx * 0.3 - a,
        dz = z + wz * 0.3 - b,
        r = Math.hypot(dx, dz),
        q = Math.atan2(dz, dx),
        f = 1 + 0.2 * Math.cos(3 * q + a) + 0.1 * Math.cos(5 * q + b),
        y =
          (top - Math.pow(r, 0.96) * 1.32 * s * f - (0.55 - n) * 260 * clamp(r / 500, 0, 1)) *
          clamp(t / 1100, 0, 1),
        d = clamp(0.5 + (y - h) / 260, 0, 1);
      h = mix(h, y, d) + 65 * d * (1 - d);
    }
    /* промоины и рёбра поменьше: чем выше, тем резче */
    const e = clamp((h - 160) / 700, 0, 1);
    if (e > 0) h += (this.ridge((x + wz) / 760 + 31, (z - wx) / 760 + 4, 3) - 0.42) * 620 * e;
    return Math.max(0, h) * clamp(t / 70, 0, 1);
  },
  /* сетка: рядом с долиной мелкая, дальше крупная */
  X0: 7290,
  Z0: -9400,
  NZ: 221,
  SZ: 100,
  NX: 123,
  /* клетки поровну: склоны теперь дальше от оси, мелкая сетка нужна везде */
  xi(i) {
    return -7290 + (i * 14580) / 122;
  },
  col(x) {
    return ((x + 7290) * 122) / 14580;
  },
  plan() {
    const H = (this.H = new Float32Array(this.NX * this.NZ));
    for (let j = 0; j < this.NZ; j++)
      for (let i = 0; i < this.NX; i++) H[j * this.NX + i] = this.raw(this.xi(i), this.Z0 + j * this.SZ);
    if (this.kind !== 'isle') Carve.shape(H, this.NX, this.NZ, 14580 / 122, this.SZ);
  },
  at(x, z) {
    if (Math.abs(x) < 1180 && z > -4300) return 0;
    if (!this.H) this.plan();
    const u = clamp(this.col(x), 0, this.NX - 1.001),
      v = clamp((z - this.Z0) / this.SZ, 0, this.NZ - 1.001),
      i = Math.floor(u),
      j = Math.floor(v),
      a = u - i,
      b = v - j,
      H = this.H,
      k = j * this.NX + i,
      p = H[k],
      q = H[k + 1],
      r = H[k + this.NX],
      s = H[k + this.NX + 1];
    return Math.max(0, a + b < 1 ? p + (q - p) * a + (r - p) * b : s + (r - s) * (1 - a) + (q - s) * (1 - b));
  },
  /* где солнце закрыто хребтом: тень считаем один раз */
  shade() {
    const S = new Float32Array(this.H.length),
      L = Paint.u.uSun.value,
      d = Math.hypot(L.x, L.z),
      dx = (L.x / d) * 130,
      dz = (L.z / d) * 130,
      up = (L.y / d) * 130;
    for (let j = 0; j < this.NZ; j++)
      for (let i = 0; i < this.NX; i++) {
        let x = this.xi(i),
          z = this.Z0 + j * this.SZ,
          y = this.H[j * this.NX + i],
          o = 1;
        for (let k = 1; k < 20 && o > 0; k++) {
          x += dx;
          z += dz;
          y += up;
          if (Math.abs(x) > 7200 || z < -9300 || z > 12500) break;
          o = Math.min(o, 1 - (this.at(x, z) - y) / (18 + k * 7));
        }
        S[j * this.NX + i] = clamp(o, 0, 1);
      }
    return S;
  },
  /* солнце сдвинулось: пересчитать, где лежит тень хребтов */
  relight() {
    if (!this.sh) return;
    this.sh.array.set(this.shade());
    this.sh.needsUpdate = true;
  },
  build() {
    const g = new THREE.Group(),
      N = this.NX,
      m = Paint.rock(),
      P = [],
      n = this.NZ;
    this.plan();
    Carve.dirty = true;
    Paint.u.uSea.value = this.kind === 'isle' ? 1 : this.kind === 'coast' ? 2 : 0;
    for (let j = 0; j < n; j++)
      for (let i = 0; i < N; i++) P.push(this.xi(i), this.H[j * N + i], this.Z0 + j * this.SZ);
    const pos = new THREE.Float32BufferAttribute(P, 3),
      all = [],
      cell = (i, j) => {
        if (Roads.hole(i, j)) return [];
        const k = j * N + i;
        return Math.max(this.H[k], this.H[k + 1], this.H[k + N], this.H[k + N + 1]) > 0
          ? [k, k + N, k + 1, k + 1, k + N, k + N + 1]
          : [];
      };
    for (let j = 0; j < n - 1; j++) for (let i = 0; i < N - 1; i++) all.push(...cell(i, j));
    const base = new THREE.BufferGeometry();
    base.setAttribute('position', pos);
    base.setIndex(all);
    base.computeVertexNormals();
    const nor = base.attributes.normal,
      sh = (this.sh = new THREE.Float32BufferAttribute(this.shade(), 1));
    this.count = all.length / 3;
    for (let b = 0; b < n - 1; b += 22)
      for (const [i0, i1] of [
        [0, 31],
        [31, 61],
        [61, 92],
        [92, N - 1]
      ]) {
        const I = [],
          B = new THREE.Box3(),
          v = new THREE.Vector3();
        for (let j = b; j < Math.min(n - 1, b + 22); j++)
          for (let i = i0; i < i1; i++)
            for (const k of cell(i, j)) {
              I.push(k);
              B.expandByPoint(v.fromBufferAttribute(pos, k));
            }
        if (!I.length) continue;
        const q = new THREE.BufferGeometry();
        q.setAttribute('position', pos);
        q.setAttribute('normal', nor);
        q.setAttribute('aShade', sh);
        q.setIndex(I);
        q.boundingSphere = B.getBoundingSphere(new THREE.Sphere());
        const w = new THREE.Mesh(q, m);
        w.renderOrder = 10.5;
        g.add(w);
      }
    return g;
  },
  /* дальняя цепь вершин по кругу. Стоит на месте: летишь к ней — она растёт. До неё не долететь, граница карты раньше */
  chain() {
    const P = [],
      I = [],
      A = 168,
      R = [10600, 11800, 13000, 14400, 16000, 18500],
      T = [-160, 0.42, 0.8, 1, 0.72, 0.2];
    for (let r = 0; r < 6; r++)
      for (let a = 0; a <= A; a++) {
        const q = ((a % A) / A) * Math.PI * 2,
          j = 1 + (this.hash(a % A, r * 7) - 0.5) * 0.05,
          x = Math.cos(q) * R[r] * j,
          z = Math.sin(q) * R[r] * j,
          h = r ? T[r] * (650 + 3100 * this.ridge(x / 5200 + 20, z / 5200 + 20, 4)) : -160;
        P.push(x, h, z);
      }
    for (let r = 0; r < 5; r++)
      for (let a = 0; a < A; a++) {
        const k = r * (A + 1) + a;
        I.push(k, k + A + 1, k + 1, k + 1, k + A + 1, k + A + 2);
      }
    for (let i = 0; i < I.length; i += 3) {
      const t = I[i + 1];
      I[i + 1] = I[i + 2];
      I[i + 2] = t;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.setIndex(I);
    g.computeVertexNormals();
    g.setAttribute('aShade', new THREE.Float32BufferAttribute(new Float32Array(P.length / 3).fill(1), 1));
    const m = new THREE.Mesh(g, Paint.rock());
    m.frustumCulled = false;
    m.renderOrder = 10.6;
    m.scale.set(1.24, 1.12, 1.24);
    m.position.set(0, 0, 1600);
    return m;
  }
};
