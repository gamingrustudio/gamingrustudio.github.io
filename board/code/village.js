/* Board 121.5 — village.js: Village — деревенская жизнь: пастух с собакой у стада, всадник, ослик на поводу,
   трактор с прицепом, комбайн в поле. На лошади и на ослике можно прокатиться самому */
'use strict';

/* верхом: в гараже их нет, стоят в деревнях */
Object.assign(RIDES, {
  horse: ['Лошадь', 11.5, 5, 2.3, 0.8],
  donk: ['Ослик', 5.5, 3, 1.7, 0.7]
});
for (const k of ['horse', 'donk']) Object.defineProperty(GARAGE, k, { value: [RIDES[k][0], '', 0, 0, '', '#ffffff'], enumerable: false });

const Village = {
  /* высота седла и где сидит человек: вдоль спины */
  seat: { horse: [1.42, -0.05], donk: [1.02, -0.1] },
  /* люди при животных: одинаковых собираем вместе */
  folk(Z, k) {
    const F = Z.folks || (Z.folks = {});
    return F[k] || (F[k] = Z.man(k, 24));
  },
  man(Z, k, x, y, z, sx, cz) {
    const m = this.folk(Z, k);
    if (m.count >= 24) return;
    const s = Family.K[k] ? Family.K[k][2] : 1;
    Kit.set(m, m.count++, x, y, z, Math.atan2(sx, cz), s);
  },
  begin(Z) {
    for (const k in Z.folks) Z.folks[k].count = 0;
  },
  end(Z) {
    for (const k in Z.folks) {
      const m = Z.folks[k];
      m.visible = m.count > 0;
      if (m.visible) m.instanceMatrix.needsUpdate = true;
    }
  },
  /* собака обегает стадо по кругу, то быстрее, то медленнее. Пастух стоит с краю */
  guard(Z, x, z, R, id) {
    Z.add(x, z, R + 14, (T) => {
      const at = (t) => {
          const a = t * 0.16 + Math.sin(t * 0.21 + id) * 0.9 + id,
            r = R + 5 + Math.sin(t * 0.37 + id) * 2.5;
          return [x + Math.cos(a) * r, z + Math.sin(a) * r];
        },
        A = at(T),
        B = at(T + 0.15),
        dx = B[0] - A[0],
        dz = B[1] - A[1],
        l = Math.hypot(dx, dz);
      if (l > 0.05) Z.go(id % 2 ? 'husky' : 'shiba', A[0], A[1], dx / l, dz / l, 1, T, id);
      else Z.rest(id % 2 ? 'husky' : 'shiba', A[0], A[1], dx / (l || 1), dz / (l || 1), T, id, 0);
      const a = id * 1.7;
      this.man(Z, 'herd', x + Math.cos(a) * (R + 9), 0, z + Math.sin(a) * (R + 9), -Math.cos(a), -Math.sin(a));
    });
  },
  /* всадник шагом едет по улице */
  rider(Z, x, z, k, who, v, id) {
    Z.add(x, z, 150, (T) => {
      const q = Z.track(x, z, 250, 5.6, T * v + id * 97),
        [h, b] = this.seat[k];
      Z.go(k === 'horse' ? ['horser', 'horse', 'horseb'][id % 3] : 'donk', q[0], q[1], q[2], q[3], 1, T, id);
      this.man(Z, who, q[0] + q[2] * b, h + Math.sin(T * 6) * 0.025, q[1] + q[3] * b, q[2], q[3]);
    });
  },
  /* ведут на поводу: человек впереди, ослик или лошадь за ним */
  lead(Z, x, z, k, who, id) {
    Z.add(x, z, 150, (T) => {
      const s = T * 0.95 + id * 61,
        A = Z.track(x, z, 210, 7.4, s + 1.7),
        B = Z.track(x, z, 210, 7.4, s);
      Z.go(k, B[0], B[1], B[2], B[3], 1, T, id);
      this.man(Z, who, A[0] + A[3] * 0.45, 0, A[1] - A[2] * 0.45, A[2], A[3]);
    });
  },
  /* трактор с прицепом сена едет по деревне */
  haul(Z, x, z, v) {
    Z.add(x, z, 170, (T) => {
      const s = T * 3.1 + v * 200,
        A = Z.track(x, z, 290, 2.7, s + 4.4),
        B = Z.track(x, z, 290, 2.7, s);
      Z.put('trac', '', A[0], Math.sin(T * 9) * 0.015, A[1], A[2], A[3]);
      Z.put('trail', '', B[0], 0, B[1], B[2], B[3]);
    });
  },
  /* комбайн ходит по полю туда и обратно */
  reap(Z, x, z, v) {
    Z.add(x, z, 70, (T) => {
      const q = Z.track(x, z, 80, 9, T * 1.9 + v * 60);
      Z.put('comb', '', q[0], Math.sin(T * 11) * 0.015, q[1], q[2], q[3]);
    });
  },
  /* лошадь и ослик, на которых можно сесть. Стоят у края улицы */
  stable() {
    const A = app,
      w = A.walk,
      P = A.world.port;
    if (P.stable || A.hold) return;
    P.stable = 1;
    const at = { x: w.x, z: w.z, h: w.h, yaw: w.yaw },
      L = VILLAGES.map(([x, z]) => [x + 9, z + 26]);
    if (Home.here) L.push([Home.X + 14, Home.Z + 30]);
    L.forEach(([x, z], i) => {
      for (const [n, k] of ['horse', 'donk'].entries()) {
        Object.assign(w, { x: x + n * 4, z: z + n * 3, h: 0, yaw: i });
        const q = Roam.spawn(k, 1);
        if (q) q.mine = 0;
      }
    });
    Object.assign(w, at);
  },
  mesh(k) {
    const m = new THREE.InstancedMesh(Beasts.geo(k === 'horse' ? 'horser' : 'donk'), Beasts.mat(k === 'horse' ? 'horser' : 'donk', 'idle'), 1);
    m.whole = true;
    m.frustumCulled = false;
    m.renderOrder = 11;
    return m;
  },
  /* зверь смотрит носом вперёд, а машины в игре — кормой, поэтому разворот */
  pose(q) {
    const go = Math.abs(q.v || 0) > 0.15,
      k = q.k === 'horse' ? 'horser' : 'donk',
      m = Beasts.mat(k, go ? 'walk' : 'idle');
    if (q.own.material !== m) q.own.material = m;
  }
};
Crew.K.herd = ['opa2', 'idle'];
Crew.K.jock = ['p9', 'sit'];
Crew.K.jock2 = ['kid3', 'sit'];
Crew.K.lead = ['p2', 'walk'];
Crew.K.lead2 = ['oma3', 'stroll'];
