/* Board 121.5 — view.js: Stage и View — экран, камера и два прохода: сначала мир, потом кабина.
   Поэтому приборы в полуметре и горы в десяти километрах не мешают друг другу */
'use strict';

/* игра всегда лежит боком. Телефон держат прямо — поворачиваем сами */
const Stage = {
  fit() {
    const W = innerWidth,
      H = innerHeight,
      e = document.getElementById('stage');
    this.turn = H > W;
    this.w = this.turn ? H : W;
    this.h = this.turn ? W : H;
    e.style.width = this.w + 'px';
    e.style.height = this.h + 'px';
    e.style.transform = this.turn ? `translateX(${W}px) rotate(90deg)` : '';
    e.style.setProperty('--fit', Math.min(1.35, this.w / 720, this.h / 366).toFixed(3));
  },
  at(e) {
    return this.turn ? [e.clientY, innerWidth - e.clientX] : [e.clientX, e.clientY];
  }
};

class View {
  /* smooth — гладкие края. В режиме «Быстро» их нет: слабой видеокарте так легче */
  constructor(canvas, smooth = true) {
    this.r = new THREE.WebGLRenderer({ canvas, antialias: smooth, powerPreference: 'high-performance' });
    this.r.autoClear = false;
    Film.on(this.r);
    this.q = Math.min(1.5, window.devicePixelRatio || 1);
    this.out = new THREE.PerspectiveCamera(62, 2, 1.5, 34000);
    this.cam = new THREE.PerspectiveCamera(62, 2, 0.04, 12);
    this.seat = 0;
    this.head = [0, 0, 0];
    this.ext = false;
    this.o2 = { a: 0.5, e: 0.22, d: 70, A: 0.5, E: 0.22, D: 70 };
    this.gaze = { up: 0, side: 0 };
    this.to = '';
    this.q1 = new THREE.Quaternion();
    this.o1 = new THREE.Object3D();
    this.pose = [0, 0, 0, 0, 0, 0];
    this.flash = this.shade = 0;
    this.e = new THREE.Euler(0, 0, 0, 'YXZ');
    this.pq = new THREE.Quaternion();
    this.v = new THREE.Vector3();
    this.t = 0;
    this.slow = this.n = this.hard = 0;
    this.size();
  }
  size() {
    Stage.fit();
    this.r.setPixelRatio(this.q);
    this.r.setSize(Stage.w, Stage.h, false);
    Glow.dots().uniforms.uH.value = this.r.domElement.height;
    for (const c of [this.out, this.cam]) {
      c.aspect = Stage.w / Stage.h;
      c.updateProjectionMatrix();
    }
  }
  /* телефону тяжело — чуть снижаем чёткость, игра остаётся плавной */
  gfx(k) {
    this.set = k;
    const d = window.devicePixelRatio || 1;
    Kit.eco = k === 'low' ? 2 : k === 'high' || k === 'max' ? 0 : 0.3;
    this.q = k === 'max' ? Math.min(2.5, d * 1.35) : k === 'high' ? Math.min(2, d, this.dots(1.2)) : k === 'low' ? Math.min(0.85, d) : Math.min(1.5, d, this.dots(0.95));
    /* телефон начинает со средней чёткости. Потянет больше — игра поднимет сама, а не наоборот */
    if (k === 'high' && matchMedia('(pointer: coarse)').matches) {
      Kit.eco = 0.7;
      this.q = Math.min(this.q, this.dots(0.85));
    }
    this.top = this.was = 0;
    if (k !== 'low' && k !== 'max') {
      try {
        const w = JSON.parse(localStorage.getItem('gs.board.pace' + (k === 'high' ? '2' : '')));
        if (k === 'high' && w) {
          Kit.eco = clamp(w.e, 0, 1);
          this.q = Math.min(2, d, this.dots(clamp(w.m, 0.7, 1.2)));
        } else if (w && w.e > 0.3) {
          Kit.eco = Math.min(2, Math.max(0.3, w.e - 0.3));
          this.q = Math.min(this.q, Math.max(0.7, w.q));
        }
      } catch (e) {
        /* первый запуск */
      }
    }
    this.size();
  }
  /* чёткость, при которой на экране столько миллионов точек. На компьютере не ограничиваем */
  dots(n) {
    return matchMedia('(pointer: coarse)').matches ? Math.sqrt((n * 1e6) / (Stage.w * Stage.h)) : 9;
  }
  watch(dt) {
    /* «Красиво» тоже бережёт плавность, но ниже хорошей картинки не опускается */
    const high = this.set === 'high';
    if (this.set && this.set !== 'auto' && !high) return;
    const most = high ? 1 : 2,
      low = high ? Math.min(1.2, this.dots(0.7)) : 0.7;
    this.n++;
    if (dt > 0.0215) this.slow++;
    this.sum = (this.sum || 0) + Math.min(dt, 0.2);
    if (this.n < 60 && this.sum < 1.6) return;
    const mean = this.sum / this.n;
    this.sum = 0;
    /* слабый компьютер, меньше семнадцати кадров: сразу самая лёгкая картинка, а не по шагу в несколько секунд */
    this.weak = mean > 0.06 && !high && matchMedia('(pointer: fine)').matches ? (this.weak || 0) + 1 : 0;
    if (this.weak > 1 && (Kit.eco < most || this.q > low + 0.02 || (Shine.on && !Shine.off))) {
      this.n = this.slow = this.weak = 0;
      Kit.eco = most;
      this.q = Math.min(this.q, low);
      if (Shine.on && !Shine.off) Shine.plain();
      this.size();
      this.keep();
      return;
    }
    /* совсем медленно: не ждём, сразу большой шаг */ if (mean > 0.03 && Kit.eco < most * 0.65) {
      this.n = this.slow = 0;
      Kit.eco = Math.min(most * 0.75, Kit.eco + 0.7);
      if (this.q > Math.max(low, 1.1)) {
        this.q = Math.max(low, 1.1);
        this.size();
      }
      this.keep();
      return;
    }
    /* чёткость уже снижена, а всё равно меньше тридцати кадров: убираем самое дорогое, сияние */
    if (Shine.on && !Shine.off && mean > 0.034 && this.q <= low + 0.02 && Kit.eco >= most * 0.6) {
      if ((this.poor = (this.poor || 0) + 1) > 3) Shine.plain();
    } else this.poor = 0;
    /* цель «Красиво» — почти шестьдесят. Раньше сорок восемь кадров считались нормой, и чёткость не снижалась */
    const bad = this.slow > 36 || (high && mean > 0.0188);
    this.n = this.slow = 0;
    if (!bad) {
      this.hard = 0;
      /* долго идёт ровно — пробуем картинку чётче. Не потянул — возвращаем как было и больше не пробуем */
      const top = this.top || (high ? Math.min(2, window.devicePixelRatio || 1, this.dots(1.2)) : 0);
      this.good = mean < 0.0178 ? (this.good || 0) + 1 : 0;
      if (this.good > 7 && this.q < top - 0.05) {
        this.good = 0;
        this.was = this.q;
        this.q = Math.min(top, this.q + 0.12);
        this.size();
        this.keep();
      }
      return;
    }
    this.good = 0;
    if (this.was) {
      this.q = this.top = this.was;
      this.was = 0;
      this.size();
      this.keep();
      return;
    }
    /* сначала убираем мелочь вдали, это незаметно. Чёткость трогаем последней и не чаще раза в несколько секунд */
    if (Kit.eco < most * 0.7) Kit.eco = Math.min(most, Kit.eco + 0.3);
    else if (++this.hard > 1 && this.q > low) {
      this.hard = 0;
      this.q = Math.max(low, this.q - (high ? 0.1 : 0.2));
      this.size();
    } else if (Kit.eco < most) Kit.eco = Math.min(most, Kit.eco + 0.3);
    this.keep();
  }
  /* запомнить, что этому телефону по силам: в следующий раз начнём сразу с этого */
  keep() {
    if (this.set === 'high') {
      try {
        localStorage.setItem('gs.board.pace2', JSON.stringify({ e: Kit.eco, m: (this.q * this.q * Stage.w * Stage.h) / 1e6 }));
      } catch (e) {
        /* память закрыта */
      }
      return;
    }
    try {
      localStorage.setItem('gs.board.pace', JSON.stringify({ e: Kit.eco, q: this.q }));
    } catch (e) {
      /* память закрыта */
    }
  }
  /* seat: 0 — в проходе, 1 — в левом кресле */
  draw(dt, p, world, pit, cab) {
    this.t += dt;
    if (Carve.dirty) Carve.bake(this.r);
    const E = (v) => {
        v = clamp(v, 0, 1);
        return v * v * (3 - 2 * v);
      },
      k = E(this.seat),
      f = E(this.seat / 0.72),
      r = E((this.seat - 0.5) / 0.5),
      s = p.shake,
      /* тряска плавная, а не дёрганая: несколько волн разной частоты */
      T = this.t;
    let ji = 0;
    const j = () => {
      const i = ++ji * 1.7;
      return (Math.sin(T * 31 + i * 2.3) * 0.5 + Math.sin(T * 47 + i * 5.1) * 0.3 + Math.sin(T * 71 + i) * 0.2) * 0.62 * s;
    };
    const hop = -Math.sin(r * Math.PI) * 0.06;
    this.cam.position.set(
      mix(0, -0.5, r) + j() * 0.012,
      mix(1.5, 1.3, k) + hop + j() * 0.02 + Math.sin(this.t * 1.3) * 0.003,
      mix(1.35, -0.14, f)
    );
    this.cam.rotation.set(
      mix(-0.1, -0.165, k) + j() * 0.012,
      mix(0, 0.02, k) - Math.sin(r * Math.PI) * 0.12,
      mix(0.01, 0, k) + j() * 0.01,
      'YXZ'
    );
    /* взгляд на потолок или пульт: голова поворачивается и чуть приближается */
    let zoom = 0;
    if (!cab)
      for (const g of ['up', 'side']) {
        const w = (this.gaze[g] = clamp(this.gaze[g] + (this.to === g ? dt : -dt) * 4.5, 0, 1)),
          y = w * w * (3 - 2 * w),
          T = this.aim && this.aim[g];
        if (!w || !T) continue;
        const o = this.o1;
        T.updateWorldMatrix(true, false);
        const L = g === 'up' ? 0.6 : 0.58;
        o.position.set(-0.03, 0.055, L).applyMatrix4(T.matrixWorld);
        this.cam.position.lerp(o.position, y);
        T.getWorldQuaternion(this.q1);
        this.cam.quaternion.slerp(this.q1, y);
        zoom = Math.max(zoom, y);
      }
    {
      /* голова остаётся там, куда посмотрел игрок. Взялся за ручку — взгляд плавно возвращается вперёд */ const H = this.head;
      if (cab || this.ext || this.to) H[0] = H[1] = H[2] = 0;
      else if (H[0] || H[1]) {
        if (H[3] && (H[2] -= dt) <= 0) {
          const q = 1 - Math.min(1, dt * 3.2);
          H[0] = Math.abs(H[0]) < 0.004 ? 0 : H[0] * q;
          H[1] = Math.abs(H[1]) < 0.004 ? 0 : H[1] * q;
        }
        this.cam.rotation.y += H[0];
        this.cam.rotation.x += H[1];
        this.cam.position.x += Math.sin(-H[0]) * 0.1;
      }
    }
    /* посмотрел на потолок, тумбу или компьютер: взгляд сам приближается, по мелким кнопкам легче попасть */
    if (!cab && !this.ext) {
      const H = this.head,
        up = clamp((H[1] - 0.42) / 0.3, 0, 1) * clamp((1.1 - Math.abs(H[0])) / 0.3, 0, 1),
        dn = clamp((-0.42 - H[1]) / 0.2, 0, 1) * clamp((1.2 - Math.abs(H[0])) / 0.3, 0, 1),
        lf = clamp((H[0] - 0.62) / 0.25, 0, 1) * clamp((0.4 - H[1]) / 0.2, 0, 1) * clamp((1.5 - H[0]) / 0.3, 0, 1),
        want = Math.max(up, dn * 0.9, lf);
      this.lean = (this.lean || 0) + (want - (this.lean || 0)) * Math.min(1, dt * 5);
      if (this.lean > 0.01) zoom = Math.max(zoom, this.lean * 0.9);
    }
    const fov = (this.cam.aspect < 1.6 ? 68 : 60) - zoom * 12;
    if (Math.abs(this.cam.fov - fov) > 0.01) {
      this.cam.fov = this.out.fov = fov;
      this.cam.updateProjectionMatrix();
      this.out.updateProjectionMatrix();
    }
    if (cab) {
      const q = this.pose,
        z = s * 0.5;
      this.cam.position.set(q[0] + j() * 0.03, q[1] + j() * 0.045, q[2]);
      this.cam.rotation.set(q[3] + j() * 0.025, q[4], q[5] + j() * 0.04, 'YXZ');
      this.cam.rotation.y += z * Math.sin(T * 39) * 0.009;
    }
    const far = cab ? 60 : 12;
    if (this.cam.far !== far) {
      this.cam.far = far;
      this.cam.updateProjectionMatrix();
    }
    this.e.set(p.pitch * RAD, -p.head * RAD, -p.bank * RAD);
    this.pq.setFromEuler(this.e);
    this.out.quaternion.copy(this.pq).multiply(this.cam.quaternion);
    this.out.position.set(p.x, p.y + 5, p.z);
    this.out.updateMatrixWorld();
    world.lights(p);
    world.ground.position.set(p.x, 0, p.z);
    const ext = this.ext && !cab;
    if (ext) this.film ? this.shot() : this.orbit(dt, p);
    {
      /* снаружи на большой скорости угол обзора шире: скорость видно */
      const go = ext && !this.film ? clamp(((p.v || 0) - 60) / 170, 0, 1) * 13 : 0;
      this.wide = (this.wide || 0) + (go - (this.wide || 0)) * (1 - Math.exp(-dt * 1.6));
      const F = this.cam.fov + (ext ? this.wide : 0);
      if (!this.film && Math.abs(this.out.fov - F) > 0.02) {
        this.out.fov = F;
        this.out.updateProjectionMatrix();
      }
    }
    /* в поезде камера едет отдельно, а самолёт стоит на своём месте */
    world.show(p.real || p, ext || !!p.real);
    if (this.before) this.before(dt, cab, ext);
    if (world.cars) world.cars.eye = this.out.position;
    world.step(dt, (ext && this.walkP) || p, ext);
    {
      const o = this.out;
      let q =
          this.film || this.walkP || this.room
            ? this.close || 1.2
            : ext
              ? clamp((this.o2.D * (this.near3 || 1) - 21 * ((p.k && p.k.L) || 1)) * 0.5, 0.7, 12)
              : p.y > 40
                ? 6
                : 1.5;
      /* ближняя граница не дальше земли под камерой, иначе внизу экрана дыра */
      if (ext) q = Math.min(q, Math.max(0.4, (o.position.y - Math.max(Alps.at(o.position.x, o.position.z), Kit.at(o.position.x, o.position.z, o.position.y))) * 0.8));
      if (Math.abs(o.near - q) > o.near * 0.12) {
        o.near = q;
        o.updateProjectionMatrix();
      }
    }
    Crew.step(this.out.position, this.foot);
    /* кабина закрывает полэкрана. Рисуем её первой и помечаем: за ней телефон мир уже не считает */
    pit.back.visible = !cab;
    const plain = !(ext && this.room && this.room.closed);
    if (plain) Slim.pre(world.scene, this.out);
    this.first = !ext && !cab && !this.film && !Max.on;
    const first = this.first && this.ahead(pit, world);
    /* первый кусок кадра сам стирает холст, уже после теней */
    this.r.autoClear = !first && plain;
    if (!first && !plain) this.r.clear();
    /* зал без окон: город за стеной не рисуем */
    if (plain) {
      this.r.render(world.scene, this.out);
      Slim.post();
    }
    this.r.autoClear = false;
    if (ext && this.room) {
      /* зал аэропорта поверх мира: через стёкла видно перрон */ const q =
          this.in || (this.in = new THREE.PerspectiveCamera(58, 2, 0.12, 260)),
        o = this.out;
      q.fov = o.fov;
      q.aspect = o.aspect;
      q.updateProjectionMatrix();
      q.position.copy(o.position);
      q.quaternion.copy(o.quaternion);
      q.updateMatrixWorld();
      this.r.clearDepth();
      this.r.render(this.room.scene, q);
    }
    if (ext) return;
    if (first) return this.behind(pit, world);
    this.r.clearDepth();
    if (cab) this.r.render(cab.scene, this.cam);
    /* кабину видно через открытую дверь из любого ряда. Раньше издалека её не рисовали, и там зияла дыра */
    const open = cab && cab.door && Math.abs(cab.door.rotation.y) > 0.05;
    if (!cab || (!cab.solo && (this.pose[2] < 11 || open))) this.r.render(pit.scene, this.cam);
  }
  /* непрозрачная кабина идёт раньше мира, в самой ближней доле глубины */
  ahead(pit, world) {
    const r = this.r,
      gl = r.getContext();
    if ((this.mk = (this.mk || 0) - 1) < 0) {
      this.mk = 40;
      pit.scene.traverse((o) => {
        if (!o.material) return;
        for (const m of [].concat(o.material)) {
          if (m.transparent) {
            o.layers.set(1);
            continue;
          }
          if (m.stencilRef === 3) continue;
          Object.assign(m, { stencilWrite: true, stencilRef: 3, stencilFunc: THREE.AlwaysStencilFunc, stencilZPass: THREE.ReplaceStencilOp });
        }
      });
    }
    if (this.mk === 40)
      /* свет фонарей и отблески на земле тоже не должны попадать на кабину */
      world.scene.traverse((o) => {
        if (!o.material) return;
        for (const m of [].concat(o.material))
          if (!m.stencilWrite && (m.transparent || !m.depthTest || m.blending !== THREE.NormalBlending))
            Object.assign(m, { stencilWrite: true, stencilRef: 3, stencilFunc: THREE.NotEqualStencilFunc });
      });
    this.back = world.scene.background;
    if (this.back) r.setClearColor(this.back, 1);
    gl.depthRange(0, 0.02);
    this.cam.layers.set(0);
    /* холст стирается сразу после теней, поэтому телефон не начинает кадр дважды */
    r.autoClear = true;
    r.render(pit.scene, this.cam);
    r.autoClear = false;
    gl.depthRange(0.02, 1);
    world.scene.background = null;
    return true;
  }
  /* мир готов: остались капли и иней на стекле */
  behind(pit, world) {
    const gl = this.r.getContext();
    world.scene.background = this.back;
    gl.depthRange(0, 0.02);
    if (pit.window.visible) {
      this.cam.layers.set(1);
      this.r.render(pit.scene, this.cam);
      this.cam.layers.set(0);
    }
    gl.depthRange(0, 1);
  }
  /* кино: где камера, решает сцена */
  shot() {
    const f = this.film,
      o = this.out;
    o.position.copy(f.p);
    o.up.set(0, 1, 0);
    o.lookAt(f.a);
    if (o.fov !== f.f) {
      o.fov = f.f;
      o.updateProjectionMatrix();
    }
    o.updateMatrixWorld();
  }
  /* вид снаружи: камера летит вокруг самолёта, палец её крутит, двумя пальцами ближе и дальше */
  /* расстояние по размеру самолёта */
  fit3(k) {
    this.min = k.D ? k.D * 0.5 : 30;
    this.o2.d = this.o2.D = k.D || Math.max(42, 70 * k.L);
  }
  turn(dx, dy, z) {
    const o = this.o2;
    o.a -= dx * 0.007;
    o.e = clamp(o.e + dy * 0.006, -1.35, 1.5);
    o.d = clamp(o.d * (z || 1), this.min || 30, 220);
  }
  orbit(dt, p) {
    const o = this.o2,
      k = Math.min(1, dt * 9),
      y = p.y + (p.k && p.k.D ? p.k.y * 1.15 : 5);
    o.A += (o.a - o.A) * k;
    o.E += (o.e - o.E) * k;
    o.D += (o.d - o.D) * k;
    const a = -p.head * RAD + o.A,
      /* дом на пути: камера сначала поднимается выше, и только если сверху тоже закрыто, подъезжает ближе */
      clear = (e) => {
        const c = Math.cos(e) * o.D,
          X = p.x + Math.sin(a) * c,
          Z = p.z + Math.cos(a) * c,
          Y = Math.max(y + Math.sin(e) * o.D, Alps.at(X, Z) + 2.2);
        for (let i = 3; i <= 12; i++) {
          const t = i / 12,
            h = mix(y, Y, t);
          if (Kit.at(mix(p.x, X, t), mix(p.z, Z, t), h) > h - 1.5) return Math.max(0.2, (i - 1) / 12);
        }
        return 1;
      };
    let up = 0,
      free = clear(o.E);
    for (let e = 0.12; free < 1 && o.E + e < 1.3; e += 0.12) if (clear(o.E + e) === 1) (up = e), (free = 1);
    this.up3 = (this.up3 || 0) + (up - (this.up3 || 0)) * (1 - Math.exp(-dt * 5));
    const el = o.E + this.up3,
      c = Math.cos(el) * o.D,
      X = p.x + Math.sin(a) * c,
      Z = p.z + Math.cos(a) * c;
    let Y = Math.max(y + Math.sin(el) * o.D, Alps.at(X, Z) + 2.2),
      X1 = X,
      Z1 = Z;
    this.near3 = this.near3 === undefined ? 1 : this.near3;
    this.near3 += (free - this.near3) * (free < this.near3 ? 0.5 : 0.06);
    X1 = mix(p.x, X, this.near3);
    Z1 = mix(p.z, Z, this.near3);
    Y = mix(y, Y, this.near3);
    {
      const s = p.shake * 1.3;
      this.out.position.set(
        X1 + Math.sin(this.t * 33) * 0.3 * s,
        Y + (Math.sin(this.t * 41 + 1) + Math.sin(this.t * 67)) * 0.2 * s,
        Z1 + Math.sin(this.t * 37 + 2) * 0.3 * s
      );
    }
    this.out.up.set(0, 1, 0);
    this.out.lookAt(p.x, y, p.z);
    this.out.updateMatrixWorld();
  }
  /* где на экране точка, видная в эту сторону от самолёта. gam — вверх, head — вправо, в градусах */
  spot(gam, head) {
    const c = Math.cos(gam * RAD);
    this.v
      .set(Math.sin(head * RAD) * c * 900, Math.sin(gam * RAD) * 900, -Math.cos(head * RAD) * c * 900)
      .add(this.out.position)
      .project(this.out);
    return [((this.v.x + 1) / 2) * Stage.w, ((1 - this.v.y) / 2) * Stage.h, this.v.z < 1];
  }
}
