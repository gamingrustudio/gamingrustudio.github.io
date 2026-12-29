/* Board 121.5 — shine.js: Shine — как снимает кинокамера. Мир рисуется не сразу на экран, а на холст, и потом к нему добавляем:
   сияние ярких мест, лучи солнца между облаками, блики на объективе, киношные краски и мягкие углы.
   Работает в «Красиво» и «Сама». В «Быстро» выключено, а «Максимум» берёт отсюда лучи и блики */
'use strict';

const Shine = {
  on: false,
  aa: 4,
  /* copy — мир рисуется прямо на экран, где края сглаживает сама видеокарта, не выходя из своей быстрой памяти, а готовую картинку
     один раз снимаем для сияния. hold — прежний путь через отдельный сглаженный холст: он гонял через память вчетверо больше */
  way: 'copy',
  start(view) {
    this.v = view;
    this.on = true;
    this.make();
    /* настоящие тени: крылья бросают тень на корпус, козырьки на стены аэропорта */
    if (view.set === 'high') {
      this.shadows = true;
      Max.v = view;
      Max.shadow(view.r, 105, 2048);
    }
    const draw = view.draw;
    view.draw = (dt, p, world, pit, cab) => {
      if (view.set === 'low' || Ready.easy || this.off) return draw.call(view, dt, p, world, pit, cab);
      const r = view.r;
      this.fit();
      if (this.shadows) {
        Max.light(world);
        /* из кабины высоко в небе теней рядом нет: карту не пересчитываем */
        world.sun.shadow.autoUpdate = view.ext || p.y < 160;
        /* стоим, рулим или сидим в кабине: тени обновляем через кадр, разницы не видно, а рисовать вдвое меньше */
        this.odd = !this.odd;
        const near = world.sun.shadow.autoUpdate;
        if (near && this.odd && this.seen && (!view.ext || Math.abs(p.v || 0) < 12)) world.sun.shadow.autoUpdate = false;
        this.seen = near;
        Slim.near = near && p.y < 160 ? Max.R : 0;
      }
      if (this.way === 'copy') {
        this.early(r, world, pit);
        draw.call(view, dt, p, world, pit, cab);
        /* глубина больше не нужна: говорим об этом сразу, чтобы телефон её не сохранял */
        const gl = r.getContext();
        gl.invalidateFramebuffer(gl.FRAMEBUFFER, [gl.DEPTH, gl.STENCIL]);
        r.state.activeTexture(gl.TEXTURE0);
        r.copyFramebufferToTexture(this.zero, this.C);
        return this.show();
      }
      /* сглаженный холст сводим в обычную картинку один раз, в самом конце. Раньше это делалось после каждого куска кадра,
         и телефон зря гонял через память десятки мегабайт */
      this.T.hold = true;
      this.early(r, world, pit);
      r.setRenderTarget(this.T);
      try {
        draw.call(view, dt, p, world, pit, cab);
      } finally {
        this.T.hold = false;
        r.render(this.nil || (this.nil = new THREE.Scene()), this.cam);
        r.setRenderTarget(null);
      }
      this.show();
    };
  },
  /* карты теней считаем до картинки: кабина начинает кадр, и вместе с её тенями сразу готовим тени мира */
  early(r, world, pit) {
    const m = r.shadowMap;
    if (!this.shadows || m.own) return;
    m.own = 1;
    const go = m.render.bind(m);
    m.render = (L, scene, cam) => {
      if (scene === world.scene) {
        if (!this.done) go(L, scene, cam);
        this.done = false;
        return;
      }
      go(L, scene, cam);
      if (scene === pit.scene && this.v.first) {
        go([world.sun], world.scene, this.v.out);
        this.done = true;
      }
    };
  },
  mk(uniforms, f) {
    return new THREE.ShaderMaterial({
      uniforms,
      /* половинной точности хватает для цвета, а считает телефон вдвое быстрее. Место на экране — с полной */
      precision: 'mediump',
      vertexShader: 'varying highp vec2 u; void main() { u = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
      fragmentShader: 'varying highp vec2 u; ' + f,
      depthTest: false,
      depthWrite: false,
      toneMapped: false
    });
  },
  make() {
    this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    /* один большой треугольник закрывает весь экран */
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2));
    this.quad = new THREE.Mesh(g);
    this.quad.frustumCulled = false;
    this.sc = new THREE.Scene();
    this.sc.add(this.quad);
    const V2 = () => ({ value: new THREE.Vector2() }),
      T = () => ({ value: null });
    /* яркие места. В красную долю прозрачности кладём небо у солнца: из него потом тянутся лучи */
    this.pick = this.mk(
      { t: T(), d: V2(), s: V2(), a: { value: 2 }, k: { value: 0 } },
      `uniform sampler2D t; uniform vec2 d; uniform vec2 s; uniform float a; uniform float k;
      void main() { vec3 c = (texture2D(t, u + d).rgb + texture2D(t, u - d).rgb + texture2D(t, u + vec2(d.x, -d.y)).rgb + texture2D(t, u + vec2(-d.x, d.y)).rgb) * 0.25;
        float l = max(c.r, max(c.g, c.b)), q = length((u - s) * vec2(a, 1.0));
        gl_FragColor = vec4(c * smoothstep(0.80, 1.0, l), k * smoothstep(0.55, 0.95, l) * exp(-q * 2.6)); }`
    );
    this.soft = this.mk(
      { t: T(), d: V2() },
      `uniform sampler2D t; uniform vec2 d;
      void main() { vec4 c = texture2D(t, u) * 0.227; c += (texture2D(t, u + d * 1.385) + texture2D(t, u - d * 1.385)) * 0.316; c += (texture2D(t, u + d * 3.231) + texture2D(t, u - d * 3.231)) * 0.0703; gl_FragColor = c; }`
    );
    /* лучи: яркое небо растягиваем от солнца в стороны. Два прохода по восемь шагов вместо одного по шестьдесят четыре */
    this.rays = this.mk(
      { t: T(), s: V2(), w: { value: 0.1 } },
      `uniform sampler2D t; uniform vec2 s; uniform float w;
      void main() { vec2 d = (s - u) * w; float a = 0.0, k = 1.0, n = 0.0; vec2 q = u; for (int i = 0; i < 8; i++) { a += texture2D(t, q).a * k; n += k; k *= 0.93; q += d; } gl_FragColor = vec4(0.0, 0.0, 0.0, a / n); }`
    );
    this.mix = this.mk(
      {
        t: T(),
        a: T(),
        b: T(),
        y: T(),
        s: V2(),
        p: V2(),
        as: { value: 2 },
        g: { value: 0.5 },
        k: { value: 0 },
        sun: { value: new THREE.Color() },
        warm: { value: 0 }
      },
      `uniform sampler2D t; uniform sampler2D a; uniform sampler2D b; uniform sampler2D y; uniform vec2 s; uniform vec2 p; uniform float as; uniform float g; uniform float k; uniform vec3 sun; uniform float warm;
      float dot0(vec2 q, vec2 c, float r) { return smoothstep(r, r * 0.55, length((q - c) * vec2(as, 1.0))); }
      void main() { vec3 c = texture2D(t, u).rgb;
        /* чуть резче: сосед справа и сверху */
        vec3 n = (texture2D(t, u + vec2(p.x, 0.0)).rgb + texture2D(t, u + vec2(0.0, p.y)).rgb + texture2D(t, u - p).rgb) / 3.0; c = clamp(c + clamp((c - n) * 0.30, -0.05, 0.05), 0.0, 1.0);
        /* сияние */
        vec3 h = texture2D(a, u).rgb * 0.36 + texture2D(b, u).rgb * 0.62; c = 1.0 - (1.0 - c) * (1.0 - h * g);
        /* лучи и блики объектива */
        if (k > 0.001) { float r = texture2D(y, u).a; c = 1.0 - (1.0 - c) * (1.0 - sun * min(r * 1.15, 0.85));
          float see = texture2D(b, clamp(s, 0.02, 0.98)).r * k * smoothstep(0.0, 0.10, min(min(s.x, 1.0 - s.x), min(s.y, 1.0 - s.y))); vec2 v = vec2(0.5) - s;
          c += see * (vec3(0.10, 0.055, 0.02) * dot0(u, s + v * 0.62, 0.05) + vec3(0.02, 0.06, 0.05) * dot0(u, s + v * 1.35, 0.09) + vec3(0.05, 0.03, 0.08) * dot0(u, s + v * 1.72, 0.035) + vec3(0.03, 0.045, 0.07) * dot0(u, s + v * 2.1, 0.15));
          vec2 q = (u - s) * vec2(as, 1.0); c += see * sun * 0.30 * exp(-abs(q.y) * 90.0) * exp(-abs(q.x) * 2.2); }
        /* краски: глубже тени, живее цвет, тёплый свет и прохладная тень */
        float l = dot(c, vec3(0.2126, 0.7152, 0.0722)); c = mix(c, c * c * (3.0 - 2.0 * c), 0.26); float sat = max(c.r, max(c.g, c.b)) - min(c.r, min(c.g, c.b)); c = mix(vec3(dot(c, vec3(0.2126, 0.7152, 0.0722))), c, 1.0 + 0.20 * (1.0 - sat)); c *= mix(vec3(0.965, 0.995, 1.05), vec3(1.03, 1.0, 0.965), smoothstep(0.10, 0.75, l)); c = mix(c, c * vec3(1.06, 0.99, 0.93), warm);
        vec2 e = u - 0.5; c *= 1.0 - dot(e, e) * 0.30;
        /* мелкое зерно прячет полосы на гладком небе */
        c += (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) - 0.5) / 255.0;
        gl_FragColor = vec4(c, 1.0); }`
    );
    this.zero = new THREE.Vector2();
    this.S = new THREE.Vector3();
    this.F = new THREE.Vector3();
  },
  /* холсты под размер экрана */
  fit() {
    const c = this.v.r.domElement,
      w = c.width,
      h = c.height;
    if (this.kind === this.way && this.W === w && this.H === h) return;
    [this.T, this.C, ...(this.G || [])].forEach((q) => q && q.dispose());
    this.T = this.C = null;
    this.kind = this.way;
    this.W = w;
    this.H = h;
    this.G = [4, 4, 12, 12, 4, 4].map((k) => new THREE.WebGLRenderTarget(Math.ceil(w / k), Math.ceil(h / k), { depthBuffer: false }));
    if (this.way === 'copy') {
      this.C = new THREE.FramebufferTexture(w, h);
      this.C.magFilter = this.C.minFilter = THREE.LinearFilter;
      return;
    }
    const T = (this.T = new THREE.WebGLRenderTarget(w, h, { samples: this.aa, stencilBuffer: true, colorSpace: THREE.SRGBColorSpace }));
    T.texture.internalFormat = 'RGBA8';
    T.texture.generateMipmaps = false;
    T.isXRRenderTarget = true;
    /* глубина нужна только внутри кадра, хранить её незачем */
    T.once = 1;
    this.v.r.properties.get(T).__ignoreDepthValues = true;
  },
  /* слабому телефону: картинка без сияния, зато плавная */
  plain() {
    this.off = true;
  },
  pass(m, to) {
    const r = this.v.r;
    this.quad.material = m;
    r.setRenderTarget(to);
    /* старое содержимое не нужно: так телефон не читает его из памяти */
    r.clear();
    r.render(this.sc, this.cam);
  },
  /* где на экране солнце и сколько его видно: 0 — за спиной или его нет */
  sun() {
    const V = this.v,
      o = V.out,
      U = Paint.u,
      s = this.S.copy(U.uSun.value);
    o.getWorldDirection(this.F);
    const face = this.F.dot(s),
      day = V.room && V.room.closed ? 0 : { day: 0.62, dusk: 1, frost: 0.8 }[app.world && app.world.mood] || 0;
    if (face <= 0.12 || !day) return 0;
    s.multiplyScalar(9000).add(o.position).project(o);
    this.at = [(s.x + 1) / 2, (s.y + 1) / 2];
    const off = Math.max(Math.abs(s.x), Math.abs(s.y));
    return day * clamp((face - 0.12) / 0.25, 0, 1) * clamp((2.3 - off) / 1.2, 0, 1);
  },
  /* размытие: сначала вдоль, потом поперёк */
  blur(a, b) {
    const S = this.soft.uniforms;
    S.t.value = a.texture;
    S.d.value.set(1 / a.width, 0);
    this.pass(this.soft, b);
    S.t.value = b.texture;
    S.d.value.set(0, 1 / a.height);
    this.pass(this.soft, a);
  },
  /* сияние и лучи из картинки t, готовые холсты лежат в G */
  light(t, G) {
    const P = this.pick.uniforms,
      k = (this.k = this.sun()),
      [x, y] = k ? this.at : [0.5, 0.5];
    P.t.value = t;
    P.d.value.set(1 / (G[0].width * 4), 1 / (G[0].height * 4));
    P.s.value.set(x, y);
    P.a.value = G[0].width / G[0].height;
    P.k.value = k;
    this.pass(this.pick, G[0]);
    if (k) {
      const R = this.rays.uniforms;
      R.s.value.set(x, y);
      R.t.value = G[0].texture;
      R.w.value = 0.018;
      this.pass(this.rays, G[4]);
      R.t.value = G[4].texture;
      R.w.value = 0.12;
      this.pass(this.rays, G[5]);
    }
    this.soft.uniforms.t.value = G[0].texture;
    this.soft.uniforms.d.value.set(1 / G[2].width, 0);
    this.pass(this.soft, G[2]);
    this.blur(G[0], G[1]);
    this.blur(G[2], G[3]);
    return k;
  },
  show() {
    const G = this.G,
      M = this.mix.uniforms,
      sm = this.v.r.shadowMap,
      was = sm.autoUpdate,
      mood = app.world ? app.world.mood : 'day';
    sm.autoUpdate = false;
    const t = this.C || this.T.texture,
      { width: w, height: h } = this.v.r.domElement,
      k = this.light(t, G);
    M.t.value = t;
    M.a.value = G[0].texture;
    M.b.value = G[2].texture;
    M.y.value = G[5].texture;
    M.k.value = k;
    if (k) M.s.value.set(...this.at);
    M.as.value = w / h;
    M.p.value.set(1 / w, 1 / h);
    /* ночью огни светятся сильнее, на снегу слабее, иначе всё белое */
    M.g.value = { night: 1.05, dim: 1, storm: 0.8, gray: 0.6, dusk: 0.62, frost: 0.26, mist: 0.3 }[mood] || 0.42;
    M.sun.value.setRGB(...({ dusk: [1, 0.58, 0.26], frost: [1, 0.86, 0.7] }[mood] || [1, 0.92, 0.78]));
    M.warm.value = mood === 'dusk' ? 0.6 : 0;
    this.pass(this.mix, null);
    sm.autoUpdate = was;
  }
};
