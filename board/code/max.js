/* Board 121.5 — max.js: Max — режим «Максимум» для компьютера. Настоящие тени от солнца на домах, машинах и людях,
   мягкое сияние ярких мест, гладкие края и двойная чёткость. На телефоне выключен: там и без него работы хватает */
'use strict';

const Max = {
  on: false,
  /* сколько метров вокруг героя накрывают тени и сколько точек в карте теней */
  R: 170,
  N: 4096,
  start(view) {
    this.on = true;
    this.v = view;
    Shine.v = view;
    Shine.shadows = true;
    Shine.make();
    const r = view.r;
    this.shadow(r);
    this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
    this.quad.frustumCulled = false;
    this.sc = new THREE.Scene();
    this.sc.add(this.quad);
    const V = 'varying vec2 u; void main() { u = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
      mk = (uniforms, f) =>
        new THREE.ShaderMaterial({
          uniforms,
          vertexShader: V,
          fragmentShader: 'varying vec2 u; ' + f,
          depthTest: false,
          depthWrite: false,
          toneMapped: false
        });
    /* яркие места */
    this.pick = mk(
      { t: { value: null } },
      'uniform sampler2D t; void main() { vec3 c = texture2D(t, u).rgb; float l = max(c.r, max(c.g, c.b)); gl_FragColor = vec4(c * smoothstep(0.80, 1.0, l), 1.0); }'
    );
    this.soft = mk(
      { t: { value: null }, d: { value: new THREE.Vector2() } },
      'uniform sampler2D t; uniform vec2 d; void main() { vec3 c = texture2D(t, u).rgb * 0.227; c += (texture2D(t, u + d * 1.385).rgb + texture2D(t, u - d * 1.385).rgb) * 0.316; c += (texture2D(t, u + d * 3.231).rgb + texture2D(t, u - d * 3.231).rgb) * 0.0703; gl_FragColor = vec4(c, 1.0); }'
    );
    /* мягкая темнота в углах и у земли: сколько соседей закрывают точку от неба */
    this.dark = mk(
      { z: { value: null }, n: { value: 1 }, f: { value: 2 }, k: { value: new THREE.Vector2() } },
      `uniform sampler2D z; uniform float n; uniform float f; uniform vec2 k;
      vec3 at(vec2 q) { float d = texture2D(z, q).x, Z = n * f / (f - d * (f - n)); return vec3((q * 2.0 - 1.0) * k * Z, -Z); }
      void main() { vec3 P = at(u); float D = -P.z, fade = 1.0 - smoothstep(60.0, 150.0, D); if (fade <= 0.0) { gl_FragColor = vec4(1.0); return; }
        vec3 X = dFdx(P), Y = dFdy(P), N = normalize(cross(X, Y)); if (N.z < 0.0) N = -N;
        float a = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) * 6.2832, R = 1.7, s = 0.0;
        vec2 r = min(vec2(0.16), R / (D * k * 2.0));
        for (int i = 0; i < 14; i++) { float t = (float(i) + 0.5) / 14.0, g = a + float(i) * 2.4; vec3 v = at(u + vec2(cos(g), sin(g)) * r * t) - P; float l = dot(v, v);
          s += max(0.0, dot(v, N) - 0.02 - D * 0.0016) / (l + 0.06) * step(l, R * R * 1.4); }
        gl_FragColor = vec4(vec3(mix(1.0, clamp(1.0 - s * 0.26, 0.3, 1.0), fade)), 1.0); }`
    );
    /* итог: картинка, сияние, чуть резче и чуть темнее по углам */
    this.mix = mk(
      { t: { value: null }, a: { value: null }, b: { value: null }, o: { value: null }, e: { value: 0 }, p: { value: new THREE.Vector2() } },
      `uniform sampler2D t; uniform sampler2D a; uniform sampler2D b; uniform sampler2D o; uniform float e; uniform vec2 p;
      void main() { vec3 c = texture2D(t, u).rgb, n = (texture2D(t, u + vec2(p.x, 0.0)).rgb + texture2D(t, u - vec2(p.x, 0.0)).rgb + texture2D(t, u + vec2(0.0, p.y)).rgb + texture2D(t, u - vec2(0.0, p.y)).rgb) * 0.25;
        c = clamp(c + clamp((c - n) * 0.35, -0.06, 0.06), 0.0, 1.0);
        /* светящееся и небо не темнеют */
        c *= mix(1.0, texture2D(o, u).r, e * (1.0 - smoothstep(0.75, 1.0, max(c.r, max(c.g, c.b))) * 0.6));
        vec3 g = texture2D(a, u).rgb * 0.0 + texture2D(b, u).rgb * 0.0; c = 1.0 - (1.0 - c) * (1.0 - g * 0.55);
        vec2 q = u - 0.5; 
        gl_FragColor = vec4(c, 1.0); }`
    );
    const draw = view.draw;
    view.draw = (dt, p, world, pit, cab) => {
      this.fit();
      this.light(world);
      r.setRenderTarget(this.T);
      try {
        draw.call(view, dt, p, world, pit, cab);
      } finally {
        r.setRenderTarget(null);
      }
      this.show();
    };
  },
  /* включить настоящие тени от солнца. Телефону хватает карты поменьше */
  shadow(r, R, N) {
    if (R) this.R = R;
    if (N) this.N = N;
    r.shadowMap.enabled = true;
    r.shadowMap.type = R ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap;
    Slim.near = this.R;
  },
  /* холсты под размер экрана */
  fit() {
    const c = this.v.r.domElement,
      w = c.width,
      h = c.height;
    if (this.T && this.T.width === w && this.T.height === h) return;
    if (this.T) [this.T, ...this.G].forEach((q) => q.dispose());
    const T = (this.T = new THREE.WebGLRenderTarget(w, h, { samples: 4, stencilBuffer: true, colorSpace: THREE.SRGBColorSpace }));
    /* краски ложатся на холст такими же, как на экран */
    T.texture.internalFormat = 'RGBA8';
    T.texture.generateMipmaps = false;
    T.isXRRenderTarget = true;
    T.depthTexture = new THREE.DepthTexture(w, h, THREE.UnsignedInt248Type);
    T.depthTexture.format = THREE.DepthStencilFormat;
    this.G = [4, 4, 12, 12, 2, 2].map((k) => new THREE.WebGLRenderTarget(Math.ceil(w / k), Math.ceil(h / k), { depthBuffer: false }));
    /* дальше картинку берёт Shine: лучи солнца, блики и краски */
    if (Shine.T) [Shine.T, ...Shine.G].forEach((q) => q.dispose());
    Shine.T = new THREE.WebGLRenderTarget(w, h, { depthBuffer: false });
    Shine.T.texture.generateMipmaps = false;
    Shine.G = [4, 4, 12, 12, 4, 4].map((k) => new THREE.WebGLRenderTarget(Math.ceil(w / k), Math.ceil(h / k), { depthBuffer: false }));
  },
  pass(m, to) {
    this.quad.material = m;
    this.v.r.setRenderTarget(to);
    this.v.r.render(this.sc, this.cam);
  },
  show() {
    const G = this.G,
      S = this.soft.uniforms,
      M = this.mix.uniforms,
      blur = (a, b) => {
        S.t.value = a.texture;
        S.d.value.set(1 / a.width, 0);
        this.pass(this.soft, b);
        S.t.value = b.texture;
        S.d.value.set(0, 1 / a.height);
        this.pass(this.soft, a);
      };
    const sm = this.v.r.shadowMap;
    sm.autoUpdate = false;
    this.pick.uniforms.t.value = this.T.texture;
    this.pass(this.pick, G[0]);
    blur(G[0], G[1]);
    this.pick.uniforms.t.value = this.T.texture;
    this.pass(this.pick, G[2]);
    blur(G[2], G[3]);
    blur(G[2], G[3]);
    /* в салоне и кабине глубина от другой сцены, там без этого */
    const V = this.v,
      out = V.ext && !V.room;
    M.e.value = out ? 1 : 0;
    if (out) {
      const D = this.dark.uniforms,
        c = V.out,
        t = Math.tan((c.fov * RAD) / 2);
      D.z.value = this.T.depthTexture;
      D.n.value = c.near;
      D.f.value = c.far;
      D.k.value.set(t * c.aspect, t);
      this.pass(this.dark, G[4]);
      blur(G[4], G[5]);
    }
    M.o.value = G[4].texture;
    M.t.value = this.T.texture;
    M.a.value = G[0].texture;
    M.b.value = G[2].texture;
    M.p.value.set(1 / this.T.width, 1 / this.T.height);
    this.pass(this.mix, Shine.T);
    Shine.show();
    sm.autoUpdate = true;
  },
  /* кто бросает тень и на ком она видна. Земля здесь ни при чём: на ней тени уже нарисованы */
  tag(scene) {
    scene.traverse((o) => {
      if (!o.isMesh || o.maxed) return;
      o.maxed = true;
      const m = [].concat(o.material)[0],
        own = m.hasOwnProperty('customProgramCacheKey') ? m.customProgramCacheKey() : '';
      if (m.isShaderMaterial || m.isMeshBasicMaterial || m.transparent) return;
      if (/^(crew|beast|pfield|pflat|pway|procko|ptree|pwater|wild|pyolka|pflora|phall)/.test(own)) return;
      o.castShadow = o.receiveShadow = true;
    });
    /* на крыльях своего самолёта мелкая карта теней даёт рваные полосы: пусть только бросает тень */
    if (app.world && app.world.own) app.world.own.traverse((o) => (o.receiveShadow = false));
  },
  light(world) {
    const s = world.sun,
      U = Paint.u.uSun.value,
      at = this.v.out.position;
    if (!s.castShadow) {
      s.castShadow = true;
      s.shadow.mapSize.set(this.N, this.N);
      s.shadow.bias = -0.0006;
      s.shadow.normalBias = 0.35;
      const c = s.shadow.camera,
        R = this.R;
      Object.assign(c, { left: -R, right: R, top: R, bottom: -R, near: 20, far: 1300 });
      c.updateProjectionMatrix();
      world.scene.add(s.target);
    }
    if ((this.n = (this.n || 0) + 1) % 45 === 1) this.tag(world.scene);
    /* центр теней двигаем крупными шагами, чтобы края не дрожали */
    const g = (this.R * 2) / 64,
      f = this.f || (this.f = new THREE.Vector3());
    this.v.out.getWorldDirection(f);
    const x = Math.round((at.x + f.x * this.R * 0.55) / g) * g,
      z = Math.round((at.z + f.z * this.R * 0.55) / g) * g;
    s.target.position.set(x, 0, z);
    s.position.set(x + U.x * 700, U.y * 700, z + U.z * 700);
    s.target.updateMatrixWorld();
    s.updateMatrixWorld();
  }
};
