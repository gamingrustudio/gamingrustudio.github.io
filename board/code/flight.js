/* Board 121.5 — flight.js: Flight — настоящий рейс от посадки пассажиров до отчёта.
   Диспетчер даёт разрешения, пилот проходит проверки, ловит курс и глиссаду, слышит высоту и получает разбор посадки */
'use strict';

const RUNS = {
  /* порог полосы, куда летим при посадке (head), длина */
  north: { n: 'Главный аэропорт', x: 0, z: 0, head: 0, len: 3000 },
  south: { n: 'Южный аэропорт', x: 100, z: 8750, head: 180, len: 1600 }
};

class Flight {
  constructor(app) {
    this.app = app;
    this.on = false;
    this.e = $('#leg');
    this.html = '';
  }
  get far() {
    return this.app.p.z > 6000;
  }
  /* сколько дают: за настоящий полёт больше */
  start() {
    const A = this.app,
      p = A.p,
      S = this.far,
      side = Math.random() < 0.5 ? -1 : 1,
      W = p.w || {};
    A.orders.stop();
    A.auto2.stop();
    A.walk.stop();
    A.stand();
    this.on = true;
    this.t = 0;
    this.k = 'board';
    this.S = S;
    this.side = side;
    /* садимся на другом конце: из главного аэропорта в южный и обратно */
    this.R = S ? RUNS.north : RUNS.south;
    Object.assign(p, S ? { x: 100, z: 10310, head: 0 } : { x: 0, z: -2920, head: 180 });
    Object.assign(p, { flap: 0, failed: false, stall: false, load: 1, spin: 0, hand: true });
    p.fuel = 5200;
    const w = W.storm ? 11 : W.wind ? 8 : 1.5 + Math.random() * 3,
      a = Math.random() * 6.283;
    /* ветер: откуда дует и с какой силой. В воздухе он сносит самолёт */
    this.wind = [Math.round(((a / RAD + 360) % 360) / 10) * 10 || 360, Math.round(w)];
    p.breeze = [-Math.sin(a) * w, Math.cos(a) * w];
    A.desk.on.belts = A.desk.on.lights = false;
    A.desk.draw();
    this.people = 58 + Math.floor(Math.random() * 70);
    this.seat = 0;
    this.n = 214 + ((A.purse.d.st.fly || 0) % 700) + 1;
    this.L = this.path();
    this.i = 0;
    this.good = 0;
    this.said = {};
    this.out = 0;
    this.ask = false;
    this.fail = (A.purse.d.st.fly || 0) > 1 && Math.random() < 0.28;
    A.input.start(0);
    A.view.head = [0, 0, 0];
    this.talk(`Рейс ${this.n}: ${S ? RUNS.south.n : RUNS.north.n} – ${this.R.n}. Идёт посадка`, 4, 'Лена', 0, 'Добро пожаловать на борт');
  }
  stop() {
    if (!this.on && !this.g) return;
    this.on = false;
    this.e.hidden = true;
    $('#hud').classList.remove('leg');
    this.html = '';
    if (this.g && this.g.parent) this.g.parent.remove(this.g);
    const p = this.app.p;
    if (p) {
      p.hand = false;
      p.breeze = null;
      p.failed = false;
    }
  }
  /* точки маршрута: x, z, высота */
  path() {
    const s = this.side;
    return this.S
      ? [
          [650 * s, 6400, 420],
          [0, 4300, 240]
        ]
      : [
          [850 * s, 1900, 420],
          [100, 4200, 252]
        ];
  }
  /* v — что произнести голосом, если в тексте есть числа */
  talk(t, s, who, loud, v) {
    const R = this.app.radio;
    if (v) R.v = v;
    R.say(t, s || 3.4, loud ? 1 : 0, who || 'Диспетчер');
  }
  once(k, ...a) {
    if (this.said[k]) return false;
    this.said[k] = 1;
    this.talk(...a);
    return true;
  }
  /* скорость захода: на треть больше той, при которой крыло перестаёт держать */
  get ref() {
    return this.app.p.low * 1.36;
  }
  /* где мы относительно посадочной полосы: along — сколько до порога, side — в стороне от оси */
  rel() {
    const p = this.app.p,
      R = this.R,
      s = R.head ? 1 : -1;
    return { along: (R.z - p.z) * s, side: (p.x - R.x) * (R.head ? -1 : 1) };
  }
  /* курсовой маяк и глиссада: отклонения от -1 до 1. Рисует главный экран */
  ils() {
    if (!this.on || !['route', 'final', 'land'].includes(this.k)) return null;
    const q = this.rel(),
      d = q.along + 280,
      p = this.app.p;
    if (d < 60 || d > 9000) return null;
    return {
      loc: clamp(Math.atan2(q.side, d) / RAD / 3, -1, 1),
      gs: clamp((Math.atan2(p.y, d) / RAD - 3) / 0.9, -1, 1),
      d: q.along
    };
  }
  /* список проверок на этом этапе: ключ, подпись, готово ли */
  list() {
    const A = this.app,
      p = A.p,
      on = A.desk.on,
      v = Math.round(this.ref * KMH);
    if (this.k === 'prep')
      return [
        ['belts', 'Ремни', on.belts],
        ['lights', 'Фары', on.lights],
        ['flap', 'Закрылки 1', p.flap >= 1 && p.flap < 3]
      ];
    if (this.k === 'climb')
      return [
        ['gear', 'Убрать шасси', !p.gearOn],
        ['flap0', 'Убрать закрылки', p.flap === 0]
      ];
    if (this.k === 'final' || this.k === 'land')
      return [
        ['gear', 'Шасси', p.gear >= 1],
        ['flap', 'Закрылки 3', p.flap >= 3],
        ['', v + ' км/ч', Math.abs(p.v * KMH - v) < 28]
      ];
    return [];
  }
  /* нажали на пункт списка или на кнопку диспетчера */
  act(k) {
    const A = this.app,
      p = A.p;
    if (k === 'start') return this.start();
    if (k === 'again') {
      $('#end').hidden = true;
      A.state = 'fly';
      $('#hud').hidden = false;
      return this.start();
    }
    if (k === 'done') {
      $('#end').hidden = true;
      A.state = 'fly';
      $('#hud').hidden = false;
      A.input.start(0);
      return;
    }
    if (!this.on) return;
    if (k === 'stop') return this.stop();
    if (k === 'belts' || k === 'lights') {
      A.desk.on[k] = !A.desk.on[k];
      A.desk.draw();
      A.sound.click();
    } else if (k === 'gear') {
      if (!p.gnd) p.gearOn = !p.gearOn;
      A.sound.click();
    } else if (k === 'flap') {
      if (p.v * KMH > 420) return this.talk('Рано: закрылки только ниже 420 км/ч', 2.6, 'Приборы', 1);
      p.flap = Math.min(3, p.flap + 1);
      A.sound.click();
    } else if (k === 'flap0') {
      p.flap = Math.max(0, p.flap - 1);
      A.sound.click();
    } else if (k === 'ask') this.request();
  }
  request() {
    const [d, w] = this.wind;
    if (this.k === 'prep') {
      const bad = this.list().filter((q) => !q[2]);
      if (bad.length) return this.talk('Сначала: ' + bad.map((q) => q[1].toLowerCase()).join(', '), 3, 'Второй пилот');
      this.k = 'wait';
      this.t = 0;
      this.talk(`Борт ${this.n}, готов к взлёту`, 2, 'Ты', 0, 'Готов к взлёту');
    } else if ((this.k === 'final' || this.k === 'land') && !this.ask) {
      this.ask = true;
      this.talk(`Борт ${this.n}, ветер ${d} градусов, ${w} м/с. Посадку разрешаю`, 4, 0, 0, 'Посадку разрешаю');
    }
  }
  /* каждый кадр */
  step(dt) {
    const A = this.app,
      p = A.p;
    if (!this.on) return this.offer();
    if (!p || !p.free || p.gone || A.walk.on || Region.cur !== (this.reg = this.reg === undefined || this.k === 'board' ? Region.cur : this.reg)) {
      this.stop();
      return;
    }
    if (A.wreck.dead > 0) {
      this.stop();
      return this.talk('Рейс прерван. Отдохни и начни снова, когда захочешь', 4, 'Второй пилот');
    }
    this.t += dt;
    const f = this['is_' + this.k];
    if (f) f.call(this, dt, p, A);
    if (!this.on) return;
    p.fuel = Math.max(0, p.fuel - (0.35 + Math.max(0, p.th) * 2.6) * dt);
    if (!p.gnd) this.warn(dt, p);
    this.marks(p);
    this.draw(p);
  }
  is_board(dt) {
    this.seat = Math.min(this.people, this.seat + dt * 16);
    this.app.p.v = 0;
    if (this.seat >= this.people && this.t > 3) {
      this.k = 'prep';
      this.talk('Все на местах, двери закрыты. Проверяем самолёт', 3.4, 'Лена');
    }
  }
  is_prep(dt, p) {
    if (p.v > 9) this.once('early', 'Стой! Взлёт ещё не разрешали', 3, 0, 1);
    p.v = Math.min(p.v, 10);
  }
  is_wait(dt, p) {
    p.v = Math.min(p.v, 10);
    if (this.t < 2.4) return;
    this.k = 'roll';
    this.talk(`Борт ${this.n}, ветер ${this.wind[0]} градусов, ${this.wind[1]} м/с. Взлёт разрешаю`, 4.4, 0, 0, 'Взлёт разрешаю');
  }
  is_roll(dt, p) {
    if (p.v > p.up * 0.8) this.once('v1', 'Рубеж', 1.2, 'Второй пилот');
    if (p.v > p.up) this.once('vr', 'Подъём!', 1.6, 'Второй пилот');
    if (!p.gnd && p.y > 12) {
      this.k = 'climb';
      this.talk('Набираем. Убирай шасси', 3, 'Второй пилот');
    }
  }
  is_climb(dt, p) {
    this.follow(p);
    if (p.y > 150 && !p.gearOn && p.flap === 0) {
      this.k = 'route';
      this.talk(`Борт ${this.n}, набирайте 420 метров. Идите через кольцо`, 4, 0, 0, 'Набирайте высоту. Идите через кольцо');
    } else if (p.y > 260) this.k = 'route';
  }
  is_route(dt, p, A) {
    this.follow(p);
    if (this.i > 0 && this.fail && !p.failed) {
      p.failed = true;
      A.sound.alarm();
      A.sound.burst(700, 60, 1.2, 1);
      this.talk('Правый двигатель отказал! Держи тягу больше, садимся', 4.6, 'Второй пилот', 1);
    }
    if (this.i >= this.L.length) {
      this.k = 'final';
      if (!p.failed) this.talk(`Борт ${this.n}, до полосы ${(this.rel().along / 1000).toFixed(1).replace('.', ',')} км. Заходите на посадку`, 4, 0, 0, 'Полоса перед вами. Заходите на посадку');
    }
  }
  is_final(dt, p) {
    const q = this.rel();
    if (q.along < 2300) this.once('list', 'Шасси и закрылки проверь', 2.6, 'Второй пилот');
    if (q.along < 1500 && !this.ask) this.request();
    if (p.y < 115 && q.along < 2400) {
      const I = this.ils(),
        ok = I && Math.abs(I.loc) < 0.6 && Math.abs(I.gs) < 0.8 && Math.abs(p.v - this.ref) < 11 && p.gear >= 1;
      this.stable = ok;
      this.k = 'land';
      this.talk(ok ? 'Заход хороший. Садимся' : 'Заход неровный. Поправь или уходи на второй круг', 3, 'Второй пилот');
    }
    if (q.along < -this.R.len * 0.6) this.again();
  }
  is_land(dt, p) {
    const q = this.rel();
    if (q.along < 900 && !this.ask) this.request();
    /* высота вслух: по ней пилот понимает, когда выравнивать */
    for (const h of [100, 50, 30, 20, 10, 5])
      if (p.y < h + 1 && p.y > h - 6 && !this.said['h' + h]) {
        this.said['h' + h] = 1;
        /* только голосом: на экране и так видно высоту */
        const A = this.app;
        if (A.radio.voice) A.radio.voice({ 100: 'Сто', 50: 'Пятьдесят', 30: 'Тридцать', 20: 'Двадцать', 10: 'Десять', 5: 'Пять' }[h]);
        return;
      }
    if (p.y < 8 && p.th > 0.14) this.once('idle', 'Малый газ!', 1.4, 'Приборы');
    if (q.along < -this.R.len * 0.62 && p.y > 12) this.again();
  }
  is_stop(dt, p, A) {
    /* коснулись и снова взлетели */
    if (!p.gnd && p.y > 15) return this.again();
    if (p.v < 12 || this.t > 24) {
      p.v = 0;
      A.input.start(0);
      this.report();
    }
  }
  /* второй круг: снова к кольцам */
  again() {
    this.k = 'climb';
    this.L = this.path();
    this.i = 0;
    this.ask = false;
    this.app.purse.add('round');
    for (const k of Object.keys(this.said)) if (k[0] === 'h' || k === 'idle' || k === 'list') delete this.said[k];
    this.talk('Уходим на второй круг. Это правильно: торопиться некуда', 4);
  }
  /* идём по точкам маршрута */
  follow(p) {
    const q = this.L[this.i];
    if (!q) return;
    const h = p.head * RAD,
      dx = q[0] - p.x,
      dz = q[1] - p.z,
      d = Math.hypot(dx, dz),
      on = dx * Math.sin(h) - dz * Math.cos(h);
    if (d < 150 && Math.abs(p.y - q[2]) < 90) {
      this.good++;
      this.app.sound.beep(784, 0.1, 0.06);
      this.app.sound.beep(1046, 0.16, 0.06, 0.1);
      this.i++;
    } else if (d < 750 && on < -60) this.i++;
    if (this.k === 'climb' && this.i > 0) this.k = 'route';
  }
  /* самолёт сам предупреждает об опасности */
  warn(dt, p) {
    this.quiet = (this.quiet || 0) - dt;
    if (this.quiet > 0) return;
    const h = p.head * RAD,
      T = 4.5 * p.v,
      up = Alps.at(p.x + Math.sin(h) * T, p.z - Math.cos(h) * T) - 20 > p.y + p.vs * 4.5,
      say = (t, s) => {
        this.talk(t, 1.8, 'Приборы', 1);
        this.app.sound.alarm();
        this.quiet = s;
      };
    if (up) say('Земля! Вверх!', 3);
    else if (p.vs < -9 && p.y < 260) say('Скорость снижения!', 3.4);
    else if (Math.abs(p.bank) > 48) say('Крен!', 3.4);
    else if ((this.k === 'land' || this.k === 'final') && p.y < 130 && !p.gearOn) say('Шасси!', 3.4);
  }
  /* коснулись земли */
  down(vs) {
    if (!this.on || !['final', 'land', 'route', 'climb'].includes(this.k)) return;
    const p = this.app.p,
      q = this.rel();
    this.land = {
      vs,
      side: Math.abs(q.side),
      zone: -q.along,
      v: p.v,
      ref: this.ref,
      bank: Math.abs(p.bank),
      on: Math.abs(q.side) < 30 && -q.along > -20 && -q.along < this.R.len
    };
    this.k = 'stop';
    this.t = 0;
    this.talk('Касание! Тягу на ноль, тормозим', 2.6, 'Второй пилот');
  }
  /* отчёт: каждая строка оценена от 1 до 5 */
  report() {
    const A = this.app,
      L = this.land,
      p = A.p,
      g = (v, M) => {
        const i = M.findIndex((q) => v <= q);
        return i < 0 ? 1 : 5 - i;
      },
      zone = !L.on ? 1 : L.zone < 90 ? 3 : g(L.zone, [560, 760, 980, 1250]),
      rows = [
        ['Мягкость', L.vs.toFixed(1).replace('.', ',') + ' м/с', g(L.vs, [1.2, 2, 3.2, 5])],
        ['От оси', L.on ? Math.round(L.side) + ' м' : 'мимо', L.on ? g(L.side, [4, 9, 16, 24]) : 1],
        ['От торца', L.on ? Math.round(L.zone) + ' м' : 'мимо', zone],
        ['Скорость', Math.round(L.v * KMH) + ' км/ч', g(Math.abs(L.v - L.ref), [5, 9, 14, 22])],
        ['Крен', Math.round(L.bank) + '°', g(L.bank, [2, 5, 9, 14])],
        ['Маршрут', this.good + ' из ' + this.L.length, 3 + Math.min(2, this.good)]
      ];
    let m = rows.reduce((a, q) => a + q[2], 0) / rows.length;
    if (!L.on) m = Math.min(m, 2);
    const stars = m > 4.4 ? 3 : m > 3.3 ? 2 : 1,
      hard = !!p.failed,
      pay = Math.round(150 * (m / 5) * (hard ? 1.7 : 1) * (A.cfg.real ? 1 : 0.6)),
      best = A.purse.d.st.flyBest || 0,
      n = Math.round(m * 20),
      word = !L.on
        ? 'Сели мимо полосы, но все целы'
        : L.vs < 1.2
          ? 'Пассажиры даже не заметили касания'
          : L.vs < 2.4
            ? 'Пассажиры аплодируют'
            : L.vs < 4
              ? 'Немного тряхнуло, но все довольны'
              : 'Жёстко. Кто-то уронил чай';
    A.purse.add('fly');
    A.purse.add('order');
    A.purse.most('flyBest', n);
    this.stop();
    A.purse.pay(pay, 'Рейс выполнен');
    A.save();
    A.input.stop();
    A.state = 'end';
    $('#aim').hidden = true;
    A.radio.clear();
    $('#hud').hidden = true;
    const e = $('#end');
    e.className = 'card';
    e.hidden = false;
    e.innerHTML = `<h2 class="rh">Рейс выполнен <b class="st3">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</b></h2><p class="word">${word}${hard ? '. И всё это на одном двигателе!' : ''}</p><ul class="rep">${rows
      .map(([a, b, c]) => `<li><span>${a}</span><b>${b}</b><i class="g${c}">${c}</i></li>`)
      .join('')}</ul><p class="sum"><b>${n} из 100</b><span>${n > best ? 'Новый рекорд' : 'Рекорд ' + best}</span><b>${Purse.coin}${pay}</b></p><div class="row"><button data-do="leg:done">Готово</button><button class="go" data-do="leg:again">Ещё рейс</button></div>`;
  }

  /* ---------- что видно ---------- */
  /* кольца маршрута и световой коридор к полосе */
  marks(p) {
    if (!this.g) {
      const m = (this.g = new THREE.InstancedMesh(
        new THREE.TorusGeometry(1, 0.045, 6, 30),
        new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.8, depthWrite: false, fog: false }),
        10
      ));
      m.frustumCulled = false;
      m.whole = true;
      m.renderOrder = 41;
      m.setColorAt(0, new THREE.Color('#ffffff'));
    }
    const m = this.g,
      S = this.app.world.scene,
      o = this.o || (this.o = new THREE.Object3D()),
      c = this.c || (this.c = new THREE.Color());
    if (m.parent !== S) S.add(m);
    let n = 0;
    const put = (x, y, z, r, a, k) => {
      o.position.set(x, y, z);
      o.rotation.set(0, a, 0);
      o.scale.set(r, r, r);
      o.updateMatrix();
      m.setMatrixAt(n, o.matrix);
      m.setColorAt(n++, c.set(k));
    };
    if (this.k === 'climb' || this.k === 'route') {
      const q = this.L[this.i];
      if (q) put(q[0], q[2], q[1], Math.max(75, Math.hypot(q[0] - p.x, q[1] - p.z) * 0.035), Math.atan2(q[0] - p.x, q[1] - p.z), '#ffc42e');
    } else if (this.k === 'final' || this.k === 'land') {
      const R = this.R,
        s = R.head ? -1 : 1,
        q = this.rel(),
        I = this.ils(),
        k = I && Math.abs(I.loc) < 0.4 && Math.abs(I.gs) < 0.55 ? '#35e06a' : '#ffc42e';
      for (let i = 0; i < 9; i++) {
        const d = 420 + i * 430;
        if (d > q.along - 60) break;
        put(R.x, (d + 280) * Math.tan(3 * RAD), R.z + d * s, 20 + i * 2.6, 0, k);
      }
    }
    m.count = n;
    m.visible = n > 0;
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }
  /* на земле без дела: кнопка «Начать рейс» */
  offer() {
    const A = this.app,
      p = A.p,
      ok = A.state === 'fly' && p && p.free && p.gnd && p.v < 3 && !p.lake && !p.gone && !A.walk.on && !A.orders.q && !A.auto2.on && !p.k.old && onPort(p.x, p.z);
    this.show(ok ? '<button class="ask" data-do="leg:start">Начать рейс</button>' : '');
  }
  show(h) {
    if (h === this.html) return;
    this.html = h;
    this.e.innerHTML = h;
    this.e.hidden = !h;
    $('#hud').classList.toggle('leg', !!h && this.on);
  }
  draw(p) {
    const T = {
        board: ['Посадка пассажиров', `${Math.floor(this.seat)} из ${this.people}`],
        prep: ['Проверка перед взлётом', 'Нажми пункты и запроси взлёт'],
        wait: ['Ждём диспетчера', ''],
        roll: ['Взлёт', p.v < p.up ? 'Тягу до упора' : 'Ручку на себя'],
        climb: ['Набор высоты', 'Лети в кольцо'],
        route: ['Маршрут', 'Лети в кольцо'],
        final: ['Заход на посадку', 'Держись в коридоре'],
        land: ['Посадка', p.y < 22 ? 'Плавно подними нос' : 'Держись в коридоре'],
        stop: ['Пробег', 'Тягу на ноль']
      }[this.k],
      q = this.L[this.i],
      run = this.k === 'final' || this.k === 'land',
      to = run ? [this.R.x, this.R.z] : this.k === 'climb' || this.k === 'route' ? q : null;
    let a = '',
      sub = T[1];
    if (to) {
      const d = Math.hypot(to[0] - p.x, to[1] - p.z),
        r = ((Math.atan2(to[0] - p.x, p.z - to[1]) / RAD - p.head + 540) % 360) - 180;
      a = `<svg viewBox="0 0 24 24" style="transform:rotate(${Math.round(r / 4) * 4}deg)"><path d="M12 2.5l7.5 18.5-7.5-4.5-7.5 4.5z"/></svg>`;
      sub += ', ' + (d > 950 ? (d / 1000).toFixed(1).replace('.', ',') + ' км' : Math.round(d / 50) * 50 + ' м');
    }
    const L = this.list()
        .map(([k, n, ok]) => `<button class="ck${ok ? ' ok' : ''}" ${k ? `data-do="leg:${k}"` : ''}>${n}</button>`)
        .join(''),
      b = this.k === 'prep' ? 'Запросить взлёт' : run && !this.ask ? 'Запросить посадку' : '';
    this.show(
      `<p>${a}<b>${T[0]}</b><span>${sub}</span></p>${L ? `<div>${L}</div>` : ''}${b ? `<button class="ask" data-do="leg:ask">${b}</button>` : ''}`
    );
  }
}
