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
