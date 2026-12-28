/* Board 121.5 — life.js: Life — город живёт сам. Всё, что здесь происходит, считается от часов телефона:
   матч, концерт, очередь, погоня идут, даже когда игрок далеко или игра закрыта. Рисуем только то, что рядом */
'use strict';

/* маршрут по улицам: замкнутая ломаная с мягкими углами */
class Route {
  /* улицы изогнуты: длинные прямые участки чертежа режем на куски и переносим в мир */
  static bend(P) {
    return new Route(Bend.line(P.concat([P[0]])).slice(0, -1));
  }
  constructor(P) {
    this.P = P;
    this.S = [0];
    for (let i = 0; i < P.length; i++) {
      const a = P[i],
        b = P[(i + 1) % P.length];
      this.S.push(this.S[i] + Math.hypot(b[0] - a[0], b[1] - a[1]));
    }
    this.len = this.S[P.length];
  }
  raw(s, o) {
    s = ((s % this.len) + this.len) % this.len;
    let i = 0;
    while (this.S[i + 1] <= s) i++;
    const a = this.P[i],
      b = this.P[(i + 1) % this.P.length],
      k = (s - this.S[i]) / (this.S[i + 1] - this.S[i]);
    o[0] = a[0] + (b[0] - a[0]) * k;
    o[1] = a[1] + (b[1] - a[1]) * k;
  }
  /* место и направление; side — сдвиг вправо от середины улицы */
  at(s, side, o) {
    const a = Route.a,
      b = Route.b;
    this.raw(s - 7, a);
    this.raw(s + 7, b);
    const dx = b[0] - a[0],
      dz = b[1] - a[1],
      l = Math.hypot(dx, dz) || 1;
    o.dx = dx / l;
    o.dz = dz / l;
    o.x = (a[0] + b[0]) / 2 - o.dz * side;
    o.z = (a[1] + b[1]) / 2 + o.dx * side;
    return o;
  }
}
Route.a = [0, 0];
Route.b = [0, 0];

class Life {
  constructor(world) {
    this.w = world;
    this.scene = world.scene;
    this.T = (Date.now() / 1000) % 200000;
    this.list = [];
    this.o = { x: 0, z: 0, dx: 0, dz: 0 };
    this.sound = null;
    const [A, B] = world.towns,
      c = (T, k, n) => {
        let q = 0;
        for (const [s, a, b, w, l] of T.spots)
          if (s === k && q++ === (n || 0))
            return [...Bend.at(T.x0 + (a + w / 2) * T.bx, T.z0 - (b + l / 2) * T.bz), w, l];
        return null;
      };
    this.c = c;
    this.R = Kit.hash;
    /* стадионы, спортплощадки, концерт */
    const s1 = c(A, 'stadium'),
      s2 = c(B, 'stadium');
    this.on(s1[0], s1[1], 420, (t) => this.match(s1[0], s1[1], 104, 68, 0, t, 1));
    this.fans = this.stand([s1, s2]);
    this.stage(s2[0], s2[1]);
    this.on(s2[0], s2[1], 420, (t) => this.concert(s2[0], s2[1], t));
    for (const T of world.towns) {
      const q = c(T, 'sport');
      if (!q) continue;
      const x = q[0] - (q[2] * T.bx - 24) * 0.2,
        x2 = q[0] + (q[2] * T.bx - 24) * 0.32,
        z2 = q[1] - (q[3] * T.bz - 22) / 2;
      this.on(x, q[1], 330, (t) => this.match(x, q[1], 108, 64, 1, t + 40, 0));
      for (let i = 0; i < 4; i++)
        this.on(x2, z2 + 34 + i * 48, 260, (t) => this.tennis(x2, z2 + 34 + i * 48, t + i * 7));
    }
    /* площади: шаурма, газеты, зеваки с телефонами */
    for (const T of world.towns)
      for (let n = 0; n < 2; n++) {
        const q = c(T, 'square', n);
        if (!q) continue;
        this.kiosk(q[0] - 9, q[1] + 45);
        this.on(q[0] - 9, q[1] + 45, 260, (t) => this.queue(q[0] - 9, q[1] + 45, t));
        this.benches(q[0], q[1]);
        this.on(q[0], q[1], 260, (t) => this.readers(q[0], q[1], t));
      }
    /* банк и погоня */
    this.heist = [A, B].map((T, i) => {
      const q = c(T, 'bank');
      const r = T.loop(q[0], q[1]);
      this.on(0, 0, 0, null);
      return { x: q[0], z: q[1], r, o: i * 95 };
    });
    /* рабочие, велосипеды, автобусы */
    for (const T of [A, B]) {
      const q = c(T, 'works'),
        x = q[0] + (T === A ? -1 : 1) * ((q[2] * T.bx) / 2 + 6),
        z = q[1] + 200;
      this.on(x, z + 420, 900, (t, p) => this.shift(x, z, t, p));
      this.on(q[0], q[1], 420, (t) => this.crew(q[0], q[1], t));
    }
    this.lines = [];
    for (const T of world.towns)
      for (const r of T.loops)
        this.lines.push({
          r,
          bus: r.len > 1500,
          n: Math.max(1, Math.round(r.len / 900)),
          id: this.lines.length * 13
        });
    this.lake();
    this.fields();
    /* вторая полоса и вертолёты */
    this.air = [];
  }
  on(x, z, r, f) {
    if (f) this.list.push({ x, z, r, f });
  }
  /* наборы для рисования: людей и вещей ставим каждый кадр заново */
  build() {
    const S = this.scene,
      inst = (g, m, n) => {
        const q = new THREE.InstancedMesh(g, m, n);
        q.count = 0;
        q.frustumCulled = false;
        q.renderOrder = 10;
        q.setColorAt(0, new THREE.Color(1, 1, 1));
        q.instanceColor.setUsage(THREE.DynamicDrawUsage);
        S.add(q);
        return q;
      };
    this.M = {};
    for (const k of [
      'r1',
      'r2',
      'u1',
      'u2',
      'h1',
      'h2',
      's1',
      's2',
      'b1',
      'q1',
      'q2',
      't1',
      'n1',
      'n2',
      'n3',
      'n4',
      'n5',
      'n6',
      'n7',
      'n8',
      'n9',
      'n10',
      'n11',
      'n12',
      'n13',
      'n14',
      'n15',
      'n16',
      'n17',
      'n18',
      'n19',
      'k1',
      'k2',
      't2',
      'd1',
      'd2',
      'd3',
      'd4',
      'c1',
      'w1'
    ]) {
      const q = Crew.mesh(k, 96);
      q.setColorAt(0, new THREE.Color(1, 1, 1));
      q.instanceColor.setUsage(THREE.DynamicDrawUsage);
      S.add(q);
      this.M[k] = q;
    }
    const F = Forge,
      G = F.gloss(),
      K = Kit.mat();
    Object.assign(this.M, {
      bike: inst(F.bike(), K, 60),
      paper: inst(
        new THREE.BoxGeometry(0.5, 0.34, 0.02),
        new THREE.MeshLambertMaterial({ color: 0xf2efe4 }),
        40
      ),
      umb: inst(F.umb(), K, 24),
      ball: inst(
        new THREE.IcosahedronGeometry(0.22, 1),
        new THREE.MeshLambertMaterial({ color: 0xffffff }),
        16
      ),
      row: inst(F.boat(0), K, 16),
      sail: inst(F.boat(1), K, 12),
      motor: inst(F.boat(2), G, 6),
      cam: inst(F.camera(), K, 24),
      rod: inst(F.rod(), K, 24),
      bag: inst(Paint.soft(0.5, 0.36, 0.26, 0.06), new THREE.MeshLambertMaterial({ color: 0x4b5a3a }), 8),
      cop: inst(Kit.geo.police, G, 12),
      car: inst(F.ev(), G, 10),
      ebus: inst(F.ebus(), G, 24),
      news: inst(Kit.geo.news, G, 6),
      heli: inst(F.heli(), G, 5),
      rotor: inst(
        F.rotor(),
        new THREE.MeshBasicMaterial({
          color: 0x2a3138,
          transparent: true,
          opacity: 0.4,
          depthWrite: false,
          side: THREE.DoubleSide
        }),
        5
      )
    });
    /* мигалки и лучи прожекторов */
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(90), 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(90), 3));
    this.glow = new THREE.Points(
      g,
      new THREE.PointsMaterial({
        map: Life.dot(),
        size: 5,
        vertexColors: true,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        fog: false
      })
    );
    this.glow.frustumCulled = false;
    this.glow.renderOrder = 40;
    S.add(this.glow);
    const ray = new THREE.CylinderGeometry(0.4, 5, 46, 14, 1, true);
    ray.translate(0, 23, 0);
    this.rays = Array.from({ length: 6 }, (_, i) => {
      const m = new THREE.Mesh(
        ray,
        new THREE.MeshBasicMaterial({
          color: [0xff4a6a, 0x4a9bff, 0xffc04a, 0x6aff9a, 0xc06aff, 0x4affea][i],
          transparent: true,
          opacity: 0.13,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          side: THREE.DoubleSide,
          fog: false
        })
      );
      m.renderOrder = 39;
      const s = this.c(this.w.towns[1], 'stadium');
      m.position.set(s[0] - 44, 2, s[1] - 25 + i * 10);
      S.add(m);
      return m;
    });
    /* самолёты второй полосы */
    this.jets = ['liner', 'small', 'prop', 'liner'].map((k, i) => {
      const J = Jet.make(FLEET[k]),
        q = new THREE.Group(),
        add = (a, m) => {
          const w = new THREE.Mesh(a, m);
          w.renderOrder = 12;
          q.add(w);
          return w;
        };
      add(J.body, Jet.mat(k));
      add(
        J.tail,
        new THREE.MeshPhongMaterial({ color: [0x2f7d5b, 0xc4342c, 0x2b5c8f, 0x5a3f86][i], shininess: 60 })
      );
      q.legs = add(J.legs, Kit.mat());
      q.shade = Paint.cast({ geometry: J.body }, true);
      q.add(q.shade);
      q.rotation.order = 'YXZ';
      S.add(q);
      return q;
    });
    this.crowdM = this.fanBoxes();
  }
  static dot() {
    if (Life.d) return Life.d;
    const cv = document.createElement('canvas');
    cv.width = cv.height = 64;
    const x = cv.getContext('2d'),
      q = x.createRadialGradient(32, 32, 1, 32, 32, 32);
    q.addColorStop(0, '#fff');
    q.addColorStop(0.18, 'rgba(255,255,255,.75)');
    q.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = q;
    x.fillRect(0, 0, 64, 64);
    return (Life.d = new THREE.CanvasTexture(cv));
  }
  /* поставить: вид, место, куда смотрит (dx, dz), краска и наклон. Люди смотрят в +z, машины в −z */
  put(k, x, y, z, dx, dz, c, tilt) {
    const m = this.M[k];
    if (m.count >= m.instanceMatrix.count) return;
    const car = Life.back.has(k) ? -1 : 1,
      l = Math.hypot(dx, dz) || 1,
      s = (dx / l) * car,
      o = (dz / l) * car,
      A = m.instanceMatrix.array,
      i = m.count++,
      a = i * 16,
      t = tilt || 0,
      ct = Math.cos(t),
      st = Math.sin(t);
    A[a] = o;
    A[a + 1] = 0;
    A[a + 2] = -s;
    A[a + 4] = s * st;
    A[a + 5] = ct;
    A[a + 6] = o * st;
    A[a + 8] = s * ct;
    A[a + 9] = -st;
    A[a + 10] = o * ct;
    A[a + 12] = x;
    A[a + 13] = y;
    A[a + 14] = z;
    A[a + 15] = 1;
    const C = m.instanceColor.array;
    if (c) {
      C[i * 3] = c[0];
      C[i * 3 + 1] = c[1];
      C[i * 3 + 2] = c[2];
    } else C[i * 3] = C[i * 3 + 1] = C[i * 3 + 2] = 1;
  }
  lamp(x, y, z, r, g, b) {
    const P = this.glow.geometry.attributes.position,
      C = this.glow.geometry.attributes.color;
    if (this.gn >= 30) return;
    P.setXYZ(this.gn, x, y, z);
    C.setXYZ(this.gn++, r, g, b);
  }
  walker(h) {
    return 'n' + [1, 2, 3, 4, 5, 6, 9, 10, 11, 12, 13, 14, 15, 16][Math.floor(h * 13.99)];
  }

  /* футбол: мяч ходит от передачи к передаче, обе команды двигаются за ним, раз в минуту удар по воротам */
  match(cx, cz, L, W, turn, T, big) {
    const D = 1.9,
      k = Math.floor(T / D),
      f = T / D - k,
      R = this.R,
      id = Math.round(cx),
      spot = (n, o) => {
        const m = ((n % 30) + 30) % 30,
          side = Math.floor(n / 30) % 2 ? 1 : -1;
        if (m === 29) {
          o[0] = (side * L) / 2;
          o[1] = (R(n, id) - 0.5) * 5;
        } else if (m === 0) {
          o[0] = 0;
          o[1] = 0;
        } else {
          o[0] = side * L * (-0.28 + (0.66 * m) / 29) + (R(n, id) - 0.5) * L * 0.24;
          o[1] = (R(id, n) - 0.5) * W * 0.78;
        }
        return o;
      },
      a = spot(k, [0, 0]),
      b = spot(k + 1, [0, 0]),
      e = f * f * (3 - 2 * f) * 0.5 + f * 0.5,
      bx = mix(a[0], b[0], e),
      by = mix(a[1], b[1], e),
      long = Math.hypot(b[0] - a[0], b[1] - a[1]),
      P = (u, v) => (turn ? [cx + v, cz + u] : [cx + u, cz + v]),
      goal = ((k % 30) + 30) % 30 === 0;
    let q = P(bx, by);
    this.put('ball', q[0], 0.25 + (long > 16 ? Math.sin(f * Math.PI) * long * 0.09 : 0), q[1], 0, 1);
    const F = [
      [-0.47, 0],
      [-0.32, -0.3],
      [-0.34, -0.1],
      [-0.34, 0.1],
      [-0.32, 0.3],
      [-0.14, -0.28],
      [-0.17, 0],
      [-0.14, 0.28],
      [0.03, -0.2],
      [0.06, 0.04],
      [0.03, 0.24]
    ];
    for (let s = 0; s < 2; s++) {
      const g = s ? -1 : 1,
        C = s ? [0.45, 0.75, 1.5] : [1.6, 0.42, 0.4];
      for (let i = 0; i < 11; i++) {
        let u = F[i][0] * L * g,
          v = F[i][1] * W * g;
        if (i) {
          const w = Math.exp(-Math.hypot(u - bx * 0.6, v - by) / 17);
          u = mix(u + bx * 0.42, bx + (R(i, s + 3) - 0.5) * 7 * g, w * 0.86);
          v = mix(v + by * 0.22, by + (R(s + 9, i) - 0.5) * 7, w * 0.86);
        } else v = clamp(by, -3, 3);
        u += Math.sin(T * 0.7 + i * 2.1 + s) * 1.3;
        v += Math.cos(T * 0.6 + i * 1.7 + s) * 1.3;
        u = clamp(u, -L / 2, L / 2);
        q = P(u, v);
        const t = P(bx, by),
          won = goal && f < 0.95 && s === (Math.floor(k / 30) % 2 ? 1 : 0);
        this.put(
          won ? 'u1' : i % 2 ? 'k1' : 'k2',
          q[0],
          0,
          q[1],
          t[0] - q[0],
          t[1] - q[1],
          i ? C : [1.4, 1.5, 0.5]
        );
      }
    }
    q = P(bx * 0.8, by * 0.8 + 9);
    this.put('r1', q[0], 0, q[1], cx - q[0], cz - q[1], [0.25, 0.25, 0.25]);
    if (big) this.joy = Math.max(this.joy || 0, goal ? 1 - f * 0.4 : 0);
  }
  tennis(cx, cz, T) {
    const k = Math.floor(T / 1.5),
      f = T / 1.5 - k,
      s = k % 2 ? 1 : -1,
      y = (n) => (this.R(n, 5) - 0.5) * 16;
    const x0 = -s * 10,
      x1 = s * 10,
      bx = mix(x0, x1, f),
      bz = mix(y(k), y(k + 1), f);
    this.put('ball', cx + bx, 1 + Math.sin(f * Math.PI) * 2.2, cz + bz, 0, 1, [1.1, 1.2, 0.3]);
    this.put('r2', cx - s * 12, 0, cz + mix(y(k), y(k + 2), f), s, 0, [1.5, 1.5, 1.5]);
    this.put('r1', cx + s * 12, 0, cz + mix(y(k - 1), y(k + 1), f), -s, 0, [0.7, 1.2, 1.5]);
  }
  /* зрители на трибунах — цветные фигурки, при голе встают волной */
  stand(L) {
    const Q = [];
    L.forEach(([x, z], n) => {
      for (const q of Arena.seats((a, b) => this.R(a + n * 31, b), 1500))
        Q.push([x + q[0], q[1], z + q[2], n, Math.atan2(-q[0], -q[2])]);
    });
    return Q;
  }
  fanBoxes() {
    const g = Forge.join([
        [new THREE.BoxGeometry(0.62, 0.8, 0.4), '#ffffff', 0, 0.42, 0],
        [new THREE.OctahedronGeometry(0.24, 0), '#d9a27c', 0, 1.04, 0]
      ]),
      m = new THREE.InstancedMesh(g, Kit.mat(), this.fans.length),
      C = ['#c4342c', '#2b5c8f', '#e9edf0', '#e0a21a', '#3a6b4a', '#30363c'].map((c) => new THREE.Color(c));
    this.fans.forEach((q, i) => {
      Kit.set(m, i, q[0], q[1], q[2], q[4], 1.05);
      m.setColorAt(i, C[Math.floor(this.R(i, 11) * 6)]);
    });
    m.frustumCulled = false;
    m.renderOrder = 10;
    this.scene.add(m);
    return m;
  }
  /* сцена на втором стадионе */
  stage(x, z) {
    const K = Kit;
    K.box(x - 44, 0, z, 16, 1.6, 34, '#23282d', 9, 0, 1);
    K.box(x - 51, 1.6, z, 1.4, 13, 34, '#2d353c', 9);
    for (const s of [-1, 1]) {
      K.box(x - 50, 3, z + s * 9.5, 0.6, 8, 13, '#4a86c4', 2, 0, 1);
      K.box(x - 41, 1.6, z + s * 15, 3, 8, 3, '#15191d', 9, 0, 1);
      K.box(x - 37, 0, z + s * 16.4, 0.8, 15, 0.8, '#8f99a1', 9, 0, 1);
    }
    K.box(x - 44, 14, z, 15, 0.8, 34, '#3a434b', 9, 0, 1);
  }
  concert(x, z, T) {
    const beat = Math.abs(Math.sin(T * 3.3));
    this.put(
      'h2',
      x - 40 + Math.sin(T * 0.5) * 1.5,
      1.6,
      z + Math.sin(T * 0.37) * 5,
      1,
      Math.sin(T) * 0.3,
      [1.5, 0.6, 0.9]
    );
    for (const [a, b, k] of [
      [-44, -7, 'h1'],
      [-44, 7, 'h1'],
      [-47, 0, 's1'],
      [-46, -11, 'h2']
    ])
      this.put(k, x + a, 1.6 + (k === 's1' ? 0.6 : 0), z + b, 1, 0, [0.5, 0.5, 0.6]);
    for (let i = 0; i < 150; i++) {
      const a = this.R(i, 21),
        b = this.R(23, i);
      this.put(
        ['d1', 'u1', 'd2', 'u2', 'd3', 'c1', 'd4'][i % 7],
        x - 32 + a * a * 74,
        0,
        z + (b - 0.5) * 60,
        -1,
        (0.5 - b) * 0.8
      );
    }
    this.party = 1;
  }
  /* очередь: раз в 9 секунд продавец отдаёт заказ, все делают шаг, довольный покупатель уходит */
  kiosk(x, z) {
    const K = Kit;
    K.box(x, 0, z, 5, 2.9, 3, '#c4342c', 9, 0, 1);
    K.box(x, 1.2, z - 1.55, 3.4, 1.2, 0.1, '#1d242a', 9, 0, 1);
    K.box(x, 2.9, z - 0.4, 6, 0.3, 4.4, '#f2ead6', 9, 0, 1);
    K.box(x, 3.2, z, 3.4, 0.9, 0.3, '#ffb000', 9, 0, 1);
  }
  queue(x, z, T) {
    const D = 9,
      k = Math.floor(T / D),
      f = T / D - k,
      go = clamp(f * 5, 0, 1);
    this.put('t2', x, 0.15, z + 0.2, 0, -1, [1.3, 1.3, 1.3]);
    for (let i = 0; i < 9; i++) {
      const id = k + i,
        n = i + 1 - go,
        a = n * 0.95,
        X = x + a * 0.92 - 0.4,
        Z = z - 2.5 - a * 0.42;
      this.put(i === 0 ? 'h1' : id % 3 ? 'n7' : 'n8', X, 0, Z, x - X - 0.01, z - 1.6 - Z, this.tint(id));
    }
    for (let i = 1; i < 5; i++) {
      const s = (T - (k - i + 1) * D) * 1.35 + 1,
        h = this.R(k - i, 9);
      this.put(
        i === 1 ? 'h2' : this.walker(h),
        x - 1 - s,
        0,
        z - 3 - s * (0.3 + h * 0.5),
        -1,
        -(0.3 + h * 0.5),
        this.tint(k - i)
      );
    }
  }
  tint(i) {
    const h = this.R(i, 77),
      g = this.R(77, i);
    return [0.75 + h * 0.6, 0.75 + g * 0.6, 0.75 + ((h * 7) % 1) * 0.6];
  }
  benches(x, z) {
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * 6.283 + 0.39;
      Kit.box(
        x + Math.cos(a) * 21,
        0.35,
        z + Math.sin(a) * 21,
        2.2,
        0.12,
        0.6,
        '#8a5a34',
        9,
        -a + Math.PI / 2,
        1
      );
    }
  }
  /* читают газету, болтают, снимают самолёт на телефон */
  readers(x, z, T) {
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * 6.283 + 0.39,
        c = Math.cos(a),
        s = Math.sin(a),
        h = this.R(i, Math.floor((T + i * 31) / 240));
      if (h < 0.18) continue;
      this.put(i % 2 ? 's1' : 's2', x + c * 21, 0.5, z + s * 21, -c, -s, this.tint(i + 3));
      if (h > 0.45)
        this.put(
          'paper',
          x + c * 20.55,
          0.98 + Math.sin(T * 0.4 + i) * 0.015,
          z + s * 20.55,
          -c,
          -s,
          null,
          -0.5
        );
    }
    const p = this.p;
    for (let i = 0; i < 5; i++) {
      const X = x - 14 + i * 7,
        Z = z + 25 + (i % 2) * 2;
      this.put(i % 2 ? 'h1' : 'h2', X, 0, Z, p.x - X, p.z - Z, this.tint(i + 40));
    }
  }
  /* смена на заводе: утром идут на работу, вечером домой; поток каждые пять минут */
  shift(x, z, T, p) {
    const k = Math.floor(T / 300),
      t = T - k * 300,
      home = k % 2;
    for (let i = 0; i < 90; i++) {
      const h = this.R(i, k),
        s = (t - i * 1.6 - h * 20) * (1.25 + h * 0.3);
      if (s < 0 || s > 820) continue;
      const u = home ? s : 820 - s,
        X = x + (h - 0.5) * 5,
        Z = z + u;
      if (Math.abs(Z - p.z) + Math.abs(X - p.x) > 420) continue;
      this.put(i % 4 ? 't1' : this.walker(h), X, 0, Z, 0, home ? 1 : -1, i % 4 ? null : this.tint(i));
    }
  }
  crew(x, z, T) {
    for (let i = 0; i < 16; i++) {
      const a = this.R(i, 31),
        b = this.R(33, i),
        q = (T * 0.9 + a * 300) % 120,
        u = q < 60 ? q : 120 - q;
      this.put('t1', x + 34 + a * 30, 0, z - 200 + b * 330 + u, 0, q < 60 ? 1 : -1);
    }
  }

  /* ограбление: три минуты по кругу. Тихо, налёт, погоня с вертолётом, арест, журналисты */
  rob(H, T, p) {
    const t = (T + H.o) % 190,
      r = H.r,
      V = 17,
      o = this.o,
      near = Math.hypot(H.x - p.x, H.z - p.z) < 420,
      s0 = r.start;
    this.hot = null;
    const cars = (s, n) => {
      for (let i = 0; i < n; i++) {
        r.at(s - 15 - i * 13, 3, o);
        this.put('cop', o.x, 0, o.z, o.dx, o.dz);
        const b = (T * 2.6 + i * 0.4) % 1;
        this.lamp(o.x, 1.7, o.z, b < 0.4 ? 1 : 0.03, 0.12, b > 0.5 && b < 0.9 ? 1 : 0.03);
      }
    };
    if (t < 26) {
      r.at(s0, 6, o);
      this.put('car', o.x, 0, o.z, o.dx, o.dz, [0.09, 0.09, 0.1]);
      if (t > 14)
        for (let i = 0; i < 3; i++) {
          const k = clamp((t - 14 - i * 1.3) / 8, 0, 1),
            X = mix(H.x, o.x, k),
            Z = mix(H.z, o.z, k);
          if (k < 1) {
            this.put('r1', X, 0, Z, o.x - H.x, o.z - H.z, [0.16, 0.16, 0.18]);
            this.put('bag', X + 0.35, 0.8, Z, 1, 0);
          }
        }
      if (t > 12 && t % 0.7 < 0.35) this.lamp(H.x, 9, H.z + 22, 1, 0.1, 0.05);
      this.at2 = [H.x, H.z];
    } else if (t < 128) {
      const s = s0 + (t - 26) * V + 4 * Math.max(0, 1 - (t - 26) / 4);
      cars(s - Math.max(0, 40 - (t - 26) * 3), 4);
      r.at(s, 3, o);
      this.put('car', o.x, 0, o.z, o.dx, o.dz, [0.09, 0.09, 0.1]);
      this.hot = [o.x, o.z];
      if (this.sound && Math.hypot(o.x - p.x, o.z - p.z) < 500) this.wail = 1;
    } else {
      const s = s0 + 102 * V;
      r.at(s, 3, o);
      const x = o.x,
        z = o.z,
        dx = o.dx,
        dz = o.dz;
      this.put('car', x, 0, z, dx, dz, [0.09, 0.09, 0.1]);
      this.hot = t < 172 ? [x, z] : null;
      if (t < 184) {
        for (const [a, b, u, v] of [
          [14, 0, -1, 0.3],
          [-13, 2, 1, 0],
          [-15, -6, 1, 0.2],
          [2, 13, 0.1, -1]
        ]) {
          const X = x + dx * a - dz * b,
            Z = z + dz * a + dx * b;
          this.put('cop', X, 0, Z, dx * u - dz * v, dz * u + dx * v);
          const q = (T * 2.6 + a) % 1;
          this.lamp(X, 1.7, Z, q < 0.4 ? 1 : 0.03, 0.12, q > 0.5 ? 1 : 0.03);
        }
        const led = clamp((t - 146) / 10, 0, 1);
        for (let i = 0; i < 3; i++) {
          const X = mix(x - dz * (3 + i * 0.4) + dx * (i * 1.5 - 1.5), x - dx * 12, led),
            Z = mix(z + dx * 3 + dz * (i * 1.5 - 1.5), z - dz * 12 + i, led);
          if (led < 1) {
            this.put(led ? 'r1' : 'u1', X, 0, Z, led ? -dx : -dz, led ? -dz : dx, [0.2, 0.2, 0.22]);
            this.put('q1', X + dx * 1.1, 0, Z + dz * 1.1, -dx, -dz);
          }
          this.put(
            'q2',
            x - dz * (8 + i) + dx * (i * 4 - 4),
            0,
            z + dx * (8 + i) + dz * (i * 4 - 4),
            dz,
            -dx
          );
        }
        for (let i = 0; i < 3; i++) {
          const X = x + dx * (19 + i) - dz * (i * 2 - 2),
            Z = z + dz * (19 + i) + dx * (i * 2 - 2);
          this.put('h1', X, 0, Z, -dx, -dz, this.tint(i + 9));
          this.put('cam', X - dx * 0.3, 1.5, Z - dz * 0.3, -dx, -dz);
        }
        this.put('news', x + dx * 27 - dz * 2, 0, z + dz * 27 + dx * 2, dx, dz);
      }
    }
    if (near) {
      for (let i = 0; i < 4; i++) this.put('n7', H.x - 12 + i * 8, 0, H.z + 30, 0, 1, this.tint(i + 60));
      if (t > 30 && t < 150) {
        this.put('cop', H.x - 10, 0, H.z + 34, 1, 0.2);
        this.put('q1', H.x - 5, 0, H.z + 31, 0, -1);
        this.put('q1', H.x + 4, 0, H.z + 32, -0.4, -1);
        this.put('h2', H.x + 9, 0, H.z + 34, -0.5, -1);
        this.put('cam', H.x + 8.8, 1.45, H.z + 33.6, -0.5, -1);
      }
    }
    return this.hot;
  }
  /* автобусы: свой маршрут, остановка каждые 280 метров на восемь секунд. Велосипеды — по малым кругам */
  ride(T, p) {
    const o = this.o;
    for (const q of this.lines) {
      if (q.bus) {
        const gap = 280,
          hop = gap / 9 + 8;
        for (let i = 0; i < q.n; i++) {
          const u = (T + (i * ((q.r.len / gap) * hop)) / q.n) / hop,
            k = Math.floor(u),
            f = clamp(((u - k) * hop) / (gap / 9), 0, 1),
            s = (k + f * f * (3 - 2 * f)) * gap;
          q.r.at(s, 4.6, o);
          if (Math.abs(o.x - p.x) + Math.abs(o.z - p.z) > 1500) continue;
          this.put('ebus', o.x, 0, o.z, o.dx, o.dz, Life.buses[q.id % 4]);
          if (f >= 1 && Math.abs(o.x - p.x) + Math.abs(o.z - p.z) < 300)
            for (let j = 0; j < 3; j++)
              this.put(
                this.walker(this.R(k, j)),
                o.x - o.dz * 3 + o.dx * (j * 1.4 - 2),
                0,
                o.z + o.dx * 3 + o.dz * (j * 1.4 - 2),
                o.dz,
                -o.dx,
                this.tint(k + j)
              );
        }
      } else
        for (let i = 0; i < 7; i++) {
          const s = T * (4 + this.R(i, q.id) * 2.4) + (i * q.r.len) / 7;
          q.r.at(s, 8, o);
          if (Math.abs(o.x - p.x) + Math.abs(o.z - p.z) > 480) continue;
          this.cycle(o.x, o.z, o.dx, o.dz, i + q.id);
        }
    }
  }
  cycle(x, z, dx, dz, i) {
    this.put('bike', x, 0, z, dx, dz, this.tint(i));
    this.put('b1', x, 0.98, z, dx, dz, this.tint(i + 5));
  }

  /* озеро: пляж, причал, лодки, рыбаки. Зимой каток и рыбалка на льду */
  fields() {}
  lake() {
    const K = Kit,
      x = Lake.x + 372,
      z = Lake.z,
      S = '#dccb98';
    this.beach = [x, z];
    K.land(x - 10, z, 74, 300, S, 1.4);
    K.land(x + 46, z, 40, 300, '#8d9094', 1.5);
    K.box(x + 34, 0, z - 96, 18, 6, 26, '#f2ead8', 4);
    K.roof(x + 34, 6, z - 96, 21, 5, 29, '#2f6a8c');
    K.box(x + 34, 0, z - 40, 14, 4.5, 20, '#e0a21a', 4);
    K.roof(x + 34, 4.5, z - 40, 17, 4, 23, '#a34e33');
    K.box(x + 36, 0, z + 64, 20, 13, 44, '#f1efe8', 3);
    K.box(x + 36, 13, z + 64, 21, 1, 45, '#2f6a8c');
    K.box(x - 6, 0, z + 14, 2.4, 3.6, 2.4, '#ffffff', 9, 0, 1);
    K.box(x - 6, 3.6, z + 14, 3, 1.6, 3, '#c4342c', 9, 0, 1);
    /* причал и навес для лодок */ for (const q of [-110, -76])
      K.box(x - 74, 0.25, z + q, 66, 0.35, 3, '#9a7347', 9, 0, 1);
    K.box(x - 106, 0.25, z - 93, 3, 0.35, 37, '#9a7347', 9, 0, 1);
    K.box(x - 20, 0, z - 122, 26, 6, 12, '#b98a5e', 9);
    K.roof(x - 20, 6, z - 122, 14, 4, 29, '#6b4632', Math.PI / 2);
    for (let i = 0; i < 9; i++) Grove.add(i % 3 ? 'fir1' : 'birch', x + 62, z - 140 + i * 34, 0.9);
    this.on(x - 60, z, 460, (T, p) => this.shore(x, z, T, p));
    this.on(Lake.x, Lake.z, 1700, (T, p) => this.sails(T, p));
  }
  shore(x, z, T, p) {
    const ice = Paint.u.uSnow.value > 0.5;
    for (let i = 0; i < 6; i++) {
      const X = x - 104,
        Z = z - 108 + i * 6;
      this.put(i % 2 ? 's1' : 's2', X, 0.75, Z, -1, 0, this.tint(i + 20));
      this.put('rod', X - 0.5, 1.1, Z, -1, 0, null, -0.45 + Math.sin(T * 0.6 + i * 2) * 0.04);
    }
    for (let i = 0; i < 3; i++) {
      const X = x - 98 + i * 14,
        Z = z - 78;
      this.put('h1', X, 0.45, Z, p.x - X, p.z - Z, this.tint(i + 70));
      this.put('cam', X + (p.x - X) / 900, 1.9, Z + (p.z - Z) / 900, p.x - X, p.z - Z);
      const k = (T * 0.21 + i * 0.37) % 1;
      if (k < 0.02) this.lamp(X, 2, Z, 1, 1, 1);
    }
    if (ice) {
      for (let i = 0; i < 34; i++) {
        const a = T * (0.12 + this.R(i, 4) * 0.12) + i,
          R = 26 + this.R(4, i) * 60,
          X = x - 130 + Math.cos(a) * R,
          Z = z + 40 + Math.sin(a) * R * 1.2;
        if (!Lake.wet(X, Z, -6)) continue;
        this.put(i % 2 ? 'r1' : 'r2', X, 0, Z, -Math.sin(a), Math.cos(a) * 1.2, this.tint(i));
      }
      for (let i = 0; i < 6; i++)
        this.put('s1', x - 150 - i * 9, 0.4, z - 60 + (i % 2) * 8, 1, 0.3, this.tint(i));
      return;
    }
    for (let i = 0; i < 22; i++)
      this.put(
        'umb',
        x - 26 + (i % 2) * 14 + this.R(i, 2) * 4,
        0,
        z - 60 + Math.floor(i / 2) * 18,
        0,
        1,
        Life.cloth[i % 5]
      );
    for (let i = 0; i < 40; i++) {
      const a = this.R(i, 51),
        b = this.R(53, i),
        X = x - 34 + a * 46,
        Z = z - 62 + b * 200;
      if (i % 5 === 0) {
        const q = (T + i * 9) % 70,
          u = q < 35 ? q : 70 - q;
        this.put(
          i % 2 ? 'r1' : 'r2',
          x - 30,
          0,
          z - 60 + b * 150 + u * 1.6,
          0,
          q < 35 ? 1 : -1,
          this.tint(i)
        );
      } else if (i % 3) this.put(i % 2 ? 's1' : 's2', X, 0.28, Z, -1, 0.1, this.tint(i + 2));
      else this.put('n8', X, 0, Z, b - 0.5, a - 0.5, this.tint(i));
    }
    for (let i = 0; i < 12; i++) {
      const a = T * 0.3 + i * 1.7;
      this.put(
        'u2',
        x - 66 - this.R(i, 8) * 30 + Math.cos(a) * 2,
        -1.15 + Math.sin(T * 1.4 + i) * 0.08,
        z - 30 + i * 13 + Math.sin(a) * 2,
        Math.cos(a),
        Math.sin(a)
      );
    }
    const k = T / 1.6,
      n = Math.floor(k),
      f = k - n,
      V = [
        [-8, -6],
        [6, -5],
        [7, 7],
        [-6, 6]
      ],
      a = V[(((n * 3) % 4) + 4) % 4],
      b = V[((((n + 1) * 3) % 4) + 4) % 4];
    this.put(
      'ball',
      x - 20 + mix(a[0], b[0], f),
      1.6 + Math.sin(f * Math.PI) * 3,
      z + 128 + mix(a[1], b[1], f),
      0,
      1
    );
    V.forEach((q, i) =>
      this.put(
        'u1',
        x - 20 + q[0],
        i === (((n * 3) % 4) + 4) % 4 && f < 0.3 ? 0.4 : 0,
        z + 128 + q[1],
        -q[0],
        -q[1],
        this.tint(i + 80)
      )
    );
  }
  sails(T, p) {
    if (Paint.u.uSnow.value > 0.5) return;
    const W = (k, a, b, s, w, i) => {
      const q = T * w + i * 2.3,
        X = Lake.x + Math.cos(q) * a + Math.sin(q * 2.3 + i) * 34 * s,
        Z = Lake.z + Math.sin(q * 0.8 + i) * b,
        q2 = q + 0.02,
        X2 = Lake.x + Math.cos(q2) * a + Math.sin(q2 * 2.3 + i) * 34 * s,
        Z2 = Lake.z + Math.sin(q2 * 0.8 + i) * b,
        bob = Math.sin(T * 1.5 + i * 3) * 0.05;
      this.put(k, X, bob, Z, X2 - X, Z2 - Z, this.tint(i + 5), Math.sin(T * 1.1 + i) * 0.03);
      return [X, Z, X2 - X, Z2 - Z, bob];
    };
    for (let i = 0; i < 7; i++) W('sail', 150 + i * 12, 830 - i * 50, 1, 0.021, i);
    for (let i = 0; i < 9; i++) {
      const [X, Z, dx, dz, b] = W('row', 60 + i * 17, 260 + i * 60, 0.7, 0.012, i + 20);
      this.put(i % 2 ? 's1' : 's2', X, 0.42 + b, Z, -dx, -dz, this.tint(i));
      if (i % 3 === 0) {
        this.put('h1', X + 0.6, 0.1 + b, Z + 0.9, p.x - X, p.z - Z, this.tint(i + 6));
      }
    }
    const [X, Z, dx, dz] = W('motor', 190, 700, 1, 0.075, 40),
      l = Math.hypot(dx, dz) || 1;
    this.put('s1', X, 0.75, Z, dx, dz);
    this.put(
      'h1',
      X - (dx / l) * 16 + Math.cos(T) * 3,
      0.1,
      Z - (dz / l) * 16,
      dx,
      dz,
      [1.4, 0.7, 0.4],
      -0.2
    );
  }

  /* вертолёты: полиция над погоней, новости кружат над матчем или погоней, санитарный летает между больницей и аэропортом */
  helis(T, p) {
    const fly = (i, x, y, z, dx, dz, c, tilt, on) => {
        this.put('heli', x, y, z, dx, dz, c, tilt);
        const m = this.M.rotor,
          a = (T * (on ? 31 : 1.5)) % 6.283;
        this.put('rotor', x, y + 3.02, z, Math.sin(a), Math.cos(a));
        if (T % 1.2 < 0.2) this.lamp(x, y + 0.6, z, 1, 0.15, 0.1);
      },
      orbit = (i, X, Z, R, H, w, c) => {
        const a = T * w + i * 2;
        fly(
          i,
          X + Math.cos(a) * R,
          H + Math.sin(T * 0.4 + i) * 3,
          Z + Math.sin(a) * R,
          -Math.sin(a),
          Math.cos(a),
          c,
          0.1,
          1
        );
      };
    this.heist.forEach((H, i) => {
      const h = H.hot;
      if (h) orbit(i, h[0], h[1], 26, 58, 0.35, [0.16, 0.26, 0.6]);
    });
    const A = this.w.towns[0],
      s = this.c(A, 'stadium'),
      h = this.heist[0].hot;
    orbit(3, h ? h[0] : s[0], h ? h[1] : s[1], h ? 60 : 120, h ? 82 : 92, 0.16, [1.1, 0.75, 0.1]);
    const q = this.c(A, 'clinic'),
      a = [q[0] + 42, q[1] - 26],
      b = [646, -1560],
      t = T % 160,
      leg = (u0, A1, B1) => {
        const u = clamp((t - u0) / 44, 0, 1),
          up = Math.min(1, Math.min(u, 1 - u) * 7),
          e = clamp((u - 0.1) / 0.8, 0, 1),
          f = e * e * (3 - 2 * e);
        fly(
          5,
          mix(A1[0], B1[0], f),
          0.2 + up * 74,
          mix(A1[1], B1[1], f),
          B1[0] - A1[0],
          B1[1] - A1[1],
          [1.2, 1.2, 1.2],
          f > 0.03 && f < 0.97 ? 0.13 : 0,
          1
        );
      };
    if (t < 80) t < 44 ? leg(0, a, b) : fly(5, b[0], 0.2, b[1], 1, 0, [1.2, 1.2, 1.2], 0, 0);
    else t < 124 ? leg(80, b, a) : fly(5, a[0], 0.2, a[1], 1, 0, [1.2, 1.2, 1.2], 0, 0);
  }
  /* вторая полоса: один садится и уходит на рулёжку, другой выезжает и взлетает */
  runway(T, p) {
    const C = 170,
      X = -240,
      n = Math.floor(T / C),
      t = T - n * C,
      J = this.jets,
      near = this.w.reach > 5000 || Math.hypot(p.x, p.z) < 3000,
      set = (q, x, y, z, h, pitch, on, legs) => {
        q.visible = on && near;
        if (!q.visible) return;
        q.position.set(x, y, z);
        q.rotation.set(pitch, h, 0);
        q.legs.visible = legs;
        q.shade.visible = Paint.u.uK.value > 0 && y < 700;
      };
    const A = J[n % 2 ? 0 : 1],
      B = J[n % 2 ? 2 : 3];
    for (const q of J) if (q !== A && q !== B) q.visible = false;
    /* посадка: 72 м/с, касание на 66-й секунде */ if (t < 66) {
      const z = 4300 - t * 72,
        y = Math.max(0, (z + 430) * 0.0524);
      set(A, X, y + (y < 12 ? (12 - y) * 0.02 : 0), z, 0, y > 9 ? 0.03 : 0.07, true, true);
    } else if (t < 104) {
      const q = t - 66,
        z = -452 - (72 * q - 0.82 * q * q);
      set(A, X, 0, z, 0, Math.max(0, 0.05 - q * 0.02), true, true);
    } else {
      const q = t - 104,
        z0 = -452 - (72 * 38 - 0.82 * 38 * 38),
        k = clamp(q / 14, 0, 1),
        e = k * k * (3 - 2 * k),
        z = z0 + Math.max(0, q - 14) * 11;
      set(A, mix(X, -150, e), 0, z - Math.sin(k * Math.PI) * 12, Math.PI * e, 0, z < -300, true);
    }
    /* взлёт: ждёт, пока полоса свободна */ const u = t - 112;
    if (u < 0)
      set(B, X + 52 * clamp(-u / 16, 0, 1), 0, -262, (Math.PI / 2) * clamp(-u / 10, 0, 1), 0, true, true);
    else {
      const r = 31,
        a = 2.55,
        z = u < r ? -262 - (a * u * u) / 2 : -262 - (a * r * r) / 2 - (u - r) * (a * r + (u - r) * 1.4),
        y = u < r ? 0 : Math.pow(u - r, 1.55) * 3.6;
      set(
        B,
        X - Math.pow(Math.max(0, u - r - 6), 1.6) * 0.5,
        y,
        z,
        Math.min(0.35, Math.max(0, u - r - 6) * 0.02),
        u < r - 2 ? 0 : Math.min(0.24, (u - r + 2) * 0.08),
        true,
        u < r + 6
      );
    }
  }
  step(dt, p) {
    this.T += dt;
    const T = this.T;
    this.p = p;
    for (const k in this.M) this.M[k].count = 0;
    this.gn = 0;
    this.joy = 0;
    this.party = 0;
    this.wail = 0;
    const eco = 1 + Kit.eco * 0.4,
      low = p.y < 420;
    if (low)
      for (const q of this.list)
        if (Math.abs(q.x - p.x) + Math.abs(q.z - p.z) < (q.r * 1.35) / eco + 60) q.f(T, p);
    for (const H of this.heist) H.hot = low || p.y < 900 ? this.rob(H, T, p) : null;
    if (p.y < 900) this.ride(T, p);
    this.helis(T, p);
    this.runway(T, p);
    for (const k in this.M) {
      const m = this.M[k];
      m.visible = m.count > 0;
      if (m.visible) m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true;
    }
    this.glow.visible = this.gn > 0;
    if (this.gn) {
      this.glow.geometry.setDrawRange(0, this.gn);
      this.glow.geometry.attributes.position.needsUpdate =
        this.glow.geometry.attributes.color.needsUpdate = true;
    }
    this.rays.forEach((m, i) => {
      m.visible = !!this.party || p.y < 900;
      m.rotation.set(Math.sin(T * 0.9 + i * 1.1) * 0.5, 0, -0.55 + Math.sin(T * 0.7 + i) * 0.35);
    });
    const f = this.crowdM,
      s = this.fans;
    f.visible =
      low &&
      Math.min(
        ...[this.c(this.w.towns[0], 'stadium'), this.c(this.w.towns[1], 'stadium')].map((q) =>
          Math.hypot(q[0] - p.x, q[1] - p.z)
        )
      ) < 900;
    if (f.visible && (this.joy > 0 || this.party || this.was)) {
      const A = f.instanceMatrix.array;
      for (let i = 0; i < s.length; i++)
        A[i * 16 + 13] =
          s[i][1] +
          (s[i][3]
            ? this.party
              ? Math.abs(Math.sin(T * 3.3 + i)) * 0.3
              : 0
            : this.joy > 0
              ? Math.abs(Math.sin(T * 6 + s[i][0] * 0.12)) * 0.75 * this.joy
              : 0);
      f.instanceMatrix.needsUpdate = true;
      this.was = this.joy > 0 || this.party;
    }
  }
}
Life.back = new Set(['cop', 'car', 'ebus', 'news', 'heli', 'bike', 'row', 'sail', 'motor']);
Life.buses = [
  [0.35, 1.1, 0.75],
  [0.4, 0.75, 1.25],
  [1.25, 0.8, 0.25],
  [1.15, 0.4, 0.4]
];
Life.cloth = [
  [0.8, 0.16, 0.13],
  [1, 0.95, 0.85],
  [0.14, 0.42, 0.62],
  [0.9, 0.62, 0.06],
  [0.25, 0.58, 0.25]
];
