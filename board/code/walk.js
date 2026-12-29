/* Board 121.5 — walk.js: Walk — герой встал из кресла: ходит по самолёту, по перрону и по зданию аэропорта,
   садится, ложится, показывает паспорт и может взять любой самолёт на стоянке */
'use strict';

class Walk {
  constructor(app) {
    this.app = app;
    this.on = false;
    this.place = '';
    this.x = this.z = 0;
    this.y = 1.6;
    this.yaw = this.pitch = 0;
    this.sit = null;
    this.k = 0;
    this.moving = 0;
    this.t = 0;
    this.keys = '';
    this.pass = 0;
    this.eye = {};
    this.v = new THREE.Vector3();
    this.q1 = new THREE.Quaternion();
  }
  /* человек, которого видно со стороны, лестница и стрелки над дверями */
  body() {
    if (this.man) return;
    this.man = new Person('guy');
    this.man.live = true;
    this.man.traverse((o) => {
      o.renderOrder = 12;
    });
    this.man.visible = false;
    const S = this.app.world.scene,
      m = new THREE.MeshBasicMaterial({ color: 0xffb000, fog: false }),
      g = new THREE.ConeGeometry(0.42, 1, 4);
    g.rotateX(Math.PI);
    this.tips = [0, 1, 2].map(() => {
      const c = new THREE.Mesh(g, m);
      c.renderOrder = 45;
      c.visible = false;
      S.add(c);
      return c;
    });
    this.stairs = new THREE.Mesh(Kit.geo.stairs, Kit.mat());
    this.stairs.renderOrder = 11;
    this.stairs.visible = false;
    S.add(this.stairs);
    S.add(this.man);
    /* стеклянные двери разъезжаются, когда подходишь */ const F = Forge.join([
        [Paint.soft(2.62, 0.12, 0.1, 0.03), '#3a444d', 0, 3.1, 0],
        [Paint.soft(2.62, 0.14, 0.1, 0.03), '#3a444d', 0, 0.07, 0],
        [Paint.soft(0.12, 3.1, 0.1, 0.03), '#3a444d', -1.25, 1.58, 0],
        [Paint.soft(0.12, 3.1, 0.1, 0.03), '#3a444d', 1.25, 1.58, 0],
        [new THREE.BoxGeometry(2.4, 2.95, 0.03), '#9fc6d8', 0, 1.58, 0],
        [Paint.soft(0.05, 0.9, 0.12, 0.02), '#e9edf0', 1.02, 1.4, 0]
      ]),
      M = Kit.mat();
    this.doors = [
      [473.5, -1215],
      [536.6, -1200],
      [477.05, -1215],
      [532.95, -1200]
    ].map(([x, z], i) => {
      const L = [-1, 1].map((s) => {
        const q = new THREE.Mesh(F, M);
        q.rotation.y = s > 0 ? Math.PI / 2 : -Math.PI / 2;
        q.renderOrder = 11;
        (i < 2 ? S : this.app.hall.scene).add(q);
        return q;
      });
      return { x, z, L, k: 0, hall: i > 1 };
    });
    /* сразу на свои места: до первого выхода пешком створки стояли посреди полосы */
    this.slide(0);
  }
  /* k: 0 закрыто, 1 открыто */
  slide(dt) {
    for (const d of this.doors) {
      const on =
        this.on &&
        this.place !== 'cab' &&
        this.place !== 'train' &&
        d.hall === (this.place === 'hall') &&
        Math.hypot(this.x - d.x, this.z - d.z) < 6.5;
      d.k += clamp((on ? 1 : 0) - d.k, -dt * 1.5, dt * 2.2);
      const e = d.k * d.k * (3 - 2 * d.k);
      d.L.forEach((m, i) => m.position.set(d.x, 0, d.z + (i ? 1 : -1) * (1.32 + e * 2.35)));
    }
  }
  /* герой сам проходит путь: точки, высота, время. Из дверей и по лестнице он выходит шагом, а не появляется */
  path(P, v, end) {
    this.auto = { P, v, i: 0, end };
    {
      const n = P.find((q) => Math.hypot(q[0] - P[0][0], q[1] - P[0][1]) > 0.05);
      if (n) {
        this.face = Math.atan2(P[0][0] - n[0], P[0][1] - n[1]);
        if (this.man && Math.hypot(this.x - P[0][0], this.z - P[0][1]) > 0.3)
          this.man.rotation.y = this.face + Math.PI;
      }
    }
    this.x = P[0][0];
    this.z = P[0][1];
    this.h = P[0][2] || 0;
  }
  follow(dt) {
    const a = this.auto,
      n = a.P[a.i + 1];
    if (!n) {
      this.auto = null;
      this.h = 0;
      this.moving = 0;
      if (a.end) a.end();
      return;
    }
    const dx = n[0] - this.x,
      dz = n[1] - this.z,
      l = Math.hypot(dx, dz),
      s = a.v * dt,
      h = n[2] || 0;
    if (l <= s) {
      this.x = n[0];
      this.z = n[1];
      this.h = h;
      a.i++;
      return;
    }
    this.h += ((h - this.h) * s) / l;
    this.x += (dx / l) * s;
    this.z += (dz / l) * s;
    this.moving = 0.5;
    this.pace = a.v;
    this.face = Math.atan2(-dx, -dz);
  }
  /* зал, в котором герой сейчас: аэропорт или торговый центр */
  get H() {
    return this.place === 'mall' ? this.app.mall : this.place === 'home' ? this.app.home : this.app.hall;
  }
  /* герой под крышей: в аэропорту, в торговом центре или дома */
  get indoor() {
    return this.place === 'hall' || this.place === 'mall' || this.place === 'home';
  }
  get cab() {
    return this.place === 'train' ? this.app.rail.room : this.app.story.cab;
  }
  still() {
    const p = this.app.p;
    return p.gnd && Math.abs(p.v) < 0.6;
  }
  /* встать из-за штурвала */
  start() {
    const A = this.app,
      c = this.cab;
    if (A.p.k.old && A.p.lake) {
      A.radio.say('Выйти можно только в аэропорту', 2.6, 1, 'Озеро');
      return;
    }
    if (A.p.k.old) {
      if (!this.still()) {
        A.radio.say('Самолёт открытый, в полёте не встать', 2.6, 1, 'Нельзя встать');
        return;
      }
      A.input.th = 0;
      A.p.v = 0;
      this.body();
      this.on = true;
      this.sit = null;
      this.k = 0;
      A.view.to = '';
      const f = this.foot();
      this.yaw = f.yaw + 4.6;
      this.pitch = 0.3;
      this.go('out');
      this.path(f.way, 1.5);
      return;
    }
    if (!this.still() && !A.auto2.on && !A.desk.hold.on) {
      A.radio.say('Сначала включи автопилот, иначе самолёт упадёт', 2.8, 1, 'Нельзя встать');
      return;
    }
    if (this.still()) {
      A.input.th = 0;
      A.p.v = 0;
    }
    this.body();
    Mall.dress(A);
    this.on = true;
    A.outside(false);
    A.view.to = '';
    this.room();
    this.x = 0;
    this.z = 1.0;
    this.yaw = Math.PI;
    this.pitch = 0;
    this.sit = null;
    this.k = 0;
    this.go('cab');
    if (!this.told) {
      this.told = 1;
      A.radio.say('Слева палец ходит, справа палец смотрит', 3.4, 0, '');
    }
  }
  /* салон в спокойный день: все сидят, Лена стоит у кухни */
  room() {
    const c = this.cab,
      S = this.app.story,
      A = this.app;
    S.calm(c);
    c.amb.intensity = A.world.night ? 1.3 : 1.9;
    c.crew.visible = c.cap.visible = c.belt.visible = c.pail.visible = c.mop.visible = c.rag.visible = false;
    for (const b of c.bags) b.visible = false;
    c.folk.visible = c.lena.visible = A.aboard.full;
    A.aboard.k = [0, 0];
    c.door.rotation.y = -1.6;
    c.lena.position.set(0.6, 0, 3.78);
    c.lena.rotation.set(0, -Math.PI / 2, 0);
    c.lena.walk(false, 0);
    c.lena.rest();
    S.sitters(c, () => [0, 0, 0, 0]);
  }
  go(k) {
    const A = this.app;
    this.place = k;
    this.air = 0;
    this.open = 0;
    this.h = 0;
    if (this.canopy) this.canopy.visible = false;
    if (this.man) this.man.inner.rotation.x = 0;
    if (k === 'out')
      setTimeout(() => {
        if (OPEN && this.on && this.place === 'out') Roam.rack();
      }, 1500);
    const cab = k === 'cab' || k === 'train';
    A.hero.fresh();
    A.view.ext = !cab;
    A.view.film = cab ? null : (this.film = { p: new THREE.Vector3(), a: new THREE.Vector3(), f: 58 });
    A.view.room = k === 'hall' ? A.hall : k === 'mall' ? A.mall : k === 'home' ? A.home : null;
    A.view.walkP = cab ? null : (this.far = Object.create(A.p));
    Mall.dress(A);
    (A.view.room ? A.view.room.scene : A.world.scene).add(this.man);
    this.man.visible = !cab;
    this.stairs.visible = k === 'out' && !A.p.k.old;
    for (const t of this.tips) t.visible = false;
    if (!cab) this.pitch = clamp(this.pitch, 0.1, 0.6);
    this.keys = '';
    $('#use').innerHTML = '';
    this.hudOn();
  }
  hudOn() {
    $('#hud').classList.toggle('walk', this.on);
    if (this.on) this.app.tips('walk');
  }
  /* в темноте меняем место */
  fade(f) {
    if (this.busy) return;
    this.busy = true;
    $('#dark').classList.add('on');
    setTimeout(() => {
      f();
      $('#dark').classList.remove('on');
      this.busy = false;
    }, 420);
  }
  stop() {
    this.app.view.foot = null;
    if (!this.on) return;
    this.app.phone.lens(false);
    this.app.phone.close();
    if (this.ride) this.off(true);
    this.app.taxi.cancel();
    this.watch = 0;
    $('#hud').classList.remove('watch');
    const A = this.app;
    this.on = false;
    this.sit = null;
    this.busy = false;
    A.rail.stop();
    A.view.film = null;
    A.view.room = null;
    A.view.walkP = null;
    A.view.ext = false;
    if (this.man) {
      this.man.visible = false;
      this.stairs.visible = false;
      for (const t of this.tips) t.visible = false;
    }
    A.hero.fresh();
    A.view.seat = 1;
    this.keys = '';
    $('#use').innerHTML = '';
    this.hudOn();
  }
  turn(dx, dy) {
    const T = this.app.taxi;
    if (T.mode === 'ride' && T.inn) {
      this.yaw2 = clamp((this.yaw2 || 0) - dx * 0.0062, -2.9, 2.9);
      this.pitch2 = clamp((this.pitch2 || 0) - dy * 0.005, -0.8, 0.6);
      return;
    }
    this.yaw -= dx * 0.0062;
    this.pitch =
      this.place === 'cab' || this.place === 'train'
        ? clamp(this.pitch - dy * 0.005, -1.35, 1.2)
        : clamp(this.pitch + dy * 0.004, -0.12, 1.15);
  }
  /* где можно стоять в самолёте */
  free(x, z) {
    const X = Math.abs(x);
    if (z < 0.7 || z > 15.5) return false;
    if (z < 2.85) return X < 0.42;
    if (z < 3.4) return X < 0.2;
    if (z < 4.5) return x < 0.2 && X < 1.1;
    return X < 0.17;
  }
  /* аэропорт с площадью: здесь гуляем свободно */
  static port(x, z) {
    return (x > -700 && x < 640 && z > -3400 && z < 700) || (x > -260 && x < 640 && z > 8560 && z < 11640);
  }
  /* можно ли сюда пешком: аэропорт или круг у места, куда привезло такси */
  mayGo(x, z) {
    if (OPEN || this.place !== 'out') return true;
    if (Walk.port(x, z)) return true;
    const near = (a, b, m) => this.fen && Math.hypot(a - this.fen.x, b - this.fen.z) < this.fen.r + m;
    /* оказались в новом месте (загрузка игры, выход из дома): круг ставим здесь */
    if (!Walk.port(this.x, this.z) && !near(this.x, this.z, 6)) this.fen = { x: this.x, z: this.z, r: 70 };
    if (near(x, z, 0)) return true;
    const t = performance.now();
    if (t - (this.told || 0) > 9000) {
      this.told = t;
      this.app.radio.say('Дальше на такси. Вызови его в телефоне', 2.6, 0, 'Такси');
    }
    return false;
  }
  solid(x, z) {
    if (this.place === 'train') return this.app.rail.room.hit(x, z);
    if (this.place === 'cab') return !this.free(x, z);
    if (this.indoor) return this.H.hit(x, z, 0.32);
    return Roam.wall(this, x, z);
  }
  /* где дверь самолёта: точка внизу лестницы */
  foot() {
    const A = this.app,
      p = A.p,
      c = A.world.craft,
      h = p.head * RAD,
      d = c.door,
      R = [Math.cos(h), Math.sin(h)],
      F = [Math.sin(h), -Math.cos(h)],
      x = p.x + R[0] * d[0] - F[0] * d[2],
      z = p.z + R[1] * d[0] - F[1] * d[2];
    return {
      x: x - R[0] * 9.4,
      z: z - R[1] * 9.4,
      sx: x - R[0] * 4.3,
      sz: z - R[1] * 4.3,
      r: Math.atan2(R[0], R[1]),
      y: d[1],
      yaw: Math.atan2(-R[0], -R[1]),
      ...(A.p.k.old
        ? {
            x: x - R[0] * 1.6,
            z: z - R[1] * 1.6,
            way: [
              [0, 0],
              [1.6, 0]
            ].map(([q]) => [x - R[0] * q, z - R[1] * q, 0])
          }
        : {}),
      ...(A.p.k.old
        ? {}
        : {
            way: [
              [1.1, 1],
              [1.9, 1],
              [7.1, 0],
              [9.4, 0]
            ].map(([q, k]) => [x - R[0] * q, z - R[1] * q, k * d[1] * 0.99])
          })
    };
  }
  /* что можно сделать здесь и сейчас */
  can() {
    if (this.place === 'train')
      return this.busy || this.app.passing ? [] : this.cab.can(this, this.app.rail.state());
    const A = this.app,
      c = this.cab,
      L = [],
      x = this.x,
      z = this.z;
    if (this.busy || this.pass || this.auto || this.y0 > 0) return L;
    if (this.place === 'mall' || this.place === 'home') return this.H.can(this);
    if (this.sit) {
      if (this.sit.lie) return [['up', 'Встать']];
      if (this.sit.bed && !this.sit.lie) L.push(['lie', 'Лечь']);
      L.push(['up', 'Встать']);
      return L;
    }
    if (this.place === 'cab') {
      if (this.mates && this.mates.near() !== null) L.push(['chat', 'Поговорить']);
      if (z < 1.5) L.push(['pilot', 'За штурвал'], ['right', 'Сесть справа']);
      else if (z > 3.3 && z < 4.5 && this.still() && !this.app.p.lake) L.push(['exit', 'Выйти']);
      else if (OPEN && z > 3.3 && z < 4.5 && !A.p.gnd && A.p.y > 150) L.push(['jump', 'Прыгнуть с парашютом']);
      else if (z > 4.5) {
        const side = -Math.sin(this.yaw) < 0 ? -1 : 1;
        let b = 0.62,
          q = null;
        for (const s of c.seats)
          if (
            s[0] * side > 0 &&
            Math.abs(s[1] - z) < b &&
            (!A.aboard.full || !c.fp.some((w) => w[0] === s[0] && Math.abs(w[2] - 0.08 - s[1]) < 0.01))
          ) {
            b = Math.abs(s[1] - z);
            q = s;
          }
        if (q) L.push(['seat', 'Сесть']);
        this.near = q;
      }
    } else if (this.place === 'out') {
      {
        const R = OPEN ? A.rail.can(this) : [];
        if (R.length) return R;
        /* машина с работы важнее остановки и магазина рядом */
        const m = A.work.car;
        if (A.work.q && m && m.own && !this.air && Math.hypot(m.x - x, m.z - z) < 4) {
          this.car = m;
          return [['car', RIDES[m.k][0]]];
        }
        const e = OPEN && A.cases.can();
        if (e) return e;
        const b = OPEN && Bus.near(this);
        if (b) return [['bus', 'Автобус']];
        const h = Home.can(A, this);
        if (h.length) return h;
        if (Mall.near(A, this)) return [['shop', 'В торговый центр']];
      }
      if (this.watch) return [['leave', 'Уйти с трибуны']];
      if (A.taxi.near()) return [['sit4', 'Сесть в такси']];
      if (this.air)
        return this.open || this.top < 12 || this.h - Roam.ground(this.x, this.z, this.h) < 12
          ? L
          : [['chute', 'Раскрыть парашют']];
      {
        const q = A.taxi.find('stadium');
        if (q && Math.abs(q[0] - x) < q[2] / 2 + 12 && Math.abs(q[1] - z) < q[3] / 2 + 12) {
          this.arena = q;
          L.push(['watch', 'Смотреть матч']);
        }
      }
      {
        const q = Drive.near(A.world.port, x, z);
        if (OPEN && q && (GARAGE[q.k] || x > 474 || z > 420)) {
          this.car = q;
          L.push(['car', GARAGE[q.k] ? RIDES[q.k][0] : 'Угнать: ' + RIDES[q.k][0]]);
          return L;
        }
      }
      if (z > 9000 && Math.abs(z - 9612) < 9) {
        if (x > 535 && x < 552) return [['pass2', 'К самолётам']];
        if (x > 460 && x < 476) return [['pass2', 'На площадь']];
      }
      const f = this.foot();
      if (Math.hypot(f.x - x, f.z - z) < 7) L.push(['board', 'В самолёт']);
      const t = A.world.parked().find((q) => Math.hypot(q.x - x, q.z - z) < (FLEET[q.kind].D ? 9.5 : 17));
      if (t && !L.length) {
        this.near = t;
        L.push(['take', 'Взять этот самолёт']);
      }
      {
        const q = Drive.near(A.world.port, x, z);
        if (OPEN && q) {
          this.car = q;
          L.push(['car', 'Угнать: ' + RIDES[q.k][0]]);
        }
      }
      if (x > 455 && x < 500 && Math.abs(z + 1215) < 9) L.push(['in', 'Войти']);
      if (x < 548 && x > 520 && Math.abs(z + 1200) < 9) L.push(['in', 'Войти']);
    } else {
      const H = A.hall;
      {
        const k = H.book.position;
        if (Math.hypot(k.x - x, k.z - z) < 2.6) return [['read', 'Прочитать книгу']];
      }
      {
        let b = 1.7,
          q = -1;
        H.goods.forEach(([gx, gz], i) => {
          const d = Math.hypot(gx - x, gz - z);
          if (d < b) {
            b = d;
            q = i;
          }
        });
        if (q >= 0) {
          this.near = q;
          return [['buy', A.purse.word(q)]];
        }
      }
      if (Math.abs(x - H.L) < 5.5 && Math.abs(z + 1200) < 15) L.push(['visa', 'Показать паспорт']);
      if (x < 481 && Math.abs(z + 1215) < 5) L.push(['out', 'К самолётам']);
      if (x > 529 && Math.abs(z + 1200) < 5) L.push(['city', 'На площадь']);
      let b = 1.5,
        q = -1;
      H.seats.forEach((s, i) => {
        const d = Math.hypot(s[0] - x, s[1] + s[2] * 0.6 - z);
        if (d < b && this.empty(i)) {
          b = d;
          q = i;
        }
      });
      if (q >= 0 && !L.length) {
        this.near = q;
        L.push(['bench', 'Сесть']);
      }
    }
    return L;
  }
  empty(i) {
    const H = this.app.hall,
      c = Math.floor((H.T + i * 37) / 420);
    return H.R(i, c) < 0.55;
  }
  act(k) {
    const A = this.app,
      H = A.hall;
    if (this.ride) {
      if (k === 'off') this.off();
      else if (k === 'base') this.home();
      else if (k === 'bail') Roam.bail(this);
      return;
    }
    if (!this.on || !this.can().some((q) => q[0] === k)) return;
    A.buzz(12);
    if (k === 'chat') return this.mates.chat();
    if (this.place === 'train') return this.cab.act(k, this, A.rail);
    if (['up1', 'down1', 'train'].includes(k)) return A.rail.act(k, this);
    if (k.startsWith('mall.')) return A.mall.act(k, this);
    if (k.startsWith('house.')) return A.home.act(k, this);
    if (k.startsWith('home.')) return Home.act(A, k, this);
    if (k === 'shop') return this.shop();
    if (k === 'bus') return Bus.open(A, Bus.near(this)[0]);
    if (k === 'pilot') {
      this.stop();
      A.look('');
    } else if (k === 'right') this.down({ x: 0.5, y: 1.3, z: -0.14, yaw: 0 });
    else if (k === 'seat') {
      const s = this.near,
        bed = s[0] < 0 && s[1] === this.cab.me[1];
      this.down({ x: s[0], y: 1.33, z: s[1] - 0.06, yaw: 0, bed });
    } else if (k === 'lie') Object.assign(this.sit, { lie: 1, x: -0.62, y: 0.86, z: this.cab.me[1] - 0.05 });
    else if (k === 'up') this.up();
    else if (k === 'exit')
      this.fade(() => {
        const f = this.foot();
        this.yaw = f.yaw + 4.6;
        this.go('out');
        this.path(f.way, 1.9);
      });
    else if (k === 'board') {
      const f = this.foot(),
        w = f.way.slice().reverse();
      this.path([[this.x, this.z, 0], ...w], 2.2, () =>
        this.fade(() => {
          if (A.p.k.old) {
            this.stop();
            A.outside(true);
            A.hud(true);
            return;
          }
          this.room();
          this.x = 0;
          this.z = 3.9;
          this.yaw = 0;
          this.pitch = 0;
          this.go('cab');
        })
      );
    } else if (k === 'take') {
      const t = this.near;
      this.fade(() => {
        A.swap(t);
        if (A.p.k.old) {
          this.stop();
          A.outside(true);
          A.radio.say(FLEET[A.p.kind].n + '. ' + FLEET[A.p.kind].t, 4, 0, 'Новый самолёт');
          return;
        }
        this.room();
        this.x = 0;
        this.z = 1.0;
        this.yaw = 0;
        this.pitch = 0;
        this.go('cab');
        A.radio.say(FLEET[A.p.kind].n + '. Чтобы отъехать назад, ручку на себя', 3.6, 0, 'Новый самолёт');
      });
    } else if (k === 'in') {
      const air = this.x < 500;
      this.fade(() => {
        this.yaw = air ? -Math.PI / 2 : Math.PI / 2;
        this.go('hall');
        const z0 = air ? -1215 : -1200;
        this.path(
          [
            [air ? H.X0 - 1.2 : H.X1 + 1.2, z0],
            [air ? H.X0 + 2.6 : H.X1 - 2.6, z0]
          ],
          1.5
        );
        this.man.rotation.y = this.yaw + Math.PI;
        A.radio.say(REGIONS[Region.cur].a, 2, 0, 'Аэропорт');
      });
    } else if (k === 'out')
      this.fade(() => {
        this.yaw = Math.PI / 2;
        this.go('out');
        this.path(
          [
            [474.6, -1215],
            [470, -1215]
          ],
          1.5
        );
        this.man.rotation.y = this.yaw + Math.PI;
      });
    else if (k === 'city')
      this.fade(() => {
        this.yaw = -Math.PI / 2;
        this.go('out');
        this.path(
          [
            [535.6, -1200],
            [540, -1200]
          ],
          1.5
        );
        this.man.rotation.y = this.yaw + Math.PI;
      });
    else if (k === 'bench') {
      const s = H.seats[this.near];
      H.mine = this.near;
      this.down({ x: s[0], y: 0.5, z: s[1], yaw: s[2] > 0 ? Math.PI : 0 });
    } else if (k === 'case') this.app.cases.act();
    else if (k === 'car') this.hop(this.car);
    else if (k === 'sit4') A.taxi.choose();
    else if (k === 'chute') Roam.chute(this);
    else if (k === 'jump') Roam.jump(this);
    else if (k === 'bail') Roam.bail(this);
    else if (k === 'watch')
      this.fade(() => {
        {
          const q = this.arena;
          this.zone = { k: 'stadium', x: q[0], z: q[1] };
        }
        this.watch = 1;
        $('#hud').classList.add('watch');
        this.man.visible = false;
        this.yaw = 0;
        this.pitch = 0.1;
        A.purse.add('match');
      });
    else if (k === 'leave')
      this.fade(() => {
        this.watch = 0;
        this.zone = null;
        $('#hud').classList.remove('watch');
        this.man.visible = true;
      });
    else if (k === 'pass2')
      this.fade(() => {
        const o = this.x > 500;
        this.x = o ? 468 : 543;
        this.z = 9604;
        this.yaw = o ? Math.PI / 2 : -Math.PI / 2;
        this.man.rotation.y = this.yaw + Math.PI;
        this.face = this.yaw;
      });
    else if (k === 'read') A.book();
    else if (k === 'buy') A.purse.buy(this.near);
    else if (k === 'visa') {
      const s = this.x > H.L ? 1 : -1;
      let g = H.gates[0];
      for (const q of H.gates) if (Math.abs(q - 0.4 - this.z) < Math.abs(g - 0.4 - this.z)) g = q;
      this.pass = 0.01;
      this.way = { x0: H.L + s * 2.6, x1: H.L - s * 4.2, z: g - 0.4, s };
      this.card(s > 0 ? 'Вылет' : 'Прилёт');
      A.sound.radio();
    }
  }
  /* входим в торговый центр: зал строится при первом входе */
  shop() {
    const A = this.app,
      d = Mall.near(A, this);
    this.fade(() => {
      if (!A.mall) A.mall = new Mall(A);
      A.mall.door = d;
      this.x = 0;
      this.z = 16;
      this.yaw = 0;
      this.pitch = 0.15;
      this.go('mall');
      this.man.rotation.y = Math.PI;
      A.radio.say('Кафе, одежда, спортзал, парикмахер и мастерская', 3, 0, 'Торговый центр');
    });
  }
  /* паспорт со штампом */
  card(t) {
    const d = new Date(),
      e = $('#visa');
    e.innerHTML = `<div class="pg"><b>Паспорт</b><i></i><p>Уборщик<br>борт 215</p></div><div class="pg"><p>Отметки</p><strong>${t}<br>${REGIONS[Region.cur].a}<br>${d.toTimeString().slice(0, 5)}</strong></div>`;
    e.className = 'on';
    setTimeout(() => {
      e.classList.add('st');
      this.app.sound.touch(1);
      this.app.buzz(40);
    }, 900);
    setTimeout(() => {
      e.className = '';
    }, 2500);
  }
  down(s) {
    this.app.purse.add('sit');
    this.sit = Object.assign({ x0: this.x, z0: this.z }, s);
    this.k = 0;
    if (this.place === 'cab' || this.place === 'train') {
      this.want = s.yaw;
    }
  }
  /* бег, прыжок и присед: кнопки справа, на компьютере Shift, пробел и C */
  keys2(I) {
    const K = I.k;
    if (K.ShiftLeft && !this.shift) this.move('run');
    this.shift = K.ShiftLeft;
    if (K.Space && !this.spc) this.move('jump');
    this.spc = K.Space;
    if (K.KeyC && !this.cc) this.move('low');
    this.cc = K.KeyC;
  }
  move(k) {
    if (k === 'horn') {
      this.honk();
      return;
    }
    if (this.ride || this.sit || this.auto || this.pass || this.busy) return;
    if (k === 'run') {
      this.run = !this.run;
      if (this.run) this.low = false;
    }
    if (k === 'low') {
      this.low = !this.low;
      if (this.low) this.run = false;
    }
    if (k === 'jump' && !this.jt) {
      this.low = false;
      this.jt = 0.0001;
      this.app.buzz(10);
      this.app.purse.add('jump');
    }
    $('#mv-run').classList.toggle('on', !!this.run);
    $('#mv-low').classList.toggle('on', !!this.low);
  }
  /* прыжок: присел, толкнулся, полёт, мягкая посадка. y0 — высота, dip — насколько согнуты колени */
  leap(dt) {
    this.kl = (this.kl || 0) + clamp((this.low ? 1 : 0) - (this.kl || 0), -dt * 4.5, dt * 4.5);
    this.y0 = 0;
    this.dip = 0;
    this.fly = 0;
    if (!this.jt) return;
    const t = (this.jt += dt),
      A = this.moving ? 0.07 : 0.14,
      F = 0.8;
    if (t < A) this.dip = Math.sin((t / A) * 1.57) * 0.55;
    else if (t < A + F) {
      const u = t - A;
      this.y0 = 3.92 * u - 4.9 * u * u;
      this.fly = Math.sin(Math.min(1, u / F) * 3.1416);
      this.dip = Math.max(0, 0.55 - u * 7);
    } else if (t < A + F + 0.26)
      this.dip = Math.sin(((t - A - F) / 0.26) * 3.1416) * (this.moving ? 0.3 : 0.6);
    else this.jt = 0;
  }
  up() {
    const s = this.sit;
    this.sit = null;
    this.k = 0;
    if (this.app.hall) this.app.hall.mine = -1;
    if (this.place === 'train') {
      this.x = 0;
      this.z = s.z;
    } else if (this.place === 'cab') {
      this.x = s.z < 1 ? 0.15 : 0;
      this.z = s.z < 1 ? 0.95 : s.z;
    } else {
      this.x = s.x;
      this.z = s.z + (s.yaw ? 0.85 : -0.85);
    }
  }
  step(dt) {
    this.app.view.foot = null;
    if (this.app.taxi.mode === 'ride') {
      this.app.taxi.step(dt);
      return;
    }
    this.app.taxi.walkStep(dt);
    if (this.ride) {
      this.drive(dt);
      this.app.world.port && this.slide(dt);
      return;
    }
    if (this.place === 'cab') (this.mates || (this.mates = new Mates(this))).step(dt);
    const A = this.app,
      I = A.input,
      p = A.p;
    this.t += dt;
    const inv = A.cfg.pull ? -1 : 1;
    let mx = I.sx,
      my = I.sy * inv;
    if (this.busy || this.watch || this.tel > 0 || this.pass || this.auto || (this.H && (this.H.gym || this.H.eat))) mx = my = 0;
    this.keys2(I);
    const m = Math.min(1, Math.hypot(mx, my)),
      S = Math.sin(this.yaw),
      C = Math.cos(this.yaw),
      cab = this.place === 'cab' || this.place === 'train',
      hall = this.indoor,
      v = cab
        ? this.low
          ? 1.1
          : this.run
            ? 3.4
            : 1.9
        : this.low
          ? 2.4
          : hall
            ? this.run
              ? 8.8
              : 4.4
            : this.run
              ? 17.6 * Mall.power(A) * Swim.slow(this)
              : 8.8 * Swim.slow(this);
    let dx = (-S * my + C * mx) * v * dt,
      dz = (-C * my - S * mx) * v * dt;
    this.moving = m > 0.08 && !this.sit ? m : 0;
    this.pace = v * m;
    /* зимой на улице ноги скользят: разгон и остановка мягче */
    if (this.place === 'out' && !this.sit && !this.auto && !this.busy && Paint.u.uSnow.value > 0.5) {
      const k = Math.min(1, dt * (this.run ? 2.6 : 5.5)),
        ice = this.ice || (this.ice = [0, 0]);
      ice[0] += (dx / Math.max(dt, 0.001) - ice[0]) * k;
      ice[1] += (dz / Math.max(dt, 0.001) - ice[1]) * k;
      dx = ice[0] * dt;
      dz = ice[1] * dt;
      if (!this.moving && Math.hypot(...ice) > 1.2) {
        if (!this.solid(this.x + dx, this.z)) this.x += dx;
        if (!this.solid(this.x, this.z + dz)) this.z += dz;
      }
    } else if (this.ice) this.ice = null;
    if (this.auto) this.follow(dt);
    this.leap(dt);
    this.slide(dt);
    if (this.sit) {
      if (m > 0.6 && this.k >= 1) this.up();
    } else if (this.moving && !this.auto && !this.pass) {
      this.edge = 0;
      const x0 = this.x,
        z0 = this.z;
      {
        /* быстрый бег идёт мелкими шагами, чтобы не проскочить сквозь забор */ const n = Math.max(
            1,
            Math.ceil(Math.hypot(dx, dz) / 0.24)
          ),
          ax = dx / n,
          az = dz / n,
          out = this.place === 'out';
        if (!this.air)
          for (let i = 0; i < n; i++) {
            if (!this.solid(this.x + ax, this.z) && this.mayGo(this.x + ax, this.z)) this.x += ax;
            if (!this.solid(this.x, this.z + az) && this.mayGo(this.x, this.z + az)) this.z += az;
            if (out) {
              this.h = Math.max(this.h || 0, Roam.ground(this.x, this.z, this.h || 0));
              this.shove();
            }
          }
      }
      if (this.place === 'cab' && Math.abs(this.x) > 0.02 && this.z > 2.5)
        this.x *= 1 - Math.min(1, dt * 1.6) * (this.z > 3.35 && this.z < 4.4 ? 0 : 1);
      if (this.edge && x0 === this.x && z0 === this.z) A.radio.say(Sea.on ? 'Дальше только море' : 'Дальше только горы', 2, 1, 'Край карты');
      this.face = Math.atan2(-(-S * my + C * mx), -(-C * my - S * mx));
    }
    if (this.place === 'out' && !this.auto && !this.sit && !this.watch && !this.busy) {
      if (!this.air && (this.h || 0) < 3) this.shove();
      Roam.fall(this, dt, mx, my);
      if (Math.abs(this.x) > Roads.X + Roads.bore - 66 && Roam.bore(this.x, this.z))
        Roam.cross(this, Math.sign(this.x));
    }
    if (this.pass) {
      this.pass += dt;
      const w = this.way,
        u = this.pass;
      const X =
        u < 0.7
          ? mix(this.x, w.x0, Math.min(1, dt * 6))
          : u < 2.1
            ? w.x0
            : mix(w.x0, w.x1, clamp((u - 2.1) / 1.6, 0, 1));
      this.moving = u < 0.6 || u > 2.1 ? 0.6 : 0;
      this.x = X;
      this.z = mix(this.z, w.z, Math.min(1, dt * 6));
      this.face = w.s > 0 ? Math.PI / 2 : -Math.PI / 2;
      if (u > 3.7) {
        this.pass = 0;
        A.purse.add('visa');
        A.radio.say(w.s > 0 ? 'Счастливого полёта!' : 'Добро пожаловать!', 2, 0, 'Контроль');
      }
    }
    cab ? this.inside(dt) : this.outside(dt);
    const L = this.can(),
      key = L.map((q) => q.join('|')).join();
    if (key !== this.keys) {
      this.keys = key;
      $('#use').innerHTML = L.map(([k, n]) => `<button data-do="use:${k}"><b>${n}</b></button>`).join('');
    }
  }
  /* машины твёрдые: героя нельзя проехать насквозь, кузов отодвигает его в сторону */
  shove() {
    const w = this.app.world,
      me = this,
      push = (x, z, fx, fz, L, W, side, deep) => {
        const X = me.x - x,
          Z = me.z - z,
          a = X * fx + Z * fz,
          b = X * fz - Z * fx,
          g = deep ? 0.28 : 0.4;
        if (Math.abs(a) > L + g || Math.abs(b) > W + g) return;
        const da = L + g - Math.abs(a),
          db = W + g - Math.abs(b);
        if (deep && Math.min(da, db) > 1.3) return;
        let nx = me.x,
          nz = me.z;
        if (db < da || side) {
          const s = (b < 0 ? -1 : 1) * db;
          nx += fz * s;
          nz -= fx * s;
        } else {
          const s = (a < 0 ? -1 : 1) * da;
          nx += fx * s;
          nz += fz * s;
        }
        if (!me.solid(nx, nz)) {
          me.x = nx;
          me.z = nz;
        }
      };
    for (const [q] of w.cars.around || [])
      if (q.sim)
        for (const c of q.sim) {
          const u = q.x + q.ux * c.u,
            v = q.z + q.uz * c.u,
            [x, z] = Bend.at(u, v);
          if (Math.abs(x - this.x) + Math.abs(z - this.z) < 9) {
            const big = Kit.hash(c.k, q.id) > 0.9,
              [ux, uz] = Bend.way(u, v, q.ux, q.uz);
            push(x, z, ux, uz, big ? 3.9 : 2.3, big ? 1.25 : 0.98);
          }
        }
    for (const [k, L, W] of [
      ['cop', 2.5, 1.05],
      ['car', 2.3, 1],
      ['ebus', 5.6, 1.35],
      ['news', 2.8, 1.1],
      ['bike', 0.9, 0.3]
    ]) {
      const m = w.life.M[k],
        A = m.instanceMatrix.array;
      for (let i = 0; i < m.count; i++) {
        const o = i * 16;
        if (Math.abs(A[o + 12] - this.x) + Math.abs(A[o + 14] - this.z) < 9)
          push(A[o + 12], A[o + 14], A[o + 8], A[o + 10], L, W, 1);
      }
    }
    /* столбы, заборы, стоящие машины и стволы деревьев */
    for (const q of Kit.near(this.x, this.z)) push(q[0], q[1], q[2], q[3], q[4], q[5], 0, 1);
    const t = this.tk || (this.tk = [0, 0]);
    if (Grove.trunk(this.x, this.z, 0.24, t)) {
      this.x = t[0];
      this.z = t[1];
    }
    const T = this.app.taxi;
    if (T.car && T.mode !== 'ride') push(T.wx, T.wz, -Math.sin(T.wr), -Math.cos(T.wr), 2.35, 1);
    for (const q of w.port.men || []) {
      const X = this.x - q.x,
        Z = this.z - q.z,
        d = Math.hypot(X, Z);
      if (d < 0.6 && d > 0.01) {
        this.x += (X / d) * (0.6 - d);
        this.z += (Z / d) * (0.6 - d);
      }
    }
  }
  /* от первого лица: руки, ноги и кресла видно */
  inside(dt) {
    const A = this.app,
      V = A.view.pose,
      H = A.hero,
      s = this.sit,
      c = this.cab;
    this.k = Math.min(1, this.k + dt * 1.7);
    const e = this.k * this.k * (3 - 2 * this.k);
    let x = this.x,
      y =
        1.6 -
        this.kl * 0.55 -
        this.dip * 0.3 +
        Math.min(0.12, this.y0) +
        (this.moving ? Math.sin(this.t * (this.run ? 14 : 9)) * (this.run ? 0.024 : 0.014) : 0),
      z = this.z,
      roll = 0;
    if (s) {
      x = mix(s.px === undefined ? s.x0 : s.px, s.x, e);
      z = mix(s.pz === undefined ? s.z0 : s.pz, s.z, e);
      y = mix(1.6, s.y, e);
      if (this.want !== undefined) {
        let d = (this.want - this.yaw) % 6.283;
        if (d > 3.1416) d -= 6.283;
        if (d < -3.1416) d += 6.283;
        this.yaw += d * Math.min(1, dt * 5);
        if (this.k >= 1) this.want = undefined;
      }
      if (s.lie) {
        this.r = Math.min(1, (this.r || 0) + dt * 1.4);
        roll = -1.25 * this.r;
        y = mix(s.y + 0.35, s.y, this.r);
      } else this.r = 0;
    }
    V[0] = x;
    V[1] = y;
    V[2] = z;
    V[3] = this.pitch;
    V[4] = this.yaw;
    V[5] = roll;
    H.into(c.scene);
    H.free(0);
    H.free(1);
    if (s && s.lie) H.hide();
    else {
      H.flat = s ? 1 : 0;
      H.body(dt, x, y, z, s ? s.yaw : this.yaw, s ? e : 0, 0.04, !!this.moving);
      H.arms(dt);
    }
    const l = c.lena;
    l.b.Neck.rotation.y = Math.sin(this.t * 0.5) * 0.3;
  }
  /* тело героя: стойка, шаг, бег, присед и прыжок плавно переходят друг в друга. Фаза шага идёт от пройденного пути */
  pose(dt) {
    const M = this.man,
      v = this.moving ? this.pace : 0;
    this.sp = (this.sp || 0) + (v - (this.sp || 0)) * Math.min(1, dt * 7);
    const V = this.sp,
      up = this.auto && this.h > 0.05 ? 1 : 0,
      go = clamp(V / 1.0, 0, 1),
      rn = clamp((V - 2.4) / 1.8, 0, 1),
      ft = clamp((V - 4.4) / 1.8, 0, 1),
      stride =
        (1 + clamp(V - 8.8, 0, 9) * 0.055) *
        mix(
          ANIM.walk.s * clamp(0.75 + V * 0.18, 0.8, 1.2),
          mix(ANIM.run.s * 1.1, ANIM.fast.s * 1.13, ft),
          rn
        ) *
        (up ? 0.62 : 1);
    this.ph = ((this.ph || 0) + (V * dt) / stride) % 1;
    const c = Math.min(1, this.kl + this.dip);
    let y = M.play('idle', this.t / ANIM.idle.t);
    if (go > 0.01) {
      y = mix(y, M.play('walk', this.ph, go), go);
      if (rn > 0.01) {
        y = mix(y, M.play('run', this.ph, rn), rn);
        if (ft > 0.01) y = mix(y, M.play('fast', this.ph, ft), ft);
      }
    }
    /* постоял на месте — оглянется, глянет в телефон, потянется, приложит телефон к уху */
    this.idle = this.moving || c > 0.02 || this.fly > 0.01 || this.swim || this.jt ? 0 : (this.idle || 0) + dt;
    if (this.idle > 6) {
      const u = (this.idle - 6) % 13,
        n = Math.floor((this.idle - 6) / 13) % 4,
        w = clamp(Math.min(u, 6 - u) * 1.6, 0, 1);
      if (w > 0) {
        if (n === 0) {
          M.b.Neck.rotation.y += Math.sin(u * 1.05) * 0.85 * w;
          M.b.Torso.rotation.y += Math.sin(u * 1.05) * 0.22 * w;
        } else if (n === 2) {
          for (let i = 0; i < 2; i++) M.arms[i].rotation.z += (Math.sign(M.arms[i].position.x) || 1) * 2.5 * w;
          M.b.Belly.rotation.x -= 0.16 * w;
          M.b.Neck.rotation.x -= 0.22 * w;
        } else y = mix(y, M.play(n === 1 ? 'text' : 'phone', u / 3.5, w), w);
      }
    }
    /* бег сильнее, чем в записи: руки и ноги идут с большим размахом, корпус наклонён вперёд и в поворот */
    if (rn > 0.01) {
      const g = 1 + 0.2 * rn + 0.1 * ft,
        F = Walk.mean();
      for (const n in F) M.b[n].quaternion.copy(this.q1.copy(F[n]).slerp(M.b[n].quaternion, g));
      M.b.Belly.rotation.x += 0.07 * rn + 0.09 * ft;
      M.b.Neck.rotation.x -= 0.05 * rn + 0.06 * ft;
    }
    M.inner.rotation.z = (this.lean || 0) * rn;
    if (c > 0.01) {
      const w = c * (this.moving ? 0.58 : 1),
        q = M.play('cro', this.t / ANIM.cro.t, w);
      y = mix(y, q, w);
      if (this.moving) M.b.Belly.rotation.x += 0.25 * c;
    }
    if (this.fly > 0.01) {
      const w = this.fly * 0.85;
      M.play('fast', 0.28, w);
      for (let i = 0; i < 2; i++) {
        M.arms[i].rotation.z += (i ? 1 : -1) * 0.55 * this.fly;
      }
    }
    /* ступня, которая ниже, стоит на земле */ M.inner.position.y = (y - 1) * M.hip;
    M.position.set(this.x, (this.h || 0) + this.y0, this.z);
    /* на склоне каждая ступня стоит на своей высоте: верхняя нога согнута, таз чуть ниже */
    if (!this.fly && this.place === 'out' && (this.h || 0) > 1 && !(Kit.at(this.x, this.z, this.h + 1) > this.h - 0.2 && Alps.at(this.x, this.z) < this.h - 0.5)) {
      const s = Math.sin(M.rotation.y),
        k = Math.cos(M.rotation.y),
        H = [0, 1].map((i) => {
          const o = (Math.sign(M.legs[i].position.x) || (i ? -1 : 1)) * 0.13;
          return Alps.at(this.x + k * o, this.z - s * o);
        }),
        low = Math.min(...H);
      M.position.y += clamp(low - (this.h || 0), -0.3, 0);
      H.forEach((h, i) => {
        const a = Math.acos(clamp(1 - Math.min(0.34, h - low) / 0.9, 0, 1));
        if (a < 0.02) return;
        M.legs[i].rotation.x -= a;
        M.knees[i].rotation.x += a * 2;
      });
    }
    if (!this.fly && c > 0.02) {
      M.updateWorldMatrix(true, true);
      const a = this.v;
      let lo = 9;
      for (const n of ['FootL', 'FootR']) {
        M.b[n].getWorldPosition(a);
        lo = Math.min(lo, a.y - M.position.y);
      }
      M.inner.position.y -= lo - 0.105;
    }
  }
  /* средняя поза бега для рук и ног: от неё считается размах */
  static mean() {
    if (Walk.M) return Walk.M;
    const A = ANIM.fast,
      Q = Crew.quats('fast'),
      B = PEOPLE.c_p1.b.map((q) => q[0]),
      m = B.length,
      M = (Walk.M = {});
    for (const n of ['LegL', 'LegR', 'ArmL', 'ArmR']) {
      const k = B.indexOf(n),
        s = [0, 0, 0, 0];
      for (let i = 0; i < A.n; i++) {
        const o = (i * m + k) * 4,
          d =
            Q[o] * Q[k * 4] + Q[o + 1] * Q[k * 4 + 1] + Q[o + 2] * Q[k * 4 + 2] + Q[o + 3] * Q[k * 4 + 3] < 0
              ? -1
              : 1;
        for (let j = 0; j < 4; j++) s[j] += d * Q[o + j];
      }
      M[n] = new THREE.Quaternion(...s).normalize();
    }
    return M;
  }
  /* телефон в руке */
  call3(dt) {
    const M = this.man;
    if (!(this.tel > 0)) {
      if (this.cell) this.cell.visible = false;
      return;
    }
    if (this.tel < 90) this.tel -= dt;
    M.play(this.tel < 90 ? 'phone' : 'text', this.t / ANIM[this.tel < 90 ? 'phone' : 'text'].t, 0.95);
    if (!this.cell) {
      this.cell = new THREE.Mesh(
        Forge.join([
          [Paint.soft(0.075, 0.15, 0.012, 0.005), '#14181c', 0, 0, 0],
          [new THREE.BoxGeometry(0.064, 0.132, 0.002), '#7fc4ff', 0, 0, 0.007]
        ]),
        Kit.mat()
      );
      this.cell.position.set(-0.09, -0.02, 0.03);
      this.cell.rotation.set(0, 0, 1.4);
      M.b.HandR.add(this.cell);
      this.cell.renderOrder = 12;
    }
    this.cell.visible = true;
  }
  /* со стороны: камера за спиной, в здании держится внутри стен */
  outside(dt) {
    const A = this.app,
      M = this.man,
      f = this.film,
      hall = this.indoor,
      s = this.sit;
    A.view.foot = s || this.watch ? null : this;
    if (this.face !== undefined && !s) {
      let d = (this.face + Math.PI - M.rotation.y) % 6.283;
      if (d > 3.1416) d -= 6.283;
      if (d < -3.1416) d += 6.283;
      M.rotation.y += d * Math.min(1, dt * 11);
      this.lean = mix(this.lean || 0, clamp(-d * 0.35, -0.16, 0.16), Math.min(1, dt * 6));
    }
    this.k = Math.min(1, this.k + dt * 2.2);
    if (s) {
      M.position.set(s.x, 0, s.z);
      M.rotation.y = s.side ? (s.side > 0 ? Math.PI / 2 : -Math.PI / 2) : s.yaw ? 0 : Math.PI;
      M.play('sit', this.t / ANIM.sit.t);
      M.inner.position.y = s.y - M.hip + 0.12;
      this.x = s.x;
      this.z = s.z;
    } else if (this.air) Roam.hang(this, dt);
    else {
      this.pose(dt);
      if (!hall) Swim.step(this, dt);
      this.call3(dt);
    }
    if (this.hy === undefined) this.hy = 1.55 + (this.h || 0);
    this.hy +=
      ((s ? 1.1 : 1.55 - this.kl * 0.5) +
        (this.h || 0) +
        this.y0 * 0.45 -
        (this.hy === undefined ? 1.55 : this.hy)) *
      Math.min(1, dt * 9);
    if (this.watch) {
      const q = this.zone,
        X = -Math.sin(this.yaw),
        Z = -Math.cos(this.yaw),
        e = -this.pitch * 0.8;
      f.p.set(q.x, 20.5, q.z + 61);
      f.a.set(q.x + X * 40, 20.5 + (e - 0.3) * 40, q.z + 61 + Z * 40);
      f.f = 50;
      this.far.x = q.x;
      this.far.z = q.z;
      this.far.y = 2;
      return;
    }
    const h = this.hy,
      D = hall ? 4.2 : 5.4,
      e = this.pitch + 0.1;
    let k = 1;
    const X = Math.sin(this.yaw) * Math.cos(e),
      Z = Math.cos(this.yaw) * Math.cos(e),
      Y = Math.sin(e);
    for (let i = 2; i <= 8; i++) {
      const q = (i / 8) * D,
        x = this.x + X * q,
        z = this.z + Z * q;
      if (
        hall
          ? this.H.high(x, z) || x < this.H.X0 + 0.3 || x > this.H.X1 - 0.3 || z < this.H.Z0 + 0.3 || z > this.H.Z1 - 0.3
          : Kit.at(x, z, h + Y * q) > h + Y * q
      ) {
        k = Math.max(0.35, (i - 1) / 8);
        break;
      }
    }
    this.dk = this.dk === undefined ? k : this.dk + (k - this.dk) * Math.min(1, dt * (k < this.dk ? 14 : 3));
    const q = D * this.dk;
    f.p.set(
      this.x + X * q,
      Math.max(
        (hall ? 0 : Roam.bore(this.x, this.z) ? 0 : Math.max(0, Alps.at(this.x + X * q, this.z + Z * q))) +
          0.4,
        h + Y * q
      ),
      this.z + Z * q
    );
    f.a.set(this.x, h + 0.1, this.z);
    this.far.x = this.x;
    this.far.z = this.z;
    this.far.y = 2 + (hall ? 0 : this.h || 0);
    this.far.ride = 0;
    this.far.v = 0;
    this.far.head = -this.yaw / RAD;
    if (hall) this.H.step(dt);
    if (this.place === 'home') {
      this.far.x = Home.X;
      this.far.z = Home.Z;
    }
    if (this.place === 'mall') {
      /* мир за стенами считаем там, где стоит здание */
      this.far.x = A.mall.door[0];
      this.far.z = A.mall.door[1];
    }
    if (!hall && this.auto && this.h > 0.1) this.pitch += (0.32 - this.pitch) * Math.min(1, dt * 2);
    if (this.auto && !this.auto.end && !hall && !A.p.k.old) {
      let d = (this.face - this.yaw) % 6.283;
      if (d > 3.1416) d -= 6.283;
      if (d < -3.1416) d += 6.283;
      if (this.auto.i > 0) this.yaw += d * Math.min(1, dt * 0.7);
    }
    if (!hall) {
      const F = this.foot();
      this.stairs.position.set(F.sx, 0, F.sz);
      this.stairs.rotation.y = F.r;
      this.stairs.scale.set(1, (F.y - 0.1) / 4.42, 1);
      const b = 0.25 * Math.sin(this.t * 4);
      [
        [F.x, 3.4, F.z],
        [472, 5.4, -1215],
        [540, 5.4, -1200]
      ].forEach(([x, y, z], i) => {
        const t = this.tips[i],
          d = Math.hypot(x - this.x, z - this.z);
        t.visible = d > 5 && d < 700 && !this.auto && !this.zone;
        t.position.set(x, y + b + Math.min(18, d * 0.03), z);
        t.scale.setScalar(clamp(d / 22, 0.8, 9));
        t.rotation.y = this.t * 1.6;
      });
    }
    if (A.phone.cam && A.phone.eyes) A.phone.aim(f);
  }
}
