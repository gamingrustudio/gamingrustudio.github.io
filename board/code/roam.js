/* Board 121.5 — roam.js: Roam — открытый мир. Герой ходит по всей долине, по крышам и горам, проходит тоннели пешком и на машине.
   Здесь же гараж: велосипед, самокат, машины, лодка, вертолёт и парашют */
'use strict';

/* что можно взять в гараже: название, описание, цена навсегда, цена на один раз, модель, цвет */
const GARAGE = {
  scoot: ['Самокат', 'Лёгкий, для дворов и тротуаров', 300, 10, '', '#2fae7a'],
  bike: ['Велосипед', 'Быстрее самоката, проедет везде', 500, 15, '', '#d8281f'],
  own: ['Машина', 'Спокойная, на каждый день', 2400, 50, 'sedan', '#2f6a8c'],
  jeep: ['Внедорожник', 'Лучше едет по траве и склонам', 3600, 70, 'jeep', '#2f7d5b'],
  retro: ['Ретро', 'Старая, круглая и очень добрая', 1800, 40, 'retro', '#8fc3b8'],
  pick: ['Пикап', 'С большим кузовом, для полей', 4600, 90, 'pick', '#8d959b'],
  sport: ['Спорткар', 'Самый быстрый на дороге', 8000, 150, 'sport', '#d8281f'],
  boat: ['Лодка', 'Ждёт у берега озера', 2000, 40, '', '#f2efe6'],
  heli: ['Вертолёт', 'Взлетает с любого места, садится на крыши', 14000, 250, '', '#c4242f']
};
Object.assign(RIDES, {
  scoot: ['Самокат', 9, 5, 1.2, 0.5],
  bike: ['Велосипед', 13, 5, 1.7, 0.5],
  own: ['Машина', 50, 11, 4.6, 1.95],
  jeep: ['Внедорожник', 46, 10, 4.7, 2.05],
  retro: ['Ретро', 38, 8, 4, 1.7],
  pick: ['Пикап', 44, 9, 5.3, 2.1],
  sport: ['Спорткар', 76, 19, 4.5, 1.95],
  boat: ['Лодка', 24, 6, 5.6, 2],
  heli: ['Вертолёт', 62, 12, 9, 2.4]
});

const Roam = {
  up: 0,
  /* тоннель: внутри горы дорога ровная */
  bore(x, z) {
    return Math.abs(z - Roads.Z) < 10.6 && Math.abs(x) > Roads.X - 24;
  },
  /* вода озера: у пляжа берег дальше, чем край озера */
  sea(x, z, m) {
    if (Sea.on) return Sea.d(x, z) < (m || 0);
    return Lake.wet(x, z, m || 0) && !(x > -14 && Math.abs(z - Lake.z) < 200);
  },
  /* высота под ногами: земля, склон или крыша, если герой уже на ней */
  ground(x, z, h) {
    if (this.bore(x, z)) return 0;
    const a = Math.max(0, Alps.at(x, z)),
      k = Kit.at(x, z, h + 1.2);
    return k > a && k <= h + 0.7 ? k : a;
  },
  /* можно ли встать в эту точку */
  wall(w, x, z) {
    const h = w.h || 0;
    if (this.bore(x, z)) return Math.abs(z - Roads.Z) > 9.6;
    if (Math.abs(x) > Roads.X - 24 && this.bore(w.x, w.z)) return true;
    if (Math.abs(x) > 6300 || z > 11900 || z < -8300) {
      w.edge = 1;
      return true;
    }
    if (Alps.at(x, z) - h > 0.5 + Math.hypot(x - w.x, z - w.z) * 1.5) return true;
    /* в озеро можно зайти и поплыть, но не дальше середины буйков */
    return [
      [0.4, 0],
      [-0.4, 0],
      [0, 0.4],
      [0, -0.4]
    ].some(([a, b]) => Kit.at(x + a, z + b, h + 1.6) > h + 1);
  },
  /* падение, парашют и земля под ногами */
  fall(w, dt, mx, my) {
    const A = w.app,
      g = this.ground(w.x, w.z, w.h || 0),
      h = w.h || 0;
    if (!w.air && h - g < 0.6) {
      w.h = g;
      w.vy = 0;
      return;
    }
    if (!w.air) {
      w.air = 1;
      w.vy = 0;
      w.vx = w.vz = 0;
      w.top = h - g;
      w.open = 0;
      w.keys = '?';
    }
    const S = Math.sin(w.yaw),
      C = Math.cos(w.yaw);
    if (w.open) {
      w.open = Math.min(1, w.open + dt * 1.4);
      w.yaw -= mx * dt * 1.1;
      w.face = w.yaw;
      const v = 9 + my * 5;
      w.vy += (-4.6 - Math.max(0, my) * 2.4 - w.vy) * Math.min(1, dt * 2.2);
      w.vx += (-S * v - w.vx) * Math.min(1, dt * 1.6);
      w.vz += (-C * v - w.vz) * Math.min(1, dt * 1.6);
      w.swing = mix(w.swing || 0, mx * 0.35, Math.min(1, dt * 2));
    } else {
      w.vy = Math.max(-54, w.vy - 9.8 * dt);
      const v = w.top > 12 ? 16 : 3;
      w.vx += ((-S * my + C * mx) * v - w.vx) * Math.min(1, dt * 1.4);
      w.vz += ((-C * my - S * mx) * v - w.vz) * Math.min(1, dt * 1.4);
      if (h - g > 12 && h - g < Math.max(60, -w.vy * 3)) this.chute(w);
    }
    const nx = clamp(w.x + w.vx * dt, -6250, 6250),
      nz = clamp(w.z + w.vz * dt, -8200, 11800);
    if (Kit.at(nx, nz, h) > h - 0.2 || Alps.at(nx, nz) > h + 6) {
      w.vx = w.vz = 0;
    } else {
      w.x = nx;
      w.z = nz;
    }
    w.h = h + w.vy * dt;
    const G = this.ground(w.x, w.z, Math.max(w.h, 0) + 0.4);
    if (w.h <= G) this.land(w, G);
  },
  chute(w) {
    if (w.open) return;
    w.open = 0.01;
    w.app.sound.burst(900, 200, 0.6, 0.5);
    w.app.buzz(40);
    w.keys = '?';
    if (!w.canopy) {
      w.canopy = this.sail();
      w.app.world.scene.add(w.canopy);
    }
    if (w.canopy.parent !== w.app.world.scene) w.app.world.scene.add(w.canopy);
    w.app.purse.add('chute');
  },
  land(w, G) {
    const A = w.app,
      hard = w.vy;
    w.h = G;
    w.air = 0;
    w.vy = 0;
    w.keys = '?';
    if (w.canopy) w.canopy.visible = false;
    const open = w.open;
    w.open = 0;
    w.man.inner.rotation.x = 0;
    w.jt = 0;
    w.k = 1;
    A.sound.touch(clamp(-hard / 6, 0.4, 2));
    A.buzz(20);
    if (G < 1 && Paint.u.uSnow.value < 0.5 && Roam.sea(w.x, w.z, 0)) {
      w.h = 0;
      Nature.splash(w.x, w.z, 16);
      A.sound.burst(2400, 300, 0.8, 0.5);
      A.radio.say('Плюх! Плыви к берегу', 2.6, 0, 'Озеро');
      return;
    }
    if (open)
      A.radio.say(
        G > 3 && Kit.at(w.x, w.z, G + 1) > 3 ? 'Сел прямо на крышу!' : 'Мягко приземлился',
        2.2,
        0,
        'Парашют'
      );
  },
  /* купол крылом и стропы */
  sail() {
    const g = new THREE.BufferGeometry(),
      P = [],
      C = [],
      N = 11,
      c = new THREE.Color(),
      col = ['#ff9f0a', '#f4f4ee', '#0a84ff'],
      pt = (i, f, up) => {
        const a = (i / N - 0.5) * 2.1;
        return [Math.sin(a) * 4.6, 4.9 + Math.cos(a) * 2.3 + (up ? 0.34 : 0), f ? -1.25 : 1.35];
      },
      quad = (a, b, d, e, k) => {
        c.set(k);
        for (const v of [a, b, d, a, d, e]) {
          P.push(...v);
          C.push(c.r, c.g, c.b);
        }
      };
    for (let i = 0; i < N; i++) {
      const k = col[Math.min(i, N - 1 - i) % 3];
      quad(pt(i, 1, 1), pt(i + 1, 1, 1), pt(i + 1, 0, 1), pt(i, 0, 1), k);
      quad(pt(i, 0, 0), pt(i + 1, 0, 0), pt(i + 1, 1, 0), pt(i, 1, 0), k);
      quad(pt(i, 1, 0), pt(i + 1, 1, 0), pt(i + 1, 1, 1), pt(i, 1, 1), '#23282d');
      quad(pt(i, 0, 1), pt(i + 1, 0, 1), pt(i + 1, 0, 0), pt(i, 0, 0), k);
    }
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
    g.computeVertexNormals();
    const G = new THREE.Group(),
      m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }));
    m.renderOrder = 12;
    m.frustumCulled = false;
    const L = [];
    for (let i = 0; i <= N; i++)
      for (const f of [0, 1]) {
        L.push(...pt(i, f, 0), i <= N / 2 ? -0.24 : 0.24, 1.75, 0);
      }
    const l = new THREE.LineSegments(
      new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(L, 3)),
      new THREE.LineBasicMaterial({ color: 0x2a3036 })
    );
    l.renderOrder = 12;
    l.frustumCulled = false;
    G.add(m, l);
    G.visible = false;
    return G;
  },
  /* поза в воздухе: сначала лёжа на животе, под куполом висит на стропах */
  hang(w, dt) {
    const M = w.man,
      o = w.open || 0;
    M.rotation.y +=
      Math.atan2(Math.sin(w.face + Math.PI - M.rotation.y), Math.cos(w.face + Math.PI - M.rotation.y)) *
      Math.min(1, dt * 6);
    M.play('idle', w.t / ANIM.idle.t);
    const dive = w.top > 12 ? 1 - o : 0;
    M.position.set(w.x, w.h, w.z);
    M.inner.position.y = dive * 0.5;
    M.inner.rotation.x = 1.35 * dive;
    M.inner.rotation.z = (w.swing || 0) * o;
    for (let i = 0; i < 2; i++) {
      const s = i ? -1 : 1;
      if (dive > 0.5) {
        M.arms[i].rotation.set(0, 0, s * 0.15);
        M.bend(i, 1.1);
        M.legs[i].rotation.set(0.25, 0, s * 0.22);
        M.knees[i].rotation.x = 0.7 + Math.sin(w.t * 9 + i) * 0.05;
      } else {
        M.arms[i].rotation.set(0, 0, w.top > 12 ? s * -1.15 : s * 0.5);
        M.bend(i, 0.35);
        M.legs[i].rotation.set(-0.35 - i * 0.12, 0, 0);
        M.knees[i].rotation.x = 0.45;
      }
    }
    const c = w.canopy;
    if (c) {
      c.visible = o > 0;
      c.position.set(w.x, w.h, w.z);
      c.rotation.set(0, w.face, (w.swing || 0) * 0.8);
      const k = o * o * (3 - 2 * o);
      c.scale.set(0.15 + 0.85 * k, 0.6 + 0.4 * k, 0.3 + 0.7 * k);
    }
  },
  /* прыжок из самолёта: автопилот сам отводит его в аэропорт */
  jump(w) {
    const A = w.app,
      p = A.p;
    w.fade(() => {
      const x = p.x,
        z = p.z,
        y = p.y,
        h = p.head;
      A.taxi.settle();
      A.radio.say('Самолёт сам вернётся в аэропорт. Палец вверх, и летишь быстрее', 4, 0, 'Прыжок');
      w.yaw = -h * RAD;
      w.face = w.yaw;
      w.pitch = 0.35;
      w.go('out');
      w.x = clamp(x, -6200, 6200);
      w.z = clamp(z, -8100, 11700);
      w.h = Math.max(y - 5, 40);
      w.air = 1;
      w.top = 99;
      w.open = 0;
      w.vy = -6;
      w.vx = Math.sin(h * RAD) * 30;
      w.vz = -Math.cos(h * RAD) * 30;
      w.hy = undefined;
      A.view.near3 = 1;
    });
  },
  /* ---------- гараж ---------- */
  mesh(k, c) {
    if (Village.seat[k]) return Village.mesh(k);
    const F = Forge,
      S = Paint.soft,
      T = (r, w) => new THREE.TorusGeometry(r, w, 6, 16),
      Y = Math.PI / 2,
      m = GARAGE[k][4];
    let g = (this.G || (this.G = {}))[k];
    if (!g) {
      if (m) g = F.model(m);
      else if (k === 'bike') g = F.bike();
      else if (k === 'heli') g = F.heli();
      else if (k === 'fire') g = F.fire();
      else if (k === 'scoot')
        g = F.join([
          [T(0.1, 0.03), '#1c2126', 0, 0.13, -0.45, 0, Y],
          [T(0.1, 0.03), '#1c2126', 0, 0.13, 0.42, 0, Y],
          [S(0.15, 0.05, 0.72, 0.02), '#ffffff', 0, 0.17, 0.02],
          [S(0.13, 0.01, 0.6, 0.004), '#22272c', 0, 0.2, 0.04],
          [new THREE.CylinderGeometry(0.02, 0.024, 0.98, 8), '#ffffff', 0, 0.64, -0.37, 0.16],
          [new THREE.CylinderGeometry(0.016, 0.016, 0.5, 8), '#22272c', 0, 1.12, -0.29, 0, 0, Y]
        ]);
      else {
        const L = [
            [
              [0, -2.8],
              [0.15, -2.75]
            ],
            [[0.55, -2.0]],
            [[0.9, -0.9]],
            [[1, 0.6]],
            [[0.95, 2.6]]
          ],
          P = [],
          I = [],
          C = [],
          col = new THREE.Color(),
          ring = [
            [-2.85, 0.05, 0.95],
            [-2.2, 0.55, 0.86],
            [-1.1, 0.88, 0.78],
            [0.6, 1, 0.74],
            [2.6, 0.94, 0.74]
          ];
        ring.forEach(([z, w, h]) => {
          for (const [a, b, q] of [
            [0, -0.28, '#8d2f28'],
            [w * 0.7, -0.12, '#8d2f28'],
            [w, 0.3, '#ffffff'],
            [w, h, '#ffffff'],
            [w - 0.1, h, '#c9a56a'],
            [w - 0.16, 0.22, '#c9a56a'],
            [0, 0.2, '#b98f55']
          ]) {
            P.push(a, b, z);
            C.push(...col.set(q).toArray());
          }
        });
        const n = 7,
          half = P.length / 3;
        for (let i = 0; i < half; i++) {
          P.push(-P[i * 3], P[i * 3 + 1], P[i * 3 + 2]);
          C.push(C[i * 3], C[i * 3 + 1], C[i * 3 + 2]);
        }
        for (let r = 0; r < 4; r++)
          for (let i = 0; i < n - 1; i++) {
            const a = r * n + i,
              b = a + 1,
              c2 = a + n,
              d = c2 + 1;
            I.push(a, b, c2, b, d, c2, a + half, c2 + half, b + half, b + half, c2 + half, d + half);
          }
        for (let i = 0; i < n - 1; i++) {
          const a = 4 * n + i,
            b = a + 1;
          I.push(a, a + half, b, b, a + half, b + half);
        }
        const h = new THREE.BufferGeometry();
        h.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
        h.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
        h.setIndex(I);
        h.computeVertexNormals();
        const add = F.join([
          [S(1.7, 0.08, 0.4, 0.03), '#b98f55', 0, 0.48, 0.3],
          [S(1.7, 0.08, 0.5, 0.03), '#b98f55', 0, 0.48, 1.6],
          [S(0.7, 0.45, 0.3, 0.06), '#ffffff', 0, 0.62, -0.75],
          [new THREE.BoxGeometry(1.3, 0.42, 0.03), '#9fc6d8', 0, 1.02, -0.88, -0.35],
          [T(0.16, 0.02), '#22272c', 0, 0.86, -0.52, 0.5],
          [S(0.36, 0.62, 0.42, 0.08), '#2b3036', 0, 0.86, 2.75],
          [S(0.12, 0.8, 0.16, 0.03), '#2b3036', 0, 0.2, 2.9]
        ]);
        g = Roam.merge(h, add);
      }
      this.G[k] = g;
    }
    const q = new THREE.InstancedMesh(
      g,
      k === 'boat'
        ? this.two ||
            (this.two = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }))
        : F.gloss(),
      1
    );
    q.whole = true;
    q.frustumCulled = false;
    q.renderOrder = 11;
    q.setColorAt(0, new THREE.Color(c || GARAGE[k][5]));
    if (k !== 'boat') q.add(Paint.cast({ geometry: g }, true));
    if (m && Autos.is(m)) Rig.fit(q, m);
    if (k === 'heli') {
      const r = new THREE.Mesh(
        F.rotor(),
        new THREE.MeshBasicMaterial({
          vertexColors: true,
          transparent: true,
          opacity: 0.35,
          side: THREE.DoubleSide,
          depthWrite: false
        })
      );
      r.renderOrder = 46;
      r.frustumCulled = false;
      q.fan = r;
      q.add(r);
    }
    return q;
  },
  merge(a, b) {
    const A = a.toNonIndexed(),
      B = b.index ? b.toNonIndexed() : b,
      g = new THREE.BufferGeometry();
    for (const n of ['position', 'normal', 'color']) {
      const x = A.attributes[n].array,
        y = B.attributes[n].array,
        o = new Float32Array(x.length + y.length);
      const f = (q, s, at) => {
        for (let i = 0; i < s.length; i++)
          q[at + i] = q instanceof Float32Array && s instanceof Int8Array ? s[i] / 127 : s[i];
      };
      f(o, x, 0);
      f(o, y, x.length);
      g.setAttribute(n, new THREE.Float32BufferAttribute(o, 3));
    }
    return g;
  },
  /* поставить рядом с героем, где есть место */
  spawn(k, free) {
    const A = app0(),
      w = A.walk,
      [, , , L, W] = RIDES[k],
      q = { k, x: w.x, z: w.z, r: 0, y: 0, c: (A.cfg.tint || {})[k] || '', v: 0, st: 0, mine: 1 };
    let ok = 0;
    if (k === 'boat') {
      if (Paint.u.uSnow.value > 0.5) {
        A.radio.say('Озеро замёрзло, лодка не поплывёт', 2.6, 1, 'Гараж');
        return null;
      }
      if (!free && Math.hypot(w.x - Lake.x, w.z - Lake.z) > 1500) {
        A.radio.say('Лодка ждёт на озере. Подойди к берегу и вызови её там', 3.2, 1, 'Гараж');
        return null;
      }
      let b = 1e9;
      for (let i = 0; i < 240; i++) {
        const a = (i / 240) * 6.283,
          e = Lake.edge(a, -4.5),
          d = Math.hypot(e[0] - w.x, e[1] - w.z);
        if (e[0] > -30 && Math.abs(e[1] - Lake.z) < 230) continue;
        if (d < b) {
          b = d;
          q.x = e[0];
          q.z = e[1];
          ok = 1;
          const f = Lake.edge(a, -30);
          q.r = Math.atan2(q.x - f[0], q.z - f[1]);
        }
      }
      if (b > 40 && !free) {
        A.radio.say('Лодка у берега. Подойди ближе к воде', 3, 0, 'Гараж');
      }
    } else {
      const h = w.h || 0;
      for (let R = 3 + L * 0.5; R < 46 && !ok; R += 2)
        for (let i = 0; i < 16 && !ok; i++) {
          const a = (i / 16) * 6.283 + w.yaw + 0.5,
            x = w.x - Math.sin(a) * R,
            z = w.z - Math.cos(a) * R,
            y = this.ground(x, z, h);
          if (Math.abs(y - h) > 2.5) continue;
          for (const r of [w.yaw, w.yaw + 1.57]) {
            if (w.stuck(x, z, r, L + 0.6, W + 0.6, k, y)) continue;
            if (Drive.list(A.world.port).some((o) => Math.hypot(o.x - x, o.z - z) < 4 + L / 2)) continue;
            Object.assign(q, { x, z, r, y });
            ok = 1;
            break;
          }
        }
    }
    if (!ok) {
      A.radio.say('Здесь тесно. Выйди на открытое место', 2.6, 1, 'Гараж');
      return null;
    }
    q.own = this.mesh(k, q.c);
    A.world.scene.add(q.own);
    A.world.made.push(q.own);
    this.set(q);
    Drive.list(A.world.port).push(q);
    return q;
  },
  set(q, dive, lean, bob) {
    const o = this.o || (this.o = new THREE.Object3D());
    o.rotation.order = 'YXZ';
    o.position.set(q.x, (q.y || 0) + (bob || 0), q.z);
    o.rotation.set(dive || 0, q.r + (Village.seat[q.k] ? Math.PI : 0), lean || 0);
    o.updateMatrix();
    q.own.setMatrixAt(0, o.matrix);
    q.own.instanceMatrix.needsUpdate = true;
    Rig.step(q, 0);
    const f = q.own.fan;
    if (f) {
      f.matrixAutoUpdate = false;
      f.matrix
        .copy(o.matrix)
        .multiply((this.fm || (this.fm = new THREE.Matrix4())).makeTranslation(0, 3.02, 0))
        .multiply((this.fr || (this.fr = new THREE.Matrix4())).makeRotationY(q.fan || 0));
      f.matrixWorldNeedsUpdate = true;
    }
  },
  call(k, once) {
    const A = app0(),
      B = A.purse,
      w = A.walk,
      own = A.cfg.gar || (A.cfg.gar = {}),
      [n, , cost, rent] = GARAGE[k];
    if (!w.on || w.place !== 'out' || w.ride || w.air || A.taxi.mode === 'ride') {
      A.radio.say('Сначала выйди на улицу', 2.4, 1, 'Гараж');
      return;
    }
    const pay = own[k] ? 0 : once ? rent : cost;
    if (B.d.c < pay) {
      A.radio.say('Не хватает монет', 2, 1, 'Гараж');
      return;
    }
    const L = Drive.list(A.world.port),
      old = L.findIndex((q) => q.mine && q.k === k);
    const was = L[old];
    if (old >= 0) {
      const q = was;
      A.world.scene.remove(q.own);
      Drive.free(q.x, q.z);
      L.splice(old, 1);
    }
    const q = this.spawn(k);
    if (old >= 0) Rig.keep(was, q);
    if (!q) return;
    if (pay) {
      B.d.c -= pay;
      B.show();
    }
    if (!own[k] && !once) {
      own[k] = 1;
      B.add('buy');
    }
    A.save();
    A.phone.close();
    A.sound.beep(523, 0.1, 0.07);
    A.sound.beep(784, 0.16, 0.07, 0.1);
    if (k !== 'boat') A.radio.say(n + ' рядом с тобой', 2.4, 0, 'Гараж');
  },
  page() {
    const A = app0(),
      own = A.cfg.gar || {},
      c = A.purse.d.c;
    return `<p class="big">${Purse.coin}${Math.floor(c)}</p><ul class="list">${Object.keys(GARAGE)
      .map((k) => {
        const [n, t, cost, rent] = GARAGE[k];
        return `<li><div><b>${n}</b><span>${t}</span></div>${own[k] ? `<button data-do="ph:gar.${k}">Вызвать</button>` : `<button data-do="ph:gar.${k}.1" ${c < rent ? 'disabled' : ''}>Взять ${Purse.coin}${rent}</button><button data-do="ph:gar.${k}" ${c < cost ? 'disabled' : ''}>Купить ${Purse.coin}${cost}</button>`}</li>`;
      })
      .join('')}</ul>`;
  },
  /* бесплатные велосипеды и самокаты стоят у аэропорта и у известных мест */
  rack() {
    const A = app0(),
      w = A.walk,
      P = A.world.port;
    if (P.racked || A.hold || A.world.towns.length < 2) return;
    Village.stable();
    P.racked = 1;
    const at = { x: w.x, z: w.z, h: w.h, yaw: w.yaw },
      spots = [
        [556, -1180],
        [548, 9630]
      ];
    for (const [k] of TRIPS) {
      const g = A.taxi.find(k);
      if (g) spots.push(k === 'lake' ? [175, 5265] : [g[0] - g[2] / 2 - 2, g[1] + g[3] / 2 + 2]);
    }
    for (const [i, [x, z]] of spots.entries())
      for (const k of i % 2 ? ['bike'] : ['scoot', 'bike']) {
        Object.assign(w, { x, z, h: 0, yaw: i });
        const q = this.spawn(k, 1);
        if (q) q.mine = 0;
      }
    Object.assign(w, at);
    if (Paint.u.uSnow.value < 0.5) {
      Object.assign(w, { x: 60, z: 5620, h: 0 });
      const q = this.spawn('boat', 1);
      if (q) q.mine = 0;
      Object.assign(w, at);
    }
  },
  /* ---------- вертолёт ---------- */
  fly(w, dt) {
    const A = w.app,
      I = A.input,
      q = w.ride,
      K = I.k || {},
      inv = A.cfg.pull ? -1 : 1,
      mx = w.busy ? 0 : I.sx,
      my = w.busy ? 0 : I.sy * inv,
      lift = w.busy ? 0 : clamp(this.up + (K.KeyW ? 1 : 0) - (K.KeyS ? 1 : 0), -1, 1),
      max = RIDES.heli[1];
    w.t += dt;
    q.vs = q.vs || 0;
    const g = this.ground(q.x, q.z, q.y),
      on = q.y - g < 0.05;
    q.pow = clamp((q.pow || 0) + dt * 0.55, 0, 1);
    q.fan = ((q.fan || 0) + dt * 34 * q.pow) % 6.283;
    q.vs += (lift * (lift > 0 ? 13 : 11) * (q.pow < 0.9 ? 0 : 1) - q.vs) * Math.min(1, dt * 1.8);
    if (on && q.vs < 0) q.vs = 0;
    const fly = on ? 0 : 1;
    q.v += (my * (my > 0 ? max : 20) * fly - q.v) * Math.min(1, dt * (on ? 4 : 0.8));
    q.st += (mx - q.st) * Math.min(1, dt * 3);
    if (!on || q.pow > 0.9) q.r -= q.st * dt * (1.3 - (Math.abs(q.v) / max) * 0.5);
    const x = q.x - Math.sin(q.r) * q.v * dt,
      z = q.z - Math.cos(q.r) * q.v * dt,
      y = q.y + q.vs * dt,
      low = Math.max(Alps.at(x, z), 0);
    let hit = 0;
    for (const [a, b] of [
      [0, -3.4],
      [0, 3.4],
      [2, 0],
      [-2, 0]
    ]) {
      const X = x + Math.cos(q.r) * a + Math.sin(q.r) * b,
        Z = z - Math.sin(q.r) * a + Math.cos(q.r) * b;
      if (Kit.at(X, Z, y + 2.5) > y + 0.9 || Alps.at(X, Z) > y + 2.5) hit = 1;
    }
    if (hit && Math.abs(q.v) > 0.5) {
      if (Math.abs(q.v) > 8) {
        A.sound.touch(1.6);
        A.buzz([40, 30, 40]);
      }
      q.v *= -0.3;
    } else {
      q.x = clamp(x, -6500, 6500);
      q.z = clamp(z, -8000, 11800);
    }
    q.y = Math.min(2900, Math.max(y, this.ground(q.x, q.z, Math.max(y, q.y)), low));
    if (Paint.u.uSnow.value < 0.5 && q.y < 1.2 && Roam.sea(q.x, q.z, 0)) {
      q.y = 1.2;
      if (!(q.wt > 0)) {
        q.wt = 5;
        A.radio.say('Под нами вода. Держись выше', 2.4, 1, 'Вертолёт');
      }
    }
    q.wt = Math.max(0, (q.wt || 0) - dt);
    q.dive = mix(q.dive || 0, -clamp(q.v / max, -0.4, 1) * 0.24 * fly, Math.min(1, dt * 3));
    q.lean = mix(
      q.lean || 0,
      -q.st * 0.22 * fly * Math.min(1, 0.3 + Math.abs(q.v) / 25),
      Math.min(1, dt * 3)
    );
    this.set(q, q.dive, q.lean, on ? 0 : Math.sin(w.t * 2.1) * 0.05);
    w.look0 = A.spin && Object.keys(A.spin).length ? 1.6 : Math.max(0, w.look0 - dt);
    if (!w.look0) {
      w.yaw += Math.atan2(Math.sin(q.r - w.yaw), Math.cos(q.r - w.yaw)) * Math.min(1, dt * 2.4);
      w.pitch += (0.2 - w.pitch) * Math.min(1, dt * 1.5);
    }
    const f = w.film,
      D = 15,
      e = w.pitch + 0.12,
      X = Math.sin(w.yaw) * Math.cos(e),
      Q = Math.cos(w.yaw) * Math.cos(e),
      Y = Math.sin(e),
      h = q.y + 2.4;
    let k = 1;
    for (let i = 3; i <= 9; i++) {
      const s = (i / 9) * D;
      if (
        Math.max(Kit.at(q.x + X * s, q.z + Q * s, h + Y * s), Alps.at(q.x + X * s, q.z + Q * s) + 0.5) >
        h + Y * s
      ) {
        k = Math.max(0.45, (i - 1) / 9);
        break;
      }
    }
    w.dk = mix(w.dk === undefined ? k : w.dk, k, Math.min(1, dt * (k < (w.dk || 1) ? 12 : 3)));
    f.p.set(q.x + X * D * w.dk, Math.max(0.7, h + Y * D * w.dk), q.z + Q * D * w.dk);
    f.a.set(q.x - Math.sin(q.r) * 3, h, q.z - Math.cos(q.r) * 3);
    f.f = 60 + Math.abs(q.v) * 0.15;
    w.x = q.x;
    w.z = q.z;
    w.h = q.y;
    w.moving = 0;
    Object.assign(w.far, {
      x: q.x,
      z: q.z,
      y: q.y + 2,
      v: q.v,
      gnd: q.y < 5,
      free: true,
      ride: q.y < 5 ? 1 : 0,
      head: -q.r / RAD
    });
    $('#speed').textContent = Math.round(Math.abs(q.v) * 3.6);
    const H = $('#n-alt');
    if (H) H.textContent = Math.round(q.y) + ' м';
    const low2 = q.y - g;
    const key = on ? 'off' : low2 > 60 ? 'bail' : 'up';
    if (key !== w.keys) {
      w.keys = key;
      $('#use').innerHTML = on
        ? '<button data-do="use:off"><b>Выйти</b></button>'
        : key === 'bail'
          ? '<button data-do="use:bail"><b>С парашютом</b></button>'
          : '';
    }
    if (Math.abs(q.x) > 6400) this.cross(w, Math.sign(q.x));
  },
  /* прыжок из вертолёта: он сам сядет в аэропорту */
  bail(w) {
    const q = w.ride,
      A = w.app;
    if (!q || q.y < 40) return;
    const v = q.v;
    w.fade(() => {
      const x = q.x,
        z = q.z,
        y = q.y,
        r = q.r;
      w.ride = null;
      $('#hud').classList.remove('drive', 'heli');
      const L = Drive.list(A.world.port);
      L.splice(L.indexOf(q), 1);
      A.world.scene.remove(q.own);
      w.x = x;
      w.z = z;
      w.h = y - 3;
      w.yaw = w.face = r;
      w.pitch = 0.35;
      w.go('out');
      w.h = y - 3;
      w.air = 1;
      w.top = 99;
      w.open = 0;
      w.vy = -4;
      w.vx = -Math.sin(r) * v;
      w.vz = -Math.cos(r) * v;
      w.hy = undefined;
    });
  },
  /* поза на велосипеде, самокате и в лодке */
  rider(w, dt) {
    const q = w.ride,
      k = q.k,
      M = w.man,
      T = this.tv || (this.tv = [0, 1, 2].map(() => new THREE.Vector3()));
    if (k !== 'bike' && k !== 'scoot' && k !== 'boat' && !Village.seat[k]) {
      return;
    }
    M.visible = true;
    M.rotation.y = q.r + Math.PI;
    M.inner.rotation.set(0, 0, 0);
    M.play(k === 'scoot' ? 'idle' : 'sit', k === 'scoot' ? w.t / 5 : 0.2);
    const c = Math.cos(q.r),
      s = Math.sin(q.r),
      at = (x, y, z, v) => v.set(q.x + c * x + s * z, (q.y || 0) + y, q.z - s * x + c * z);
    this.ped = (this.ped || 0) + q.v * dt * 1.6;
    let z0 = 0,
      y0 = 0;
    if (k === 'bike') {
      z0 = 0.32;
      y0 = 0.93 - M.hip + 0.04;
      for (let i = 0; i < 2; i++) {
        const a = this.ped + i * Math.PI,
          u = Math.sin(a),
          v = Math.cos(a);
        M.legs[i].rotation.set(-0.95 - u * 0.32, 0, 0);
        M.knees[i].rotation.x = 1.15 + u * 0.38 - v * 0.12;
      }
      M.b.Belly.rotation.x += 0.24;
    } else if (k === 'scoot') {
      z0 = 0.08;
      y0 = 0.2;
      M.legs[0].rotation.set(-0.12, 0, 0);
      M.legs[1].rotation.set(0.12, 0, 0);
    } else if (Village.seat[k]) {
      /* верхом: ноги врозь, покачиваемся в такт шагам */
      Village.pose(q);
      z0 = -Village.seat[k][1];
      y0 = Village.seat[k][0] - M.hip + Math.abs(Math.sin(this.ped * 0.8)) * 0.045;
      for (let i = 0; i < 2; i++) {
        M.legs[i].rotation.set(-0.75, 0, (i ? -1 : 1) * 0.42);
        M.knees[i].rotation.x = 0.95;
      }
    } else {
      z0 = 0.12;
      y0 = 0.55 - M.hip + 0.12;
    }
    M.position.copy(at(0, 0, z0, T[0]));
    M.inner.position.y = y0;
    M.updateMatrixWorld(true);
    const H = k === 'bike' ? [0.23, 1.0, -0.4] : k === 'scoot' ? [0.22, 1.14, -0.27] : Village.seat[k] ? [0.08, Village.seat[k][0] + 0.18, -0.42] : [0.14, 0.9, -0.44];
    for (let i = 0; i < 2; i++) {
      const g = i ? -1 : 1;
      M.reach(
        i,
        at(-g * H[0] * -1 * (i ? 1 : 1), H[1], H[2] + 0.12, T[0]),
        T[1].set(-s, -0.1, -c),
        T[2].set(0, -1, 0)
      );
      M.fist && M.b.KnR && M.fist(i, 0.8);
    }
  },
  /* пешком, на машине или на вертолёте в соседний город */
  async cross(w, dir) {
    const A = w.app;
    if (A.hold || A.passing) return;
    if (!Region.has(Region.cur + dir)) {
      if (!(this.no > w.t)) {
        this.no = w.t + 6;
        A.radio.say(Sea.on ? 'Дальше только море' : 'Дальше только горы', 2.4, 1, 'Край карты');
      }
      return;
    }
    A.passing = true;
    w.busy = true;
    const i = Region.cur + dir,
      q = w.ride,
      tun = this.bore(w.x, w.z),
      e = $('#over'),
      k = (v) => e.style.setProperty('--k', v);
    k(0);
    e.querySelector('b').textContent = REGIONS[i].a;
    e.querySelector('span').textContent = tun ? 'Тоннель' : 'Перевал';
    e.classList.add('on');
    if (tun) e.classList.add('bore');
    await Ready.rest(600);
    A.hold = true;
    try {
      if (q && q.own) A.world.scene.remove(q.own);
      await A.world.move(i, (v) => {
        k(v * 0.7);
        return Ready.rest(40);
      });
      A.wreck.show();
      A.radar.map = null;
      A.radar.draw();
      A.taxi.drop();
      A.taxi.mode = '';
      await Ready.draw(A, A.world.scene, A.view.out, 8, 0, 1, '', (v) => k(0.72 + v * 0.28));
    } catch (err) {
      console.error('дорога', err);
    }
    A.taxi.settle();
    const F = Roads.X + Roads.bore - 70,
      x = tun ? -dir * F : -dir * 6200,
      S = A.world.scene;
    w.x = x;
    if (q) {
      q.x = x;
      if (GARAGE[q.k]) q.own = this.mesh(q.k, q.c);
      else {
        const o = q.own,
          m = new THREE.InstancedMesh(o.geometry, o.material, 1);
        m.whole = true;
        m.frustumCulled = false;
        m.renderOrder = 11;
        m.setColorAt(0, new THREE.Color(q.c || '#ffffff'));
        q.own = m;
      }
      S.add(q.own);
      A.world.made.push(q.own);
      Drive.list(A.world.port).push(q);
    } else {
      w.man.visible = true;
    }
    if (w.man && w.man.parent !== S) S.add(w.man);
    this.rack();
    w.hy = undefined;
    A.view.near3 = 1;
    A.hold = false;
    A.last = performance.now();
    w.busy = false;
    e.classList.remove('on');
    setTimeout(() => {
      A.passing = false;
      e.classList.remove('bore');
    }, 900);
    w.keys = '?';
    A.radio.say(REGIONS[i].t || REGIONS[i].a, 3, 0, REGIONS[i].n);
  }
};
const app0 = () => app;
for (const [n, v] of [
  ['pointerdown', 1],
  ['pointerup', 0],
  ['pointercancel', 0]
])
  document.addEventListener(n, (e) => {
    const b = e.target.closest && e.target.closest('[data-lift]');
    if (v && b) {
      Roam.up = Number(b.dataset.lift);
      Roam.id = e.pointerId;
    } else if (!v && e.pointerId === Roam.id) Roam.up = 0;
  });
