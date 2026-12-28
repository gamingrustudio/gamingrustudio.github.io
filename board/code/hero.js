/* Board 121.5 — hero.js: Hero — тело самого игрока. Камера стоит там, где голова: видно руки, грудь и ноги.
   Руки сами тянутся к ручке, тяге, тумблерам и ко всему, что берёт герой */
'use strict';

class Hero {
  constructor() {
    this.man = new Person('me');
    this.man.traverse((o) => {
      o.renderOrder = 1;
    });
    const V = () => new THREE.Vector3();
    this.eye = V();
    this.fw = V();
    this.up = V();
    this.rt = V();
    this.n = V();
    this.hand = [0, 1].map(() => ({ at: V(), dir: V(), palm: V(), fist: 0.4, idx: 0.4, w: 0, on: false }));
    this.goal = [0, 1].map(() => ({
      at: V(),
      dir: V(),
      palm: V(),
      fist: 0.4,
      idx: undefined,
      on: false,
      fast: 9
    }));
    this.e = new THREE.Euler(0, 0, 0, 'YXZ');
    this.q = new THREE.Quaternion();
    this.t = 0;
    this.yaw = 0;
    this.queue = null;
    this.go = 0;
    this.last = V();
  }
  into(scene) {
    if (this.man.parent !== scene) {
      scene.add(this.man);
      this.fresh();
    }
    this.man.visible = true;
  }
  fresh() {
    for (const h of this.hand) h.on = false;
    this.queue = null;
  }
  hide() {
    this.man.visible = false;
  }
  /* i: 0 правая, 1 левая. Точка в мире кабины, куда смотрят пальцы и ладонь */
  hold(i, x, y, z, d, p, fist, idx, fast) {
    const g = this.goal[i];
    g.at.set(x, y, z);
    g.dir.set(d[0], d[1], d[2]);
    g.palm.set(p[0], p[1], p[2]);
    g.fist = fist;
    g.idx = idx;
    g.on = true;
    g.fast = fast || 9;
  }
  /* взяться за предмет: точка и оси считаются от самого предмета */
  grip(i, obj, x, y, z, d, p, fist, fast) {
    const v = this.n;
    obj.updateWorldMatrix(true, false);
    v.set(x, y, z).applyMatrix4(obj.matrixWorld);
    this.hold(i, v.x, v.y, v.z, d, p, fist, undefined, fast);
  }
  free(i) {
    this.goal[i].on = false;
  }
  /* pose: x, y, z глаз; yaw тела; sit 0..1; lean наклон вперёд; step — идёт ли */
  body(dt, x, y, z, yaw, sit, lean, step) {
    const m = this.man,
      b = m.b;
    this.t += dt;
    this.yaw = yaw;
    m.rotation.y = yaw + Math.PI;
    const moved = step ? 1 : 0;
    this.go += (moved - this.go) * Math.min(1, dt * 8);
    m.walk(this.go > 0.05, this.t, 0.62 * this.go);
    b.Belly.rotation.x = lean;
    b.Chest.rotation.x = lean * 0.3;
    const f = this.fw.set(-Math.sin(yaw), 0, -Math.cos(yaw)),
      back = 0.1 + lean * 0.05;
    /* шея под глазами; если глаза ниже роста — колени сгибаются */
    const len = m.neck - m.hip,
      hy = y - 0.2 - len * Math.cos(lean),
      hx = x - f.x * (back + len * Math.sin(lean)),
      hz = z - f.z * (back + len * Math.sin(lean));
    const drop = clamp(m.hip - hy, -0.02, 0.6);
    m.position.set(hx, 0, hz);
    m.inner.position.y = -drop;
    if (sit > 0.01 || this.go < 0.05) {
      const a = Math.acos(clamp((0.94 - Math.max(0, drop)) / 0.94, 0.35, 1));
      m.legs.forEach((l, i) => {
        l.rotation.set(mix(-a, this.flat ? -1.6 : -1.42, sit), (i ? 0.12 : -0.12) * sit, 0);
        m.knees[i].rotation.x = mix(a * 2, this.flat ? 1.5 : 1.25, sit);
      });
    }
  }
  /* плавно ведём руки к целям */
  arms(dt) {
    const m = this.man;
    m.updateWorldMatrix(true, true);
    for (let i = 0; i < 2; i++) {
      const g = this.goal[i],
        h = this.hand[i];
      if (!g.on) {
        h.on = false;
        h.w = 0;
        m.fist(i, 0.45);
        continue;
      }
      const k = h.on ? 1 - Math.exp(-dt * g.fast) : 1;
      h.on = true;
      h.at.lerp(g.at, k);
      h.dir.lerp(g.dir, k);
      h.palm.lerp(g.palm, k);
      h.fist += (g.fist - h.fist) * k;
      h.idx += ((g.idx === undefined ? g.fist : g.idx) - h.idx) * k;
      m.reach(i, h.at, h.dir, h.palm);
      m.fist(i, h.fist, h.idx);
    }
  }
  /* палец к кнопке: mesh смотрит на игрока своей лицевой стороной */
  poke(mesh, grab) {
    const p = new THREE.Vector3(),
      n = new THREE.Vector3(0, 0, 1),
      q = new THREE.Quaternion();
    mesh.updateWorldMatrix(true, false);
    mesh.getWorldPosition(p);
    mesh.getWorldQuaternion(q);
    n.applyQuaternion(q);
    const u = new THREE.Vector3(0, 1, 0).applyQuaternion(q),
      d = u
        .multiplyScalar(grab ? 0.25 : 0.85)
        .addScaledVector(n, -0.75)
        .normalize();
    this.queue = { p, n, d, t: 0, grab };
  }
  /* полёт: левая на ручке, правая на тяге, а если нажали кнопку — тянется к ней */
  fly(dt, view, pit, desk, sit) {
    this.flat = 0;
    const E = (v) => {
        v = clamp(v, 0, 1);
        return v * v * (3 - 2 * v);
      },
      k = E(sit),
      c = view.cam.position,
      y = sit < 1 ? c.y : mix(1.3, c.y, 0.8);
    this.into(pit.scene);
    const out = view.to || this.queue ? 0.8 : 0;
    const X = mix(-0.5, c.x, sit < 1 ? 1 : 0.8),
      Z = mix(-0.14, c.z, sit < 1 ? 1 : 0.8);
    this.body(dt, X, y, Z, 0, E((sit - 0.62) / 0.38), 0.12 + 0.05 * k, sit > 0.02 && sit < 0.62);
    if (sit > 0.8)
      this.grip(1, pit.sticks[0], -0.035, 0.205, 0.095, [0.25, 0.25, -1], [1, -0.1, 0.2], 0.85, 16);
    else if (sit > 0.5) this.hold(1, -0.45, 1.0, -0.62, [-0.4, 0, -1], [0, -1, 0], 0.35);
    else this.free(1);
    const Q = this.queue;
    if (Q) {
      Q.t += dt;
      const near = this.hand[0].on
        ? this.hand[0].at.distanceTo(this.n.copy(Q.p).addScaledVector(Q.d, -0.165))
        : 1;
      if (near < 0.05 && !Q.in) Q.in = Q.t;
      const push = Q.in ? Math.sin(clamp((Q.t - Q.in) / 0.16, 0, 1) * Math.PI) * 0.03 : 0,
        w = 0.165 - push - (Q.grab ? 0.06 : 0),
        d = Q.d;
      this.hold(
        0,
        Q.p.x - d.x * w + 0.01,
        Q.p.y - d.y * w,
        Q.p.z - d.z * w,
        [d.x - 0.06, d.y, d.z],
        [-Q.n.x, -Q.n.y - 0.3, -Q.n.z],
        Q.grab ? 0.75 : 0.85,
        Q.grab ? 0.75 : 0.04,
        26
      );
      if ((Q.in && Q.t - Q.in > 0.24) || Q.t > 0.8) this.queue = null;
    } else if (sit <= 0.6) this.free(0);
    else if (view.to === 'up' || view.to === 'side') {
      const g = view.to === 'up' ? desk.up : desk.side;
      g.updateWorldMatrix(true, false);
      const v = this.n.set(view.to === 'up' ? 0.2 : 0.12, -0.31, 0.2).applyMatrix4(g.matrixWorld);
      this.hold(0, v.x, v.y, v.z, [-0.1, 0.35, -1], [0, -1, 0.1], 0.6, 0.15, 10);
    } else this.grip(0, pit.th, 0.0, 0.215, 0.11, [0, -0.25, -1], [0, -1, -0.1], 0.6, 14);
    this.arms(dt);
  }
}
