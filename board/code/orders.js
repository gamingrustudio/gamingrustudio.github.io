/* Board 121.5 — orders.js: Orders — заказы свободного полёта: урок, почта, парашютисты, пожар, пассажиры и экскурсия.
   Стрелка наверху показывает, куда лететь, столб света стоит на месте. Один заказ в день платит вдвое */
'use strict';

const ORDERS = {
  school: { n: 'Первый урок', t: 'Взлёт, поворот и автопилот. Подскажу каждый шаг', pay: 75 },
  mail: { n: 'Почта в посёлок', t: 'Сбрось три посылки рядом со столбом света', pay: 75, r: 90, fall: 14 },
  jump: {
    n: 'Парашютисты',
    t: 'Поднимись выше 300 метров и высади троих над лугом',
    pay: 85,
    r: 120,
    fall: 22,
    min: 300
  },
  fire: { n: 'Пожар в лесу', t: 'Набери воду на озере и залей огонь', pay: 130, r: 200 },
  trip: { n: 'Пассажиры', t: 'Отвези людей в соседний город и мягко сядь', pay: 120 },
  tour: { n: 'Экскурсия', t: 'Покажи гостям четыре красивых места', pay: 80, r: 420 }
};
const LESSON = [
  'Подними рычаг тяги до самого верха',
  'Разгонись и веди ручку вверх',
  'Набери 200 метров',
  'Поверни к столбу света',
  'Включи автопилот и выбери город',
  'Готово! Дальше он сам долетит и сядет'
];

class Orders {
  constructor(app) {
    this.app = app;
    this.q = null;
    this.L = [];
    this.t = 0;
    this.e = $('#order');
    this.b = $('#b-drop');
  }
  /* рейс дня одинаковый у всех: его выбирает дата */
  day() {
    const d = Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5),
      K = ['mail', 'fire', 'tour', 'jump', 'trip'];
    return { d, k: K[(d * 7 + 3) % K.length] };
  }
  twice(k) {
    const D = this.day();
    return D.k === k && this.app.purse.d.daily !== D.d;
  }
  list() {
    const st = this.app.purse.d.st,
      K = Object.keys(ORDERS).filter(
        (k) => !(k === 'school' && st.school) && !(k === 'fire' && REGIONS[Region.cur].snow) && !(k === 'trip' && !Region.has(Region.cur - 1) && !Region.has(Region.cur + 1))
      );
    return K.sort((a, b) => (b === 'school') - (a === 'school') || this.twice(b) - this.twice(a));
  }
  page() {
    return `<header><h2>Заказы</h2><div class="coins">${Purse.coin}<b>${this.app.purse.d.c.toLocaleString('ru-RU')}</b></div></header><ul class="list tall">${this.list()
      .map((k) => {
        const o = ORDERS[k],
          x2 = this.twice(k),
          on = this.q && this.q.k === k;
        return `<li class="${x2 ? 'rd' : ''}"><div><b>${o.n}${x2 ? ' <s>Рейс дня, вдвое больше</s>' : ''}</b><span>${o.t}</span></div><button data-do="${on ? 'order-no' : 'order:' + k}">${on ? 'Отменить' : `Взять ${o.pay * (x2 ? 2 : 1)}`}</button></li>`;
      })
      .join('')}</ul><button class="go" data-do="resume">Закрыть</button>`;
  }
  /* место и вещи заказа */
  start(k) {
    this.stop();
    this.app.leg.stop();
    const A = this.app,
      p = A.p,
      R = Math.random,
      q = (this.q = { k, o: ORDERS[k], reg: Region.cur, step: 0, n: 3, hit: 0, x2: this.twice(k) }),
      far = (P) => P.filter(([x, z]) => Math.hypot(x - p.x, z - p.z) > 900),
      pick = (P) => {
        const L = far(P);
        return (L.length ? L : P)[Math.floor(R() * (L.length || P.length))];
      };
    if (k === 'mail') [q.x, q.z] = pick(VILLAGES);
    else if (k === 'jump')
      [q.x, q.z] = pick([
        [0, 2600],
        [80, 4000],
        [100, 8700],
        [-60, 7000]
      ]);
    else if (k === 'fire') {
      [q.x, q.z] = pick([
        [-1330, 7300],
        [1280, 6300],
        [-1420, 4300],
        [1330, 4700]
      ]);
      q.heat = 100;
      q.water = 0;
      if (p.kind !== 'fire') {
        A.lend('fire');
        A.radio.say('Дали тебе пожарный самолёт. Сначала на озеро за водой', 4.5, 0);
      }
      if (p.gnd || p.y < 60) {
        Object.assign(p, {
          x: 200,
          y: 420,
          z: 9300,
          head: -8,
          gam: 0,
          bank: 0,
          pitch: 0,
          v: 95,
          gnd: false,
          gear: 0,
          gearOn: false,
          kx: 0,
          kz: 0
        });
        A.input.start(0.55);
        A.outside(true);
        A.view.near3 = 1;
      }
    } else if (k === 'trip') {
      const L = [Region.cur - 1, Region.cur + 1].filter((i) => Region.has(i));
      q.to = L[Math.floor(R() * L.length)];
    } else if (k === 'tour') {
      const h = REGIONS[Region.cur].horns
          .slice()
          .sort((a, b) => Math.hypot(a[0], a[1] - 2000) - Math.hypot(b[0], b[1] - 2000))[0],
        v = VILLAGES[Math.floor(R() * 3)];
      q.P = [
        ['Озеро', Lake.x, Lake.z],
        ['Посёлок', v[0], v[1]],
        ['Центр города', 1500, 700],
        ['Высокая гора', h[0], h[1]]
      ];
    } else if (k === 'school') {
      q.x = -500;
      q.z = 1200;
      if (!p.gnd) {
        A.walk.stop();
        A.stand();
        A.input.start(0);
        A.outside(true);
      }
    }
    if (k !== 'fire')
      A.radio.say(
        q.to !== undefined ? `Пассажиры на борту. Летим в город ${REGIONS[q.to].n}` : q.o.t,
        4.5,
        0
      );
    this.mark();
    this.show(true);
  }
  stop() {
    this.q = null;
    for (const i of this.L) i.m.parent && i.m.parent.remove(i.m);
    this.L = [];
    if (this.g && this.g.parent) this.g.parent.remove(this.g);
    this.e.hidden = this.b.hidden = true;
  }
  /* столб света с кольцом на земле */
  mark() {
    if (!this.g) {
      const g = (this.g = new THREE.Group()),
        m = (o, c) =>
          new THREE.MeshBasicMaterial({
            color: c,
            transparent: true,
            opacity: o,
            depthWrite: false,
            side: THREE.DoubleSide,
            fog: false
          }),
        a = (this.beam = new THREE.Mesh(
          new THREE.CylinderGeometry(1, 1, 1, 16, 1, true),
          m(0.34, '#ffd24a')
        )),
        r = (this.ring = new THREE.Mesh(new THREE.RingGeometry(0.93, 1, 48), m(0.8, '#ffb000')));
      r.rotation.x = -Math.PI / 2;
      a.renderOrder = r.renderOrder = 41;
      a.frustumCulled = r.frustumCulled = false;
      g.add(a, r);
    }
    if (this.g.parent !== this.app.world.scene) this.app.world.scene.add(this.g);
  }
  aim() {
    const q = this.q;
    if (q.k === 'tour') return q.P[q.step].slice(1);
    if (q.k === 'trip') return [(q.to - Region.cur) * Region.span, -600];
    if (q.k === 'fire' && q.water < 100) return [Lake.x, Lake.z];
    if (q.k === 'school' && q.step !== 3) return null;
    return [q.x, q.z];
  }
  /* сброс: посылка, парашютист или вода */
  drop() {
    const q = this.q,
      A = this.app,
      p = A.p;
    if (!q || p.gnd || p.gone) return;
    const h = p.head * RAD,
      vx = Math.sin(h) * p.v,
      vz = -Math.cos(h) * p.v;
    if (q.k === 'fire') {
      if (q.water < 100) {
        A.radio.say('Бак пустой. Пролети низко над озером', 3, 0);
        return;
      }
      q.water = 0;
      q.pour = 1.1;
      const d = Math.hypot(p.x + vx * 0.9 - q.x, p.z + vz * 0.9 - q.z),
        up = p.y - Alps.at(q.x, q.z),
        k = clamp(1 - (d - 70) / 150, 0, 1) * clamp(1.5 - up / 420, 0, 1);
      q.heat -= k * 65;
      A.sound.burst(2400, 400, 1.6, 0.8);
      setTimeout(() => {
        if (this.q !== q) return;
        if (q.heat <= 0) this.done(1, 'Пожар потушен!');
        else
          A.radio.say(
            k > 0.55
              ? 'Попал! Ещё воды'
              : k > 0.1
                ? 'Зацепил край. Набери ещё'
                : 'Мимо. Сбрасывай ниже и ближе к дыму',
            3.4,
            0
          );
      }, 1500);
      return;
    }
    if (q.n <= 0) return;
    if (q.o.min && p.y < q.o.min) {
      A.radio.say('Низко. Парашют не успеет открыться', 3, 1);
      return;
    }
    q.n--;
    const m = this.thing(q.k);
    m.position.set(p.x, p.y - 2, p.z);
    A.world.scene.add(m);
    this.L.push({ m, vx, vy: -3, vz, t: 0, h });
    A.sound.burst(1800, 300, 0.35, 0.6);
  }
  thing(k) {
    const G = this.geo || (this.geo = {});
    if (!G[k]) {
      const dome = new THREE.SphereGeometry(4.4, 14, 6, 0, Math.PI * 2, 0, Math.PI * 0.42),
        L = [[dome, k === 'mail' ? '#ff7a1a' : '#2f8cff', 0, 5.4, 0]];
      for (const [x, z] of [
        [3, 0],
        [-3, 0],
        [0, 3],
        [0, -3]
      ]) {
        const c = new THREE.CylinderGeometry(0.05, 0.05, 6.6, 4);
        c.rotateZ(x ? Math.sign(x) * -0.44 : 0);
        c.rotateX(z ? Math.sign(z) * 0.44 : 0);
        L.push([c, '#f2f2f2', x / 2, 4.1, z / 2]);
      }
      if (k === 'mail')
        L.push(
          [Paint.soft(2.2, 1.8, 2.2, 0.15), '#b98a4e', 0, 0, 0],
          [Paint.soft(2.3, 0.35, 2.3, 0.05), '#e6463c', 0, 0, 0]
        );
      else
        L.push(
          [new THREE.CapsuleGeometry(0.42, 1.1, 4, 8), '#e8b23a', 0, 0.2, 0],
          [new THREE.SphereGeometry(0.36, 10, 8), '#f4f4f4', 0, 1.35, 0],
          [new THREE.CapsuleGeometry(0.2, 0.9, 3, 6), '#26313c', 0.24, -1, 0],
          [new THREE.CapsuleGeometry(0.2, 0.9, 3, 6), '#26313c', -0.24, -1, 0]
        );
      G[k] = Forge.join(L);
    }
    const m = new THREE.Mesh(
      G[k],
      this.mat || (this.mat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }))
    );
    m.renderOrder = 12;
    return m;
  }
  /* сел самолёт: пассажиры выходят */
  landed(v) {
    const q = this.q;
    if (!q) return;
    if (q.k === 'trip' && Region.cur === q.to)
      this.done(
        (v < 1.5 ? 1 : v < 4 ? 0.8 : 0.5) * (this.app.auto2.on ? 0.5 : 1),
        v < 1.5 ? 'Пассажиры хлопают!' : 'Долетели'
      );
  }
  done(k, t) {
    const q = this.q,
      A = this.app,
      B = A.purse,
      D = this.day();
    if (!q) return;
    const n = Math.round(q.o.pay * k * (q.x2 ? 2 : 1));
    if (q.x2) B.d.daily = D.d;
    B.add(q.k === 'school' ? 'school' : 'order');
    if (q.k === 'fire') B.add('fires');
    if (q.k === 'mail' || q.k === 'jump') B.add('drops', q.hit);
    this.stop();
    B.pay(n, q.o.n);
    A.radio.say(t, 3.6, 0);
    A.sound.beep(784, 0.1, 0.07);
    A.sound.beep(988, 0.1, 0.07, 0.11);
    A.sound.beep(1318, 0.22, 0.07, 0.22);
    A.buzz([30, 40, 30]);
  }
  step(dt) {
    const A = this.app,
      p = A.p,
      q = this.q;
    if (!q) return;
    if (!p.free) {
      this.stop();
      return;
    }
    const here = Region.cur === q.reg,
      fx = A.wreck.fx,
      R = () => Math.random() - 0.5;
    this.t += dt;
    if (this.g.parent !== A.world.scene) this.mark();
    for (const i of this.L) {
      i.t += dt;
      const m = i.m,
        f = Math.exp(-dt * (i.t > 0.5 ? 1.7 : 0.2));
      i.vx *= f;
      i.vz *= f;
      i.vy += (-(i.t > 0.5 ? q.o.fall : 30) - i.vy) * Math.min(1, dt * 2);
      m.position.x += i.vx * dt;
      m.position.z += i.vz * dt;
      m.position.y += i.vy * dt;
      m.scale.setScalar(clamp(i.t * 1.6, 0.35, 1) * 1.5);
      m.rotation.y += dt * 0.5;
      m.rotation.x = Math.sin(this.t * 2 + i.vx) * 0.12;
      const g = Math.max(Alps.at(m.position.x, m.position.z), Kit.at(m.position.x, m.position.z));
      if (m.position.y < g + 1.6) {
        i.down = true;
        A.world.scene.remove(m);
        const d = Math.hypot(m.position.x - q.x, m.position.z - q.z),
          ok = d < q.o.r;
        if (ok) q.hit++;
        A.radio.say(
          d < q.o.r / 3
            ? 'Точно в цель!'
            : ok
              ? 'Попал!'
              : this.late(m, q, i.h)
                ? 'Мимо. Сбрасывай раньше'
                : 'Мимо. Сбрасывай позже',
          2.6,
          0
        );
        if (ok) A.sound.beep(1046, 0.12, 0.06);
      }
    }
    if (this.L.some((i) => i.down)) {
      this.L = this.L.filter((i) => !i.down);
      if (!this.L.length && q.n <= 0) {
        if (q.hit) {
          this.done(q.hit / 3, q.hit === 3 ? 'Все три на месте!' : `На месте ${q.hit} из 3`);
          return;
        }
        q.n = 3;
        A.radio.say('Держи ещё три. Подлетай ниже и медленнее', 3.6, 0);
      }
    }
    if (q.k === 'fire' && here) {
      const y = Alps.at(q.x, q.z),
        w = q.heat / 100;
      if (Math.hypot(p.x - q.x, p.z - q.z) < 9000) {
        this.f = (this.f || 0) + dt * (10 + 16 * w);
        while (this.f > 1) {
          this.f--;
          const a = Math.random() < 0.45 ? 0 : 1;
          fx.add(
            a,
            q.x + R() * 90 * w,
            y + 4,
            q.z + R() * 90 * w,
            R() * 4,
            a ? 20 : 9,
            R() * 4,
            a ? 22 : 18,
            a ? 130 : 44,
            a ? 8.5 : 1.7
          );
          if (a) {
            const s = fx.L[fx.L.length - 1];
            s.up = 1;
            s.vx = 3;
          }
        }
      }
      if (q.water < 100 && !p.gnd && p.y < 16 && Lake.wet(p.x, p.z, -14)) {
        q.water = Math.min(100, q.water + dt * 45);
        const h = p.head * RAD;
        for (let i = 0; i < 2; i++)
          fx.add(
            4,
            p.x - Math.sin(h) * 8 + R() * 7,
            1,
            p.z + Math.cos(h) * 8 + R() * 7,
            R() * 14,
            9 + Math.random() * 7,
            R() * 14,
            2,
            9,
            0.9
          );
        if (q.water >= 100) {
          A.radio.say('Полный бак! Лети на дым и сбрасывай', 3.6, 0);
          A.sound.beep(988, 0.15, 0.07);
        }
      }
      if (q.pour > 0) {
        q.pour -= dt;
        const h = p.head * RAD;
        for (let i = 0; i < 4; i++)
          fx.add(
            4,
            p.x + R() * 8,
            p.y - 1,
            p.z + R() * 8,
            Math.sin(h) * p.v * 0.75 + R() * 8,
            -8,
            -Math.cos(h) * p.v * 0.75 + R() * 8,
            4,
            22,
            2.2
          );
      }
    }
    if (q.k === 'tour' && here && !p.gnd) {
      const [n, x, z] = q.P[q.step];
      if (Math.hypot(p.x - x, p.z - z) < (n === 'Высокая гора' ? 900 : q.o.r)) {
        A.sound.beep(1174, 0.1, 0.06);
        A.sound.beep(1568, 0.14, 0.06, 0.09);
        if (++q.step >= q.P.length) {
          this.done(1, 'Гости в восторге!');
          return;
        }
        A.radio.say(n + '. Красота! Теперь: ' + q.P[q.step][0], 3.4, 0);
      }
    }
    if (q.k === 'school') {
      const ok = [
        A.input.th > 0.8,
        !p.gnd && p.y > 15,
        p.y > 200,
        Math.hypot(p.x - q.x, p.z - q.z) < 400,
        A.auto2.on
      ][q.step];
      if (ok) {
        q.step++;
        A.sound.beep(988, 0.1, 0.06);
        if (q.step >= 5) {
          this.done(1, LESSON[5]);
          return;
        }
        A.radio.say(LESSON[q.step], 4, 0);
      }
    }
    const a = this.aim(),
      g = this.g;
    g.visible = !!a && q.k !== 'trip' && here && !(A.walk.on && A.walk.place === 'hall');
    if (g.visible) {
      const [x, z] = a,
        r = q.k === 'mail' || q.k === 'jump' ? q.o.r : 60,
        d = Math.hypot(p.x - x, p.z - z);
      g.position.set(x, Alps.at(x, z) + 0.6, z);
      this.ring.scale.set(r, r, 1);
      this.ring.visible = q.k === 'mail' || q.k === 'jump';
      const w = clamp(d * 0.006, 3, 26);
      this.beam.scale.set(w, 1400, w);
      this.beam.position.y = 700;
      this.beam.material.opacity = 0.2 + 0.08 * Math.sin(this.t * 3) + clamp(d / 9000, 0, 0.2);
    }
    if (performance.now() - (this.ht || 0) > 120) {
      this.ht = performance.now();
      this.show();
    }
  }
  /* посылка перелетела цель или не долетела: смотрим вдоль полёта */
  late(m, q, h) {
    return (m.position.x - q.x) * Math.sin(h) - (m.position.z - q.z) * Math.cos(h) > 0;
  }
  show() {
    const q = this.q,
      A = this.app,
      p = A.p;
    if (!q) return;
    const a = this.aim();
    this.e.hidden = false;
    let t = '',
      d = 0;
    if (a) {
      const off = (q.reg - Region.cur) * (q.k === 'trip' ? 0 : Region.span),
        dx = a[0] + off - p.x,
        dz = a[1] - p.z;
      d = Math.hypot(dx, dz);
      this.e.querySelector('svg').style.transform = `rotate(${Math.atan2(dx, -dz) / RAD - p.head}deg)`;
    }
    this.e.querySelector('svg').style.visibility = a ? '' : 'hidden';
    if (q.k === 'school') t = LESSON[q.step];
    else if (q.k === 'trip') t = REGIONS[q.to].n;
    else if (q.k === 'tour') t = `${q.P[q.step][0]}, ${q.step + 1} из 4`;
    else if (q.k === 'fire')
      t =
        q.water < 100
          ? q.water > 0
            ? `Набираем воду ${Math.round(q.water)}%`
            : 'Пролети над озером ниже 15 м'
          : `Залей огонь. Осталось ${Math.max(1, Math.round(q.heat))}%`;
    else t = `Осталось ${q.n}, попаданий ${q.hit}`;
    const set = (s, v) => {
      const e = this.e.querySelector(s);
      if (e.textContent !== v) e.textContent = v;
    };
    set('b', q.o.n);
    set('span', t);
    set(
      'em',
      a ? (d > 950 ? (d / 1000).toFixed(1).replace('.', ',') + ' км' : Math.round(d / 10) * 10 + ' м') : ''
    );
    this.b.hidden =
      !(q.k === 'fire' ? q.water >= 100 : (q.k === 'mail' || q.k === 'jump') && q.n > 0) || p.gnd;
    this.b.classList.toggle('call', !!a && d < (q.k === 'fire' ? 260 : q.o.r * 1.5));
  }
}
