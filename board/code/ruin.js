/* Board 121.5 — ruin.js: Ruin — что будет, если самолёт во что-то врезался. Самолёт хрупкий: первый же удар его ломает.
   Вышки, мачты, трубы и сараи падают. Большой дом остаётся стоять, но в стене дыра, огонь и дым */
'use strict';

const Ruin = {
  L: [],
  F: [],
  /* найти твёрдую вещь рядом с этим местом */
  find(x, z) {
    let best = null;
    for (const dx of [0, -8, 8, -16, 16])
      for (const dz of [0, -8, 8, -16, 16]) {
        const L = Kit.grid.get(Math.floor((x + dx) / 80) * 1000 + Math.floor((z + dz) / 80));
        if (!L) continue;
        for (const q of L)
          if (q[4] > 4 && x + dx > q[0] - 2 && x + dx < q[1] + 2 && z + dz > q[2] - 2 && z + dz < q[3] + 2 && (!best || q[4] > best[4])) best = q;
      }
    return best;
  },
  /* удар: p — самолёт */
  hit(app, p) {
    const h = p.head * RAD,
      x = p.x + Math.sin(h) * 12,
      z = p.z - Math.cos(h) * 12,
      q = this.find(x, z),
      fx = app.wreck.fx;
    if (!q) return '';
    const w = q[1] - q[0],
      d = q[3] - q[2],
      top = q[4],
      y = clamp(p.y + 2, 3, top),
      cx = (q[0] + q[1]) / 2,
      cz = (q[2] + q[3]) / 2,
      /* стоит ли это само по себе, а не часть большого дома */
      alone = !q[5] && !(Kit.grid.get(Math.floor(cx / 80) * 1000 + Math.floor(cz / 80)) || []).some((b) => b !== q && b[4] > 9 && Math.max(b[1] - b[0], b[3] - b[2]) > 18 && cx > b[0] - 3 && cx < b[1] + 3 && cz > b[2] - 3 && cz < b[3] + 3),
      thin = alone && Math.max(w, d) <= 18 && top >= 12 && (top <= 70 || Math.max(w, d) <= 9),
      shed = alone && top < 13 && Math.max(w, d) < 40;
    fx.boom(x, y, z, 9);
    setTimeout(() => fx.boom(cx, Math.min(top, y + 6), cz, 7), 220);
    this.chunks(app, x, y, z, h, thin || shed ? 22 : 14, p.v);
    this.F.push({ x: thin || shed ? cx : x, y: thin || shed ? 1.5 : y, z: thin || shed ? cz : z, t: 0 });
    if (this.F.length > 4) this.F.shift();
    if (thin || shed) {
      this.fall(app, q, cx, cz, h, thin);
      return thin ? 'tower' : 'shed';
    }
    this.hole(app, x, y, z, h);
    return 'house';
  },
  /* куски стены разлетаются */
  chunks(app, x, y, z, h, n, v) {
    if (!this.g) {
      this.g = new THREE.BoxGeometry(1, 1, 1);
      this.m = ['#9a958c', '#6f6a64', '#b9b2a5'].map((c) => new THREE.MeshLambertMaterial({ color: c }));
    }
    const R = () => Math.random() * 2 - 1;
    for (let i = 0; i < n; i++) {
      const m = new THREE.Mesh(this.g, this.m[i % 3]);
      m.scale.set(0.6 + Math.random() * 2.2, 0.5 + Math.random() * 1.4, 0.6 + Math.random() * 1.8);
      m.position.set(x + R() * 3, y + R() * 3, z + R() * 3);
      app.world.scene.add(m);
      this.L.push({
        m,
        v: [Math.sin(h) * v * 0.18 + R() * 13, 3 + Math.random() * 13, -Math.cos(h) * v * 0.18 + R() * 13],
        w: [R() * 5, R() * 5, R() * 5],
        t: 0
      });
    }
    while (this.L.length > 60) {
      const j = this.L.shift();
      if (j.m.parent) j.m.parent.remove(j.m);
    }
  },
  /* чёрная дыра в стене */
  hole(app, x, y, z, h) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), new THREE.MeshBasicMaterial({ color: '#17130f' }));
    m.position.set(x, y, z);
    m.scale.set(8, 5.5, 8);
    m.rotation.y = -h;
    app.world.scene.add(m);
    this.L.push({ m, hold: 1, t: 0 });
  },
  /* вышка кренится от удара и ложится */
  fall(app, q, cx, cz, h, thin) {
    const S = [],
      r = Math.max(q[1] - q[0], q[3] - q[2]) / 2 + 1.5;
    app.world.scene.traverse((o) => {
      if (!o.isInstancedMesh || !o.instanceMatrix || o.count < 1) return;
      const k = Speed.key(o);
      if (['people', 'beasts', 'cars', 'trees', 'ground', 'planes'].includes(k)) return;
      const A = o.instanceMatrix.array;
      for (let i = 0, n = Math.min(o.count, o.instanceMatrix.count); i < n; i++) {
        const j = i * 16;
        if (Math.abs(A[j + 12] - cx) > r || Math.abs(A[j + 14] - cz) > r) continue;
        const M = new THREE.Matrix4().fromArray(A, j);
        S.push({ o, i, M, shade: o.renderOrder === 38 || k === 'shade' });
      }
    });
    q[4] = 0;
    this.T = { S, cx, cz, h, t: 0, thin, top: 0 };
    app.sound.burst(160, 40, 2.6, 1.2, 0.3);
  },
  step(app, dt) {
    const fx = app.wreck.fx,
      T = this.T;
    if (T) {
      T.t += dt;
      const k = Math.min(1, (T.t / (T.thin ? 2.6 : 1.4)) ** 2),
        a = T.thin ? k * 1.5 : 0,
        ax = new THREE.Vector3(-Math.cos(T.h), 0, -Math.sin(T.h)),
        Q = new THREE.Matrix4().makeRotationAxis(ax, a),
        t0 = new THREE.Matrix4().makeTranslation(-T.cx, 0, -T.cz),
        t1 = new THREE.Matrix4().makeTranslation(T.cx, T.thin ? 0 : -k * 12, T.cz),
        W = t1.multiply(Q).multiply(t0),
        X = new THREE.Matrix4(),
        U = new Set();
      for (const s of T.S) {
        if (s.shade) X.makeScale(0, 0, 0);
        else X.multiplyMatrices(W, s.M);
        X.toArray(s.o.instanceMatrix.array, s.i * 16);
        U.add(s.o);
      }
      for (const o of U) o.instanceMatrix.needsUpdate = true;
      if (Math.random() < dt * 30) fx.add(1, T.cx + (Math.random() - 0.5) * 14, 1 + Math.random() * 5, T.cz + (Math.random() - 0.5) * 14, 0, 2, 0, 3, 13, 2.4);
      if (k >= 1) {
        fx.boom(T.cx + Math.sin(T.h) * 9, 2, T.cz - Math.cos(T.h) * 9, 6);
        app.sound.boom(0.7);
        this.T = null;
      }
    }
    for (const j of this.L) {
      j.t += dt;
      if (j.hold) continue;
      const g = j.m.position;
      j.v[1] -= 17 * dt;
      g.x += j.v[0] * dt;
      g.y += j.v[1] * dt;
      g.z += j.v[2] * dt;
      const f = Math.max(0, Alps.at(g.x, g.z)) + 0.4;
      if (g.y < f) {
        g.y = f;
        j.v = [j.v[0] * 0.5, Math.abs(j.v[1]) > 3 ? -j.v[1] * 0.25 : 0, j.v[2] * 0.5];
        j.w = j.w.map((q) => q * 0.4);
      }
      j.m.rotation.x += j.w[0] * dt;
      j.m.rotation.z += j.w[2] * dt;
    }
    /* огонь и дым на месте удара, пожарные справятся за минуту */
    for (const f of this.F) {
      f.t += dt;
      if (Math.random() < dt * (f.t < 25 ? 11 : 5))
        fx.add(f.t < 30 && Math.random() < 0.4 ? 0 : 1, f.x + (Math.random() - 0.5) * 7, f.y + Math.random() * 3, f.z + (Math.random() - 0.5) * 7, 1.5, 7, 0, 3, 15, 3.4);
    }
    this.F = this.F.filter((f) => f.t < 60);
  },
  clear() {
    for (const j of this.L) if (j.m.parent) j.m.parent.remove(j.m);
    this.L = [];
    this.F = [];
    this.T = null;
  },
  /* карточка после аварии: что случилось и что сделать по-другому */
  card(app) {
    const W = {
        tower: ['Задели вышку', 'Над городом держи высоту больше 300 метров'],
        shed: ['Врезались в постройку', 'Не снижайся, пока впереди нет полосы'],
        house: ['Врезались в дом', 'Над городом держи высоту больше 300 метров'],
        hill: ['Врезались в склон', 'Слушай предупреждение «Земля! Вверх!»'],
        ground: ['Ударились о землю', 'У земли снижайся не быстрее 3 м/с'],
        hard: ['Слишком жёсткая посадка', 'На 15 метрах плавно подними нос'],
        tree: ['Зацепили деревья', 'Проверь высоту на схеме захода']
      }[this.why] || ['Самолёт разбит', 'Попробуй ещё раз'],
      L = app.leg;
    this.why = '';
    app.purse.d.st.crash = (app.purse.d.st.crash || 0) + 1;
    L.card(
      `<h2>${W[0]}</h2><p class="word">Все успели спастись. ${W[1]}</p><div class="row"><button data-do="leg:done">В меню</button><button class="go" data-do="leg:${L.q ? 'again' : 'fresh'}">Ещё раз</button></div>`
    );
  }
};
