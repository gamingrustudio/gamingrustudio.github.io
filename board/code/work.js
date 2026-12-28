/* Board 121.5 — work.js: Work — работа в городе: таксист, курьер и пожарный. Без спешки: времени сколько угодно,
   платят за расстояние и за аккуратную езду */
'use strict';

const WORKS = {
  taxi: ['Таксист', 'Возьми пассажира и довези до места', 'cab', '#f2c12e', 3],
  post: ['Курьер', 'Развези четыре посылки на велосипеде', 'bike', '#0a84ff', 4],
  fire: ['Пожарный', 'Доезжай до пожара и потуши его', 'fire', '#ff453a', 1]
};
/* служебные машины: в гараже их не видно */
for (const [k, v] of [
  ['cab', ['Такси', '', 0, 0, 'taxi', '#ffffff']],
  ['fire', ['Пожарная машина', '', 0, 0, '', '#ffffff']]
])
  Object.defineProperty(GARAGE, k, { value: v, enumerable: false });
RIDES.cab = ['Такси', 50, 11, 4.6, 1.95];
const RIDERS = ['Спасибо, что приехал!', 'Мне в центр, пожалуйста', 'Поедем спокойно, я не спешу', 'Какой красивый город', 'Можно музыку потише?', 'Я сегодня в гости'];

class Work {
  constructor(app) {
    this.app = app;
    this.e = $('#work');
    this.t = 0;
  }
  /* страница в телефоне */
  page() {
    const q = this.q;
    return `<ul class="list">${Object.entries(WORKS)
      .map(
        ([k, [n, t, , c]]) =>
          `<li><i class="rn" style="background:${c}">${n[0]}</i><div><b>${n}</b><span>${t}</span></div>${
            q && q.k === k ? '<button data-do="work:stop">Закончить</button>' : `<button data-do="work:${k}">Начать</button>`
          }</li>`
      )
      .join('')}</ul>`;
  }
  act(v) {
    const A = this.app,
      w = A.walk;
    if (v === 'stop') {
      this.stop(true);
      A.phone.close();
      return;
    }
    if (v === 'water') return this.pour();
    if (!w.on || w.place !== 'out' || w.ride || (w.h || 0) > 1 || A.taxi.mode === 'ride') {
      A.radio.say('Сначала выйди на улицу', 2.4, 1, 'Работа');
      return;
    }
    A.phone.close();
    this.stop();
    const [n, , car, , count] = WORKS[v];
    const m = Roam.spawn(car);
    if (!m) return;
    this.car = m;
    this.q = { k: v, n, left: count, all: count, sum: 0, step: 0, soft: 100 };
    $('#hud').classList.add('job');
    this.next();
    A.radio.say({ taxi: 'Машина рядом. Садись, первый пассажир уже ждёт', post: 'Велосипед рядом, посылки в сумке', fire: 'Машина рядом. Садись и включай сирену!' }[v], 3.6, 0, n);
  }
  /* точки у дорог: остановки автобусов по всему городу. Ближние берём чаще */
  spot(min, max) {
    const w = this.app.walk,
      x = w.ride ? w.ride.x : w.x,
      z = w.ride ? w.ride.z : w.z,
      L = Bus.spots(this.app)
        .map((q) => [q, Math.hypot(q[1] - x, q[2] - z)])
        .filter((q) => q[0] !== this.last)
        .sort((a, b) => a[1] - b[1]);
    const G = L.filter((q) => q[1] > min && q[1] < max),
      P = G.length ? G : L.slice(1, 4),
      s = P[Math.floor(Math.random() * P.length)][0];
    this.last = s;
    return s;
  }
  next() {
    const q = this.q,
      s = this.spot(q.step ? 500 : 60, q.k === 'post' ? 1500 : 2600);
    q.x = s[1];
    q.z = s[2];
    q.to = STOPS[s[0]];
    q.d = Math.hypot(q.x - this.me()[0], q.z - this.me()[1]);
    if (q.k === 'fire') {
      q.heat = 100;
      /* костёр ставим на свободное место рядом с целью */
      q.fx = q.x + 7;
      q.fz = q.z;
      for (let i = 0; i < 12; i++) {
        const a = i * 0.524,
          x = q.x + Math.cos(a) * 9,
          z = q.z + Math.sin(a) * 9;
        if (this.app.walk.stuck(x, z, 0, 5, 5, 'own', 0)) continue;
        q.fx = x;
        q.fz = z;
        break;
      }
      this.flames();
    }
  }
  me() {
    const w = this.app.walk;
    return w.ride ? [w.ride.x, w.ride.z, w.ride.r, Math.abs(w.ride.v)] : [w.x, w.z, w.yaw, 0];
  }
  /* столб света над целью */
  beam() {
    if (!this.g) {
      const m = (o, c) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, side: THREE.DoubleSide, fog: false }),
        a = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 90, 14, 1, true), m(0.24, '#ffd24a')),
        r = new THREE.Mesh(new THREE.RingGeometry(4.4, 5, 40), m(0.85, '#ffb000'));
      a.position.y = 45;
      r.rotation.x = -Math.PI / 2;
      r.position.y = 0.08;
      a.renderOrder = r.renderOrder = 41;
      this.g = new THREE.Group();
      this.g.add(a, r);
    }
    const S = this.app.world.scene;
    if (this.g.parent !== S) S.add(this.g);
    return this.g;
  }
  /* мягкое пятно: из таких складываются огонь, дым и вода */
  puff(color, light) {
    if (!this.dot) {
      const c = document.createElement('canvas'),
        g = c.getContext('2d');
      c.width = c.height = 64;
      const r = g.createRadialGradient(32, 32, 2, 32, 32, 31);
      r.addColorStop(0, 'rgba(255,255,255,1)');
      r.addColorStop(0.45, 'rgba(255,255,255,.55)');
      r.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = r;
      g.fillRect(0, 0, 64, 64);
      this.dot = new THREE.CanvasTexture(c);
    }
    const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.dot, color, transparent: true, depthWrite: false }));
    if (light) m.material.blending = THREE.AdditiveBlending;
    m.renderOrder = 42;
    return m;
  }
  /* огонь и дым на месте пожара, струя воды от машины */
  flames() {
    if (!this.f) {
      this.f = new THREE.Group();
      this.fire = [];
      this.smoke = [];
      this.jet = [];
      for (let i = 0; i < 7; i++) this.smoke.push(this.puff('#3c3c40'));
      for (let i = 0; i < 16; i++) this.fire.push(this.puff('#ff7a1e', true));
      for (let i = 0; i < 12; i++) this.jet.push(this.puff('#cfe8f8'));
      this.f.add(...this.smoke, ...this.fire, ...this.jet);
    }
    this.app.world.scene.add(this.f);
    this.f.visible = true;
  }
  burn(dt, x, z) {
    const q = this.q,
      f = 0.25 + (0.75 * q.heat) / 100,
      gx = q.fx,
      t = this.t;
    this.f.position.set(gx, 0, q.fz);
    /* языки поднимаются, сужаются и краснеют */
    this.fire.forEach((m, i) => {
      const u = (t * 1.1 + i / 16) % 1,
        a = i * 2.4,
        r = 1.5 * f * (1 - u * 0.8) * (0.4 + (i % 4) * 0.2);
      m.position.set(Math.cos(a) * r + Math.sin(t * 5 + i) * 0.16, 0.5 + u * 4.6 * f, Math.sin(a) * r);
      m.scale.set(2.5 * f * (1 - u * 0.75), 3.4 * f * (1 - u * 0.6), 1);
      m.material.color.setHSL(0.115 - u * 0.1, 1, 0.56 - u * 0.16);
      m.material.opacity = 0.9 * (1 - u) * Math.min(1, u * 8);
    });
    this.smoke.forEach((m, i) => {
      const u = (t * 0.22 + i / 7) % 1;
      m.position.set(u * 5, 3 + u * 20, u * 3);
      m.scale.setScalar((2.5 + u * 8) * f);
      m.material.opacity = 0.5 * (1 - u) * Math.min(1, u * 5);
    });
    this.spray = Math.max(0, (this.spray || 0) - dt);
    this.jet.forEach((m, i) => {
      m.visible = this.spray > 0;
      if (!m.visible) return;
      const u = (t * 1.6 + i / 12) % 1;
      m.position.set((x - gx) * (1 - u), 2.6 * (1 - u) + 7 * u * (1 - u) + 0.6 * u, (z - q.fz) * (1 - u));
      m.scale.setScalar(0.5 + u * 1.7);
      m.material.opacity = 0.75;
    });
  }
  /* одна кнопка у пожара: струя воды. Держать не нужно, просто нажимай */
  pour() {
    const q = this.q;
    if (!q || q.k !== 'fire') return;
    q.heat = Math.max(0, q.heat - 9);
    this.spray = 0.5;
    this.app.sound.burst(2600, 1500, 0.5, 0.4);
    this.app.buzz(10);
    if (q.heat <= 0) this.pay(50, 'Пожар потушен');
  }
  pay(n, t) {
    const A = this.app,
      q = this.q;
    n = Math.round(n);
    q.sum += n;
    A.purse.add('work');
    A.purse.pay(n, t);
    q.left--;
    q.step = 0;
    if (q.left > 0) this.next();
    else {
      A.radio.say(`Смена закончена. Заработано ${q.sum}`, 4, 0, q.n);
      this.stop();
    }
  }
  /* стоим у цели */
  reach() {
    const A = this.app,
      q = this.q;
    if (q.k === 'taxi') {
      if (!q.step) {
        q.step = 1;
        q.soft = 100;
        A.sound.touch(0.5);
        A.radio.say(RIDERS[Math.floor(Math.random() * RIDERS.length)], 3, 0, 'Пассажир');
        this.next();
        q.road = q.d;
      } else {
        const tip = q.soft > 85 ? 1.3 : q.soft > 50 ? 1 : 0.6;
        A.sound.touch(0.5);
        A.radio.say(q.soft > 85 ? 'Отлично доехали, спасибо!' : q.soft > 50 ? 'Спасибо, приехали' : 'Ох, ну и поездка', 3, 0, 'Пассажир');
        this.pay((6 + q.road * 0.01) * tip, 'Поездка');
      }
    } else if (q.k === 'post') {
      A.radio.say(['Спасибо, я ждал эту посылку', 'Как быстро!', 'Хорошего дня, курьер'][Math.floor(Math.random() * 3)], 2.6, 0, 'Клиент');
      this.pay(6 + q.d * 0.007, 'Посылка доставлена');
    }
  }
  stop(say) {
    if (!this.q) return;
    if (say) this.app.radio.say(`Смена закончена. Заработано ${this.q.sum}`, 3, 0, this.q.n);
    this.q = null;
    this.e.hidden = true;
    $('#hud').classList.remove('job', 'pour');
    this.key = '';
    if (this.g) this.g.visible = false;
    if (this.f) this.f.visible = false;
    $('#pour').hidden = true;
  }
  step(dt) {
    const q = this.q;
    if (!q) return;
    const A = this.app,
      w = A.walk;
    this.t += dt;
    /* вышел в поезд, самолёт или другой город: смена закончилась */
    if (!w.on || A.taxi.mode === 'ride' || A.rail.on || A.hold || w.place === 'cab') return this.stop();
    const [x, z, r, v] = this.me(),
      dx = q.x - x,
      dz = q.z - z,
      d = Math.hypot(dx, dz),
      g = this.beam();
    g.visible = true;
    g.position.set(q.x, 0, q.z);
    g.children[0].material.opacity = 0.24 * Math.min(1, Math.max(0, (d - 8) / 30));
    g.children[1].scale.setScalar(1 + 0.08 * Math.sin(this.t * 4));
    /* пассажир не любит ударов и резких торможений */
    if (q.k === 'taxi' && q.step) {
      const a = Math.abs(v - (this.v0 || 0)) / Math.max(dt, 0.01);
      if (a > 22 && this.v0 > 6) q.soft = Math.max(0, q.soft - 18);
    }
    this.v0 = v;
    const need = q.k === 'taxi' ? !!w.ride && w.ride === this.car : true;
    if (q.k !== 'fire' && need && d < 12 && v < 1.2) this.reach();
    if (!this.q) return;
    if (q.k === 'fire') {
      this.burn(dt, x, z);
      const b = $('#pour');
      b.hidden = d > 26;
      $('#hud').classList.toggle('pour', d <= 26);
    }
    this.hud(d, Math.atan2(dx, -dz) + r);
  }
  hud(d, a) {
    const q = this.q,
      t =
        q.k === 'taxi'
          ? q.step
            ? `Вези: ${Lang.t(q.to)}`
            : `Забери: ${Lang.t(q.to)}`
          : q.k === 'post'
            ? `Посылка: ${Lang.t(q.to)}`
            : q.heat < 100
              ? `Огонь ${Math.round(q.heat)}%`
              : `Пожар: ${Lang.t(q.to)}`;
    this.e.hidden = false;
    this.e.querySelector('svg').style.transform = `rotate(${a}rad)`;
    const k = `${q.n} ${q.all - q.left + 1} из ${q.all}|${t}|${d > 950 ? (d / 1000).toFixed(1).replace('.', ',') + ' км' : Math.round(d / 10) * 10 + ' м'}`;
    if (k === this.key) return;
    this.key = k;
    const [b, s, m] = k.split('|');
    this.e.querySelector('b').textContent = b;
    this.e.querySelector('span').textContent = s;
    this.e.querySelector('em').textContent = m;
  }
}
