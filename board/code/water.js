/* Board 121.5 — water.js: Waves — настоящие волны у ног. Вокруг игрока лежит густая сетка, её точки ходят по кругу, как в волне Герстнера.
   Swim — зайти в озеро, брести по колено и плыть. Зимой озеро замерзает, и по нему ходят */
'use strict';

const Waves = {
  R: 46,
  N: 64,
  /* волны: направление, длина, высота, скорость */
  list: [
    [0.86, 0.5, 11, 0.085, 1.7],
    [-0.42, 0.9, 6.4, 0.05, 1.5],
    [0.98, -0.2, 3.9, 0.03, 1.9]
  ],
  /* высота воды в точке, та же формула, что в шейдере */
  at(x, z) {
    const t = Paint.u.uT.value;
    let y = 0;
    for (const [a, b, l, h, v] of this.list) y += h * Math.sin(((x * a + z * b) * 6.2832) / l + t * v);
    return y;
  },
  build() {
    const n = this.N,
      P = new Float32Array((n + 1) * (n + 1) * 3),
      I = [];
    for (let j = 0; j <= n; j++)
      for (let i = 0; i <= n; i++) {
        /* к середине сетка гуще */
        const u = (i / n) * 2 - 1,
          v = (j / n) * 2 - 1,
          o = (j * (n + 1) + i) * 3;
        P[o] = Math.sign(u) * Math.pow(Math.abs(u), 1.5) * this.R;
        P[o + 2] = Math.sign(v) * Math.pow(Math.abs(v), 1.5) * this.R;
        if (i < n && j < n) {
          const a = j * (n + 1) + i,
            b = a + n + 1;
          I.push(a, b, a + 1, a + 1, b, b + 1);
        }
      }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(P, 3));
    this.D = new Float32Array((n + 1) * (n + 1));
    g.setAttribute('aD', new THREE.BufferAttribute(this.D, 1));
    g.setIndex(I);
    const m = Paint.water(),
      W = this.list
        .map(([a, b, l, h, v]) => {
          const f = (s) => s.toFixed(4);
          return `{ float q = dot(w.xz, vec2(${f(a)}, ${f(b)})) * ${f(6.2832 / l)} + uT * ${f(v)}; w.y += ${f(h)} * k * sin(q); sl += vec2(${f(a)}, ${f(b)}) * ${f((6.2832 / l) * h)} * k * cos(q); }`;
        })
        .join('\n');
    m.vertexShader = `uniform float uT; attribute float aD; varying vec3 vW; varying float vD; varying vec2 vS; varying float vA; void main() { vec4 w = modelMatrix * vec4(position, 1.0); float r = max(abs(position.x), abs(position.z)) / ${this.R.toFixed(1)}; float k = (1.0 - smoothstep(0.55, 1.0, r)) * smoothstep(0.0, 0.03, aD); vec2 sl = vec2(0.0); ${W} vW = w.xyz; vD = max(aD, 0.0); vS = sl; vA = (1.0 - smoothstep(0.62, 0.98, r)) * smoothstep(-0.004, 0.012, aD); gl_Position = projectionMatrix * viewMatrix * w; }`;
    m.fragmentShader = m.fragmentShader
      .replace('varying float vD;', 'varying float vD; varying vec2 vS; varying float vA;')
      .replace('* amp, 1.0)).xzy', '* amp - vS, 1.0)).xzy')
      .replace('gl_FragColor = vec4(c, 1.0);', 'gl_FragColor = vec4(c, vA * clamp(0.30 + vD * 3.2 + F * 0.9, 0.0, 0.93));');
    m.transparent = true;
    m.depthTest = true;
    this.m = new THREE.Mesh(g, m);
    this.m.frustumCulled = false;
    /* поверх людей и лодок: то, что под водой, видно сквозь неё */
    this.m.renderOrder = 43;
    this.x = 1e9;
  },
  step(p) {
    const near = Paint.u.uSnow.value < 0.5 && (p.y || 0) < 14 && Swim.depth(p.x, p.z) > -9;
    if (!near) {
      if (this.m) this.m.visible = false;
      return;
    }
    if (!this.m) this.build();
    const S = app.world.scene;
    if (this.m.parent !== S) S.add(this.m);
    this.m.visible = true;
    if (Math.abs(p.x - this.x) + Math.abs(p.z - this.z) < 7) return;
    this.x = p.x;
    this.z = p.z;
    this.m.position.set(p.x, 0, p.z);
    this.m.updateMatrixWorld(true);
    const P = this.m.geometry.attributes.position.array;
    for (let i = 0; i < this.D.length; i++) this.D[i] = Swim.depth(P[i * 3] + p.x, P[i * 3 + 2] + p.z) / 110;
    this.m.geometry.attributes.aD.needsUpdate = true;
  }
};

const Swim = {
  /* сколько метров до берега: в воде больше нуля */
  depth(x, z) {
    if (Sea.on) return -Sea.d(x, z);
    if (Math.abs(x - Lake.x) > 620 || Math.abs(z - Lake.z) > 1500) return -99;
    /* берег задан углом и отступом от него. Подбираем их для нашей точки за четыре шага */
    const q = Lake.s,
      Z = z - Lake.z;
    let a = Math.atan2(Z / 1150, (x - Lake.x) / 330),
      m = 0;
    for (let i = 0; i < 4; i++) {
      const X = x - Lake.x - Math.sin(a * 2) * 40,
        R =
          1 +
          0.1 * Math.sin(a * 2 + 0.7) +
          0.09 * Math.sin(a * 3 + 2.1 + q) -
          0.09 * (Math.sin(2.1 + q) - Math.sin(2.1)) +
          0.05 * Math.sin(a * 5 + 1.2) +
          0.03 * Math.sin(a * 9),
        c = Math.cos(a),
        n = Math.sin(a);
      m = (X - c * 330 * R) * c + (Z - n * 1150 * R) * n;
      a = Math.atan2(Z / Math.max(20, 1150 * R + m), X / Math.max(20, 330 * R + m));
    }
    return -m;
  },
  /* глубина под ногами в метрах: у берега мелко */
  deep(w) {
    if (Paint.u.uSnow.value > 0.5 || (w.h || 0) > 0.6 || w.place !== 'out' || w.air) return 0;
    return clamp(this.depth(w.x, w.z) * 0.14, 0, 3);
  },
  /* во сколько раз вода замедляет */
  slow(w) {
    const d = this.deep(w);
    return d <= 0 ? 1 : d > 1.15 ? 0.4 : 1 - d * 0.4;
  },
  step(w, dt) {
    const d = this.deep(w),
      A = w.app,
      M = w.man,
      on = d > 1.15 && !w.ride;
    w.wade = d;
    if (d > 0.12 && w.moving) {
      this.t = (this.t || 0) - dt;
      if (this.t < 0) {
        this.t = on ? 0.75 : 0.42;
        A.sound.burst(1500, 500, 0.28, 0.12);
        Nature.splash(w.x, w.z, on ? 3 : 2);
      }
    }
    if (on && !w.swim) {
      w.swim = 1;
      A.sound.burst(2400, 400, 0.6, 0.4);
      Nature.splash(w.x, w.z, 12);
      A.purse.add('swim');
    }
    if (!on) w.swim = 0;
    if (d > 0 && !on) {
      /* бредём: ноги под водой */
      M.position.y -= Math.min(d, 1.15) * 0.92;
      return;
    }
    if (!on) return;
    const v = w.moving ? 1 : 0;
    this.go = mix(this.go || 0, v, Math.min(1, dt * 3));
    this.ph = (this.ph || 0) + dt * (2.2 + this.go * 2.6);
    const g = this.go,
      T = this.ph,
      y = Waves.at(w.x, w.z);
    /* плывёт кролем, стоя на месте — держится на воде */
    M.play('idle', 0);
    M.inner.rotation.set(mix(0.12, 1.32, g), 0, Math.sin(T) * 0.16 * g);
    M.position.set(w.x, y - mix(1.32, 0.16, g), w.z);
    M.inner.position.y = mix(0, 0.02, g);
    for (let i = 0; i < 2; i++) {
      const s = i ? -1 : 1,
        a = T + i * Math.PI;
{
        /* кроль: рука описывает круг над головой. На месте — гребёт в стороны */
        const q = this.v || (this.v = [new THREE.Vector3(), new THREE.Vector3()]),
          k = Math.sign(M.arms[i].position.x) || s;
        q[0].set(k, 0, 0);
        q[1].set(mix(k * 0.8, k * 0.22, g), mix(-0.35 + Math.sin(T * 1.4) * 0.2, Math.cos(a), g), mix(0.45 + Math.cos(T * 1.4) * 0.25, Math.sin(a), g)).normalize();
        M.arms[i].quaternion.setFromUnitVectors(q[0], q[1]);
      }
      M.legs[i].rotation.set(mix(Math.sin(T * 1.3 + i * 3.14) * 0.3, Math.sin(T * 3.2 + i * 3.14) * 0.26, g), 0, s * 0.06);
      M.knees[i].rotation.x = mix(0.5, 0.18, g);
    }
    M.b.Neck.rotation.x = mix(0, -0.75, g);
  }
};
