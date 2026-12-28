/* Board 121.5 — sky.js: Others — другие самолёты вокруг и разговоры в эфире. Один заходит на полосу, пока мы ждём,
   встречные проходят стороной на высоте. На навигационном экране они видны ромбами */
'use strict';

const CHAT = [
  ['Борт 402, ветер тихий, взлёт разрешаю', 'Диспетчер'],
  ['Борт 117, занимайте 900 метров', 'Диспетчер'],
  ['402, взлёт разрешён, поехали', 'Борт 402'],
  ['Борт 88, после посадки налево, стоянка семь', 'Земля'],
  ['Борт 530, добрый день! Вижу вас на радаре', 'Диспетчер'],
  ['530, добрый день. Над горами немного болтает', 'Борт 530'],
  ['Борт 64, второй круг, набирайте 420 метров', 'Диспетчер'],
  ['64, ушли на второй круг', 'Борт 64'],
  ['Борт 233, запуск разрешаю', 'Земля'],
  ['233, запускаем. Хорошей смены вам', 'Борт 233']
];

class Others {
  constructor(app) {
    this.app = app;
    this.L = [];
    this.n = Math.floor(Math.random() * 10);
    this.talk = 50;
    this.next = 40;
  }
  /* один самолёт: сетка общая, краска своя */
  make(i) {
    const J = this.J || (this.J = Jet.make(FLEET.liner)),
      g = new THREE.Group(),
      add = (q, m) => {
        const w = new THREE.Mesh(q, m);
        w.renderOrder = 12;
        g.add(w);
        return w;
      };
    add(J.body, Jet.mat('liner'));
    add(J.tail, Jet.gloss(new THREE.MeshPhongMaterial({ color: ['#b3352d', '#1f7a5a', '#5a3f86'][i % 3] }), 'jettail'));
    g.legs = add(J.legs, Kit.mat());
    g.flare = Jet.flares(J.nav, [0, 5.4, 17.5]);
    g.add(g.flare);
    g.shift = Math.random() * 3;
    g.rotation.order = 'YXZ';
    /* белый след за двигателями на большой высоте */
    const t = new THREE.PlaneGeometry(5, 900, 1, 1);
    t.rotateX(-Math.PI / 2);
    t.translate(0, 2, 470);
    g.trail = new THREE.Mesh(
      t,
      new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide })
    );
    g.trail.renderOrder = 31;
    g.add(g.trail);
    return g;
  }
  add(q) {
    q.g = (this.free || (this.free = [])).pop() || this.make(this.n++);
    this.app.world.scene.add(q.g);
    q.heard = 0;
    this.L.push(q);
    return q;
  }
  drop(q) {
    if (q.g.parent) q.g.parent.remove(q.g);
    this.free.push(q.g);
    this.L = this.L.filter((w) => w !== q);
  }
  clear() {
    for (const q of this.L.slice()) this.drop(q);
    this.talk = 50;
    this.next = 40;
  }
  /* заходит на главную полосу прямо перед нами */
  lander() {
    return this.add({ k: 'land', t: 0, x: 0, y: 0, z: 1700, head: 0 });
  }
  /* полоса ещё занята садящимся */
  get busy() {
    return this.L.some((q) => q.k === 'land' && !q.x0 && q.z > -760);
  }
  step(dt, p) {
    const A = this.app,
      F = A.leg;
    for (const q of this.L.slice()) {
      q.t += dt;
      if (q.k === 'land') {
        if (q.z > -330) {
          q.z -= 70 * dt;
          q.y = Math.max(0, (q.z + 300) * 0.0524);
          q.v = 70;
          q.pitch = q.y > 9 ? 0.03 : 0.07;
        } else {
          if (!q.down) {
            q.down = 1;
            if (Math.hypot(p.x - q.x, p.z - q.z) < 900) A.sound.touch(1.4);
          }
          q.v = Math.max(9, q.v - 2.6 * dt);
          q.y = 0;
          q.pitch = Math.max(0, q.pitch - dt * 0.03);
          if (q.z < -1440) {
            q.head = Math.min(90, q.head + dt * 16);
            q.x += Math.sin(q.head * RAD) * q.v * dt;
          }
          q.z -= Math.cos(q.head * RAD) * q.v * dt;
          if (q.x > (q.x0 ? q.x0 + 78 : 125)) this.drop(q);
        }
      } else if (q.k === 'up') {
        /* взлёт со второй полосы: разбег, нос вверх, шасси убираются */
        q.v = Math.min(92, q.v + dt * (q.t < 3 ? 1.2 : 2.5));
        q.z -= q.v * dt;
        const fly = q.v > 72;
        q.pitch = clamp((q.pitch || 0) + (fly ? dt * 0.05 : 0), 0, 0.2);
        q.up = clamp((q.up || 0) + (fly ? dt * 2.2 : 0), 0, 9);
        q.y += q.up * dt;
        if (q.t > 75) this.drop(q);
      } else {
        const h = q.head * RAD;
        q.x += Math.sin(h) * q.v * dt;
        q.z -= Math.cos(h) * q.v * dt;
        if (q.t > 45 || Math.hypot(q.x - p.x, q.z - p.z) > 9500) this.drop(q);
      }
      /* пролетает рядом: гул летит с одной стороны на другую */
      if (!q.heard && q.v > 40 && Math.hypot(q.x - p.x, q.y - p.y, q.z - p.z) < 620) {
        q.heard = 1;
        A.sound.pass(0, 5.5, 760, 0.9);
        A.sound.pass(0.2, 6, 230, 1.5);
      }
      q.g.position.set(q.x, q.y, q.z);
      q.g.rotation.set(q.pitch || 0.02, -q.head * RAD, 0);
      Jet.blink(q.g.flare, q.t + q.g.shift, true);
      q.g.legs.visible = q.k === 'land' || (q.k === 'up' && q.y < 45);
      q.g.trail.visible = q.k === 'pass' && q.y > 1500;
    }
    /* аэродром живёт: на второй полосе по очереди взлетают и садятся другие */
    if (A.state === 'fly' && p.y < 700 && Math.hypot(p.x, p.z + 1400) < 5200) {
      this.beat = (this.beat === undefined ? 6 : this.beat) - dt;
      if (this.beat < 0 && !this.L.some((q) => q.k === 'up' || q.x0)) {
        this.beat = 38 + Math.random() * 40;
        if ((this.turn = !this.turn)) this.add({ k: 'up', t: 0, x: -240, y: 0, z: -290, head: 0, v: 0 });
        else this.add({ k: 'land', t: 0, x: -240, x0: -240, y: 0, z: 2400, head: 0, v: 70 });
      }
    }
    if (!F.on || A.state !== 'fly') return;
    /* встречный: всегда в стороне и на другой высоте */
    if (!p.gnd && p.y > 700 && F.k === 'route') {
      this.next -= dt;
      if (this.next < 0 && !this.L.some((q) => q.k === 'pass')) {
        this.next = 70 + Math.random() * 60;
        const h = p.head * RAD,
          s = Math.random() < 0.5 ? -1 : 1,
          d = 5200,
          side = s * (700 + Math.random() * 500),
          up = Math.random() < 0.5 ? 150 : -150,
          x = p.x + Math.sin(h) * d + Math.cos(h) * side,
          z = p.z - Math.cos(h) * d + Math.sin(h) * side,
          y = p.y + up;
        if (Math.abs(x) < 9000 && y > Alps.at(clamp(x, -6500, 6500), z) + 300) {
          this.add({ k: 'pass', t: 0, x, y, z, v: 170, head: p.head + 180 + s * 3 });
          F.talk(`Борт ${F.n}, встречный ${s > 0 ? 'справа' : 'слева'}, ${up > 0 ? 'выше' : 'ниже'} на 150 метров`, 3.6, 0, 0, 'Внимание, встречный самолёт');
        }
      }
    }
    /* чужие разговоры, когда своих нет */
    if (A.radio.hold <= 0 && !F.fix && ['cold', 'taxi', 'climb', 'route', 'in'].includes(F.k) && !(F.q && F.q.lesson !== undefined && F.q.lesson !== null)) {
      this.talk -= dt;
      if (this.talk < 0) {
        this.talk = 55 + Math.random() * 50;
        const q = CHAT[(this.said = ((this.said === undefined ? this.n : this.said) + 1) % CHAT.length)];
        A.radio.say(q[0], 3.4, 0, q[1]);
      }
    }
  }
}
