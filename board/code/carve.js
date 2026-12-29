/* Board 121.5 — carve.js: Carve — вода и ветер режут склоны. Промоины бегут точно вниз по горе и ветвятся.
   Крупные меняют саму форму гор (alps.js, plan), мелкие видеокарта один раз рисует в картинку долины, её берёт краска скал */
'use strict';

const Carve = {
  dirty: false,
  h2(a, b) {
    const x = a * 0.3183099 + 0.3678794,
      y = b * 0.3678794 + 0.3183099,
      f = (v) => v - Math.floor(v),
      q = 16 * f(x * y * (x + y));
    return [-1 + 2 * f(q * 0.3183099), -1 + 2 * f(q * 0.3678794)];
  },
  /* одна октава промоин: рядом с точкой складываем волны, вытянутые вдоль склона. -1 дно, 1 гребень */
  wave(x, z, dx, dz) {
    const ix = Math.floor(x),
      iz = Math.floor(z),
      fx = x - ix,
      fz = z - iz;
    let s = 0,
      w = 0;
    for (let i = -1; i <= 2; i++)
      for (let j = -1; j <= 2; j++) {
        const [a, b] = this.h2(ix + i, iz + j),
          px = fx - i + a * 0.4,
          pz = fz - j + b * 0.4,
          k = Math.exp(-(px * px + pz * pz) * 2);
        w += k;
        s += k * Math.cos((px * dx + pz * dz) * 6.2832);
      }
    return s / w;
  },
  /* крупные промоины прямо в высотах сетки: по ним же проверяются столкновения */
  shape(H, NX, NZ, SX, SZ) {
    const O = H.slice();
    for (let j = 1; j < NZ - 1; j++)
      for (let i = 1; i < NX - 1; i++) {
        const k = j * NX + i,
          h = O[k];
        if (h < 50) continue;
        const gx = (O[k + 1] - O[k - 1]) / (2 * SX),
          gz = (O[k + NX] - O[k - NX]) / (2 * SZ),
          l = Math.hypot(gx, gz);
        if (l < 0.08) continue;
        const m = Math.min(1.5, l * 1.5) / l,
          e = this.wave((i * SX) / 640, (j * SZ) / 640, gz * m, -gx * m);
        H[k] = Math.max(h * 0.6, h + (e - 0.25) * Math.min(48, h * 0.17) * clamp(l * 1.6, 0, 1));
      }
  },
  /* картинка: красный — гребень или дно, зелёный и синий — куда наклонён край промоины */
  bake(r) {
    this.dirty = false;
    const A = Alps,
      NX = A.NX,
      NZ = A.NZ,
      SX = 14580 / 122,
      H = A.H;
    if (!H) return;
    const D = new Uint16Array(NX * NZ * 4),
      hf = THREE.DataUtils.toHalfFloat;
    for (let j = 0; j < NZ; j++)
      for (let i = 0; i < NX; i++) {
        const k = j * NX + i,
          a = Math.max(0, i - 1),
          b = Math.min(NX - 1, i + 1),
          c = Math.max(0, j - 1),
          d = Math.min(NZ - 1, j + 1);
        D[k * 4] = hf((H[j * NX + b] - H[j * NX + a]) / ((b - a) * SX));
        D[k * 4 + 1] = hf((H[d * NX + i] - H[c * NX + i]) / ((d - c) * A.SZ));
        D[k * 4 + 2] = hf(H[k]);
        D[k * 4 + 3] = hf(1);
      }
    const g = new THREE.DataTexture(D, NX, NZ, THREE.RGBAFormat, THREE.HalfFloatType);
    g.minFilter = g.magFilter = THREE.LinearFilter;
    g.needsUpdate = true;
    if (!this.T) {
      this.T = new THREE.WebGLRenderTarget(1024, 1536, { depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
      this.T.texture.anisotropy = 4;
      this.m = new THREE.ShaderMaterial({
        depthTest: false,
        depthWrite: false,
        uniforms: { tG: { value: null } },
        vertexShader: 'varying vec2 q; void main() { q = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
        fragmentShader: `precision highp float; uniform sampler2D tG; varying vec2 q;
          vec2 h2(vec2 x) { const vec2 k = vec2(0.3183099, 0.3678794); x = x * k + k.yx; return -1.0 + 2.0 * fract(16.0 * k * fract(x.x * x.y * (x.x + x.y))); }
          vec3 er(vec2 p, vec2 d) { vec2 ip = floor(p), fp = fract(p); vec3 s = vec3(0.0); float w = 0.0; for (int i = -1; i <= 2; i++) for (int j = -1; j <= 2; j++) { vec2 o = vec2(float(i), float(j)), pp = fp - o + h2(ip + o) * 0.4; float k = exp(-dot(pp, pp) * 2.0), m = dot(pp, d) * 6.2832; w += k; s += vec3(cos(m), -sin(m) * d) * k; } return s / w; }
          void main() { vec4 g = texture2D(tG, q); vec2 p = q * vec2(14580.0, 22000.0); float l = length(g.xy), m = smoothstep(0.06, 0.45, l) * smoothstep(8.0, 60.0, g.z); vec2 d = g.yx * vec2(1.0, -1.0) * (min(1.5, l * 1.5) / max(l, 0.001));
            vec3 s = vec3(0.0); float a = 0.52; vec2 f = d; float z = 330.0; for (int i = 0; i < 4; i++) { vec3 e = er(p / z + float(i) * 7.3, f); s += e * vec3(a, a * 0.55, a * 0.55); f = d + s.zy * vec2(1.0, -1.0) * 0.9; a *= 0.62; z *= 0.5; }
            s *= m; gl_FragColor = vec4(clamp(0.5 + 0.5 * s, 0.0, 1.0), 1.0); }`
      });
      this.S = new THREE.Scene();
      this.S.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.m));
      this.S.children[0].frustumCulled = false;
      this.c = new THREE.Camera();
    }
    this.m.uniforms.tG.value = g;
    const was = r.getRenderTarget(),
      ac = r.autoClear,
      sh = r.shadowMap.enabled;
    r.shadowMap.enabled = false;
    r.setRenderTarget(this.T);
    r.autoClear = true;
    r.render(this.S, this.c);
    r.setRenderTarget(was);
    r.autoClear = ac;
    r.shadowMap.enabled = sh;
    g.dispose();
    Paint.u.tE.value = this.T.texture;
  }
};
