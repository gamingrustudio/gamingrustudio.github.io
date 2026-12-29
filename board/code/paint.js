/* Board 121.5 — paint.js: Paint — всё, что рисует видеокарта сама: земля, скалы, снег, лёд, вода, небо и облака.
   Картинки одни на всех, поэтому памяти уходит мало. uSnow: 0 — лето, 1 — зима */
'use strict';

const Paint = {
  u: {
    tA: { value: null },
    tB: { value: null },
    tC: { value: null },
    uSnow: { value: 0 },
    uGold: { value: 0 },
    /* пустыня: вместо травы песок и барханы, скалы красные */
    uSand: { value: 0 },
    uWet: { value: 0 },
    uLit: { value: 0 },
    tL: { value: null },
    uT: { value: 0 },
    uSun: { value: new THREE.Vector3(-0.58, 0.54, 0.38).normalize() },
    uTop: { value: new THREE.Color() },
    uMid: { value: new THREE.Color() },
    uHor: { value: new THREE.Color() },
    uGlow: { value: new THREE.Color() },
    uVeil: { value: 0.3 },
    uStar: { value: 0 },
    uPuff: { value: new THREE.Color(1, 1, 1) },
    uDim: { value: new THREE.Color(0.6, 0.68, 0.78) },
    uFar: { value: new THREE.Vector2(3000, 26000) },
    uK: { value: 0.5 },
    /* сила теней от облаков */
    uCl: { value: 0 },
    uAur: { value: 0 },
    tE: { value: null },
    /* горы стоят в воде: у подошвы песок и галька */
    uSea: { value: 0 },
    /* свет посадочных фар на земле: где самолёт, куда смотрит, сила */
    uBeam: { value: new THREE.Vector4() },
    uBeamK: { value: 0 }
  },
  /* картинки приходят чуть позже, до этого всё ровного серого цвета */
  load() {
    const u = this.u,
      one = (v) => {
        const t = new THREE.DataTexture(new Uint8Array(v), 1, 1);
        t.needsUpdate = true;
        return t;
      };
    u.tA.value = one([128, 128, 128, 140]);
    u.tB.value = one([128, 128, 0, 128]);
    u.tC.value = one([255, 255, 255, 0]);
    if (!u.tE.value) u.tE.value = one([128, 128, 128, 255]);
    this.ready = false;
    const pic = (n) =>
        new Promise((ok) => {
          const i = new Image();
          i.onload = () => ok(i);
          i.onerror = () => ok(null);
          i.src = PICS[n];
        }),
      S = 512,
      gray = (i) => {
        const c = document.createElement('canvas');
        c.width = c.height = S;
        const x = c.getContext('2d', { willReadFrequently: true });
        if (i) x.drawImage(i, 0, 0, S, S);
        const d = x.getImageData(0, 0, S, S).data,
          o = new Uint8Array(S * S);
        for (let k = 0; k < o.length; k++) o[k] = d[k * 4];
        return o;
      };
    const tex = (d) => {
      const t = new THREE.DataTexture(d, S, S);
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.magFilter = THREE.LinearFilter;
      t.minFilter = THREE.LinearMipmapLinearFilter;
      t.generateMipmaps = true;
      /* чёткость наискосок стоит дорого, а земля всегда лежит наискосок: телефону хватает двух */
      t.anisotropy = matchMedia('(pointer: coarse)').matches ? 2 : 4;
      t.needsUpdate = true;
      return t;
    };
    return Promise.all(['grass', 'rock', 'wood', 'road', 'ice', 'cloud'].map(pic)).then((I) => {
      const [g, r, w, a, c] = I.slice(0, 5).map(gray),
        A = new Uint8Array(S * S * 4),
        B = new Uint8Array(S * S * 4),
        m = S - 1;
      for (let y = 0; y < S; y++)
        for (let x = 0; x < S; x++) {
          const k = y * S + x,
            q = k * 4,
            h = (i, j) => r[((y + j) & m) * S + ((x + i) & m)];
          A[q] = g[k];
          A[q + 1] = r[k];
          A[q + 2] = w[k];
          A[q + 3] = a[k];
          B[q] = clamp(128 + (h(-1, 0) - h(1, 0)) * 2.4, 0, 255);
          B[q + 1] = clamp(128 + (h(0, -1) - h(0, 1)) * 2.4, 0, 255);
          B[q + 2] = c[k];
          B[q + 3] =
            (g[k] +
              g[y * S + ((x + 3) & m)] +
              g[((y + 3) & m) * S + x] +
              g[((y + 3) & m) * S + ((x + 3) & m)]) >>
            2;
        }
      u.tA.value = tex(A);
      u.tB.value = tex(B);
      if (I[5]) {
        const t = new THREE.Texture(I[5]);
        t.minFilter = THREE.LinearMipmapLinearFilter;
        t.generateMipmaps = true;
        t.needsUpdate = true;
        u.tC.value = t;
      }
      this.ready = true;
    });
  },
  /* тени облаков медленно ползут по земле, домам и горам */
  shade:
    'uniform float uCl; uniform float uT; float cloudy(vec3 p) { if (uCl <= 0.0) return 1.0; vec2 q = (p.xz + p.y * vec2(1.07, -0.7)) / 5600.0 + uT * vec2(0.00095, 0.0004); float a = texture2D(tB, q, 3.5).a; return 1.0 - uCl * smoothstep(0.49, 0.60, a); }\n',
  head: 'uniform vec4 uBeam; uniform float uBeamK; float beam(vec3 p) { vec2 q = p.xz - uBeam.xy; float f = dot(q, uBeam.zw), s = dot(q, vec2(-uBeam.w, uBeam.z)) / (5.0 + max(f, 0.0) * 0.20); return uBeamK * smoothstep(2.0, 34.0, f) * exp(-f / 130.0) * exp(-s * s) * smoothstep(24.0, 2.0, p.y); }\n uniform sampler2D tL; uniform float uLit; /* карта света: сколько света от фонарей в этой точке города */ vec3 lit(vec3 p, vec3 n) { vec2 q = (p.xz + n.xz * 5.0 - vec2(-4096.0, -4600.0)) / vec2(8192.0, 16384.0); float h = smoothstep(26.0, 4.0, p.y) * (0.30 + 0.70 * smoothstep(11.0, 6.0, p.y)); return h > 0.001 ? vec3(1.0, 0.56, 0.21) * (texture2D(tL, q).r * h * uLit * 2.0) : vec3(0.0); }\n uniform sampler2D tA; uniform sampler2D tB; uniform float uSnow; uniform float uGold; uniform float uSand; varying vec3 vW; vec3 fall(vec3 c, float n) { float k = uGold * smoothstep(1.02, 1.35, c.g / max(0.001, max(c.r, c.b))); return mix(c, c.g * mix(vec3(1.75, 0.98, 0.20), vec3(1.55, 0.56, 0.16), n), k); }\n',
  /* добавить к обычному материалу место в мире и свой кусок краски после расчёта нормали */
  mix(m, code, o) {
    const old = m.onBeforeCompile,
      q = o || {};
    m.onBeforeCompile = (s, r) => {
      if (old) old.call(m, s, r);
      Object.assign(s.uniforms, this.u);
      s.vertexShader =
        'varying vec3 vW;\n' +
        (q.vh || '') +
        s.vertexShader.replace(
          '#include <project_vertex>',
          `#include <project_vertex>\n vec4 wq = vec4(transformed, 1.0);\n #ifdef USE_INSTANCING\n wq = instanceMatrix * wq;\n #endif\n vW = ${q.own ? 'wq.xyz' : '(modelMatrix * wq).xyz'};` +
            (q.v || '')
        );
      s.fragmentShader =
        this.head +
        (q.fh || '') +
        (/uniform float uT;/.test(q.fh || '') ? this.shade.replace('uniform float uT; ', '') : this.shade) +
        s.fragmentShader.replace(
          '#include <normal_fragment_maps>',
          '#include <normal_fragment_maps>\n { vec3 wn = normalize((vec4(normal, 0.0) * viewMatrix).xyz);\n' +
            /* земля и горы занимают полэкрана. Цвету хватает половинной точности, а место в мире (highp) считаем с полной */
            (q.half ? ' precision mediump float;\n' : '') +
            code +
            (q.dry ? '' : '\n diffuseColor.rgb *= cloudy(vW);') +
            (q.dry ? '' : '\n if (uBeamK > 0.0) totalEmissiveRadiance += diffuseColor.rgb * vec3(1.0, 0.93, 0.78) * beam(vW);') +
            '\n if (uLit > 0.0) totalEmissiveRadiance += (mix(vec3(dot(diffuseColor.rgb, vec3(0.333))), diffuseColor.rgb, 0.62) + 0.022) * lit(vW, wn);\n totalEmissiveRadiance = clamp(totalEmissiveRadiance, 0.0, 8.0);\n }'
        );
    };
    m.customProgramCacheKey = () => 'p' + (q.key || code.length) + (q.own ? 'o' : '');
    return m;
  },
  /* десять видов стекла: цвет и сила отражения. 0 синее, 1 зеркальное серебро, 2 зелёное, 3 бронзовое, 4 золотое зеркало, 5 чёрное, 6 бирюзовое, 7 матовое белое, 8 серое дымчатое, 9 голубое матовое */
  glass: `vec4 pane(float k) { return k < 0.5 ? vec4(0.05, 0.17, 0.30, 0.42) : k < 1.5 ? vec4(0.30, 0.34, 0.37, 0.85) : k < 2.5 ? vec4(0.05, 0.22, 0.17, 0.40) : k < 3.5 ? vec4(0.26, 0.14, 0.06, 0.45) : k < 4.5 ? vec4(0.55, 0.34, 0.09, 0.62) : k < 5.5 ? vec4(0.012, 0.016, 0.022, 0.50) : k < 6.5 ? vec4(0.06, 0.32, 0.36, 0.35) : k < 7.5 ? vec4(0.48, 0.54, 0.56, 0.0) : k < 8.5 ? vec4(0.10, 0.11, 0.13, 0.22) : vec4(0.20, 0.36, 0.48, 0.0); }
    vec3 city(vec3 r) { r.y = max(r.y, -0.2); float az = atan(r.x, r.z), roof = 0.05 + 0.16 * fract(sin(floor(az * 9.0) * 12.9) * 43.7) * step(0.35, fract(sin(floor(az * 9.0) * 7.3) * 91.1)); vec3 s = air(normalize(vec3(r.x, max(r.y, 0.0), r.z))); float c = texture2D(tB, r.xz / (max(r.y, 0.0) + 0.25) * 0.35).a; s = mix(s, vec3(dot(uMid, vec3(0.6)) + 0.12), smoothstep(0.52, 0.75, c) * 0.5 * smoothstep(0.05, 0.3, r.y)); return mix(vec3(0.16, 0.18, 0.19) * (0.35 + dot(uMid, vec3(0.8))), s, smoothstep(roof - 0.015, roof + 0.015, r.y)); }\n`,
  /* свет в окне ночью. a, b, c — случайные числа этого окна, f — точка внутри окна: x слева направо, y снизу вверх.
     Лампа под потолком, поэтому сверху светлее; шторы, ночники и телевизоры делают окна разными */
  room: `vec3 room(float a, float b, float c, vec2 f) { vec3 t = b < 0.52 ? vec3(1.0, 0.50, 0.17) : b < 0.80 ? vec3(1.0, 0.71, 0.40) : b < 0.90 ? vec3(0.30, 0.50, 1.0) * 0.7 : b < 0.96 ? vec3(1.0, 0.86, 0.68) : vec3(0.95, 0.30, 0.35) * 0.6;
      float power = mix(0.34, 1.35, a * a), top = mix(0.42, 1.12, smoothstep(0.0, 1.0, f.y)), side = 1.0 - 0.45 * abs(f.x * 2.0 - 1.0) * step(0.4, c), curtain = c > 0.62 ? mix(0.30, 1.0, smoothstep(0.16, 0.26, abs(f.x - 0.5) < 0.24 ? 1.0 : 0.0)) : 1.0, folds = c > 0.62 ? 0.88 + 0.12 * sin(f.x * 46.0) : 1.0;
      return t * power * top * side * curtain * folds; }
    /* контора: свет горит целыми кусками этажей, холодный и ровный */
    vec3 desk(float a, vec2 f) { return mix(vec3(0.62, 0.78, 1.0), vec3(1.0, 0.86, 0.62), step(0.5, a)) * (0.24 + 0.34 * a) * mix(0.55, 1.15, f.y); }
    /* витрина: полки с товаром, свет сверху */
    vec3 shop(float a, vec2 f) { float shelf = 0.62 + 0.38 * smoothstep(0.10, 0.20, abs(fract(f.y * 3.0) - 0.5)), goods = 0.72 + 0.28 * fract(sin(floor(f.x * 9.0) * 12.9 + floor(f.y * 3.0) * 7.7 + a * 40.0) * 43.7); return vec3(1.0, 0.76, 0.46) * (0.34 + 0.40 * a) * mix(0.45, 1.2, f.y) * shelf * goods; }\n`,
  /* коробка со скруглёнными рёбрами, r — радиус в метрах */
  soft(w, h, d, r) {
    if (Math.min(r === undefined ? 0.018 : r, w * 0.35, h * 0.35, d * 0.35) < 0.0085)
      return new THREE.BoxGeometry(w, h, d);
    const g = new THREE.BoxGeometry(w, h, d, 3, 3, 3),
      P = g.attributes.position,
      N = g.attributes.normal,
      H = [w / 2, h / 2, d / 2],
      v = [0, 0, 0],
      q = Math.min(r === undefined ? 0.018 : r, w * 0.35, h * 0.35, d * 0.35),
      n = new THREE.Vector3();
    for (let i = 0; i < P.count; i++) {
      const p = [P.getX(i), P.getY(i), P.getZ(i)],
        a = p.map((x, k) => {
          const s = Math.sign(x),
            out = Math.abs(Math.abs(x) - H[k]) < 1e-6;
          v[k] = out ? s : 0;
          return out ? s * (H[k] - q) : s * (H[k] - q);
        });
      n.set(...v).normalize();
      P.setXYZ(i, a[0] + n.x * q, a[1] + n.y * q, a[2] + n.z * q);
      const f = [N.getX(i), N.getY(i), N.getZ(i)];
      if (v.filter(Boolean).length > 1) N.setXYZ(i, n.x, n.y, n.z);
      else N.setXYZ(i, ...f);
    }
    return g;
  },
  /* отделка кабины и салона: зерно пластика, светлая кромка на рёбрах, мягкая тень в углах. k — сколько зерна */
  trim(m, k) {
    return this.mix(
      m,
      `vec3 q = abs(wn); vec2 g = q.y > 0.6 ? vW.xz : q.x > 0.6 ? vW.zy : vW.xy; float a = texture2D(tA, g * 2.3).a, b = texture2D(tB, g * 0.9).a; vec2 e = min(vQ, 1.0 - vQ), w = max(fwidth(vQ), vec2(0.00001)); float px = min(e.x / w.x, e.y / w.y), in1 = smoothstep(0.0, 0.16, e.x) * smoothstep(0.0, 0.16, e.y);
      diffuseColor.rgb *= (1.0 + (a - 0.55) * ${(k || 0.32).toFixed(2)} + (b - 0.5) * 0.07) * mix(0.80, 1.03, in1); diffuseColor.rgb += vec3(0.055, 0.060, 0.066) * (1.0 - smoothstep(0.6, 1.9, px));`,
      { key: 'trim' + (k || ''), dry: 1, vh: 'varying vec2 vQ;\n', v: '\n vQ = uv;', fh: 'varying vec2 vQ;\n' }
    );
  },
  /* снег сверху на домах, крышах и деревьях */
  snowy(m, k, key, lo, hi, pre, fh) {
    return this.mix(
      m,
      (pre || '') +
        `${key === 'tree' ? 'diffuseColor.rgb = fall(diffuseColor.rgb, 0.5 + 0.5 * sin(floor(vW.x / 9.0) * 1.7 + floor(vW.z / 9.0) * 2.9)); if (uSnow > 0.5) { float t3 = texture2D(tA, vec2(vW.x + vW.z, vW.y * 1.3) / 7.0).r; diffuseColor.rgb = mix(diffuseColor.rgb * 0.45, vec3(0.84, 0.90, 0.96), smoothstep(0.42, 0.60, t3)); } ' : ''}float s = uSnow * ${k.toFixed(2)} * smoothstep(${lo || 0.25}, ${hi || 0.7}, wn.y); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.70, 0.77, 0.86), s);`,
      { key, fh }
    );
  },
  /* склоны, скалы и вершины */
  rock() {
    const m = new THREE.MeshLambertMaterial({ vertexColors: false });
    return this.mix(
      m,
      `
      float D = length(vViewPosition), near = 1.0 - smoothstep(500.0, 2600.0, D); vec4 big = texture2D(tA, vW.xz / 2900.0), mid = texture2D(tB, vW.xz / 760.0); float n1 = big.r - 0.5, n2 = mid.a - 0.5, y = vW.y + n1 * 260.0 + n2 * 120.0;
      /* картинку кладём на ту сторону склона, что шире: одно обращение вместо двух, а швов не видно, потому что шаг картинки считаем сами */
      vec3 a = abs(wn); float wx = step(a.z, a.x); highp vec2 wb = vec2(n2 * 1.1 + n1 * 0.7, n1 * 0.9 - n2 * 0.6), uv = (wx > 0.5 ? vW.zy : vW.xy + 155.0) / 420.0, gx = (wx > 0.5 ? dFdx(vW).zy : dFdx(vW).xy) / 420.0, gy = (wx > 0.5 ? dFdy(vW).zy : dFdy(vW).xy) / 420.0; uv += wb; vec2 sq = vec2(1.0, 0.55); /* какую из уменьшенных картинок взять, считаем сами: так вдвое дешевле */ highp float ld = 9.15 + 0.5 * log2(max(1e-12, max(dot(gx, gx), dot(gy, gy))));
      vec4 rk = textureLod(tA, uv * sq, max(0.0, ld)), nr = textureLod(tB, uv, max(0.0, ld)), r2 = vec4(0.5), r3 = vec4(0.5); if (near > 0.0) { r2 = mix(r2, textureLod(tB, uv * 4.7, max(0.0, ld + 2.7)), near); r3 = mix(r3, textureLod(tA, uv * 5.3, max(0.0, ld + 2.9)), near); }
      /* промоины: край наклоняет свет, на дне темнее, гребень светлее */ vec3 eg = (texture2D(tE, (vW.xz + vec2(7290.0, 9400.0)) / vec2(14580.0, 22000.0)).rgb - 0.5) * 2.0 * step(abs(vW.x), 7100.0) * step(-9200.0, vW.z) * step(vW.z, 12400.0); vec2 b = (nr.rg - 0.5) * 2.2 + (r2.rg - 0.5) * 1.3, b0 = (mid.rg - 0.5) * 1.6;
      float steep = 1.0 - smoothstep(0.60, 0.76, wn.y + n2 * 0.22 + (r3.g - 0.5) * 0.30 + (rk.g - 0.5) * 0.34); vec3 bn = normalize(wn + vec3(mix(b.x, 0.0, wx), b.y, mix(0.0, b.x, wx)) * 0.8 + vec3(b0.x, 0.0, b0.y) * 0.7 - vec3(eg.y, 0.0, eg.z) * 0.95);
      float line = mix(690.0, -400.0, uSnow), sn = smoothstep(line - 60.0, line + 130.0, y + (bn.y - 0.6) * 420.0) * smoothstep(0.50, 0.72, bn.y + n2 * 0.25);
      float wood = smoothstep(12.0, 40.0, vW.y) * (1.0 - smoothstep(330.0, 440.0, y)) * smoothstep(0.52, 0.66, wn.y) * smoothstep(-0.16, 0.02, n1 * 0.8 + n2 + 0.12); vec4 w1 = texture2D(tA, vW.xz / 210.0);
      vec3 grass = mix(vec3(0.105, 0.180, 0.052), vec3(0.205, 0.262, 0.088), clamp(0.5 + n1 * 1.6 + n2, 0.0, 1.0)); grass = mix(grass, vec3(0.30, 0.30, 0.135), smoothstep(300.0, 640.0, y) * 0.75); grass *= 0.72 + 0.56 * w1.r;
      vec3 trees = mix(vec3(0.022, 0.058, 0.026), vec3(0.085, 0.150, 0.052), w1.b) * (0.85 + n1 * 0.8);
      grass = fall(grass, 0.15); trees = fall(trees * 1.25, clamp(w1.b * 1.3 + n1, 0.0, 1.0)); trees = mix(trees, mix(vec3(0.045, 0.10, 0.085), vec3(0.74, 0.82, 0.92), mix(0.86, smoothstep(0.40, 0.66, w1.b + (rk.g - 0.5) * 0.5), smoothstep(900.0, 3200.0, D))), uSnow); grass = mix(grass, vec3(0.80, 0.86, 0.94) * (0.8 + 0.3 * w1.r), uSnow); float cr = clamp((rk.g - 0.5) * 1.5 + (r3.g - 0.5) * 0.9 + 0.5 + n1 * 0.3, 0.0, 1.0); vec3 stone = mix(vec3(0.070, 0.072, 0.082), vec3(0.47, 0.445, 0.405), cr * cr * 0.55 + cr * 0.45); stone *= 0.86 + 0.28 * smoothstep(0.35, 0.65, 0.5 + 0.32 * (1.0 - smoothstep(4000.0, 11000.0, D)) * sin(vW.y * 0.024 + n1 * 7.0) * sin(vW.y * 0.071 + n2 * 5.0)); stone = mix(stone, stone * vec3(1.0, 1.05, 0.86), 1.0 - smoothstep(200.0, 600.0, y));
      if (uSand > 0.0) { float fa = 1.0 - smoothstep(3500.0, 9000.0, D), st = sin(vW.y * 0.115 + n1 * 5.0 + nr.a * 2.0) * 0.5 * fa + 0.5, s2 = sin(vW.y * 0.041 + n2 * 3.0) * 0.5 * (1.0 - smoothstep(6000.0, 14000.0, D)) + 0.5; vec3 red = mix(vec3(0.33, 0.105, 0.045), vec3(0.66, 0.33, 0.15), st * 0.55 + s2 * 0.35 + (rk.g - 0.5) * 0.5); stone = mix(stone, red, uSand); grass = mix(grass, vec3(0.55, 0.37, 0.185) * (0.8 + 0.4 * w1.r), uSand); wood *= 1.0 - uSand; sn *= 1.0 - uSand; } sn = clamp(sn - eg.x * 0.5 * (1.0 - wood) * smoothstep(0.0, 0.35, sn), 0.0, 1.0); stone *= 1.0 + 0.5 * eg.x; grass *= 1.0 + 0.22 * eg.x; if (uSand > 0.0) stone = mix(stone, vec3(0.60, 0.41, 0.205) * (0.85 + 0.3 * w1.r), uSand * smoothstep(0.05, -0.55, eg.x) * 0.75); float bare = max(steep, smoothstep(520.0, 760.0, y) * 0.85); vec3 c = mix(grass, trees, wood); c = mix(c, stone, bare * (1.0 - wood * 0.6)); vec3 white = mix(vec3(0.46, 0.60, 0.82), vec3(0.90, 0.91, 0.94), bn.y); sn *= 1.0 - wood * (0.45 + 0.4 * w1.b); c = mix(c, white, sn);
      vec3 sh = normalize(mix(wn, bn, 0.9 * max(max(bare, sn * 0.75), min(0.6, length(eg))))); normal = normalize((viewMatrix * vec4(sh, 0.0)).xyz); diffuseColor.rgb = c * mix(vec3(0.42, 0.50, 0.66), vec3(1.10), vShade); float tuft = clamp(0.5 + n2 * 1.8 + (w1.r - 0.5) * 1.6, 0.0, 1.0) * 13.0 * (1.0 - uSea * (1.0 - step(1.5, uSea) * step(-2600.0, vW.x))); if (vW.y < 0.45 + tuft) discard;
      /* в пустыне подножие тех же красок, что и песок рядом: края не видно */
      if (uSand > 0.0 && vW.y < 90.0) { float low = uSand * (1.0 - smoothstep(12.0, 62.0, vW.y + n2 * 40.0)), w = sin(vW.x * 0.021 + vW.z * 0.009 + n2 * 9.0 + n1 * 14.0), far = 1.0 - smoothstep(900.0, 5200.0, D); vec3 dn = mix(vec3(0.42, 0.265, 0.125), vec3(0.62, 0.435, 0.225), clamp(0.5 + w * 0.32 * far + n2 * 0.9 + n1, 0.0, 1.0)) * (0.86 + 0.28 * mix(0.5, texture2D(tA, vW.xz / 97.0).r, far)); diffuseColor.rgb = mix(diffuseColor.rgb, dn, low); normal = normalize(mix(normal, normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz), low)); }
       diffuseColor.rgb = mix(vec3(0.42, 0.36, 0.25) * (0.7 + 0.6 * r3.g), diffuseColor.rgb, max(smoothstep(2.0, 9.0, vW.y + n2 * 6.0), 1.0 - uSea * (1.0 - step(1.5, uSea) * step(-2600.0, vW.x))));`,
      {
        own: true,
        half: 1,
        key: 'rock',
        vh: 'attribute float aShade; varying float vShade;\n',
        v: '\n vShade = aShade;',
        fh: 'varying float vShade; uniform float uSea; uniform sampler2D tE;\n'
      }
    );
  },
  /* дно долины: луга разного цвета, полосы от косилки, вдали всё сливается */
  field() {
    return this.mix(
      new THREE.MeshLambertMaterial({ depthTest: false, depthWrite: false }),
      `
      float D = length(vViewPosition), near = 1.0 - smoothstep(60.0, 420.0, D), mid = 1.0 - smoothstep(900.0, 5200.0, D); vec4 big = texture2D(tA, vW.xz / 2900.0), m2 = texture2D(tB, vW.xz / 760.0), m3 = texture2D(tA, vW.xz / 97.0), m4 = near > 0.0 ? texture2D(tA, vW.xz / 13.0) : vec4(0.5);
      highp vec2 g = mat2(0.94, 0.34, -0.34, 0.94) * vW.xz / vec2(330.0, 520.0) + (m2.a - 0.5) * 0.10; g.x += floor(g.y) * 0.37; highp vec2 id = floor(g), f = fract(g); float h = fract(sin(dot(id, vec2(12.7, 41.3))) * 4357.7), e = min(min(f.x, 1.0 - f.x) * 330.0, min(f.y, 1.0 - f.y) * 520.0), stripe = sin((mix(vW.x, vW.z, step(0.5, fract(h * 7.0))) * 0.42) + h * 9.0);
      vec3 c = mix(vec3(0.088, 0.128, 0.044), vec3(0.208, 0.214, 0.092), clamp(0.5 + (big.r - 0.5) * 1.7 + (m2.a - 0.5) * 0.9, 0.0, 1.0)); vec3 crop = h < 0.30 ? vec3(0.250, 0.270, 0.100) : h < 0.55 ? vec3(0.100, 0.195, 0.055) : h < 0.72 ? vec3(0.165, 0.240, 0.070) : h < 0.80 ? vec3(0.330, 0.285, 0.140) : c; c = mix(c, crop * (1.0 + stripe * 0.05 * mid), 0.62 * smoothstep(1.0, 5.0, e)); c *= 1.0 - 0.32 * (1.0 - smoothstep(1.0, 5.0, e)) * mid;
      c *= 0.70 + 0.60 * mix(0.5, m3.r, 0.35 + 0.65 * mid); c *= mix(1.0, 0.55 + 0.9 * m4.r, near * 0.8); c = fall(c, 0.12) * mix(1.0, 0.86, uGold); if (uSand > 0.0) { float w = sin(vW.x * 0.021 + vW.z * 0.009 + (m2.a - 0.5) * 9.0 + (big.r - 0.5) * 14.0), rp = sin((vW.x * 0.8 + vW.z * 0.35) * 2.6 + m3.r * 9.0) * near; vec3 dn = mix(vec3(0.42, 0.265, 0.125), vec3(0.62, 0.435, 0.225), clamp(0.5 + w * 0.32 * mid + (m2.a - 0.5) * 0.9 + (big.r - 0.5), 0.0, 1.0)); dn *= 0.86 + 0.28 * mix(0.5, m3.r, mid) + rp * 0.045; c = mix(c, dn, uSand); } float s = uSnow * smoothstep(0.0, 0.25, 0.92 - m3.r * 0.55 + (m2.a - 0.5) * 0.5); /* снег: сугробы ловят солнце, в ложбинах синева, рядом искры */ float dr = texture2D(tB, vW.xz / 210.0 + m2.a * 0.2).a - texture2D(tB, (vW.xz + vec2(-9.0, 6.0)) / 210.0 + m2.a * 0.2).a; vec3 white = mix(vec3(0.50, 0.64, 0.86), vec3(0.93, 0.93, 0.95), clamp(0.74 + (m2.a - 0.5) * 0.7 + (big.r - 0.5) * 0.5 + (m3.r - 0.5) * 0.22 + dr * 1.5 * mid, 0.0, 1.0)); if (D < 420.0) { highp vec2 sp = floor(vW.xz * 7.0); float sk = fract(sin(dot(sp, vec2(12.71, 31.17))) * 4375.85); totalEmissiveRadiance += vec3(0.95, 0.97, 1.0) * step(0.997, sk) * (1.0 - smoothstep(20.0, 110.0, D)) * (0.5 + 0.5 * sin(sk * 9000.0 + vW.x * 3.0 + cameraPosition.x * 1.7)) * uSnow * step(uLit, 0.01); } c = mix(c, white, s * 0.96); diffuseColor.rgb = c; if (uWet > 0.0) { vec3 v = normalize(vW - cameraPosition); float pud = puddle(vW.xz * 0.8 + 40.0, 0.70, D); vec2 rp = drops(vW.xz, D) * pud; diffuseColor.rgb *= mix(0.80, 0.30, pud); totalEmissiveRadiance += air(normalize(vec3(v.x + rp.x, abs(v.y) + 0.02, v.z + rp.y))) * pud * (0.14 + 0.80 * pow(1.0 - abs(v.y), 3.5)); }`,
      { key: 'field', half: 1, fh: this.air + this.wet }
    );
  },
  /* полосы, дороги, газоны: цвет даёт деталь, а рисунок поверхности — картинка */
  flatCode: `
      vec3 c = diffuseColor.rgb, c0 = c; float D = length(vViewPosition), near = 1.0 - smoothstep(50.0, 380.0, D), green = smoothstep(1.12, 1.35, c.g / max(0.001, max(c.r * 0.98, c.b))); vec4 a = D < 380.0 ? texture2D(tA, vW.xz / 17.0) : vec4(0.5), b = texture2D(tA, vW.xz / 140.0), d = texture2D(tB, vW.xz / 760.0);
      float lum = dot(c, vec3(0.333)), gray = 1.0 - smoothstep(0.55, 0.75, lum); /* считаем только то, что видно: асфальт или траву */ vec3 road = c, lawn = c; bool isR = green < 0.999, isL = green > 0.001; if (isR) road = c * (0.70 + 0.55 * b.a) * mix(1.0, 0.62 + 0.70 * a.a, near) * mix(1.0, 0.80, gray); if (isL) { lawn = fall(c * mix(vec3(0.40, 0.385, 0.27), vec3(0.50, 0.44, 0.27), smoothstep(0.35, 0.7, d.a)), 0.12) * (0.52 + 0.90 * b.r) * mix(1.0, 0.45 + 1.1 * a.r, near * 0.9); lawn *= 1.0 + 0.07 * sign(sin(vW.x * 0.42)) * (1.0 - smoothstep(150.0, 900.0, D)) * (1.0 - uSand); }
      if (isR) { float ap = D > 1400.0 ? 0.0 : (1.0 - step(0.03, distance(c0, vec3(0.323, 0.347, 0.366)))) + (1.0 - step(0.03, distance(c0, vec3(0.275, 0.296, 0.314)))); if (ap > 0.0) { highp vec2 q = vW.xz / 7.5, w = fwidth(q) * 0.45, t = abs(fract(q) - 0.5); float cell = fract(sin(dot(floor(q), vec2(12.7, 41.3))) * 4357.7), nj = 1.0 - smoothstep(0.03, 0.14, max(w.x, w.y)), joint = max(smoothstep(0.488 - w.x, 0.495, t.x), smoothstep(0.488 - w.y, 0.495, t.y)); road *= mix(1.0, (0.90 + 0.17 * cell) * (1.0 - 0.30 * joint), nj); vec4 oil = texture2D(tB, vW.xz / 61.0); road *= 1.0 - 0.20 * smoothstep(0.56, 0.76, oil.a) * (0.4 + 0.6 * b.r); road = mix(road, road * vec3(1.05, 1.02, 0.96), d.a); } }
      float on = step(abs(vW.x), 30.0) * step(-3000.0, vW.z) * step(vW.z, 0.0); if (on > 0.5) { float tx = (abs(vW.x) - 5.0) / 3.4; road *= 1.0 - 0.62 * exp(-tx * tx) * smoothstep(-1500.0, -700.0, vW.z) * smoothstep(-120.0, -420.0, vW.z) * (0.55 + 0.6 * b.r); } if (D < 130.0 && isR) { float pav = 1.0 - step(0.012, distance(c0, vec3(0.508, 0.479, 0.413))), nr = 1.0 - smoothstep(25.0, 130.0, D); highp vec2 q = vW.xz / vec2(1.2, 0.8); q.x += floor(q.y) * 0.5; vec2 t = abs(fract(q) - 0.5); float cell = fract(sin(dot(floor(q), vec2(12.7, 41.3))) * 4357.7); road *= mix(1.0, (0.90 + 0.18 * cell) * (1.0 - 0.38 * smoothstep(0.45, 0.485, max(t.x, t.y))), pav * nr); } if (isL) lawn = mix(lawn, vec3(0.50, 0.345, 0.175) * (0.72 + 0.5 * b.r) * mix(1.0, 0.8 + 0.4 * a.r, near), uSand * smoothstep(0.30, 0.55, d.a + (b.r - 0.5) * 0.5)); c = mix(road, lawn, green);
      float sand = smoothstep(1.25, 1.5, c0.r / max(0.001, c0.b)) * step(c0.r / max(0.001, c0.b), 4.0); green = max(green, sand * uSnow); float s = uSnow * mix(gray * smoothstep(0.44, 0.75, b.r + (d.a - 0.5) * 0.8) * 0.55 + 0.05, 0.95, green); s *= mix(1.0 - 0.6 * on, 1.0, green); diffuseColor.rgb = mix(c, vec3(0.83, 0.87, 0.93) * (0.88 + 0.2 * b.r), s); if (uWet > 0.0) { vec3 e = normalize(vW - cameraPosition); vec4 q = texture2D(tB, vW.xz / 47.0); float pud = puddle(vW.xz, mix(0.60, 0.70, green), D), fr = pow(1.0 - abs(e.y), 3.5); vec2 rp = drops(vW.xz, D) * pud; vec3 rf = normalize(vec3(e.x + rp.x + (q.x - 0.5) * 0.10 * (1.0 - pud), abs(e.y) + 0.02, e.z + rp.y)); float F = mix((0.05 + 0.60 * fr) * 0.62 * (1.0 - green), 0.16 + 0.84 * fr, pud); diffuseColor.rgb *= mix(mix(0.52, 0.80, green), 0.26, pud); totalEmissiveRadiance += air(rf) * F * 0.9 + abs(rp.x + rp.y) * 0.10 * pud; }`,
  flat(m) {
    /* тонкие линии вдали чуть шире: тоньше одной точки экрана они мерцают, когда камера движется */
    m.onBeforeCompile = (s) => {
      s.vertexShader = s.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        #ifdef USE_INSTANCING
        { float wd = length(instanceMatrix[0].xyz), ln = length(instanceMatrix[2].xyz);
          if (min(wd, ln) < 2.0 && max(wd, ln) > 6.0) { bool thinX = wd < ln; vec3 mid = thinX ? vec3(0.0, 0.0, transformed.z) : vec3(transformed.x, 0.0, 0.0); float ds = distance(cameraPosition, (instanceMatrix * vec4(mid, 1.0)).xyz), k = clamp(ds * 0.0021 / min(wd, ln), 1.0, 4.0); if (thinX) transformed.x *= k; else transformed.z *= k; } }
        #endif`
      );
    };
    return this.mix(
      m,
      this.flatCode,
      { key: 'flat', half: 1, fh: this.air + this.wet }
    );
  },
  /* тень: ту же фигуру кладём на землю вдоль солнца. Трафарет не даёт теням темнеть дважды */
  shadow() {
    return (
      this.sm ||
      (this.sm = new THREE.ShaderMaterial({
        uniforms: { uSun: this.u.uSun, uFar: this.u.uFar, uK: this.u.uK },
        transparent: false,
        blending: THREE.CustomBlending,
        blendSrc: THREE.SrcAlphaFactor,
        blendDst: THREE.OneMinusSrcAlphaFactor,
        /* дома и горы уже нарисованы: тень ложится только на землю */
        depthTest: true,
        polygonOffset: true,
        polygonOffsetFactor: 1,
        polygonOffsetUnits: 6,
        depthWrite: false,
        side: THREE.DoubleSide,
        stencilWrite: true,
        stencilRef: 1,
        stencilFuncMask: 1,
        stencilFunc: THREE.NotEqualStencilFunc,
        stencilZPass: THREE.ReplaceStencilOp,
        vertexShader:
          'uniform vec3 uSun; varying float vL; void main() { vec4 w = vec4(position, 1.0);\n#ifdef USE_INSTANCING\n w = instanceMatrix * w;\n#endif\n w = modelMatrix * w; w.xz -= uSun.xz / uSun.y * max(w.y, 0.0); w.y = 0.0; vL = length(w.xyz - cameraPosition); gl_Position = projectionMatrix * viewMatrix * w; }',
        fragmentShader:
          'uniform vec2 uFar; uniform float uK; varying float vL; void main() { gl_FragColor = vec4(0.012, 0.022, 0.045, uK * (1.0 - smoothstep(uFar.x * 0.2, uFar.x * 1.2, vL))); }'
      }))
    );
  },
  cast(m, all) {
    const s = m.isInstancedMesh
      ? new THREE.InstancedMesh(m.geometry, this.shadow(), 1)
      : new THREE.Mesh(m.geometry, this.shadow());
    if (m.isInstancedMesh) {
      s.instanceMatrix = m.instanceMatrix;
      s.count = m.count;
      s.boundingSphere = m.boundingSphere;
    }
    s.frustumCulled = !all && !!m.boundingSphere;
    s.renderOrder = 38;
    return s;
  },
  /* цвет неба в эту сторону, один для купола и для отражения в озере */
  air: 'uniform vec3 uTop; uniform vec3 uMid; uniform vec3 uHor; uniform vec3 uGlow; uniform vec3 uSun; vec3 air(vec3 d) { float h = clamp(d.y, 0.0, 1.0), s = clamp(dot(d, uSun), 0.001, 1.0); vec3 c = mix(uHor, uMid, smoothstep(0.0, 0.20, h)); c = mix(c, uTop, smoothstep(0.12, 0.72, h)); float low = 1.0 - smoothstep(0.0, 0.34, h); return c + uGlow * (pow(s, 3.0) * 0.10 * low + pow(s, 9.0) * 0.20 + pow(s, 64.0) * 0.42); }\n',
  /* дождь на земле: край лужи и круги от капель */
  wet: `uniform float uWet; uniform float uT; float vh(vec2 p) { return fract(sin(dot(p, vec2(12.71, 31.17))) * 4375.85); } float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(vh(i), vh(i + vec2(1.0, 0.0)), f.x), mix(vh(i + vec2(0.0, 1.0)), vh(i + 1.0), f.x), f.y); }
    float puddle(vec2 p, float k, float D) { float v = vn(p / 11.0) * 0.62 + vn(p / 4.3 + 5.0) * 0.27 + vn(p / 1.7) * 0.11, e = 0.012 + D * 0.00035; return smoothstep(k - e, k + e, v) * (1.0 - smoothstep(260.0, 900.0, D)); }
    vec2 drops(vec2 p, float D) { if (D > 34.0) return vec2(0.0); vec2 s = vec2(0.0); for (int i = 0; i < 2; i++) { vec2 g = p * (i == 0 ? 0.9 : 1.37) + float(i) * 7.3, id = floor(g), f = fract(g) - 0.5; float h = fract(sin(dot(id, vec2(12.7, 41.3))) * 4357.7), t = fract(uT * 1.1 + h), r = length(f - (vec2(fract(h * 13.0), fract(h * 29.0)) - 0.5) * 0.4), w = r - t * 0.42; s += normalize(f + 0.001) * sin(w * 60.0) * smoothstep(0.06, 0.0, abs(w)) * (1.0 - t); } return s * 0.16 * smoothstep(34.0, 12.0, D); }\n`,
  /* краски сцены считаются в линейном свете, поэтому в конце обычный перевод для экрана */
  end: '\n #include <tonemapping_fragment>\n #include <colorspace_fragment>\n',
  sky() {
    const m = new THREE.Mesh(
      new THREE.SphereGeometry(20000, 32, 20),
      new THREE.ShaderMaterial({
        uniforms: this.u,
        side: THREE.BackSide,
        depthWrite: false,
        depthTest: false,
        vertexShader:
          'varying vec3 vD; void main() { vD = position; gl_Position = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.0); gl_Position.z = gl_Position.w; }',
        fragmentShader:
          this.air +
          `uniform sampler2D tB; uniform sampler2D tA; uniform float uVeil; uniform float uStar; uniform float uAur; uniform float uT; uniform vec3 uPuff; varying vec3 vD;
      void main() { vec3 d = normalize(vD), c = air(d); float s = dot(d, uSun); c += uGlow * (smoothstep(0.99940, 0.99972, s) * 5.0 + pow(max(s, 0.0), 700.0) * 1.1);
        if (d.y > 0.02) { vec2 q = d.xz / (d.y + 0.12); float a = texture2D(tB, q * 0.10 + uT * 0.0006).a, b = texture2D(tA, q * vec2(0.34, 0.21) + a * 0.12).r, k = smoothstep(0.72 - uVeil * 0.55, 1.12 - uVeil * 0.45, a * 0.95 + b * 0.18) * smoothstep(0.03, 0.28, d.y); c = mix(c, uPuff * (0.93 + uGlow * 0.25), k * min(1.0, 0.35 + uVeil * 0.7)); }
        if (uStar > 0.0 && d.y > 0.0) { vec3 g = floor(d * 190.0); float r = fract(sin(dot(g, vec3(12.98, 78.23, 37.71))) * 43758.5); { float w = 1.0 - smoothstep(0.0, 0.30, abs(dot(d, vec3(0.48, 0.36, -0.80)))), q1 = texture2D(tB, d.xz * 0.34 + 0.2).a, q2 = texture2D(tB, d.xz * 0.9).a; c += uStar * w * w * smoothstep(0.25, 0.75, q1 * 0.6 + q2 * 0.4) * smoothstep(0.02, 0.4, d.y) * vec3(0.034, 0.036, 0.058); } c += uStar * step(0.9958, r) * (0.35 + 1.4 * fract(r * 7919.0)) * smoothstep(0.5, 0.1, length(fract(d * 190.0) - 0.5)) * smoothstep(0.02, 0.25, d.y) * vec3(0.8, 0.88, 1.0); }
        /* сияние: занавески света. Четырнадцать слоёв друг над другом складываются в лучи, идущие вверх */
        if (uAur > 0.0 && d.y > 0.02) { vec3 g = vec3(0.0); vec2 q0 = d.xz / (d.y + 0.16); float jit = fract(sin(dot(gl_FragCoord.xy, vec2(12.98, 78.23))) * 43758.5);
          for (int i = 0; i < 14; i++) { float h = (float(i) + jit) / 14.0; vec2 q = q0 * (0.86 + h * 0.55);
            float x = q.x + 0.12 * sin(q.x * 5.0 + uT * 0.11), w1 = 0.42 * sin(x * 1.1 + uT * 0.045) + 0.16 * sin(x * 2.7 - uT * 0.07), a = q.y + 1.55 + w1, b = q.y + 3.1 - w1 * 1.3, e = q.y - 1.7 + w1 * 0.8;
            float ray = 0.35 + 0.65 * pow(clamp(0.5 + 0.5 * sin(x * 23.0 + 3.0 * sin(x * 4.1 + uT * 0.2) + uT * 0.35), 0.001, 1.0), 2.0), k = exp(-a * a * 46.0) + 0.7 * exp(-b * b * 22.0) + 0.6 * exp(-e * e * 40.0), wide = 0.55 + 0.45 * sin(x * 0.8 + uT * 0.05);
            g += mix(mix(vec3(0.10, 1.0, 0.48), vec3(0.05, 0.75, 0.70), h), vec3(0.62, 0.20, 0.95), smoothstep(0.45, 1.0, h)) * k * ray * wide * (1.0 - h * 0.62); }
          c += uAur * g * 0.115 * smoothstep(0.02, 0.16, d.y); }
        gl_FragColor = vec4(c, 1.0);` +
          this.end +
          '}'
      })
    );
    m.renderOrder = -20;
    m.frustumCulled = false;
    return m;
  },
  /* облака: восемь картинок, посчитанных в объёме (src/clouds). В красках лежит не цвет, а свет: R — солнце слева, G — справа,
     B — небо сверху. Поэтому одно облако верно освещено с любой стороны, а против солнца у него светится край */
  clouds(n) {
    let sd = 91;
    const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647,
      g = new THREE.InstancedBufferGeometry();
    g.setAttribute(
      'position',
      new THREE.Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, 0.5, 1, 0, -0.5, 1, 0], 3)
    );
    g.setIndex([0, 1, 2, 0, 2, 3]);
    this.C = [];
    for (let i = 0; i < n; i++) {
      const a = i * 2.4 + R(),
        far = i > n * 0.66,
        r = far ? 13500 + R() * 8500 : 2400 + Math.sqrt((i + 0.5) / (n * 0.66)) * 10500,
        w = far ? 5200 + R() * 5200 : 1700 + R() * R() * 4200;
      this.C.push([
        Math.cos(a) * r,
        far ? 900 + R() * 700 : 1350 + R() * 650 + r * 0.02,
        Math.sin(a) * r + 1500,
        w,
        (w > 3000 ? Math.floor(R() * 5) : [0, 1, 2, 3, 4, 5, 6, 7, 5, 6][Math.floor(R() * 10)]) + (R() < 0.5 ? 0.5 : 0)
      ]);
    }
    g.setAttribute('aP', new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3));
    g.setAttribute('aK', new THREE.InstancedBufferAttribute(new Float32Array(n * 2), 2));
    g.instanceCount = n;
    const m = new THREE.Mesh(
      g,
      new THREE.ShaderMaterial({
        uniforms: this.u,
        transparent: true,
        depthWrite: false,
        vertexShader:
          'attribute vec3 aP; attribute vec2 aK; uniform vec3 uSun; varying vec2 vU; varying float vL; varying vec3 vS; void main() { vec3 q = aP - cameraPosition; float L = length(q); vec3 f = q / L, r = normalize(cross(f, vec3(0.0, 1.0, 0.0))), u = cross(r, f); vec3 w = aP + r * position.x * aK.x + u * position.y * aK.x * 0.5; float k = floor(aK.y), fl = step(0.25, fract(aK.y)); vec2 t = clamp(vec2(mix(position.x + 0.5, 0.5 - position.x, fl), position.y), 0.006, 0.994); vU = vec2((mod(k, 2.0) + t.x) * 0.5, 1.0 - (floor(k * 0.5) + 1.0 - t.y) * 0.25); vL = L; vec3 sh = normalize(vec3(uSun.x, 0.0, uSun.z)); float si = dot(r, sh); vS = vec3(fl > 0.5 ? -si : si, dot(normalize(vec3(f.x, 0.0, f.z)), sh), 0.0); vS.z = max(dot(normalize(w - cameraPosition), uSun), 0.0); gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0); }',
        fragmentShader:
          'uniform sampler2D tC; uniform vec3 uPuff; uniform vec3 uDim; uniform vec3 uHor; uniform vec3 uGlow; uniform vec2 uFar; varying vec2 vU; varying float vL; varying vec3 vS; void main() { vec4 t = texture2D(tC, vU); if (t.a < 0.004) discard; float side = smoothstep(-0.9, 0.9, vS.x), li = mix(t.r, t.g, side), back = smoothstep(-0.2, 0.9, vS.y); li = li * mix(1.12, 0.62, back) + (1.0 - smoothstep(0.35, 0.98, t.a)) * back * 0.30; li *= 0.62 + 0.42 * li; vec3 c = uDim * (0.50 + 0.80 * t.b) + uPuff * li * 0.90; c += uGlow * (1.0 - smoothstep(0.25, 0.95, t.a)) * pow(max(vS.z, 0.0), 5.0) * 0.9; float f = smoothstep(uFar.x, uFar.y * 0.95, vL); c = mix(c, uHor + uGlow * pow(max(vS.z, 0.0), 4.0) * 0.12, f * 0.62); gl_FragColor = vec4(c, t.a * (1.0 - f * 0.25) * smoothstep(120.0, 900.0, vL));' +
          this.end +
          '}'
      })
    );
    m.frustumCulled = false;
    m.renderOrder = 30;
    this.cm = m;
    this.sort({ x: 0, z: 0 });
    return m;
  },
  /* самолёт влетел в облако: вокруг белая мгла, клочья летят навстречу */
  mist() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
    const m = new THREE.Mesh(
      g,
      new THREE.ShaderMaterial({
        uniforms: Object.assign({ uA: { value: 0 }, uS: { value: 0 } }, this.u),
        transparent: true,
        depthTest: false,
        depthWrite: false,
        vertexShader: 'varying vec2 u; void main() { u = position.xy; gl_Position = vec4(position.xy, 0.0, 1.0); }',
        fragmentShader:
          'uniform sampler2D tB; uniform float uA; uniform float uS; uniform vec3 uPuff; uniform vec3 uDim; varying vec2 u; void main() { float r = length(u) + 0.12, a = atan(u.y, u.x) * 0.955; vec2 q = vec2(a, 0.30 / r + uS); float n = texture2D(tB, q * vec2(1.0, 0.7)).a * 0.6 + texture2D(tB, q * vec2(2.0, 1.6) + 0.3).a * 0.4; float k = clamp(uA * 1.25 + (n - 0.5) * 1.6 * (1.0 - uA * 0.6), 0.0, 1.0) * smoothstep(0.0, 0.12, uA); gl_FragColor = vec4(mix(uDim, uPuff, 0.45 + 0.4 * n + u.y * 0.12), k * 0.96);' +
          this.end +
          '}'
      })
    );
    m.frustumCulled = false;
    m.renderOrder = 46;
    m.visible = false;
    return (this.mm = m);
  },
  /* насколько камера внутри облака */
  inside(c, dt, v, on) {
    let k = 0;
    if (on)
      for (const q of this.C) {
        const w = q[3],
          x = Math.hypot(c.x - q[0], c.z - q[2]) / (w * 0.30),
          y = (c.y - q[1] - w * 0.13) / (w * 0.115);
        if (x < 1 && Math.abs(y) < 1) k = Math.max(k, Math.min(1, (1 - Math.max(x, Math.abs(y))) * 3.2));
      }
    const U = this.mm.material.uniforms;
    U.uA.value += (k - U.uA.value) * Math.min(1, dt * 1.6);
    U.uS.value = (U.uS.value + dt * v * 0.006) % 100;
    this.mm.visible = U.uA.value > 0.01;
    return U.uA.value;
  },
  /* дальние облака рисуем первыми */
  sort(p) {
    const L = this.C,
      d = (q) => (q[0] - p.x) ** 2 + (q[2] - p.z) ** 2;
    L.sort((a, b) => d(b) - d(a));
    const P = this.cm.geometry.attributes.aP,
      K = this.cm.geometry.attributes.aK;
    L.forEach((q, i) => {
      P.setXYZ(i, q[0], q[1], q[2]);
      K.setXY(i, q[3], q[4]);
    });
    P.needsUpdate = K.needsUpdate = true;
  },
  /* телефон рисует воду проще: четыре обращения к картинкам вместо семнадцати. Компьютер рисует полную */
  lite: typeof matchMedia !== 'undefined' && matchMedia('(pointer: coarse)').matches,
  pool: `void main() { vec3 e = vW - cameraPosition; float D = length(e); vec3 v = e / D; float far = clamp(D / 2200.0, 0.0, 1.0), nr = 1.0 - smoothstep(60.0, 420.0, D), t = uT; vec2 p = vW.xz; float day = dot(uMid, vec3(0.6));
        vec4 slow = texture2D(tB, p / 610.0 + t * 0.0009), q2 = texture2D(tB, p / 97.0 + vec2(t * 0.0075, -t * 0.0052)); vec2 n2 = (q2.rg - 0.5) * 1.5, n1 = nr > 0.0 ? (texture2D(tB, p / 19.0 + vec2(t * 0.021, t * 0.013)).rg - 0.5) * 1.6 * nr : vec2(0.0); vec4 q3 = texture2D(tB, mat2(0.8, 0.6, -0.6, 0.8) * p / 310.0 + vec2(-t * 0.0032, t * 0.0021)); n2 += (q3.rg - 0.5) * 2.2;
        float wind = mix(0.55, 1.15, smoothstep(0.38, 0.62, slow.a)) * (1.0 + uWet * 0.8), amp = mix(0.22, 0.085, sqrt(far)) * wind; vec3 n = normalize(vec3((n1 * 0.8 + n2) * amp, 1.0)).xzy, r = reflect(v, n); r.y = abs(r.y) + 0.01; r = normalize(r);
        vec3 hill = mix(vec3(0.045, 0.085, 0.060), vec3(0.24, 0.28, 0.33), smoothstep(0.03, 0.12, r.y)) * (0.35 + 0.9 * dot(uMid, vec3(0.45))); vec3 R = mix(hill, air(r), smoothstep(0.09, 0.19, r.y)); float f1 = 1.0 - max(dot(-v, n), 0.0), F = 0.025 + 0.975 * f1 * f1 * f1 * f1 * f1;
        float d = clamp(vD + (slow.a - 0.5) * 0.10 * step(0.02, vD), 0.0, 1.0); vec3 sand = vec3(0.46, 0.40, 0.26) * (0.8 + 0.4 * q2.a);
        vec3 c = mix(sand, vec3(0.075, 0.36, 0.34), smoothstep(0.0, 0.16, d)); c = mix(c, vec3(0.018, 0.205, 0.275), smoothstep(0.10, 0.45, d)); c = mix(c, vec3(0.008, 0.085, 0.165), smoothstep(0.40, 1.0, d)); c *= day * 1.55; c *= 1.0 + clamp(dot(n.xz, uSun.xz) * 5.0, -0.5, 0.7) + (slow.a - 0.5) * 0.35; c = mix(c, R, F);
        float sun = max(dot(r, uSun), 0.0); c += uGlow * (pow(sun, 420.0) * 5.0 + pow(sun, 60.0) * 0.45 + pow(sun, 14.0) * 0.06) * (1.0 - uSnow * 0.6);
        { float cap = texture2D(tA, p / 73.0 + vec2(t * 0.004, -t * 0.003)).r * 0.62 + q3.a * 0.55; c = mix(c, vec3(0.82, 0.88, 0.92) * min(1.0, day * 1.3), smoothstep(0.725, 0.80, cap) * step(0.3, d) * 0.45 * wind * (1.0 - smoothstep(900.0, 4200.0, D))); }
        if (vD < 0.26) { float fo = texture2D(tA, p / 11.0 + t * 0.006).r, line = sin(vD * 70.0 - t * 1.3 + slow.a * 14.0) * 0.5 + 0.5, foam = smoothstep(0.026, 0.0, vD + (fo - 0.5) * 0.045 - 0.006 * sin(t * 0.7 + slow.a * 24.0)) * 0.80 + smoothstep(0.80, 1.0, line) * smoothstep(0.24, 0.05, vD) * smoothstep(0.42, 0.62, fo) * 0.6; c = mix(c, vec3(0.86, 0.92, 0.95) * min(1.0, day * 1.35), clamp(foam, 0.0, 0.9)); }
        if (uSnow > 0.0) { vec4 i1 = texture2D(tB, p / 330.0); float s = smoothstep(0.52, 0.72, slow.a + q2.a * 0.22 - 0.05); vec3 ice = mix(vec3(0.022, 0.115, 0.260), vec3(0.075, 0.270, 0.430), i1.a) * day * 1.55; ice = mix(ice, R, F * 0.75); ice = mix(ice, vec3(0.62, 0.78, 0.90) * min(1.0, day * 1.3), i1.b * 0.7); ice = mix(ice, vec3(0.62, 0.70, 0.80) * min(1.0, day * 1.35), s * 0.92); c = mix(c, ice, uSnow); }`,
  /* вода: рябь в четыре слоя, у берега мелко и видно песок, дальше бирюза и глубина, пена у кромки, солнечная дорожка. Зимой лёд с трещинами */
  water() {
    return new THREE.ShaderMaterial({
      uniforms: this.u,
      side: THREE.DoubleSide,
      depthTest: false,
      depthWrite: false,
      vertexShader:
        'attribute float aD; varying vec3 vW; varying float vD; void main() { vec4 w = vec4(position, 1.0);\n#ifdef USE_INSTANCING\n w = instanceMatrix * w;\n#endif\n w = modelMatrix * w; vW = w.xyz; vD = aD; gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader:
        this.air +
        `uniform sampler2D tA; uniform sampler2D tB; uniform float uT; uniform float uSnow; uniform float uWet; uniform vec2 uFar; varying vec3 vW; varying float vD;
      vec2 rip(vec2 p, float t) { return (texture2D(tB, p / 19.0 + vec2(t * 0.021, t * 0.013)).rg + texture2D(tB, p.yx / 33.0 - vec2(t * 0.012, t * 0.019)).rg - 1.0); }
      ` +
        (this.lite
          ? this.pool
          : `void main() { vec3 e = vW - cameraPosition; float D = length(e); vec3 v = e / D; float far = clamp(D / 2200.0, 0.0, 1.0), nr = 1.0 - smoothstep(40.0, 420.0, D), t = uT; vec2 p = vW.xz; float day = dot(uMid, vec3(0.6));
        vec4 slow = texture2D(tB, p / 610.0 + t * 0.0009); vec2 n1 = rip(p, t) * nr, n2 = texture2D(tB, p / 97.0 + vec2(t * 0.0075, -t * 0.0052)).rg + texture2D(tB, p.yx / 173.0 - vec2(t * 0.0044, t * 0.0061)).rg - 1.0, big = vec2(cos(p.x * 0.13 + p.y * 0.05 + t * 1.1) + cos(p.x * 0.071 - p.y * 0.11 + t * 0.8), cos(p.y * 0.12 - p.x * 0.04 + t * 0.95) + cos(p.y * 0.063 + p.x * 0.09 + t * 0.7)) * 0.22;
        float wind = mix(0.55, 1.15, smoothstep(0.38, 0.62, slow.a)) * (1.0 + uWet * 0.8), amp = mix(0.20, 0.030, sqrt(far)) * wind; vec3 n = normalize(vec3((n1 * 0.8 + n2 * 0.9 + big * 0.35) * amp, 1.0)).xzy, r = reflect(v, n); r.y = abs(r.y) + 0.01; r = normalize(r);
        float az = atan(r.x, r.z), ridge = 0.075 + 0.11 * texture2D(tB, vec2(az * 0.55, 0.3)).a + 0.05 * texture2D(tA, vec2(az * 2.1, 0.7)).r + 0.05 * abs(sin(az)); vec3 hill = mix(vec3(0.045, 0.085, 0.060), vec3(0.24, 0.28, 0.33), smoothstep(0.03, 0.12, r.y)) * (0.35 + 0.9 * dot(uMid, vec3(0.45))); vec3 R = mix(hill, air(r), smoothstep(ridge - 0.03, ridge + 0.05, r.y)); float F = 0.025 + 0.975 * pow(clamp(1.0 - dot(-v, n), 0.001, 1.0), 5.0);
        float bed = texture2D(tA, p / 9.0).r, d = clamp(vD + (slow.a - 0.5) * 0.10 * step(0.02, vD), 0.0, 1.0), caus = pow(1.0 - abs(texture2D(tB, p / 6.0 + n1 * 0.12 + t * 0.013).a * 2.0 - 1.0), 5.0) * nr; vec3 sand = vec3(0.46, 0.40, 0.26) * (0.75 + 0.5 * bed) + caus * 0.16, shoal = vec3(0.075, 0.36, 0.34), mid2 = vec3(0.018, 0.205, 0.275), deep = vec3(0.008, 0.085, 0.165);
        vec3 c = mix(sand, shoal + caus * 0.05, smoothstep(0.0, 0.16, d)); c = mix(c, mid2, smoothstep(0.10, 0.45, d)); c = mix(c, deep, smoothstep(0.40, 1.0, d)); c *= day * 1.55; c += vec3(0.02, 0.10, 0.09) * day * max(0.0, big.x * 0.5 + n2.y) * 0.6; c = mix(c, R, F);
        float sun = max(dot(r, uSun), 0.0); c += uGlow * (pow(sun, 420.0) * 5.0 + pow(sun, 60.0) * 0.35) * (1.0 - uSnow * 0.6); float spark = step(0.985, texture2D(tA, p / 3.1 + n1 * 0.5 + t * 0.05).a) * nr; c += uGlow * spark * pow(sun, 8.0) * 1.6;
        float fo = texture2D(tA, p / 11.0 + n1 * 0.06 + t * 0.006).r, line = sin(vD * 70.0 - t * 1.3 + slow.a * 14.0) * 0.5 + 0.5, foam = smoothstep(0.026, 0.0, vD + (fo - 0.5) * 0.045 - 0.006 * sin(t * 0.7 + slow.a * 24.0)) * 0.80 + smoothstep(0.80, 1.0, line) * smoothstep(0.24, 0.05, vD) * smoothstep(0.42, 0.62, fo) * 0.6 + smoothstep(0.80, 0.92, fo + (n2.x + n2.y) * 0.12) * wind * 0.10 * nr; c = mix(c, vec3(0.86, 0.92, 0.95) * min(1.0, day * 1.35), clamp(foam, 0.0, 0.9) * step(vD, 1.5));
        if (uSnow > 0.0) { float k = max(texture2D(tB, vW.xz / 330.0).b, texture2D(tB, vW.zx / 97.0 + 0.3).b * 0.55), s = smoothstep(0.52, 0.72, texture2D(tB, vW.xz / 620.0).a + texture2D(tA, vW.xz / 75.0).r * 0.22 - 0.05); vec3 ice = mix(vec3(0.022, 0.115, 0.260), vec3(0.075, 0.270, 0.430), texture2D(tB, vW.xz / 1500.0).a) * day * 1.55; ice = mix(ice, R, F * 0.75); ice = mix(ice, vec3(0.62, 0.78, 0.90) * min(1.0, day * 1.3), k * 0.7); ice = mix(ice, vec3(0.62, 0.70, 0.80) * min(1.0, day * 1.35), s * 0.92); c = mix(c, ice, uSnow); }
`) +
        `
        c = mix(c, uHor, 1.0 - (1.0 - smoothstep(uFar.x, uFar.y, D)) * exp(-D * 1.5 / uFar.y)); gl_FragColor = vec4(c, 1.0);` +
        this.end +
        '}'
    });
  }
};

/* дождь и снег: полторы тысячи капель летают в кубе вокруг камеры, считает видеокарта */
class Fall {
  constructor() {
    const n = 1500,
      P = new Float32Array(n * 6),
      E = new Float32Array(n * 2);
    for (let i = 0; i < n; i++) {
      const a = [Math.random(), Math.random(), Math.random()];
      P.set([...a, ...a], i * 6);
      E[i * 2 + 1] = 1;
    }
    const g = new THREE.BufferGeometry(),
      h = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(P, 3));
    g.setAttribute('aE', new THREE.BufferAttribute(E, 1));
    h.setAttribute(
      'position',
      new THREE.BufferAttribute(
        P.filter((_, i) => i % 6 < 3),
        3
      )
    );
    const U = (this.u = {
        uT: Paint.u.uT,
        uV: { value: new THREE.Vector3() },
        uC: { value: new THREE.Color() },
        uK: { value: 0 },
        uS: { value: 1 },
        uW: { value: 0 }
      }),
      body =
        'uniform float uT; uniform vec3 uV; uniform float uS; uniform float uW; varying float vA; vec3 spot(float e) { vec3 q = position * 44.0; q.y -= uT * (uS > 0.5 ? 3.2 : 26.0); if (uS > 0.5) q.xz += vec2(sin(uT * 1.3 + position.x * 40.0), cos(uT * 1.1 + position.z * 40.0)) * 0.7; q.x += uT * uW; q.y += sin(uT * 2.1 + position.z * 30.0) * uW * 0.05; q = mod(q - cameraPosition, 44.0) - 22.0 + cameraPosition; float d = length(q - cameraPosition); vA = smoothstep(22.0, 9.0, d) * smoothstep(1.5, 4.0, d); return q + uV * e; }\n';
    this.rain = new THREE.LineSegments(
      g,
      new THREE.ShaderMaterial({
        uniforms: U,
        transparent: true,
        depthWrite: false,
        vertexShader:
          'attribute float aE;\n' +
          body +
          'void main() { gl_Position = projectionMatrix * viewMatrix * vec4(spot(aE), 1.0); }',
        fragmentShader:
          'uniform vec3 uC; uniform float uK; varying float vA; void main() { gl_FragColor = vec4(uC, vA * uK);' +
          Paint.end +
          '}'
      })
    );
    this.flakes = new THREE.Points(
      h,
      new THREE.ShaderMaterial({
        uniforms: U,
        transparent: true,
        depthWrite: false,
        vertexShader:
          body +
          'void main() { vec4 v = viewMatrix * vec4(spot(0.0), 1.0); gl_Position = projectionMatrix * v; gl_PointSize = clamp((34.0 + uW * 2.6) / -v.z, 1.5 + uW * 0.05, 7.0 + uW * 0.2); }',
        fragmentShader:
          'uniform vec3 uC; uniform float uK; varying float vA; void main() { float r = length(gl_PointCoord - 0.5); gl_FragColor = vec4(uC, vA * uK * smoothstep(0.5, 0.15, r));' +
          Paint.end +
          '}'
      })
    );
    this.m = new THREE.Group();
    for (const m of [this.rain, this.flakes]) {
      m.frustumCulled = false;
      m.renderOrder = 50;
      this.m.add(m);
    }
  }
  set(w) {
    this.rain.visible = !!(w.rain || w.storm);
    this.flakes.visible = !!w.snow;
    this.u.uS.value = w.snow ? 1 : 0;
    this.u.uC.value.setRGB(...(w.night ? [0.25, 0.3, 0.4] : w.snow ? [0.95, 0.97, 1] : [0.62, 0.7, 0.78]));
    this.u.uK.value = w.snow ? 0.85 : 0.34;
    /* ветер вместе со снегом — метель: снег летит почти вбок */
    this.u.uW.value = w.wind ? (w.snow ? 17 : 6) : 0;
  }
  /* капли вытягиваются навстречу полёту */
  step(p) {
    const h = p.head * RAD,
      v = Math.min(90, p.v || 0),
      k = this.rain.visible ? 0.045 : 0;
    this.u.uV.value.set(-Math.sin(h) * v * k, 26 * 0.045, Math.cos(h) * v * k);
  }
}
