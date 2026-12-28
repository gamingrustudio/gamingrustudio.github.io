/* Board 121.5 — air.js: Air — красота вокруг самолёта, которую телефон тянет легко: дым из-под колёс при касании,
   брызги и снег на пробеге, лучи фар в тумане и ночью, белый пар на концах крыльев в крутом повороте */
'use strict';

const Air = {
  /* точка рядом с самолётом: s — вправо, f — вперёд */
  at(p, s, f) {
    const h = p.head * RAD;
    return [p.x + Math.cos(h) * s + Math.sin(h) * f, p.z + Math.sin(h) * s - Math.cos(h) * f];
  },
  /* колёса коснулись полосы: чем жёстче, тем гуще дым */
  touch(p, v) {
    const n = Math.round(clamp(7 + v * 3, 7, 18)),
      h = p.head * RAD;
    for (const s of [-1, 1])
      for (let i = 0; i < n; i++) {
        const [x, z] = this.at(p, s * 3.2 * (p.k.L || 1), -3 - Math.random() * 7),
          k = p.v * (0.12 + Math.random() * 0.3);
        Nature.puff(x, 0.5, z, Math.sin(h) * k + s * Math.random() * 3, 0.8 + Math.random() * 2, -Math.cos(h) * k, 1.6, 5.5, 1.5 + Math.random() * 0.8, 0.42);
      }
  },
  /* два световых луча: сквозь них видно туман и дождь */
  beams() {
    const g = new THREE.CylinderGeometry(0.35, 11, 130, 20, 1, true);
    g.translate(0, -65, 0);
    g.rotateX(Math.PI / 2);
    const m = new THREE.ShaderMaterial({
      uniforms: { uA: { value: 0.2 } },
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      vertexShader:
        'varying float vL; varying float vE; void main() { vL = -position.z / 130.0; vec4 v = modelViewMatrix * vec4(position, 1.0); vec3 n = normalize(normalMatrix * vec3(position.xy, 0.0)); vE = abs(dot(n, normalize(v.xyz))); gl_Position = projectionMatrix * v; }',
      fragmentShader:
        'uniform float uA; varying float vL; varying float vE; void main() { float a = pow(1.0 - vL, 1.7) * smoothstep(0.0, 0.75, vE) * uA; gl_FragColor = vec4(1.0, 0.94, 0.8, a); }'
    });
    this.b = new THREE.Group();
    this.b.rotation.order = 'YXZ';
    for (const s of [-1, 1]) {
      const q = new THREE.Mesh(g, m);
      q.position.set(s * 2.4, 2.4, -6);
      q.rotation.set(-0.05, -s * 0.03, 0);
      q.renderOrder = 42;
      this.b.add(q);
    }
    this.bm = m;
  },
  /* четыре скрещённые ленты: след виден с любой стороны */
  trail() {
    const P = [],
      U = [],
      L = 1100;
    for (const s of [-1, 1])
      for (const a of [0, Math.PI / 2]) {
        const c = Math.cos(a),
          n = Math.sin(a),
          v = (w, z) => {
            const r = w * (1.1 + z * 0.012);
            P.push(s * (5.8 + z * 0.004) + c * r, 1.8 + n * r, 9 + z);
            U.push(w, z / L);
          };
        for (let i = 0; i < 10; i++) {
          const z0 = (i / 10) ** 2 * L,
            z1 = ((i + 1) / 10) ** 2 * L;
          v(-1, z0), v(1, z0), v(1, z1), v(-1, z0), v(1, z1), v(-1, z1);
        }
      }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
    this.tm = new THREE.ShaderMaterial({
      uniforms: { uA: { value: 0 }, uS: { value: 0 }, tB: Paint.u.tB, uPuff: Paint.u.uPuff },
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      vertexShader: 'varying vec2 u; void main() { u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader:
        'uniform float uA; uniform float uS; uniform sampler2D tB; uniform vec3 uPuff; varying vec2 u; void main() { float n = texture2D(tB, vec2(u.x * 0.07, (u.y * 1100.0 - uS) / 190.0)).a, e = 1.0 - u.x * u.x, a = uA * e * e * smoothstep(0.0, 0.02, u.y) * pow(1.0 - u.y, 1.4) * smoothstep(0.25, 0.62, n + 0.22 * (1.0 - u.y)) * 0.62; gl_FragColor = vec4(uPuff, a);' +
        Paint.end +
        '}'
    });
    this.tr = new THREE.Mesh(g, this.tm);
    this.tr.rotation.order = 'YXZ';
    this.tr.frustumCulled = false;
    this.tr.renderOrder = 42;
  },
  step(app, dt, p) {
    const W = p.w || {},
      dark = W.night,
      far = app.walk.on || p.gone,
      seen = !far && app.view.ext && app.desk.on.lights && (dark || W.fog || W.dusk || W.rain || W.storm);
    {
      /* фары освещают полосу. Чем выше самолёт, тем слабее пятно */
      const U = Paint.u,
        on = !far && app.desk.on.lights && p.power !== false && p.y < 170 && (dark || W.storm || W.dusk || W.fog || W.rain),
        h = p.head * RAD,
        up = clamp(1 - p.y / 170, 0, 1);
      U.uBeamK.value += ((on ? (dark ? 3.2 : 1.4) * up : 0) - U.uBeamK.value) * Math.min(1, dt * 4);
      if (U.uBeamK.value < 0.004) U.uBeamK.value = 0;
      U.uBeam.value.set(p.x + Math.sin(h) * p.y * 3, p.z - Math.cos(h) * p.y * 3, Math.sin(h), -Math.cos(h));
    }
    if (seen && !this.b) this.beams();
    if (this.b) {
      this.b.visible = seen;
      if (seen) {
        if (this.b.parent !== app.world.scene) app.world.scene.add(this.b);
        this.b.position.set(p.x, p.y, p.z);
        this.b.rotation.set(p.pitch * RAD, -p.head * RAD, -p.bank * RAD);
        this.b.scale.setScalar(Math.max(0.5, p.k.L || 1));
        this.bm.uniforms.uA.value = W.fog ? 0.5 : dark ? 0.3 : 0.22;
      }
    }
    /* высоко и холодно: за двигателями тянется белый след */
    {
      const up = !far && app.view.ext && !p.gnd && p.y > 2300 && !p.k.D ? clamp((p.y - 2300) / 500, 0, 1) * clamp((p.v - 70) / 50, 0, 1) : 0;
      if (up && !this.tr) this.trail();
      if (this.tr) {
        this.tr.visible = up > 0.01;
        if (up) {
          if (this.tr.parent !== app.world.scene) app.world.scene.add(this.tr);
          this.tr.position.set(p.x, p.y, p.z);
          this.tr.rotation.set(-p.gam * RAD, -p.head * RAD, 0);
          this.tm.uniforms.uA.value = up;
          this.tm.uniforms.uS.value = (this.tm.uniforms.uS.value + dt * p.v) % 1000;
        }
      }
    }
    if (far || !app.view.ext) return;
    this.t = (this.t || 0) - dt;
    if (this.t > 0) return;
    this.t = 0.045;
    const h = p.head * RAD;
    if (p.gnd && p.v > 14 && !p.lake) {
      /* мокрая или заснеженная полоса */
      if (Paint.u.uWet.value > 0.5 || Paint.u.uSnow.value > 0.5)
        for (const s of [-1, 1]) {
          const [x, z] = this.at(p, s * 3.2 * (p.k.L || 1), -4),
            k = p.v * 0.35;
          Nature.puff(x, 0.4, z, Math.sin(h) * k + Math.cos(h) * s * 3, 2 + Math.random() * 3, -Math.cos(h) * k + Math.sin(h) * s * 3, 1.2, 4.5, 0.9, 0.34);
        }
    } else if (!p.gnd && (p.load > 1.45 || (Math.abs(p.bank) > 40 && p.v > 60))) {
      /* пар срывается с концов крыльев */
      const b = p.bank * RAD,
        w = 14 * p.k.wing[0] * (p.k.D ? 0.45 : 1);
      for (const s of [-1, 1]) {
        const [x, z] = this.at(p, s * w * Math.cos(b), -3);
        Nature.puff(x, p.y + 3.4 - Math.sin(b) * s * w, z, Math.sin(h) * p.v * 0.06, 0, -Math.cos(h) * p.v * 0.06, 0.7, 1.2, 0.8, 0.4);
      }
    }
  }
};
