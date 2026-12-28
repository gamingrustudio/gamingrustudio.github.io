/* Board 121.5 — glow.js: Glow — свет фонарей: тёплое пятно на дороге, ореол у лампы и отражение на мокром асфальте.
   Настоящих ламп в сцене нет, их телефон не потянет: свет рисуем двумя наборами плоских пятен */
'use strict';

const Glow = {
  u: { uN: { value: 0 }, uW: { value: 0 }, uB: { value: 0.5 } },
  mesh(L, vs, fs, n, order, depth) {
    const g = new THREE.InstancedBufferGeometry(),
      P = new Float32Array(L.length * n * 4);
    L.forEach((q, i) => {
      for (let k = 0; k < n; k++) P.set([q[0], q[1], q[2] || 8, k], (i * n + k) * 4);
    });
    g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
    g.setIndex([0, 1, 2, 0, 2, 3]);
    g.setAttribute('aP', new THREE.InstancedBufferAttribute(P, 4));
    g.instanceCount = L.length * n;
    const m = new THREE.Mesh(
      g,
      new THREE.ShaderMaterial({
        uniforms: this.u,
        transparent: false,
        blending: THREE.CustomBlending,
        blendSrc: THREE.OneFactor,
        blendDst: THREE.OneFactor,
        depthTest: depth,
        depthWrite: false,
        side: THREE.DoubleSide,
        vertexShader:
          'attribute vec4 aP; uniform float uN; uniform float uW; varying vec2 vU; varying float vK; varying float vA;\n' +
          vs,
        fragmentShader: 'uniform float uB; varying vec2 vU; varying float vK; varying float vA;\n' + fs
      })
    );
    m.frustumCulled = false;
    m.renderOrder = order;
    m.visible = false;
    return m;
  },
  /* огни фонарей издалека: круглые, мягкие, вдали мельче и тусклее. dot — одна краска на все лампы */
  dots() {
    return (
      this.dot ||
      (this.dot = new THREE.ShaderMaterial({
        uniforms: { uK: { value: 1 }, uFog: { value: 30000 }, uH: { value: 720 } },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        vertexShader: `attribute vec3 color; uniform float uK; uniform float uFog; uniform float uH; varying vec3 vC; varying float vS;
          void main() { vec4 v = modelViewMatrix * vec4(position, 1.0); float D = max(-v.z, 1.0), h = fract(sin(dot(position.xz, vec2(12.98, 78.23))) * 4375.5);
            float street = step(7.0, position.y);
            /* сам шар лампы около метра, вокруг сияние. Меньше трёх точек не бывает, иначе огни мигают */
            float px = uH * 1.05 * (street > 0.5 ? 7.0 : 3.2) / D; vS = clamp(px, 3.2, uH * 0.045);
            float dim = min(1.0, px / 3.2 + 0.16); vec3 warm = mix(vec3(1.0, 0.58, 0.20), vec3(1.0, 0.80, 0.52), h); vC = (street > 0.5 && color.b < color.r ? warm : color) * uK * mix(1.0, dim, 0.75) * exp(-D * 1.6 / uFog);
            /* совсем близко светит ореол из Glow, шарик ему не мешает */
            vC *= smoothstep(6.0, 60.0, D) * 0.6 + 0.4;
            gl_PointSize = vS; gl_Position = projectionMatrix * v; }`,
        fragmentShader: `varying vec3 vC; varying float vS;
          void main() { float r = length(gl_PointCoord - 0.5) * 2.0, halo = max(0.0, 1.0 - r), core = smoothstep(0.42, 0.12, r); float a = halo * halo * 0.55 + core * 0.9; gl_FragColor = vec4(mix(vC, vec3(dot(vC, vec3(0.4))) + 0.35 * vC, core * 0.35) * a, 1.0);
            #include <colorspace_fragment>
          }`
      }))
    );
  },
  /* поток машин ночью: белые фары едут навстречу, красные огни — от нас. Двигает их видеокарта */
  flow(scene, lanes) {
    const P = [],
      B = [],
      S = [];
    for (const q of lanes) {
      const n = Math.max(1, Math.round(q.l / 130)),
        gap = 130;
      let a = Bend.at(q.x, q.z);
      for (let i = 0; i < n; i++) {
        const b = Bend.at(q.x + (q.ux * q.l * (i + 1)) / n, q.z + (q.uz * q.l * (i + 1)) / n),
          k = 1 + (Kit.hash(i, q.x + q.z) > 0.45 ? 1 : 0);
        for (let j = 0; j < k; j++) {
          P.push(a[0], 1.1, a[1]);
          B.push(b[0], b[1]);
          S.push(q.v / gap, Kit.hash(q.x * 0.1 + j * 7, q.z * 0.1) + j * 0.37);
        }
        a = b;
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.setAttribute('aB', new THREE.Float32BufferAttribute(B, 2));
    g.setAttribute('aS', new THREE.Float32BufferAttribute(S, 2));
    const d = this.dots().uniforms,
      m =
        this.flowM ||
        (this.flowM = new THREE.ShaderMaterial({
          uniforms: { uT: Paint.u.uT, uH: d.uH, uFog: d.uFog },
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          vertexShader: `attribute vec2 aB; attribute vec2 aS; uniform float uT; uniform float uH; uniform float uFog; varying vec3 vC;
            void main() { vec2 d = aB - position.xz; vec3 p = position; p.xz += d * fract(uT * aS.x + aS.y); vec4 v = modelViewMatrix * vec4(p, 1.0); float D = max(-v.z, 1.0), px = uH * 4.6 / D;
              float to = dot(normalize(d), normalize(cameraPosition.xz - p.xz)); vec3 c = to > 0.0 ? vec3(1.0, 0.93, 0.78) : vec3(1.0, 0.10, 0.05);
              vC = c * smoothstep(260.0, 520.0, D) * min(1.0, px / 2.6 + 0.12) * mix(0.45, 1.0, abs(to)) * exp(-D * 1.8 / uFog); gl_PointSize = clamp(px, 2.6, 9.0); gl_Position = vC.r < 0.01 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * v; }`,
          fragmentShader: `varying vec3 vC; void main() { float r = length(gl_PointCoord - 0.5) * 2.0; gl_FragColor = vec4(vC * smoothstep(1.0, 0.25, r), 1.0);
            #include <colorspace_fragment>
          }`
        }));
    this.cars = new THREE.Points(g, m);
    this.cars.frustumCulled = false;
    this.cars.visible = false;
    this.cars.renderOrder = 41;
    scene.add(this.cars);
  },
  /* запекаем свет: каждый фонарь оставляет на карте мягкое пятно, 8 метров на точку. Считается один раз при загрузке долины */
  bake(L) {
    const W = 1024,
      H = 2048,
      A = this.A || (this.A = new Float32Array(W * H));
    A.fill(0);
    for (const [x, z, h, k] of L) {
      const r = (h > 15 ? 70 : 40) * (k ? 1.4 : 1),
        u = (x + 4096) / 8,
        v = (z + 4600) / 8,
        R = Math.ceil(r / 8);
      for (let j = Math.floor(v) - R; j <= v + R + 1; j++)
        for (let i = Math.floor(u) - R; i <= u + R + 1; i++) {
          if (i < 0 || j < 0 || i >= W || j >= H) continue;
          const d = (Math.hypot(i + 0.5 - u, j + 0.5 - v) * 8) / r;
          if (d < 1) A[j * W + i] += (1 - d * d) * (1 - d * d);
        }
    }
    if (!this.tex) {
      this.tex = new THREE.DataTexture(new Uint8Array(W * H), W, H, THREE.RedFormat);
      this.tex.magFilter = this.tex.minFilter = THREE.LinearFilter;
      this.tex.unpackAlignment = 1;
      Paint.u.tL.value = this.tex;
    }
    const D = this.tex.image.data;
    for (let i = 0; i < D.length; i++) D[i] = Math.min(255, A[i] * 150);
    this.tex.needsUpdate = true;
  },
  build(scene, L) {
    this.bake(L);
    /* на земле: пятно света (0) и блик, который тянется к глазам (1) */
    this.floor = this.mesh(
      L,
      `void main() { vK = aP.w; vU = position.xy; vec3 p = vec3(aP.x, 0.0, aP.y); vec2 d = cameraPosition.xz - p.xz; float D = length(d), H = max(cameraPosition.y, 1.0); d /= max(D, 0.01); vec2 s = vec2(-d.y, d.x);
      if (vK < 0.5) { p.xz += position.xy * 15.0; vA = 0.0; }
      else { float c = D * aP.z / (aP.z + H), low = 1.0 - smoothstep(3.0, 45.0, H), len = min(min(6.0 + D * 0.16, 46.0) * mix(1.0, 0.35, clamp(H / (D + 1.0), 0.0, 1.0)), mix(46.0, 0.6 * D * H / (aP.z + H), low)); p.xz += d * (c + position.y * len) + s * position.x * mix(1.3 + D * 0.006, 0.35 + D * 0.006, low); vA = max(uW, uN * 0.20) * (0.35 + 0.65 * uN) * mix(1.0, 0.75, low) * (1.0 - smoothstep(mix(600.0, 60.0, low), mix(1300.0, 210.0, low), D)) * (1.0 - 0.75 * clamp(H / (D + 1.0), 0.0, 1.0)); }
      gl_Position = vA < 0.004 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * viewMatrix * vec4(p, 1.0); }`,
      `void main() { float a; if (vK < 0.5) { float r = dot(vU, vU); if (r > 1.0) discard; a = (1.0 - r) * (1.0 - r); } else { float x = 1.0 - abs(vU.x), y = 1.0 - vU.y * vU.y; a = x * x * y * 1.15; } gl_FragColor = vec4(vec3(1.0, 0.60, 0.24) * a * vA * 0.62, 1.0);` +
        Paint.end +
        '}',
      2,
      37.2,
      true
    );
    /* ореол у самой лампы */
    this.halo = this.mesh(
      L,
      `void main() { vK = 2.0; vU = position.xy; vec4 v = viewMatrix * vec4(aP.x, aP.z, aP.y, 1.0); float D = -v.z; vA = (uN + uW * 0.5) * (1.0 - smoothstep(500.0, 1100.0, D)); v.xy += position.xy * min(1.5 + D * 0.012, 5.5); v.z += 1.0; gl_Position = vA < 0.004 || D < 1.0 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * v; }`,
      'void main() { float r = length(vU); if (r > 1.0) discard; float a = 1.0 - r; gl_FragColor = vec4(vec3(1.0, 0.70, 0.36) * (a * a * 0.42 + smoothstep(0.24, 0.06, r) * 0.8) * min(vA, 1.0), 1.0);' +
        Paint.end +
        '}',
      1,
      40,
      true
    );
    World.lay(this.floor.material);
    scene.add(this.floor, this.halo);
  },
  /* ночью светят в полную силу, в дождь и на закате слабее */
  set(w, wet) {
    this.u.uN.value = w.night ? 1 : w.storm ? 0.75 : w.rain ? 0.4 : w.dusk ? 0.45 : 0;
    this.u.uW.value = wet;
    this.on = this.u.uN.value + wet > 0;
    Paint.u.uLit.value = this.u.uN.value * (w.night ? 1 : 0.75);
  },
  step(p) {
    if (this.floor) {
      this.floor.visible = this.on && p.y < 500 && Kit.eco < 1.8;
      if (this.cars) this.cars.visible = this.u.uN.value > 0.4 && Kit.eco < 1.95;
      this.halo.visible = this.on && p.y < 500 && Kit.eco < 1.8;
    }
  }
};

/* киношные цвета: мягкие светлые места, глубже тени, тёплый свет и холодная тень. Один расчёт на точку, без второго прохода */
const Film = {
  on(r) {
    THREE.ShaderChunk.tonemapping_pars_fragment = THREE.ShaderChunk.tonemapping_pars_fragment.replace(
      'vec3 CustomToneMapping( vec3 color ) { return color; }',
      `vec3 CustomToneMapping( vec3 color ) { vec3 c = max(color * toneMappingExposure, vec3(0.0)), x = c * 0.72, f = (x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14); c = mix(min(c, vec3(1.0)), clamp(f, 0.0, 1.0), 0.55); float l = dot(c, vec3(0.2126, 0.7152, 0.0722)); c = mix(vec3(l), c, 1.10); return max(c * mix(vec3(0.95, 0.99, 1.07), vec3(1.035, 1.0, 0.955), smoothstep(0.02, 0.55, l)), vec3(0.0)); }`
    );
    /* мягкий край у настоящих теней: пять проб вместо семнадцати */
    {
      const K = THREE.ShaderChunk.shadowmap_pars_fragment,
        a = K.indexOf('#if defined( SHADOWMAP_TYPE_PCF )'),
        b = K.indexOf('#elif defined( SHADOWMAP_TYPE_PCF_SOFT )', a);
      if (a > 0 && b > a)
        THREE.ShaderChunk.shadowmap_pars_fragment =
          K.slice(0, a) +
          `#if defined( SHADOWMAP_TYPE_PCF )
          vec2 tx = shadowRadius / shadowMapSize;
          shadow = ( texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) * 2.0 + texture2DCompare( shadowMap, shadowCoord.xy + tx * vec2( 0.9, 0.35 ), shadowCoord.z ) + texture2DCompare( shadowMap, shadowCoord.xy + tx * vec2( -0.35, 0.9 ), shadowCoord.z ) + texture2DCompare( shadowMap, shadowCoord.xy + tx * vec2( -0.9, -0.35 ), shadowCoord.z ) + texture2DCompare( shadowMap, shadowCoord.xy + tx * vec2( 0.35, -0.9 ), shadowCoord.z ) ) / 6.0;
          ` +
          K.slice(b);
    }
    /* воздух: чем дальше и ниже, тем гуще голубая дымка; в сторону солнца она теплее. Высоко в горах воздух чистый */
    const C = THREE.ShaderChunk;
    C.fog_pars_vertex = '#ifdef USE_FOG\n varying vec3 vAir;\n#endif';
    C.fog_vertex = '#ifdef USE_FOG\n vAir = mvPosition.xyz * mat3(viewMatrix);\n#endif';
    C.fog_pars_fragment =
      '#ifdef USE_FOG\n uniform vec3 fogColor; uniform float fogNear; uniform float fogFar; varying vec3 vAir;\n#endif';
    C.fog_fragment = `#ifdef USE_FOG
      { /* подошва гор уходит под землю: дальность считаем до самой земли */ vec3 A = vAir * (cameraPosition.y > 0.5 && cameraPosition.y + vAir.y < -0.5 ? cameraPosition.y / -vAir.y : 1.0);
        float D = length(A), t = A.y / 430.0, thick = exp(-max(cameraPosition.y, 0.0) / 430.0) * (abs(t) < 0.01 ? 1.0 : (1.0 - exp(-clamp(t, -12.0, 12.0))) / t);
        float f = 1.0 - (1.0 - smoothstep(fogNear, fogFar, D)) * exp(-max(D - 90.0, 0.0) / fogFar * (0.55 + 2.0 * clamp(thick, 0.0, 1.6)));
        float y = fract(fogNear), r = sqrt(1.0 - y * y), s = pow(max(dot(A / max(D, 0.001), vec3(-0.8365 * r, y, 0.548 * r)), 0.0), 3.0);
        vec3 k = mix(fogColor * vec3(0.84, 0.94, 1.03), fogColor, f); k = mix(k, fogColor * mix(vec3(1.22, 1.08, 0.80), vec3(1.16, 1.03, 0.88), smoothstep(0.22, 0.5, y)), s * 0.8);
        gl_FragColor.rgb = mix(gl_FragColor.rgb, min(k, vec3(1.0)), f); }
    #endif`;
    r.toneMapping = THREE.CustomToneMapping;
    r.toneMappingExposure = 1.08;
  }
};
