/* Board 121.5 — push.js: Push — буксир. Ждёт у стоянки, подъезжает к носовой стойке, толкает самолёт назад, отцепляется и уезжает */
'use strict';

class Push {
  constructor(app) {
    this.app = app;
    this.k = '';
    this.t = 0;
    this.q = [0, 0, 0];
  }
  make() {
    const g = (this.g = new THREE.Group()),
      body = new THREE.Mesh(Ramp.tug(), Kit.mat()),
      shade = Paint.cast({ geometry: body.geometry }, true),
      bar = (this.bar = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 3.6), new THREE.MeshLambertMaterial({ color: 0xd9dcdf }))),
      /* оранжевый маячок на крыше мигает */
      lamp = (this.lamp = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffa21a })));
    body.castShadow = body.receiveShadow = true;
    bar.position.set(0, 0.5, -4.3);
    lamp.position.set(0, 2.4, -0.7);
    g.add(body, shade, bar, lamp);
    for (const m of [body, shade, bar, lamp]) {
      m.whole = true;
      m.frustumCulled = false;
    }
    g.visible = false;
  }
  /* носовая стойка и место буксира перед ней. fx, fz — куда смотрит самолёт */
  dock(p) {
    const h = p.head * RAD,
      fx = Math.sin(h),
      fz = -Math.cos(h),
      n = (p.k.D ? 12.5 : 14.2) * (p.k.L || 1);
    return { fx, fz, x: p.x + fx * (n + 6), z: p.z + fz * (n + 6) };
  }
  /* плавная дуга между двумя точками через третью */
  arc(a, b, c, u) {
    const v = 1 - u,
      f = (i) => v * v * a[i] + 2 * v * u * b[i] + u * u * c[i],
      d = (i) => 2 * v * (b[i] - a[i]) + 2 * u * (c[i] - b[i]);
    return [f(0), f(1), Math.atan2(-d(0), -d(1))];
  }
  start(k) {
    this.k = k;
    this.t = 0;
  }
  stop() {
    this.k = '';
    if (this.g && this.g.parent) this.g.parent.remove(this.g);
  }
  /* true, когда буксир доехал и можно толкать */
  step(dt, p) {
    if (!this.k) return false;
    if (!this.g) this.make();
    const S = this.app.world.scene,
      g = this.g;
    if (g.parent !== S) S.add(g);
    g.visible = true;
    this.t += dt;
    this.lamp.visible = Math.sin(this.app.view.t * 9) > -0.2;
    const D = this.dock(p),
      /* ждёт слева от носа, чтобы не мешать трапу */
      wait = [D.x + D.fx * 7 + D.fz * 24, D.z + D.fz * 7 - D.fx * 24],
      turn = [D.x + D.fx * 8, D.z + D.fz * 8];
    let q = this.q,
      ok = false;
    if (this.k === 'wait') q = [wait[0], wait[1], Math.atan2(-(turn[0] - wait[0]), -(turn[1] - wait[1]))];
    else if (this.k === 'come') {
      const u = Math.min(1, this.t / 5.5),
        e = u * u * (3 - 2 * u);
      q = this.arc(wait, turn, [D.x, D.z], e);
      ok = u >= 1;
    } else if (this.k === 'push') {
      q = [D.x, D.z, Math.atan2(D.fx, D.fz)];
      this.from = [D.x, D.z, D.fx, D.fz];
      ok = true;
    } else if (this.k === 'go' && this.from) {
      /* сначала сдаёт назад, потом разворачивается и уезжает к зданию */
      const [x, z, fx, fz] = this.from,
        u = this.t;
      if (u < 2.5) {
        const s = (u / 2.5) ** 2 * 5;
        q = [x + fx * s, z + fz * s, Math.atan2(fx, fz)];
      } else {
        const a = [x + fx * 5, z + fz * 5],
          e = Math.min(1, (u - 2.5) / 9);
        q = this.arc(a, [x + fx * 2 + fz * 16, z + fz * 2 - fx * 16], [x + fx * 26 + fz * 34, z + fz * 26 - fx * 34], e * e * (3 - 2 * e) * 0.98 + 0.01);
        /* разворот на месте не заметен: доворачиваем плавно */
        const w = Math.min(1, (u - 2.5) / 2.2),
          r0 = Math.atan2(fx, fz),
          d = ((q[2] - r0 + 9.4248) % 6.2832) - 3.1416;
        q[2] = r0 + d * w;
        if (e >= 1) return this.stop();
      }
    }
    this.q = q;
    g.position.set(q[0], 0, q[1]);
    g.rotation.y = q[2];
    this.bar.visible = this.k !== 'go' || this.t < 0.1;
    return ok;
  }
}
