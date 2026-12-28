/* Board 121.5 — wreck.js: Smoke — огонь, дым и искры. Wreck — состояние самолёта: что задело, что отломилось, взрывы */
'use strict';

/* частицы: квадратики к камере, рисунок огня и дыма считает шейдер. Все одним рисованием */
class Smoke {
  constructor(scene) {
    const n = (this.n = 260),
      g = new THREE.InstancedBufferGeometry();
    g.setAttribute(
      'position',
      new THREE.Float32BufferAttribute([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0], 3)
    );
    g.setIndex([0, 1, 2, 0, 2, 3]);
    this.P = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4);
    this.K = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4);
    g.setAttribute('aP', this.P);
    g.setAttribute('aK', this.K);
    this.L = [];
    this.m = new THREE.Mesh(
      g,
      new THREE.ShaderMaterial({
        uniforms: Paint.u,
        transparent: true,
        depthWrite: false,
        blending: THREE.CustomBlending,
        blendSrc: THREE.OneFactor,
        blendDst: THREE.OneMinusSrcAlphaFactor,
        vertexShader:
          'attribute vec4 aP; attribute vec4 aK; varying vec2 vU; varying vec4 vK; void main() { vU = position.xy + 0.5; vK = aK; float a = aK.w * 6.283, c = cos(a), s = sin(a); vec4 v = viewMatrix * vec4(aP.xyz, 1.0); v.xy += mat2(c, s, -s, c) * position.xy * aP.w; gl_Position = projectionMatrix * v; }',
        fragmentShader:
          'uniform sampler2D tA; uniform vec3 uHor; uniform vec3 uMid; varying vec2 vU; varying vec4 vK; void main() { float r = length(vU - 0.5) * 2.0, t = vK.x, k = vK.y; vec4 n = texture2D(tA, vU * 0.32 + vK.w); float d = 1.0 - smoothstep(0.35, 1.0, r + (n.r - 0.5) * 0.9); vec3 c; float a, add = 0.0; if (k < 0.5) { a = d * (1.0 - t) * smoothstep(0.0, 0.08, t); vec3 hot = mix(vec3(1.0, 0.62, 0.16), vec3(0.85, 0.13, 0.012), smoothstep(0.05, 0.6, t + r * 0.55 - (n.g - 0.5) * 0.5)); c = mix(hot, vec3(0.03, 0.025, 0.022), smoothstep(0.42, 0.85, t + (n.r - 0.5) * 0.4)); add = 0.35 * (1.0 - smoothstep(0.2, 0.6, t)); } else if (k < 1.5) { a = d * 0.62 * (1.0 - t) * smoothstep(0.0, 0.12, t); c = mix(vec3(0.012), dot(uMid, vec3(0.3)) * vec3(0.36, 0.37, 0.40) + 0.012, clamp(t * 0.7 + (n.g - 0.3) * 0.6, 0.0, 1.0)); } else if (k < 2.5) { a = 1.0 - smoothstep(0.1, 0.9, r); a *= 1.0 - t; c = vec3(2.6, 1.7, 0.6); add = 1.0; } else if (k < 3.5) { a = (1.0 - smoothstep(0.0, 1.0, r)) * (1.0 - t) * (1.0 - t); c = vec3(1.0, 0.72, 0.36); add = 0.9; } else { a = d * 0.34 * (1.0 - t) * smoothstep(0.0, 0.06, t); c = mix(uMid, uHor, 0.5) * (0.16 + 0.34 * n.g) + 0.005; } gl_FragColor = vec4(c * a, a * (1.0 - add * 0.85));' +
          Paint.end +
          '}'
      })
    );
    this.m.frustumCulled = false;
    this.m.renderOrder = 45;
    g.instanceCount = 0;
    this.g = g;
    scene.add(this.m);
  }
  /* вид: 0 огонь, 1 дым, 2 искра, 3 вспышка */
  add(k, x, y, z, vx, vy, vz, s0, s1, life) {
    if (this.L.length >= this.n) this.L.shift();
    this.L.push({ k, x, y, z, vx, vy, vz, s0, s1, l: life, t: 0, r: Math.random() });
  }
  boom(x, y, z, s) {
    const R = () => Math.random() * 2 - 1;
    this.add(3, x, y, z, 0, 0, 0, s * 6, s * 9, 0.22);
    for (let i = 0; i < 15; i++)
      this.add(
        0,
        x + R() * s,
        y + Math.random() * s,
        z + R() * s,
        R() * s * 5,
        (0.4 + Math.random()) * s * 4,
        R() * s * 5,
        s * 1.4,
        s * (3 + Math.random() * 2),
        0.7 + Math.random() * 0.8
      );
    for (let i = 0; i < 12; i++)
      this.add(
        1,
        x + R() * s,
        y + Math.random() * s,
        z + R() * s,
        R() * s * 2.6,
        (0.6 + Math.random()) * s * 2.4,
        R() * s * 2.6,
        s * 1.6,
        s * (5 + Math.random() * 4),
        2.2 + Math.random() * 2.4
      );
    for (let i = 0; i < 26; i++)
      this.add(
        2,
        x,
        y,
        z,
        R() * s * 13,
        Math.random() * s * 13,
        R() * s * 13,
        s * 0.22,
        s * 0.1,
        0.8 + Math.random() * 0.8
      );
  }
  sparks(x, y, z, n) {
    const R = () => Math.random() * 2 - 1;
    for (let i = 0; i < n; i++)
      this.add(2, x, y, z, R() * 16, Math.random() * 14, R() * 16, 0.5, 0.15, 0.5 + Math.random() * 0.5);
    for (let i = 0; i < n / 4; i++) this.add(1, x, y, z, R() * 5, 2 + Math.random() * 4, R() * 5, 2, 8, 1.4);
  }
  step(dt) {
    const P = this.P.array,
      K = this.K.array;
    this.L = this.L.filter((q) => (q.t += dt) < q.l);
    let i = 0;
    for (const q of this.L) {
      if (q.k === 2) q.vy -= 20 * dt;
      else if (q.k === 4) {
        const f = Math.exp(-dt * 1.1);
        q.vx *= f;
        q.vz *= f;
        q.vy -= 16 * dt;
      } else if (q.k < 2) {
        const f = Math.exp(-dt * 1.8);
        q.vx *= f;
        q.vz *= f;
        if (!q.up) q.vy = q.vy * f + 3 * dt;
      }
      q.x += q.vx * dt;
      q.y = Math.max(0.2, q.y + q.vy * dt);
      q.z += q.vz * dt;
      const u = q.t / q.l;
      P.set([q.x, q.y, q.z, q.s0 + (q.s1 - q.s0) * Math.sqrt(u)], i * 4);
      K.set([u, q.k, 0, q.r], i * 4);
      i++;
    }
    this.g.instanceCount = i;
    this.m.visible = i > 0;
    this.P.needsUpdate = this.K.needsUpdate = true;
  }
}

class Wreck {
  constructor(app) {
    this.app = app;
    this.fx = new Smoke(app.world.scene);
    this.junk = [];
    this.fix();
  }
  /* всё починить */
  fix() {
    this.hp = 100;
    this.part = { hull: 100, wl: 100, wr: 100, el: 100, er: 100, tail: 100 };
    this.dead = 0;
    this.burn = {};
    for (const j of this.junk) j.m.parent && j.m.parent.remove(j.m);
    this.junk = [];
    this.show();
  }
  show() {
    const F = this.app.world.fleet;
    for (const k in F)
      for (const n in F[k].part)
        F[k].part[n].forEach((m) => {
          m.visible = !this.dead && this.part[n === 'nose' ? 'hull' : n] > 0;
        });
    const c = this.app.world.craft;
    if (c && this.app.p) {
      this.app.p.drag =
        (this.part.wl <= 0 ? -1 : 0) +
        (this.part.wr <= 0 ? 1 : 0) +
        (this.part.el <= 0 ? -0.4 : 0) +
        (this.part.er <= 0 ? 0.4 : 0);
    }
    this.fresh = true;
  }
  last() {
    return (
      { wl: 'Левое крыло', wr: 'Правое крыло', el: 'Левый двигатель', er: 'Правый двигатель', tail: 'Хвост' }[
        this.lost
      ] || 'Обшивка'
    );
  }
  spot(n) {
    const c = this.app.world.craft,
      a = c.mid[n] || [0, 3, 0];
    return c.localToWorld(new THREE.Vector3(...a));
  }
  /* удар: where — чем задели, power — сила от 0 до 100 */
  hit(where, power) {
    if (this.dead) return;
    const A = this.app,
      P = this.part,
      d = clamp(6 + power * 0.42, 6, 60);
    A.world.own.updateMatrixWorld(true);
    this.hp = Math.max(0, Math.round(this.hp - d));
    const s = this.spot(where);
    this.fx.sparks(s.x, s.y, s.z, 22);
    const list = {
        wl: ['el', 'wl'],
        wr: ['er', 'wr'],
        hull: ['tail', 'el', 'er'],
        belly: Math.random() < 0.5 ? ['el', 'er'] : ['er', 'el'],
        tail: ['tail']
      }[where] || ['tail'],
      t = list.find((n) => P[n] > 0);
    if (t) {
      P[t] = Math.max(0, P[t] - d * 2.3);
      if (power > 62) P[t] = 0;
      if (P[t] <= 0) this.off(t);
    }
    P.hull = Math.max(1, Math.min(P.hull, this.hp + 12));
    if (this.hp <= 0) this.end();
    this.show();
  }
  /* часть отлетает: взрыв, дым и обломок */
  off(n) {
    this.lost = n;
    const A = this.app,
      c = A.world.craft,
      s = this.spot(n),
      p = A.p,
      h = p.head * RAD,
      big = n[0] === 'w' ? 5 : 4;
    this.fx.boom(s.x, s.y, s.z, big);
    A.sound.boom(0.8);
    this.part[n] = 0;
    if (n === 'wl') this.part.el = Math.min(this.part.el, 0);
    if (n === 'wr') this.part.er = Math.min(this.part.er, 0);
    this.throw(n, c, s, Math.sin(h) * p.v * 0.6, -Math.cos(h) * p.v * 0.6);
    this.burn[n] = 9;
  }
  throw(n, c, s, vx, vz) {
    for (const k of n === 'wl' ? ['wl', 'el'] : n === 'wr' ? ['wr', 'er'] : [n]) {
      const L = (c.part[k] || []).filter((m) => m.visible);
      if (!L.length) continue;
      const g = new THREE.Group(),
        mid = c.mid[k];
      for (const m of L) {
        const q = new THREE.Mesh(m.geometry, m.material);
        q.position.set(-mid[0], -mid[1], -mid[2]);
        q.renderOrder = 12;
        g.add(q);
      }
      g.position.copy(this.spot(k));
      g.quaternion.copy(c.quaternion);
      this.app.world.scene.add(g);
      const R = () => Math.random() - 0.5;
      this.junk.push({
        m: g,
        v: new THREE.Vector3(vx + R() * 24, 9 + Math.random() * 12, vz + R() * 24),
        w: new THREE.Vector3(R() * 6, R() * 6, R() * 6),
        t: 0
      });
    }
    if (this.junk.length > 14) {
      const j = this.junk.shift();
      j.m.parent.remove(j.m);
    }
  }
  /* конец самолёта: большой взрыв, всё в стороны */
  end() {
    const A = this.app,
      c = A.world.craft,
      p = A.p,
      s = this.spot('hull'),
      h = p.head * RAD;
    this.hp = 0;
    this.fx.boom(s.x, s.y, s.z, 11);
    setTimeout(() => this.fx.boom(s.x + 6, s.y + 3, s.z - 8, 7), 260);
    A.sound.boom(1.3);
    A.buzz([200, 60, 120]);
    for (const n of ['wl', 'wr', 'tail', 'nose', 'hull'])
      this.throw(n, c, s, Math.sin(h) * p.v * 0.35, -Math.cos(h) * p.v * 0.35);
    this.dead = 0.01;
    for (const n in this.part) this.part[n] = 0;
    p.shake = 2;
    this.show();
  }
  step(dt) {
    const A = this.app,
      w = this.junk;
    this.fx.step(dt);
    for (const j of w) {
      j.t += dt;
      const g = j.m;
      g.position.addScaledVector(j.v, dt);
      j.v.y -= 16 * dt;
      const f = Math.max(Alps.at(g.position.x, g.position.z), Kit.at(g.position.x, g.position.z)) + 0.8;
      if (g.position.y < f) {
        g.position.y = f;
        j.v.y *= -0.25;
        j.v.x *= 0.6;
        j.v.z *= 0.6;
        j.w.multiplyScalar(0.5);
        if (Math.abs(j.v.y) < 1.5) j.v.y = 0;
      }
      g.rotation.x += j.w.x * dt;
      g.rotation.y += j.w.y * dt;
      g.rotation.z += j.w.z * dt;
      if (j.t < 7 && Math.random() < dt * 9)
        this.fx.add(
          j.t < 2 && Math.random() < 0.5 ? 0 : 1,
          g.position.x,
          g.position.y + 0.5,
          g.position.z,
          0,
          4,
          0,
          1.4,
          7,
          1.7
        );
    }
    while (w.length && w[0].t > 24) {
      const j = w.shift();
      j.m.parent.remove(j.m);
    }
    /* за раненым самолётом тянется дым */
    if (!this.dead && A.view.ext)
      for (const n in this.burn) {
        if ((this.burn[n] -= dt) < 0 && this.part[n] > 0) {
          delete this.burn[n];
          continue;
        }
        if (Math.random() < dt * (this.burn[n] > 0 ? 26 : 9)) {
          const s = this.spot(n);
          this.fx.add(this.burn[n] > 3 && Math.random() < 0.45 ? 0 : 1, s.x, s.y, s.z, 0, 2, 0, 1.6, 8, 1.6);
        }
      }
    if (this.dead) this.dead += dt;
  }
  /* неудачная посадка глазами со стороны: искры, дым или взрыв. Людей не показываем */
  crash(k) {
    const A = this.app,
      p = A.p,
      c = A.world.craft,
      hard = ['hard', 'hill', 'house', 'miss'].includes(k),
      h = p.head * RAD,
      D = 40 + 26 * p.k.L;
    A.outside(false);
    A.radio.clear();
    A.state = 'crash';
    A.input.stop();
    $('#hud').hidden = true;
    A.view.ext = true;
    const X = p.x - Math.sin(h + 0.9) * D,
      Z = p.z + Math.cos(h + 0.9) * D,
      Y = Math.max(p.y + 16, Alps.at(X, Z) + 8, Kit.at(X, Z) + 8);
    A.view.film = { p: new THREE.Vector3(X, Y, Z), a: new THREE.Vector3(p.x, p.y + 4, p.z), f: 50 };
    A.world.show(p, true);
    A.world.own.updateMatrixWorld(true);
    this.cv = p.v * (hard ? 0.35 : 0.8);
    this.ct = 0;
    this.ck = k;
    if (k === 'hill' || k === 'house') this.end();
    else {
      this.hp = hard ? 22 : 46;
      const s = this.spot('hull');
      this.fx.sparks(s.x, 0.6, s.z, 40);
      this.off(Math.random() < 0.5 ? 'el' : 'er');
      if (hard) this.off(p.bank > 0 ? 'wr' : 'wl');
      this.show();
      A.sound.boom(hard ? 1.1 : 0.7);
    }
  }
  slide(dt) {
    const p = this.app.p,
      h = p.head * RAD,
      F = this.app.view.film;
    this.ct += dt;
    this.cv *= Math.exp(-dt * 1.3);
    if (!this.dead) {
      p.x += Math.sin(h) * this.cv * dt;
      p.z -= Math.cos(h) * this.cv * dt;
      p.y = Math.max(0, p.y - 12 * dt);
      p.bank += (0 - p.bank) * dt * 3;
      p.pitch += (0 - p.pitch) * dt * 3;
      if (this.cv > 4 && Math.random() < dt * 24)
        this.fx.sparks(p.x + (Math.random() - 0.5) * 8, 0.5, p.z + (Math.random() - 0.5) * 8, 5);
      F.a.lerp(new THREE.Vector3(p.x, p.y + 3, p.z), Math.min(1, dt * 3));
    }
    return this.ct > 2.4;
  }
}

/* приборы свободного полёта: состояние самолёта и карта */
class Radar {
  constructor(app) {
    this.app = app;
    this.c = $('#map').getContext('2d');
    this.t = 0;
  }
  draw() {
    this.map = this.paint(Region.cur, 12);
  }
  /* долина номер i сверху. 1 точка — S метров. Чужую долину считаем и возвращаем горы на место */
  paint(i, S) {
    const was = Region.cur,
      H = Alps.H;
    if (i !== was) Region.set(i);
    const m = this.sheet(i, S);
    if (i !== was) {
      Region.set(was);
      Alps.H = H;
    }
    return m;
  }
  sheet(I, S) {
    const r0 = REGIONS[I],
      X0 = -7000,
      Z0 = -9300,
      W = Math.round(14000 / S),
      H = Math.round(21840 / S),
      cv = document.createElement('canvas');
    cv.width = W;
    cv.height = H;
    const x = cv.getContext('2d'),
      P = (a, b) => [(a - X0) / S, (b - Z0) / S],
      box = (a, b, w, l, c) => {
        x.fillStyle = c;
        const [u, v] = P(a - w / 2, b - l / 2);
        x.fillRect(u, v, Math.max(1, w / S), Math.max(1, l / S));
      };
    x.fillStyle = r0.snow ? '#dfe7ee' : r0.land === 'sand' ? '#d2b27c' : r0.gold ? '#a89245' : '#6f8f4a';
    x.fillRect(0, 0, W, H);
    /* море и острова: берег берём с той же сетки, что и вода */
    const sea = Sea.of(I);
    if (sea) {
      const D = x.createImageData(W, H);
      for (let b = 0; b < H; b++)
        for (let a = 0; a < W; a++) {
          const d = sea(X0 + (a + 0.5) * S, Z0 + (b + 0.5) * S),
            c = d > 16 ? (r0.land === 'isle' ? [116, 148, 78] : [124, 150, 84]) : d > 0 ? [226, 208, 156] : d > -40 ? [104, 190, 204] : d > -110 ? [62, 150, 186] : [44, 116, 164],
            o = (b * W + a) * 4;
          D.data[o] = c[0];
          D.data[o + 1] = c[1];
          D.data[o + 2] = c[2];
          D.data[o + 3] = 255;
        }
      x.putImageData(D, 0, 0);
    }
    const q = Math.round(120 / S),
      low = r0.snow
        ? [
            [232, 238, 244],
            [160, 168, 178],
            [150, 172, 178],
            [196, 210, 216]
          ]
        : r0.land === 'sand'
          ? [
              [226, 150, 96],
              [190, 98, 58],
              [204, 132, 78],
              [214, 170, 112]
            ]
        : r0.gold
          ? [
              [232, 238, 244],
              [140, 138, 134],
              [150, 96, 36],
              [168, 128, 52]
            ]
          : [
              [232, 238, 244],
              [140, 138, 134],
              [62, 92, 52],
              [92, 118, 62]
            ];
    const mw = Math.ceil(W / q),
      mh = Math.ceil(H / q),
      mc = document.createElement('canvas');
    mc.width = mw;
    mc.height = mh;
    const mx = mc.getContext('2d'),
      M = mx.createImageData(mw, mh);
    for (let b = 0; b < mh; b++)
      for (let a = 0; a < mw; a++) {
        const i = a * q,
          j = b * q;
        const h = Alps.at(X0 + (i + q / 2) * S, Z0 + (j + q / 2) * S),
          e = Alps.at(X0 + (i - q / 2) * S, Z0 + (j + q / 2) * S);
        if (h <= 0) continue;
        const s = clamp(1 + (e - h) / 160, 0.6, 1.3),
          c = low[h > 900 ? 0 : h > 560 ? 1 : h > 60 ? 2 : 3];
        const o = (b * mw + a) * 4;
        for (let k = 0; k < 3; k++) M.data[o + k] = Math.min(255, c[k] * s);
        M.data[o + 3] = 255;
      }
    mx.putImageData(M, 0, 0);
    x.imageSmoothingQuality = 'high';
    x.drawImage(mc, 0, 0, mw * q, mh * q);
    /* города рисуем по изогнутым улицам: сначала полотно, потом каждый квартал своим четырёхугольником */
    const bend = Bend.of(I),
      patch = (a, b, w, l, c) => {
        x.fillStyle = c;
        x.beginPath();
        [
          [-1, -1],
          [1, -1],
          [1, 1],
          [-1, 1]
        ].forEach(([p, q], k) => {
          const [u, v] = P(...bend.at(a + (p * w) / 2, b + (q * l) / 2));
          k ? x.lineTo(u, v) : x.moveTo(u, v);
        });
        x.fill();
      };
    for (const T of Region.towns(I)) {
      const w = T.nx * T.bx,
        l = T.nz * T.bz;
      if (!T.has) box(T.x0 + w / 2, T.z0 - l / 2, w, l, '#a9a69c');
      x.fillStyle = '#c4684a';
      for (let i = 0; i < T.nx; i++)
        for (let j = 0; j < T.nz; j++) {
          if (T.has) {
            if (!T.has(i, j)) continue;
            box(T.x0 + (i + 0.5) * T.bx, T.z0 - (j + 0.5) * T.bz, T.bx + 6, T.bz + 6, '#a9a69c');
          }
          const q = Quarter(T, i, j)[0];
          patch(
            T.x0 + (i + 0.5) * T.bx,
            T.z0 - (j + 0.5) * T.bz,
            100,
            90,
            {
              homes: '#8fa565',
              core: '#5d7f93',
              mid: '#bf6547',
              slabs: '#d3cbb9',
              newer: '#b9cbd6',
              rowh: '#d39a6a',
              prem: '#c79f45',
              indus: '#8f9aa6',
              glass: '#b4cf7a'
            }[q]
          );
        }
      for (const [k, a, b, c, d] of T.spots)
        if (/park|garden|sport|stadium|botan|zoo/.test(k))
          patch(T.x0 + (a + c / 2) * T.bx, T.z0 - (b + d / 2) * T.bz, c * T.bx - 16, d * T.bz - 16, '#4f8a3a');
    }
    for (const [, a, b, w, l] of FIELDS) box(a, b, w, l, '#9fae5c');
    for (const [a, b] of VILLAGES) box(a, b, 220, 320, '#c98a66');
    box(770, 1900, 26, 14600, '#e9e2c4');
    box(0, Roads.Z, 8100, 20, '#e9e2c4');
    box(20, 1500, 1500, 14, '#e9e2c4');
    box(470, 5250, 600, 12, '#e9e2c4');
    box(666, 9190, 208, 14, '#e9e2c4');
    x.fillStyle = r0.snow ? '#a9cfe2' : '#3d84b5';
    x.beginPath();
    for (let i = 0; i < 40; i++) {
      const [a, b] = P(...Lake.edge((i / 40) * Math.PI * 2, 0));
      i ? x.lineTo(a, b) : x.moveTo(a, b);
    }
    if (!sea) x.fill();
    box(300, -1400, 360, 2400, '#9a9fa3');
    box(-240, -1500, 48, 2500, '#3a3f44');
    box(0, -1500, 70, 3000, '#22262a');
    box(0, -1500, 8, 2800, '#ffffff');
    box(340, 9560, 300, 1500, '#9a9fa3');
    box(505, 9620, 60, 920, '#dfe5ea');
    box(SOUTH.x, (SOUTH.z0 + SOUTH.z1) / 2, 60, 1600, '#22262a');
    box(SOUTH.x, (SOUTH.z0 + SOUTH.z1) / 2, 8, 1480, '#ffffff');
    return cv;
  }
  step(dt) {
    if ((this.t -= dt) > 0 && !this.app.wreck.fresh) return;
    this.t = 0.1;
    const A = this.app,
      w0 = A.walk,
      p = A.rail.on ? A.rail.pose : w0.on && w0.place !== 'cab' ? w0.far : A.p,
      W = A.wreck;
    if (!this.map) this.draw();
    const c = this.c,
      n = 176,
      [u, v] = [(p.x + 7000) / 12, (p.z + 9300) / 12],
      k = p.free ? 0.62 : 0.5;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.fillStyle = '#e8eef2';
    c.fillRect(0, 0, n, n);
    c.save();
    c.translate(n / 2, n / 2);
    c.rotate(-p.head * RAD);
    c.scale(k, k);
    c.drawImage(this.map, -u, -v);
    {
      const T = A.taxi;
      if (T.mode === 'ride' && T.P) {
        /* путь такси на маленькой карте */ c.strokeStyle = '#2f8dff';
        c.lineWidth = 9;
        c.lineJoin = c.lineCap = 'round';
        c.beginPath();
        c.moveTo(0, 0);
        for (let i = T.i + 1; i < T.P.length; i++)
          c.lineTo((T.W[i][0] + 7000) / 12 - u, (T.W[i][1] + 9300) / 12 - v);
        c.stroke();
      }
    }
    c.restore();
    c.save();
    c.translate(n / 2, n / 2);
    c.fillStyle = '#ffb000';
    c.strokeStyle = '#10161c';
    c.lineWidth = 5;
    c.lineJoin = 'round';
    c.beginPath();
    for (const [i, [a, b]] of [
      [0, -17],
      [4, -6],
      [16, 3],
      [16, 8],
      [4, 5],
      [3, 12],
      [8, 17],
      [-8, 17],
      [-3, 12],
      [-4, 5],
      [-16, 8],
      [-16, 3],
      [-4, -6]
    ].entries())
      i ? c.lineTo(a, b) : c.moveTo(a, b);
    c.closePath();
    c.stroke();
    c.fill();
    c.restore();
    c.save();
    c.translate(n / 2, n / 2);
    c.rotate(-p.head * RAD);
    c.fillStyle = '#fff';
    c.strokeStyle = '#10161c';
    c.lineWidth = 5;
    c.font = '700 24px "PT Narrow", sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.translate(0, -74);
    c.rotate(p.head * RAD);
    c.strokeText('С', 0, 0);
    c.fillText('С', 0, 0);
    c.restore();
    if (!W.fresh) return;
    W.fresh = false;
    const tone = (h) => (h > 66 ? '#49e07c' : h > 33 ? '#ffffff' : '#ff4b3a');
    $('#state b').textContent = W.hp + '%';
    $('#state b').style.color = tone(W.hp);
    for (const k in W.part) {
      const e = $('#s-' + k);
      const h = W.part[k];
      e.style.fill = h > 0 ? tone(h) : 'transparent';
      e.style.stroke = h > 0 ? 'none' : '#ff4b3a';
    }
    $('#b-fix').hidden = W.hp >= 100 || !!W.dead;
  }
}
