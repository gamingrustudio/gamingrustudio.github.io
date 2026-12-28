/* Board 121.5 — crowd.js: Traffic — машины на всех дорогах, пробки на главных. Folks — люди на тротуарах, площадях и в парках.
   Живут только рядом с самолётом: остальных никто не видит, и телефон их не считает */
'use strict';

/* перекрёстки со светофором: x, z, половина ширины дороги север-юг и дороги запад-восток */
const CROSS = [
  [770, 3060, 10, 10, 'ew'],
  [770, -1200, 10, 7, 'e']
];

class Traffic {
  constructor(scene) {
    this.scene = scene;
    this.L = [];
    this.t = (Date.now() / 1000) % 100000;
    this.pools = {};
    this.X = CROSS.slice();
  }
  /* дорога: откуда, куда, расстояние между машинами, скорость, пробка ли */
  add(x0, z0, x1, z1, gap, v, jam) {
    const l = Math.hypot(x1 - x0, z1 - z0);
    this.L.push({
      x: x0,
      z: z0,
      ux: (x1 - x0) / l,
      uz: (z1 - z0) / l,
      l,
      gap,
      v,
      jam: jam ? 1 : 0,
      id: this.L.length * 37,
      H: new Float64Array(768).fill(NaN)
    });
  }
  build() {
    const K = Kit,
      C = [
        '#f2f3f4',
        '#c9ced2',
        '#30363c',
        '#8d959b',
        '#b4302a',
        '#2c5a8c',
        '#d9a127',
        '#46664a',
        '#e6e2d8',
        '#5b2a2f'
      ].map((c) => new THREE.Color(c));
    this.C = C;
    const mk = (n, g, m) => {
      const q = new THREE.InstancedMesh(g, m || K.mat(), n);
      q.count = 0;
      q.frustumCulled = false;
      q.renderOrder = 10;
      q.setColorAt(0, C[0]);
      q.max = n;
      this.scene.add(q);
      return q;
    };
    this.pools = {
      a3: mk(10, Forge.auto(3), Forge.gloss()),
      far: mk(1500, K.geo.auto),
      van: mk(60, K.geo.van, Forge.gloss()),
      plow: (Nature.plows = mk(12, Nature.plow(), Forge.gloss()))
    };
    /* вид машины и как часто он встречается */
    this.often = [
      ['sedan', 14],
      ['hatch', 14],
      ['city', 12],
      ['cross', 12],
      ['wagon', 7],
      ['suv', 7],
      ['mini', 6],
      ['lux', 4],
      ['retro', 4],
      ['pick', 4],
      ['jeep', 3],
      ['coupe', 3],
      ['sport', 2],
      ['taxi', 6],
      ['cop', 2]
    ];
    this.kinds = [];
    for (const [k, n] of this.often) for (let i = 0; i < n; i++) this.kinds.push(k);
    for (const [k] of this.often) {
      this.pools[k] = mk(8, Forge.model(k), Forge.gloss());
      this.pools[k + '_'] = mk(26, Forge.model(k + '_'), Forge.gloss());
    }
    this.own = { taxi: new THREE.Color('#e2a41c'), cop: C[0] };
  }
  /* случайные числа машины считаем один раз и помним */
  luck(q, k) {
    const i = (k & 255) * 3,
      H = q.H;
    if (H[i] !== k) {
      H[i] = k;
      H[i + 1] = Kit.hash(k, q.id);
      H[i + 2] = Kit.hash(q.id, k + 3);
    }
    return i;
  }
  /* светофоры: у каждого перекрёстка своё начало, время общее */
  lamp(j, along) {
    const t = (this.t + j * 11) % 32;
    if (along === 'z') return t < 17 ? 'g' : t < 19 ? 'y' : 'r';
    return t < 20 || t > 31 ? 'r' : t < 29 ? 'g' : 'y';
  }
  /* где у дороги стоп-линии */
  stops(q) {
    if (q.stop) return q.stop;
    q.stop = [];
    this.X.forEach(([x, z, A, B], j) => {
      const u = (x - q.x) * q.ux + (z - q.z) * q.uz,
        o = Math.abs((x - q.x) * q.uz - (z - q.z) * q.ux);
      if (o < 9 && u > 24 && u < q.l + 3)
        q.stop.push([u - (Math.abs(q.uz) > 0.7 ? B : A) - 8.6, j, Math.abs(q.uz) > 0.7 ? 'z' : 'x']);
    });
    return q.stop;
  }
  /* машина держит дистанцию: ускорение от своей скорости v, желаемой v0, расстояния gap и скорости переднего */
  static pull(v, v0, gap, vl) {
    const s = 2 + Math.max(0, v * 1.0 + (v * (v - vl)) / 6.4),
      f = v / Math.max(v0, 0.1);
    return clamp(2.6 * (1 - f * f * f * f - (s / Math.max(gap, 0.4)) * (s / Math.max(gap, 0.4))), -8.5, 2.6);
  }
  /* рядом с игроком машины едут по-настоящему: тормозят за передним, стоят на красный, потом догоняют */
  flow(q, dt, p, s, me) {
    const W = 420,
      T = this.t,
      go = q.v * T + q.id,
      at = (k) =>
        k * q.gap +
        go +
        (q.H[this.luck(q, k) + 1] - 0.5) * q.gap * (q.jam ? 0.22 : 0.7) +
        (q.jam ? Math.sin(T * 0.35 + k * 0.19) * 1.5 : 0),
      first = !q.sim,
      S = q.sim || (q.sim = []),
      have = q.have || (q.have = new Set());
    if (first) have.clear();
    const k0 = Math.ceil((s - W - go) / q.gap),
      k1 = Math.floor((s + W - go) / q.gap);
    for (let k = k0; k <= k1; k++) {
      if (have.has(k) || (!q.jam && q.H[this.luck(q, k) + 2] > 0.82)) continue;
      const u = at(k);
      if (u < 0 || u > q.l || (!first && Math.abs(u - s) < W - 60 && u > 40)) continue;
      let ok = true;
      if (!first)
        for (const c of S)
          if (Math.abs(c.u - u) < 9) {
            ok = false;
            break;
          }
      if (!ok) continue;
      have.add(k);
      S.push({ k, u, v: q.v, b: 0 });
    }
    for (let i = S.length - 1; i >= 0; i--)
      if (S[i].u > q.l || Math.abs(S[i].u - s) > W + 40) {
        have.delete(S[i].k);
        S.splice(i, 1);
      }
    S.sort((a, b) => b.u - a.u);
    const D = this.stops(q);
    let mu = -1e9,
      mv = 0,
      wait = -1e9;
    if (me) {
      const x = p.x - q.x,
        z = p.z - q.z,
        o = Math.abs(x * q.uz - z * q.ux),
        h = p.head * RAD,
        al = Math.sin(h) * q.ux - Math.cos(h) * q.uz;
      if (o < (p.ride ? 2 + (1 - Math.abs(al)) * 1.6 : 2.3)) {
        mu = x * q.ux + z * q.uz - (p.ride ? 0 : 1.6);
        mv = Math.max(0, p.v * al);
      }
      /* едет по главной: с боковых улиц его пропускают */ if (
        p.main > q.v + 0.5 &&
        Math.abs(al) < 0.3 &&
        p.v > 2
      ) {
        const e = x * q.uz - z * q.ux,
          vv = (Math.sin(h) * q.uz + Math.cos(h) * q.ux) * p.v;
        if (e * vv < 0 && o / p.v < 3.2) wait = x * q.ux + z * q.uz + al * o - 8;
      }
    }
    for (let i = 0; i < S.length; i++) {
      const c = S[i],
        n = at(c.k),
        lag = n - c.u,
        v0 = q.v * (lag > 3 ? 1.22 : 1);
      let a = Traffic.pull(c.v, v0, 1e4, 99);
      if (i)
        a = Math.min(
          a,
          Traffic.pull(
            c.v,
            v0,
            S[i - 1].u - c.u - (q.H[this.luck(q, S[i - 1].k) + 1] > 0.9 ? 7.5 : 5),
            S[i - 1].v
          )
        );
      if (mu > c.u) a = Math.min(a, Traffic.pull(c.v, v0, mu - c.u - 5, mv));
      if (wait > c.u && c.v * c.v < (wait - c.u + 2) * 17)
        a = Math.min(a, Traffic.pull(c.v, v0, wait - c.u + 1, 0));
      if (c.hit) {
        Nature.shove(c, dt);
        if (c.hit && c.hit.t < 3) a = -9;
      }
      for (const [u, j, ax] of D) {
        const d = u - c.u;
        if (d < -0.5 || d > 120) continue;
        /* на перекрёсток не выезжаем, если за ним затор */ const jam =
            i && S[i - 1].u > u && S[i - 1].u - u < 34 && S[i - 1].v < 2,
          g = jam ? 'r' : this.lamp(j, ax);
        if (g === 'g' || (g === 'y' && c.v * c.v > d * 9)) continue;
        if (c.v * c.v > (d + 2) * 17) continue;
        a = Math.min(a, Traffic.pull(c.v, v0, d + 1.5, 0));
      }
      c.b = a < -0.8 ? 1 : 0;
      const w = Math.max(0, c.v + a * dt);
      c.u += ((c.v + w) / 2) * dt;
      c.v = w;
      if (c.u >= n && !q.jam) {
        c.u = n;
        c.v = Math.min(c.v, q.v);
      }
    }
  }
  /* машины живут на чертеже города: игрока тоже переносим туда */
  plan(p) {
    const q = this.pp || (this.pp = {}),
      at = Bend.back(p.x, p.z);
    q.x = at[0];
    q.z = at[1];
    q.y = p.y;
    q.v = p.v;
    q.head = p.head + Bend.turn(at[0], at[1]) / RAD;
    q.main = p.main;
    if (Object.prototype.hasOwnProperty.call(p, 'ride')) q.ride = p.ride;
    else delete q.ride;
    return q;
  }
  step(dt, me0) {
    const p = this.plan(me0),
      P = this.pools,
      e = 1 + Kit.eco,
      on = p.y < 900;
    if (!P.far) return;
    dt = Math.min(dt, 0.1) * (this.rate || 1);
    for (const k in P) {
      P[k].count = 0;
      P[k].visible = on;
    }
    if (!on) {
      this.t += dt;
      return;
    }
    /* по-настоящему едут только возле игрока, когда он на земле */
    const low = p.y < 40 && Math.abs(p.x) < 4150,
      me = low && Object.prototype.hasOwnProperty.call(p, 'ride') && p.y < 6,
      near = [];
    for (const q of this.L) {
      const dx = p.x - q.x,
        dz = p.z - q.z,
        s = dx * q.ux + dz * q.uz,
        off = Math.abs(dx * q.uz - dz * q.ux);
      if (low && off < 330 && s > -300 && s < q.l + 300) near.push([q, s]);
      else if (q.sim) q.sim = null;
    }
    const n = Math.max(1, Math.ceil(dt / 0.034));
    for (let i = 0; i < n; i++) {
      this.t += dt / n;
      for (const [q, s] of near) this.flow(q, dt / n, p, s, me);
    }
    this.around = near;
    if (this.show) this.show(p);
    const T = this.t,
      eye = this.eye && this.look(this.eye),
      snow = Paint.u.uSnow.value > 0.5,
      R1 = 1900 / (0.6 + 0.4 * e),
      put = (q, k, u, R0, R2, hit) => {
        const x = q.x + q.ux * u,
          z = q.z + q.uz * u,
          X = x - p.x,
          Z = z - p.z,
          d = Math.sqrt(X * X + Z * Z);
        if (d < R0 || d >= R2) return;
        const g = this.luck(q, k),
          h = q.H[g + 1],
          h2 = q.H[g + 2];
        let m = h > 0.9 ? P.van : P.far;
        const kind =
          this.kinds[Math.min(this.kinds.length - 1, Math.floor((h / 0.9) * this.kinds.length))];
        if (h > 0.9) {
          /* зимой половина грузовиков — снегоуборщики */
          if (snow && h2 < 0.42 && d < 420 && P.plow.count < P.plow.max) m = P.plow;
          else if (d < 110 && P.a3.count < P.a3.max) m = P.a3;
        } else if (d < 260 / (0.6 + 0.4 * e)) {
          let w = d < 60 || (eye && Math.abs(x - eye.x) + Math.abs(z - eye.z) < 75) ? P[kind] : P[kind + '_'];
          if (w.count >= w.max) w = P[kind + '_'];
          if (w.count < w.max) m = w;
        }
        if (m.count >= m.max) return;
        const i = m.count++,
          M = m.instanceMatrix.array,
          o = i * 16,
          at = Bend.car(x, z, q.ux, q.uz, Traffic.w),
          ux = at[2],
          uz = at[3];
        if (hit) {
          at[0] += hit.x;
          at[1] += hit.z;
        }
        M[o] = -uz;
        M[o + 1] = 0;
        M[o + 2] = ux;
        M[o + 3] = 0;
        M[o + 4] = 0;
        M[o + 5] = 1;
        M[o + 6] = 0;
        M[o + 7] = 0;
        M[o + 8] = -ux;
        M[o + 9] = 0;
        M[o + 10] = -uz;
        M[o + 11] = 0;
        M[o + 12] = at[0];
        M[o + 13] = 0;
        M[o + 14] = at[1];
        M[o + 15] = 1;
        if (hit) {
          const c = Math.cos(hit.r),
            s = Math.sin(hit.r),
            a0 = M[o],
            a2 = M[o + 2],
            b0 = M[o + 8],
            b2 = M[o + 10];
          M[o] = a0 * c - b0 * s;
          M[o + 2] = a2 * c - b2 * s;
          M[o + 8] = b0 * c + a0 * s;
          M[o + 10] = b2 * c + a2 * s;
        }
        const fine = m !== P.far && m !== P.van && m !== P.a3 && m !== P.plow,
          c =
            m === P.plow ? this.C[0] : h <= 0.9 && this.own[kind]
              ? fine
                ? this.C[0]
                : this.own[kind]
              : this.C[Math.floor(h2 * 10.9) % 10],
          A = m.instanceColor.array;
        A[i * 3] = c.r;
        A[i * 3 + 1] = c.g;
        A[i * 3 + 2] = c.b;
      };
    for (const [q] of near) for (const c of q.sim) put(q, c.k, c.u, 0, 420, c.hit);
    for (const [R0, R2] of [
      [0, 420],
      [420, R1]
    ])
      for (const q of this.L) {
        const dx = p.x - q.x,
          dz = p.z - q.z,
          s = dx * q.ux + dz * q.uz,
          off = Math.abs(dx * q.uz - dz * q.ux);
        if (off > R2 || (q.sim && !R0)) continue;
        const w = Math.sqrt(R2 * R2 - off * off),
          a = Math.max(0, s - w),
          b = Math.min(q.l, s + w);
        if (b <= a) continue;
        const go = q.v * T + q.id,
          k0 = Math.ceil((a - go) / q.gap),
          k1 = Math.floor((b - go) / q.gap);
        for (let k = k0; k <= k1; k++) {
          const g = this.luck(q, k);
          if (!q.jam && q.H[g + 2] > 0.82) continue;
          if (q.sim && q.have.has(k)) continue;
          const u =
            k * q.gap +
            go +
            (q.H[g + 1] - 0.5) * q.gap * (q.jam ? 0.22 : 0.7) +
            (q.jam ? Math.sin(T * 0.35 + k * 0.19) * 1.5 : 0);
          if (u < 0 || u > q.l) continue;
          put(q, k, u, R0, R2);
        }
      }
    for (const k in P) {
      const m = P[k];
      m.visible = m.count > 0;
      if (m.visible) m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true;
    }
  }
  look(e) {
    const at = Bend.back(e.x, e.z);
    return { x: at[0], z: at[1] };
  }
  /* столбы светофоров и лампы */
  posts(S) {
    const K = Kit,
      H = [];
    this.X.forEach(([x, z, a, b, w], J) => {
      Bend.hold(x, z);
      /* едут на север, на юг, на восток, на запад: лампа за перекрёстком справа */ for (const [
        px,
        pz,
        r,
        ax,
        on
      ] of [
        [x + a + 3, z - b - 4, 0, 'z', 1],
        [x - a - 3, z + b + 4, Math.PI, 'z', 1],
        [x + a + 4, z + b + 3, -Math.PI / 2, 'x', w.includes('e')],
        [x - a - 4, z - b - 3, Math.PI / 2, 'x', w.includes('w')]
      ]) {
        if (!on) continue;
        const c = Math.cos(r),
          s = Math.sin(r),
          P = (l, y, f) => [px - c * l + s * f, y, pz + s * l + c * f];
        K.box(px, 0, pz, 0.24, 6.6, 0.24, '#4a5258', 9, 0, 1);
        {
          const q = P(4, 6.3, 0);
          K.box(
            q[0],
            6.3,
            q[2],
            Math.abs(c) > 0.5 ? 8.2 : 0.16,
            0.16,
            Math.abs(c) > 0.5 ? 0.16 : 8.2,
            '#4a5258',
            9,
            0,
            1
          );
        }
        for (const [l, y] of [
          [0, 2.6],
          [6.6, 4.9]
        ]) {
          const q = P(l, y, 0.2);
          K.box(q[0], y, q[2], 0.5, 1.4, 0.5, '#1d2226', 9, 0, 1);
          for (let i = 0; i < 3; i++) {
            const o = P(l, y + 1.16 - i * 0.44, 0.47);
            const at = Bend.put(o[0], o[2]);
            H.push([at[0], o[1], at[1], r + at[2], i, J, ax]);
          }
        }
      }
      for (const s of [-1, 1]) {
        K.land(x + (s * a) / 2, z + s * (b + 4.4), a - 0.8, 0.5, '#f4f4ee', 3);
        K.land(x - s * (a + 4.4), z + (s * b) / 2, 0.5, b - 0.8, '#f4f4ee', 3.1);
      }
      Bend.free();
    });
    const m = new THREE.InstancedMesh(
        new THREE.CircleGeometry(0.21, 16),
        new THREE.MeshBasicMaterial({ color: 0xffffff }),
        H.length
      ),
      o = new THREE.Object3D();
    m.renderOrder = 11;
    m.frustumCulled = false;
    m.whole = true;
    H.forEach((q, i) => {
      o.position.set(q[0], q[1], q[2]);
      o.rotation.y = q[3];
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
      m.setColorAt(i, new THREE.Color(0.1, 0.1, 0.1));
    });
    S.add(m);
    const C = { r: new THREE.Color('#ff3b2f'), y: new THREE.Color('#ffc21a'), g: new THREE.Color('#39e07a') },
      off = new THREE.Color('#2b2f33');
    let was = '';
    this.show = () => {
      const k = this.X.map((_, j) => this.lamp(j, 'z') + this.lamp(j, 'x')).join();
      if (k === was) return;
      was = k;
      H.forEach((q, i) => {
        const c = 'ryg'[q[4]];
        m.setColorAt(i, this.lamp(q[5], q[6]) === c ? C[c] : off);
      });
      m.instanceColor.needsUpdate = true;
    };
  }
}

Traffic.w = [0, 0, 0, 0];

class Folks {
  constructor(scene) {
    this.scene = scene;
    this.L = [];
    this.t = (Date.now() / 1000) % 100000;
    this.left = 0;
    this.live = [];
  }
  /* n человек ходят туда и обратно по отрезку. stay — стоят и разговаривают */
  walk(x0, z0, x1, z1, n) {
    this.L.push([x0, z0, x1, z1, n, 0]);
  }
  stay(x, z, w, l, n) {
    this.L.push([x, z, w, l, n, 1]);
  }
  build() {
    this.M = [1, 2, 3, 4, 5, 6, 9, 10, 11, 12, 13, 14, 15, 16, 7, 8, 17, 18].map((i) => {
      const m = Crew.mesh('n' + i, 70);
      this.scene.add(m);
      return m;
    });
    /* бабушки, дедушки и дети: рост и скорость свои */
    this.kin = Object.keys(Family.K);
    for (const k of this.kin) {
      const m = Crew.mesh(k, 30);
      this.scene.add(m);
      this.M.push(m);
    }
    this.o = new THREE.Object3D();
  }
  step(dt, p) {
    this.t += dt;
    const on = p.y < 300,
      D = 420 / (1 + Kit.eco * 0.6);
    Crew.far.value = D * 0.9;
    const n = this.n || (this.n = new Uint16Array(this.M.length));
    if (!this.V) {
      this.V = new Float32Array(400 * 11);
      this.num = 0;
    }
    /* раз в полсекунды набираем тех, кто рядом: сначала ближних */
    if ((this.left -= dt) <= 0) {
      this.left = 0.5;
      let m = 0;
      n.fill(0);
      if (on)
        for (let r = 0; r < 2; r++)
          for (let id = 0; id < this.L.length; id++) {
            const q = this.L[id],
              s = q[5],
              d =
                Math.abs((s ? q[0] : (q[0] + q[2]) / 2) - p.x) +
                Math.abs((s ? q[1] : (q[1] + q[3]) / 2) - p.z);
            if (r ? d <= D * 0.5 || d > D * 1.2 : d > D * 0.5) continue;
            for (let k = 0; k < q[4] && m < 400; k++) {
              const h = Kit.hash(id, k),
                w = (h * 57.3) % 1,
                /* из десяти прохожих трое — пожилые или дети */
                old = (h * 311.7) % 1 < 0.3,
                i = s && h < 0.6 ? 14 + ((k + id) % 4) : old ? 18 + Math.floor(w * this.kin.length) : Math.floor(w * 14);
              if (n[i] >= (i < 18 ? 48 : 26)) continue;
              n[i]++;
              const g = Kit.hash(k + 5, id),
                o = m++ * 11,
                V = this.V;
              V[o] = i;
              V[o + 9] = h;
              V[o + 10] = g;
              if (s && i > 13 && i < 18) {
                V[o + 1] = 1;
                V[o + 2] = q[0] + (h - 0.3) * q[2] * 1.6 - q[2] * 0.15;
                V[o + 3] = q[1] + (g - 0.5) * q[3];
                V[o + 6] = Math.sin(g * 6.3);
                V[o + 7] = Math.cos(g * 6.3);
              } else {
                const x0 = s ? q[0] + (g - 0.5) * q[2] : q[0] + (g - 0.5) * 2.4,
                  z0 = s ? q[1] - q[3] / 2 : q[1],
                  x1 = s ? q[0] + (h - 0.3) * q[2] : q[2] + (g - 0.5) * 2.4,
                  z1 = s ? q[1] + q[3] / 2 : q[3],
                  l = Math.hypot(x1 - x0, z1 - z0) || 1;
                V[o + 1] = 0;
                V[o + 2] = x0;
                V[o + 3] = z0;
                V[o + 6] = (x1 - x0) / l;
                V[o + 7] = (z1 - z0) / l;
                V[o + 8] = l;
              }
            }
          }
      this.num = m;
    }
    n.fill(0);
    const V = this.V,
      T = this.t;
    if (on)
      for (let j = 0; j < this.num; j++) {
        const o = j * 11,
          i = V[o];
        let x = V[o + 2],
          z = V[o + 3],
          sx = V[o + 6],
          cz = V[o + 7],
          y = 0;
        if (!V[o + 1]) {
          const l = V[o + 8],
            slow = i < 18 ? 1 : i < 23 ? 0.55 : 0.85,
            q = (T * slow * (1.1 + V[o + 10] * 0.5) + V[o + 9] * 997) % (2 * l),
            back = q > l,
            u = back ? 2 * l - q : q;
          x += sx * u;
          z += cz * u;
          if (back) {
            sx = -sx;
            cz = -cz;
          }
          y = 0;
          if (this.zoo && (V[o + 9] * 997) % 1 < 0.14 && Math.abs(x - p.x) + Math.abs(z - p.z) < 260)
            this.zoo.pet(Math.floor(V[o + 9] * 1e5), x, z, sx, cz, T);
        }
        if (p.ride) {
          /* отскакивает от машины, на сигнал дальше */ const X = x - p.x,
            Z = z - p.z,
            d = Math.hypot(X, Z) || 1,
            R = (4 + Math.abs(p.v) * 0.12) * p.ride;
          if (d < R) {
            x += (X / d) * (R - d);
            z += (Z / d) * (R - d);
            sx = X / d;
            cz = Z / d;
          }
        }
        const A = this.M[i].instanceMatrix.array,
          a = n[i]++ * 16;
        const S = i < 18 ? 1 : Family.K[this.kin[i - 18]][2];
        A[a] = cz * S;
        A[a + 2] = -sx * S;
        A[a + 5] = S;
        A[a + 8] = sx * S;
        A[a + 10] = cz * S;
        A[a + 12] = x;
        A[a + 13] = y;
        A[a + 14] = z;
        A[a + 15] = 1;
      }
    for (let i = 0; i < this.M.length; i++) {
      const m = this.M[i];
      m.count = n[i];
      m.visible = n[i] > 0;
      if (n[i]) m.instanceMatrix.needsUpdate = true;
    }
  }
}

/* места вокруг аэропорта, где раньше было пусто: x, z, ширина, длина */
const FIELDS = [
  ['beach', 80, 5350, 200, 320],
  ['depot', 400, 420, 250, 560],
  ['museum', 380, 1150, 240, 420],
  ['golf', 390, 2150, 300, 1100],
  ['farm', -390, 520, 250, 620],
  ['solar', -400, 1230, 230, 420],
  ['camp', -400, 1880, 230, 420],
  ['vines', -400, 2620, 240, 620],
  ['range', -545, -1900, 150, 900],
  ['gardens', -545, -900, 140, 620]
];
class Fields {
  constructor(folks) {
    this.F = folks;
    let s = 1717;
    this.R = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (const [k, x, z, w, l] of FIELDS) if (this[k]) this[k](x, z, w, l);
  }
  pick(a) {
    return a[Math.floor(this.R() * a.length)];
  }
  hedge(x, z, w, l, k, n) {
    for (let i = 0; i < n; i++) {
      const t = (i / n) * 2 * (w + l),
        q =
          t < w
            ? [t - w / 2, -l / 2]
            : t < w + l
              ? [w / 2, t - w - l / 2]
              : t < 2 * w + l
                ? [w / 2 - (t - w - l), l / 2]
                : [-w / 2, l / 2 - (t - 2 * w - l)];
      Grove.add(k, x + q[0], z + q[1], 0.8 + this.R() * 0.35);
    }
  }
  /* склады: ворота, фуры, контейнеры */
  depot(x, z, w, l) {
    const K = Kit,
      R = this.R;
    K.land(x, z, w, l, '#85898b', 1.6);
    this.hedge(x, z, w + 16, l + 16, 'birch', 46);
    for (let i = 0; i < 4; i++) {
      const Z = z - l / 2 + 80 + i * 134;
      K.box(x + 40, 0, Z, 130, 9, 78, this.pick(['#c3cad0', '#d6cdbd', '#aebdc4', '#cfd6d2']), 9);
      K.box(x + 40, 9, Z, 124, 0.8, 72, '#8b959c');
      for (let k = 0; k < 7; k++) {
        K.box(x - 25.6, 0.8, Z - 32 + k * 10.6, 0.6, 4.4, 5.4, '#3d5f7d', 9, 0, 1);
        if (R() < 0.6) {
          K.box(
            x - 38,
            1,
            Z - 32 + k * 10.6,
            13,
            3,
            2.6,
            this.pick(['#e9edf0', '#c4342c', '#2f6a8c', '#e0a21a']),
            9,
            0,
            1
          );
          K.box(x - 47, 0.6, Z - 32 + k * 10.6, 2.6, 2.8, 2.5, '#30363c', 9, 0, 1);
        }
      }
    }
    for (let i = 0; i < 60; i++)
      K.box(
        x - 100 + (i % 4) * 7.4,
        Math.floor(R() * 3) * 2.6,
        z - l / 2 + 30 + Math.floor(i / 4) * 34,
        2.6,
        2.6,
        12,
        this.pick(['#b4452f', '#2f6a8c', '#d49a2a', '#4b7d4a', '#8b8f94']),
        9,
        0,
        1
      );
    this.F.stay(x - 60, z, 60, l - 60, 22);
  }
  /* музей старых самолётов на траве */
  museum(x, z, w, l) {
    const K = Kit;
    K.land(x, z, w, l, '#7f9a5c', 1.6);
    this.hedge(x, z, w, l, 'oak3', 40);
    K.land(x, z, 8, l, '#cdbf9c', 1.7);
    K.land(x, z + 40, w, 7, '#cdbf9c', 1.7);
    K.box(x + 60, 0, z + l / 2 - 50, 80, 12, 54, '#d8dfe3', 2);
    K.roof(x + 60, 12, z + l / 2 - 50, 86, 8, 58, '#6d7881');
    this.planes = [
      [x - 62, 0, z - 120, 0.7],
      [x + 60, 0, z - 110, -0.5],
      [x - 60, 0, z - 20, 0.6],
      [x + 64, 0, z - 20, -0.8],
      [x - 60, 0, z + 100, 0.9]
    ];
    this.F.stay(x, z, w * 0.7, l * 0.8, 46);
  }
  golf(x, z, w, l) {
    const K = Kit,
      R = this.R;
    K.land(x, z, w, l, '#6f9c50', 1.6);
    for (let i = 0; i < 7; i++) {
      const X = x + (i % 2 ? 70 : -70),
        Z = z - l / 2 + 90 + i * 150;
      K.land(X, Z, 60, 170, '#83b45e', 1.7, (R() - 0.5) * 0.5);
      K.land(X + 6, Z - 60, 30, 26, '#9bd073', 1.8, 0.4);
      K.land(X - 28, Z - 40, 16, 12, '#e2d3a2', 1.8, 0.7);
      K.box(X + 6, 0, Z - 60, 0.2, 5, 0.2, '#f4f4ee', 9, 0, 1);
      K.box(X + 7, 4, Z - 60, 2, 1, 0.1, '#c4342c', 9, 0, 1);
    }
    K.land(x + 10, z + 60, 70, 46, '#3f7fa8', 1.75, 0.5);
    K.box(x - 110, 0, z + l / 2 - 50, 40, 6, 22, '#efe5cf', 4);
    K.roof(x - 110, 6, z + l / 2 - 50, 44, 6, 26, '#7a3a2c');
    for (let i = 0; i < 150; i++) {
      const X = x + (R() - 0.5) * w,
        Z = z + (R() - 0.5) * l;
      if (Math.abs(Math.abs(X - x) - 70) < 38) continue;
      R() < 0.4 ? Grove.fir(R, X, Z, 0.9) : Grove.leaf(R, X, Z, 1);
    }
    this.F.stay(x, z, w * 0.7, l * 0.8, 30);
  }
  /* ферма: теплицы, амбар, силос, грядки */
  farm(x, z, w, l) {
    const K = Kit,
      R = this.R;
    K.land(x, z, w, l, '#93a765', 1.6);
    for (let i = 0; i < 9; i++)
      K.land(
        x - 60,
        z - l / 2 + 36 + i * 34,
        110,
        24,
        this.pick(['#6e8f3f', '#8a7a45', '#a3a14a', '#5f8a45']),
        1.7
      );
    for (let i = 0; i < 6; i++) {
      K.box(x + 66, 0, z - 230 + i * 40, 70, 3.4, 24, '#cfe3e6', 2);
      K.roof(x + 66, 3.4, z - 230 + i * 40, 25, 3, 71, '#d9eaec', Math.PI / 2);
    }
    K.box(x + 50, 0, z + 90, 30, 9, 50, '#9c3f2e', 9);
    K.roof(x + 50, 9, z + 90, 34, 9, 54, '#5a4a40');
    for (const a of [0, 13]) {
      K.box(x + 86 + a, 0, z + 80, 9, 17, 9, '#c9d0d4', 9);
      K.box(x + 86 + a, 0, z + 80, 9, 17, 9, '#d6dcdf', 9, Math.PI / 4, 1);
    }
    K.box(x + 40, 0, z + 170, 16, 7, 12, '#efe6d2', 0);
    K.roof(x + 40, 7, z + 170, 19, 5, 15, '#7a3a2c');
    this.hedge(x, z, w + 12, l + 12, 'oak1', 52);
    for (let i = 0; i < 40; i++)
      Grove.add('oak3', x - 100 + (i % 8) * 13, z + 170 + Math.floor(i / 8) * 14, 0.6);
    this.F.stay(x, z, w * 0.7, l * 0.7, 10);
  }
  solar(x, z, w, l) {
    const K = Kit;
    K.land(x, z, w, l, '#8b9c63', 1.6);
    for (let i = 0; i < 17; i++)
      for (let k = 0; k < 4; k++) {
        const X = x - 80 + k * 53,
          Z = z - l / 2 + 30 + i * 22;
        K.box(X, 1, Z, 48, 1.5, 6, '#1d3553', 9, 0, 1);
        K.box(X, 2.5, Z - 1.6, 48, 0.8, 3, '#27466c', 9, 0, 1);
      }
    K.box(x + 98, 0, z, 9, 4, 14, '#d3d9dc', 9);
    this.hedge(x, z, w + 10, l + 10, 'bush', 60);
  }
  /* кемпинг у ручья */
  camp(x, z, w, l) {
    const K = Kit,
      R = this.R;
    K.land(x, z, w, l, '#86a35e', 1.6);
    K.land(x, z, 7, l, '#cdbf9c', 1.7);
    for (let i = 0; i < 34; i++) {
      const s = i % 2 ? 1 : -1,
        X = x + s * (26 + R() * 62),
        Z = z - l / 2 + 20 + Math.floor(i / 2) * 23 + R() * 8;
      if (R() < 0.62)
        K.roof(
          X,
          0,
          Z,
          5.4,
          3.4,
          6.5,
          this.pick(['#e0a21a', '#c4342c', '#2f6a8c', '#4b8d4a', '#d8c9a0']),
          R() * 3
        );
      else {
        K.box(X, 0.6, Z, 7, 2.6, 2.8, '#eef1f2', 1, R(), 1);
      }
      if (i % 3 === 0) Grove.fir(R, X + 9, Z + 6, 0.8);
      else Grove.leaf(R, X + 9, Z + 7, 0.8);
    }
    this.hedge(x, z, w, l, 'fir1', 54);
    this.F.stay(x, z, w * 0.7, l * 0.85, 40);
  }
  vines(x, z, w, l) {
    const K = Kit;
    K.land(x, z, w, l, '#a29a66', 1.6);
    for (let i = 0; i < 26; i++)
      K.box(x, 0, z - l / 2 + 40 + i * 21, w - 30, 1.7, 1.6, i % 2 ? '#4d7336' : '#577d3b', 9, 0, 1);
    K.box(x + 80, 0, z - l / 2 + 16, 34, 8, 16, '#e8d9b8', 0);
    K.roof(x + 80, 8, z - l / 2 + 16, 20, 6, 38, '#a34e33', Math.PI / 2);
    this.hedge(x, z, w + 10, l + 10, 'oak3', 46);
    this.F.stay(x, z, w * 0.6, l * 0.7, 8);
  }
  /* учебный аэроклуб: трава, планёры, вышка */
  range(x, z, w, l) {
    const K = Kit;
    K.land(x, z, w, l, '#8fb067', 1.6);
    K.land(x, z, 26, l - 60, '#a5c07c', 1.7);
    for (let i = 0; i < 5; i++) {
      K.box(x + 52, 0, z - 300 + i * 60, 30, 7, 40, this.pick(['#a8b5ae', '#b9a78f', '#9fb0a2']), 9);
      K.roof(x + 52, 7, z - 300 + i * 60, 34, 5, 43, '#69747c');
    }
    K.box(x + 50, 0, z + 90, 12, 12, 12, '#f0e9da', 1);
    K.box(x + 50, 12, z + 90, 14, 4, 14, '#31505f', 2);
    for (let i = 0; i < 8; i++) {
      K.box(x - 44, 0.6, z - 330 + i * 34, 15, 0.3, 1.2, '#ffffff', 9, 0, 1);
      K.box(x - 44, 0.4, z - 328 + i * 34, 0.9, 1, 7, '#ffffff', 9, 0, 1);
    }
    this.hedge(x, z, w, l, 'birch', 60);
    this.F.stay(x + 20, z, 60, l * 0.8, 16);
  }
  /* дачи */
  gardens(x, z, w, l) {
    const K = Kit,
      R = this.R;
    K.land(x, z, w, l, '#86a35e', 1.6);
    K.land(x, z, 6, l, '#9a968a', 1.7);
    for (let i = 0; i < 16; i++)
      for (const s of [-1, 1]) {
        const X = x + s * 34,
          Z = z - l / 2 + 24 + i * 38;
        K.land(X, Z, 52, 33, this.pick(['#7f9f57', '#8aa962', '#93a04f']), 1.7);
        K.land(X + s * 10, Z + 6, 22, 9, '#7a6240', 1.8);
        K.box(X - s * 8, 0, Z - 4, 7, 3.4, 6, this.pick(['#e8dcc0', '#b9d0c4', '#d8b98f']), 0);
        K.roof(X - s * 8, 3.4, Z - 4, 8, 3, 7, this.pick(['#a34e33', '#5a4a40', '#54606a']));
        Grove.add(this.pick(['oak3', 'oak1', 'birch']), X + s * 17, Z - 9, 0.6);
        Grove.add('bush', X, Z + 12, 1);
      }
    this.F.stay(x, z, w * 0.8, l * 0.9, 18);
  }
}
