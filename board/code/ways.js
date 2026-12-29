/* Board 121.5 — ways.js: Ways — дороги. Дорога здесь не плитка из прямоугольников, а сеть: улицы и перекрёстки между ними.
   Улица тянется одной гладкой лентой по изгибу города, перекрёсток получает скруглённые углы с бордюром.
   Разметку, колею, заплатки, люки, газон и тротуар рисует шейдер, поэтому вся сеть стоит несколько рисований */
'use strict';

/* виды: 0 улица, 1 проспект, 2 шоссе, 3 просёлок с разметкой, 4 деревенская улица */
const Ways = {
  V: [],
  H: [],
  mask: [],
  clear() {
    this.V = [];
    this.H = [];
    this.mask = [];
  },
  /* x, от z, до z, половина ширины, вид. zone — сколько места занимает обочина или тротуар */
  v(x, a, b, half, kind, zone) {
    this.V.push({ c: x, a: Math.min(a, b), b: Math.max(a, b), h: half, k: kind, z: this.side(kind, zone) });
  },
  hz(z, a, b, half, kind, zone) {
    this.H.push({ c: z, a: Math.min(a, b), b: Math.max(a, b), h: half, k: kind, z: this.side(kind, zone) });
  },
  /* есть ли здесь дорога: x и z в мире */
  near(X, Z) {
    const [x, z] = Bend.back(X, Z);
    for (const v of this.V) if (Math.abs(x - v.c) < v.h + v.z + 3 && z > v.a - 8 && z < v.b + 8) return true;
    for (const h of this.H) if (Math.abs(z - h.c) < h.h + h.z + 3 && x > h.a - 8 && x < h.b + 8) return true;
    return false;
  },
  side(kind, zone) {
    return zone === undefined ? [4.5, 3.4, 2.4, 2.4, 1.6][kind] : zone;
  },
  /* перекрёстки: где улица вдоль встречает улицу поперёк. Плечи: 0 север, 1 восток, 2 юг, 3 запад */
  nodes() {
    const M = new Map(),
      at = (x, z) => {
        const k = Math.round(x) + '_' + Math.round(z);
        let n = M.get(k);
        if (!n) M.set(k, (n = { x, z, arm: [null, null, null, null] }));
        return n;
      },
      put = (n, i, r) => {
        if (!n.arm[i] || n.arm[i].h < r.h) n.arm[i] = r;
      };
    for (const v of this.V) v.cut = [];
    for (const h of this.H) h.cut = [];
    for (const v of this.V)
      for (const h of this.H) {
        if (h.c < v.a - 1 || h.c > v.b + 1 || v.c < h.a - 1 || v.c > h.b + 1) continue;
        const n = at(v.c, h.c);
        if (h.c > v.a + 14) put(n, 0, v);
        if (h.c < v.b - 14) put(n, 2, v);
        if (v.c < h.b - 14) put(n, 1, h);
        if (v.c > h.a + 14) put(n, 3, h);
        if (!v.cut.includes(n)) v.cut.push(n);
        if (!h.cut.includes(n)) h.cut.push(n);
      }
    /* концы улиц без перекрёстка закругляем */
    for (const v of this.V)
      for (const [z, i] of [
        [v.a, 2],
        [v.b, 0]
      ])
        if (!v.cut.some((n) => Math.abs(n.z - z) < 14)) {
          const n = at(v.c, z);
          put(n, i, v);
          v.cut.push(n);
        }
    for (const h of this.H)
      for (const [x, i] of [
        [h.a, 1],
        [h.b, 3]
      ])
        if (!h.cut.some((n) => Math.abs(n.x - x) < 14)) {
          const n = at(x, h.c);
          put(n, i, h);
          h.cut.push(n);
        }
    for (const n of M.values()) {
      const m = (i) => (n.arm[i] ? n.arm[i].h : 0),
        s = (i) => (n.arm[i] ? n.arm[i].z : 0),
        w = Math.max(m(0) ? m(0) + s(0) : 0, m(2) ? m(2) + s(2) : 0),
        l = Math.max(m(1) ? m(1) + s(1) : 0, m(3) ? m(3) + s(3) : 0);
      /* докуда тянется перекрёсток по каждому плечу */
      n.end = [l, w, l, w];
      n.count = n.arm.filter(Boolean).length;
      const K = n.arm.filter(Boolean).map((r) => r.k);
      n.city = K.some((k) => k < 2) && !K.includes(2);
    }
    this.N = [...M.values()];
  },
  build(scene) {
    this.nodes();
    this.C = new Map();
    for (const n of this.N) this.cross(n);
    for (const v of this.V) this.strip(v, true);
    for (const h of this.H) this.strip(h, false);
    for (const c of this.C.values()) {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(c.P, 3));
      g.setAttribute('normal', new THREE.Float32BufferAttribute(new Float32Array(c.P.length).map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
      g.setAttribute('aR', new THREE.Float32BufferAttribute(c.R, 4));
      g.setAttribute('aK', new THREE.Float32BufferAttribute(c.K, 2));
      g.computeBoundingSphere();
      /* у городских улиц край ровный, у загородных рваный: его приходится вырезать, а это дорого.
         Поэтому красок две, и город рисуется быстрой */
      const I = [[], []];
      for (let i = 0; i < c.I.length; i += 3) I[c.K[c.I[i] * 2] % 10 < 1.5 ? 0 : 1].push(c.I[i], c.I[i + 1], c.I[i + 2]);
      I.forEach((L, wild) => {
        if (!L.length) return;
        const h = new THREE.BufferGeometry();
        for (const k in g.attributes) h.setAttribute(k, g.attributes[k]);
        h.setIndex(L);
        h.boundingSphere = g.boundingSphere;
        const q = new THREE.Mesh(h, this.mat(wild));
        q.renderOrder = Ways.order;
        q.matrixAutoUpdate = false;
        scene.add(q);
      });
    }
    this.C = null;
  },
  /* куски карты: рисуем только те, что видно */
  chunk(x, z) {
    const k = Math.floor((x + 1900) / 3800) + '_' + Math.floor((z + 1900) / 3800);
    let c = this.C.get(k);
    if (!c) this.C.set(k, (c = { P: [], R: [], K: [], I: [] }));
    return c;
  },
  dot(c, x, z, r, k) {
    const p = Bend.at(x, z);
    c.P.push(p[0], 0, p[1]);
    c.R.push(...r);
    c.K.push(...k);
    return c.P.length / 3 - 1;
  },
  /* как улица подходит к перекрёстку: 0 просто, 1 зебра и стоп-линия, 2 только стоп-линия */
  stop(n, r) {
    if (n.count < 3) return 0;
    if (n.city) return r.k === 1 || n.arm.some((a) => a && a.k === 1) || Kit.hash(n.x * 0.13, n.z * 0.17) < 0.4 ? 1 : 0;
    const top = n.arm.some((a) => a && a.k === 2);
    return r.k === 2 || (!top && r.k === 3) ? 0 : r.k === 4 ? 0 : 2;
  },
  strip(r, up) {
    const L = r.cut.slice().sort((a, b) => (up ? b.z - a.z : a.x - b.x)),
      W = r.h + r.z;
    for (let i = 1; i < L.length; i++) {
      const A = L[i - 1],
        B = L[i],
        /* вдоль улицы: север — это меньше z, поэтому лента вдоль идёт с юга на север */
        a = (up ? -A.z : A.x) + A.end[up ? 0 : 1],
        b = (up ? -B.z : B.x) - B.end[up ? 2 : 3],
        len = b - a;
      if (len < 0.5) continue;
      const still = Math.abs(r.c) < 800 && (up || (Math.abs(A.x) < 800 && Math.abs(B.x) < 800)),
        n = Math.max(1, Math.ceil(len / (still ? 150 : 24))),
        ends = this.stop(A, r) + this.stop(B, r) * 3;
      let c = null,
        k0 = 0,
        last = null;
      for (let j = 0; j <= n; j++) {
        const t = a + (len * j) / n,
          x = up ? r.c : t,
          z = up ? -t : r.c,
          at = Bend.at(x, z);
        const q = c && j > 0 && j < n ? this.chunk(at[0], at[1]) : c;
        const row = (c) => {
          const K = [r.k, ends],
            o = this.dot(c, up ? x - W : x, up ? z : z - W, [-W, t - a, r.h, len], K);
          this.dot(c, up ? x + W : x, up ? z : z + W, [W, t - a, r.h, len], K);
          return o;
        };
        if (!c) c = this.chunk(at[0], at[1]);
        const o = row(c);
        if (j) c.I.push(...(up ? [k0, k0 + 1, o, k0 + 1, o + 1, o] : [k0, k0 + 1, o, k0 + 1, o + 1, o]));
        k0 = o;
        if (last) this.cover(last, at, up ? x : x, z, W, up);
        last = [at[0], at[1]];
        /* перешли в соседний кусок: начинаем там новый ряд */
        if (q && q !== c) {
          c = q;
          k0 = row(c);
        }
      }
    }
  },
  /* где дорога, там трава не растёт */
  cover(p, q, x, z, W, up) {
    const a = Bend.at(up ? x - W : x, up ? z : z - W).slice(),
      b = Bend.at(up ? x + W : x, up ? z : z + W),
      l = Math.hypot(q[0] - p[0], q[1] - p[1]);
    this.mask.push([(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, W * 2, l, '#55595e', 2.57, [b[0] - a[0], b[1] - a[1], q[0] - p[0], q[1] - p[1]]]);
  },
  /* перекрёсток: обходим углы по кругу, скругляем и красим от середины к краю */
  cross(n) {
    const D = [
        [0, -1],
        [1, 0],
        [0, 1],
        [-1, 0]
      ],
      { arm, end } = n,
      w = Bend.at(n.x, n.z),
      c = this.chunk(w[0], w[1]),
      kind = n.city ? 10 : 13,
      lane = arm.every((a) => !a || a.k === 4) ? 14 : kind,
      K = [lane, 0],
      zone = Math.max(...arm.map((a) => (a ? a.z : 0))),
      /* сторона без улицы: насколько далеко стоит её край */
      ext = (i) => Math.max(...[(i + 1) % 4, (i + 3) % 4].map((k) => (arm[k] ? arm[k].h : 0))) || (arm[(i + 2) % 4] || { h: 5 }).h,
      mid = this.dot(c, n.x, n.z, [-6, 0, 0, 0], K),
      put = (p, q, P, Q, e) => this.dot(c, n.x + p * P[0] + q * Q[0], n.z + p * P[1] + q * Q[1], [e, 0, 0, 0], K);
    /* E — край асфальта, O — дальний край тротуара. В скруглённом углу весь тротуар сходится в одну точку */
    const edge = [],
      big = Math.max(...arm.map((a) => (a ? a.h : 0))) > 7 ? 4 : 3;
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4,
        P = D[i],
        Q = D[j],
        a = arm[i],
        b = arm[j],
        L = [];
      let tip = -1;
      if (a && b) {
        const rp = end[i] - b.h,
          rq = end[j] - a.h;
        for (let s = 0; s <= big; s++) {
          const t = (s / big) * 1.5708;
          L.push([end[i] - rp * Math.sin(t), end[j] - rq * Math.cos(t)]);
        }
        tip = put(end[i], end[j], P, Q, Math.max(1, Math.min(rp, rq)));
      } else if (a) L.push([end[i], a.h, end[i], a.h + zone], [0, a.h, 0, a.h + zone]);
      else if (b) L.push([b.h, 0, b.h + zone, 0], [b.h, end[j], b.h + zone, end[j]]);
      else
        for (let s = 0; s <= big; s++) {
          const t = (s / big) * 1.5708,
            x = ext(i) * Math.cos(t),
            y = ext(j) * Math.sin(t);
          L.push([x, y, x + zone * Math.cos(t), y + zone * Math.sin(t)]);
        }
      let E0 = -1,
        O0 = -1;
      L.forEach(([p, q, op, oq], s) => {
        const E = put(p, q, P, Q, 0),
          O = tip < 0 ? put(op, oq, P, Q, zone) : tip;
        if (s) {
          c.I.push(mid, E, E0, E0, E, O);
          if (tip < 0) c.I.push(E0, O, O0);
        }
        if (!s) edge.push([E]);
        if (s === L.length - 1) edge[i].push(E);
        E0 = E;
        O0 = O;
      });
    }
    /* торцы: здесь продолжается улица, бордюра нет */
    for (let i = 0; i < 4; i++) c.I.push(mid, this.dup(c, edge[(i + 1) % 4][0], -5), this.dup(c, edge[i][1], -5));
    const S = Math.max(...end) || 6;
    this.mask.push([w[0], w[1], S * 2, S * 2, '#55595e', 2.57, 0]);
  },
  dup(c, i, e) {
    c.P.push(c.P[i * 3], 0, c.P[i * 3 + 2]);
    c.R.push(e, 0, 0, 0);
    c.K.push(c.K[i * 2], 0);
    return c.P.length / 3 - 1;
  },
  /* ---------- краска ---------- */
  mat(wild) {
    const M = this.M2 || (this.M2 = []);
    if (M[wild]) return M[wild];
    const code = `if (length(vViewPosition) > 620.0) {
      /* издалека видны только полотно, тротуар и общий тон: трещины, люки и стрелки не считаем */
      float s0 = floor(vK.x + 0.5); bool nd = s0 > 9.5; if (nd) s0 -= 10.0; highp float e = nd ? vR.x : abs(vR.x) - vR.z; float n = texture2D(tA, vW.xz / 29.0).r, ae = max(fwidth(e) * 0.7, 0.01);
      vec3 c = (s0 > 3.5 ? vec3(0.185, 0.180, 0.165) : vec3(0.122, 0.127, 0.134)) * (0.87 + 0.20 * n);
      if (!nd && s0 < 2.5 && s0 > 0.5) c = mix(c, vec3(0.60), 0.05);
      diffuseColor.rgb = mix(c, s0 < 1.5 ? vec3(0.440, 0.442, 0.340) : vec3(0.235, 0.215, 0.170), smoothstep(-ae, ae, e));
    } else {
      float st = floor(vK.x + 0.5), ed = floor(vK.y + 0.5), D0 = length(vViewPosition); highp float u = vR.x, v = vR.y; float H = vR.z, nr = 1.0 - smoothstep(60.0, 220.0, D0);
      bool nd = st > 9.5; if (nd) st -= 10.0;
      vec4 n1 = texture2D(tA, vW.xz / 5.3), n2 = texture2D(tB, vW.xz / 61.0), n3 = texture2D(tA, vW.xz / 29.0);
      float e = nd ? u : abs(u) - H; bool city = st < 1.5;
      if (!city) { e += (n1.r - 0.5) * 0.5 + (n3.a - 0.5) * 0.4; ${wild ? 'if (e > (st > 3.5 ? 0.2 : 0.7) + 1.4 * n1.a) discard;' : ''} }
      vec3 c = st > 3.5 ? vec3(0.185, 0.180, 0.165) : vec3(0.122, 0.127, 0.134);
      c *= 0.90 + 0.20 * n3.r;
      /* трещины и заплатки */
      float crack = (1.0 - smoothstep(0.0, 0.005, abs(n2.r - 0.5))) * nr * step(0.66, n3.a); c *= 1.0 - 0.36 * crack;
      float mark = 0.0;
      if (!nd) {
        float au = abs(u), aa = max(fwidth(u) * 0.8, 0.012), av = max(fwidth(v) * 0.8, 0.012);
        float d = (ed == 1.0 || ed == 2.0 || ed == 4.0 || ed == 5.0 || ed == 7.0 || ed == 8.0) ? v : 1000.0, d2 = ed > 2.5 ? vR.w - v : 1000.0;
        bool mine = u > 0.0; float k0 = mod(ed, 3.0), k1 = floor(ed / 3.0);
        float dn = min(d, d2), kn = d < d2 ? k0 : k1; bool in0 = d < d2 ? !mine : mine;
        float pad = kn > 1.5 ? 1.6 : 5.2, open = step(pad, dn);
        /* колея: шины отполировали асфальт */
        float l1 = st > 1.5 ? 2.7 : st > 0.5 ? 3.4 : 3.0, l2 = st > 1.5 && st < 2.5 ? 6.5 : st > 0.5 && st < 1.5 ? 7.6 : 50.0;
        float t1 = min(abs(abs(au - l1) - 0.82), abs(abs(au - l2) - 0.82)); if (st < 3.5) c *= 1.0 - 0.17 * exp(-t1 * t1 * 7.0) * (0.6 + 0.8 * n3.r);
        float oil = min(abs(au - l1), abs(au - l2)); c *= 1.0 - 0.28 * exp(-oil * oil * 14.0) * (1.0 - smoothstep(5.0, 24.0, dn)) * (0.4 + n1.r);
        if (st > 3.5) { float rut = abs(au - 1.1); c *= 1.0 - 0.22 * exp(-rut * rut * 5.0); }
        highp vec2 cl = vec2(floor(v / 13.0), sign(u)), cf = vec2(mod(v, 13.0), au); float hh = fract(sin(dot(cl, vec2(41.7, 17.3)) + floor(vW.x / 97.0) * 3.1 + floor(vW.z / 97.0) * 7.7) * 4375.8);
        if (hh < 0.16 && st < 3.5) { vec2 q0 = vec2(2.0 + hh * 20.0, 0.7 + hh * 12.0), q1 = q0 + vec2(4.0 + hh * 26.0, 1.6 + hh * 9.0), g = min(cf - q0, q1 - cf); float in1 = min(g.x, g.y); if (in1 > 0.0) c *= mix(hh < 0.08 ? 0.72 : 1.20, 0.5, (1.0 - smoothstep(0.03, 0.08, in1)) * nr); }
        /* разметка */
        #define LN(x, w) ((1.0 - smoothstep((w) - aa, (w) + aa, (x))) * min(1.0, (w) * 2.0 / aa))
        if (st < 3.5) {
          float dash = smoothstep(-av, av, 3.0 - mod(v, 9.0)) , solid = 1.0 - smoothstep(24.0, 24.5, dn);
          if (st > 0.5 && st < 2.5) { mark = LN(abs(au - 0.17), 0.065); float lb = st < 1.5 ? 5.5 : 4.6; mark = max(mark, LN(abs(au - lb), 0.065) * max(dash, solid)); }
          else mark = LN(au, 0.065) * max(dash, solid);
          if (st > 0.5) { float ln = st < 1.5 ? 9.1 : min(H - 0.55, 8.7); mark = max(mark, LN(abs(au - ln), 0.065)); }
          mark *= open;
          if (kn > 0.5 && dn < 40.0) {
            float a2 = max(fwidth(dn) * 0.8, 0.012), at = kn > 1.5 ? 0.8 : 4.75;
            if (in0 && au < H - 0.5) mark = max(mark, 1.0 - smoothstep(0.2 - a2, 0.2 + a2, abs(dn - at)));
            if (kn < 1.5 && dn < 3.7 && au < H - 0.35) mark = max(mark, smoothstep(-aa, aa, 0.25 - abs(mod(u, 1.0) - 0.5)) * smoothstep(-a2, a2, 1.45 - abs(dn - 2.1)));
            /* стрелки прямо перед стоп-линией */
            if (st == 1.0 && in0) { float x = min(abs(au - l1), abs(au - l2)), y = dn - 9.0; if (y > 0.0 && y < 4.0) mark = max(mark, y < 1.5 ? smoothstep(-aa, aa, y * 0.34 - x) : smoothstep(-aa, aa, 0.075 - x)); }
          }
        }
        /* люки */
        if (city) { vec2 q = vec2(mod(v, 47.0) - 23.0, u - (st > 0.5 ? 1.75 : 1.4)); float r = length(q); if (r < 0.36) { c = vec3(0.052, 0.052, 0.054) * (0.8 + 0.5 * step(0.5, fract((q.x + q.y) * 6.0))); mark = 0.0; if (r > 0.32) c *= 0.5; } }
      }
      float worn = clamp(0.62 + 0.75 * (n1.a - 0.25) - crack * 0.6, 0.30, 1.0); c = mix(c, vec3(0.66, 0.66, 0.63), mark * mix(0.80, worn, nr));
      if (city) {
        /* лоток, бордюр, газон, плитка */
        float ae = max(fwidth(e) * 0.7, 0.01);
        c *= 1.0 - 0.34 * smoothstep(-0.45, -0.02, e);
        if (e > -ae) { float gr = nd ? 0.0 : step(0.24, e) * step(e, 1.35) * step(5.0, min(v, vR.w - v)); vec3 stone = vec3(0.47, 0.455, 0.42) * (0.8 + 0.35 * n1.r) * (1.0 - 0.5 * nr * step(0.955, fract((nd ? vW.x + vW.z : v) * 0.8)));
          vec3 side = mix(vec3(0.508, 0.479, 0.413), vec3(0.212, 0.367, 0.107), gr); vec3 z = e < 0.24 ? stone : side; if (gr > 0.5 && e > 1.23) z = stone * 0.9; c = mix(c, z, smoothstep(-ae, ae, e)); }
      } else {
        /* обочина: край асфальта крошится в гравий */
        float g = smoothstep(-0.12, 0.10, e); c = mix(c, vec3(0.235, 0.215, 0.170) * (0.62 + 0.8 * n1.r), g);
      }
      diffuseColor.rgb = c; }\n`;
    return (M[wild] = Paint.mix(new THREE.MeshLambertMaterial({ depthTest: false, depthWrite: false }), code + Paint.flatCode, {
      key: 'way' + wild,
      half: 1,
      own: true,
      fh: 'varying vec4 vR; varying vec2 vK;\n' + Paint.air + Paint.wet,
      vh: 'attribute vec4 aR; attribute vec2 aK; varying vec4 vR; varying vec2 vK;\n',
      v: '\n vR = aR; vK = aK;'
    }));
  }
};
