/* Board 121.5 — first.js: First — самый первый полёт. Самолёт уже в небе на закате, игрок пробует ручку и камеру,
   а садится автопилот. Проиграть нельзя, длится около двух минут. Ведёт его Flight, здесь только шаги и подсказки */
'use strict';

class First {
  constructor(leg) {
    this.leg = leg;
    this.app = leg.app;
  }
  /* новичок ещё ни разу не летал */
  static need(c, d) {
    return !c.first && !c.seen && !Object.keys(c.less || {}).length && !(d.st.fly || 0);
  }
  begin() {
    const A = this.app,
      c = A.cfg;
    if (!this.leg.sky) this.leg.sky = Object.assign({}, c.trouble);
    c.first = 1;
    c.help = Object.assign(c.help || {}, { fly: 1 });
    A.save();
    this.i = -1;
    return this.leg.begin({ from: Region.cur, to: Region.cur, start: 'air', kind: 'liner', w: { dusk: true }, fault: '', lesson: -1 }).then(() => {
      /* без маршрута: сразу на прямой к полосе и не спеша */
      Object.assign(this.leg, { k: 'final', i: this.leg.L.length, ask: true });
      Object.assign(A.p, { y: 430, v: 96, x: this.leg.lx(this.leg.R.X) - 260, z: this.leg.R.z + 8200 });
      A.input.start(0.12);
      A.outside(true);
      Object.assign(A.view.o2, { a: 0.55, A: 0.75, e: 0.1, E: 0.16, d: A.view.o2.D * 0.95 });
      this.go(0);
    });
  }
  /* шаги: что написать, что подсветить и когда готово */
  get steps() {
    const A = this.app,
      p = A.p,
      down = A.cfg.pull;
    return [
      ['Это твой самолёт', '', () => this.t > 4.5, 'Добро пожаловать в небо. Самолёт уже летит, просто смотри'],
      ['Веди ручку влево', '#stick', () => p.bank < -13, 'Ручка слева внизу. Поведи её влево', 'left'],
      ['Теперь вправо', '#stick', () => p.bank > 13, 'Отлично. Теперь вправо', 'right'],
      [down ? 'Потяни ручку вниз' : 'Веди ручку вверх', '#stick', () => p.gam > 3.5, 'Подними нос, самолёт полетит выше', down ? 'down' : 'up'],
      ['Нажми на камеру', '#b-view', () => A.view.ext, 'Хорошо летишь! Посмотри на самолёт снаружи'],
      ['Красиво?', '', () => this.t > 6, 'Камеру можно крутить пальцем'],
      ['Полоса впереди', '', () => !!this.home, 'Вечер, пора домой. Дальше может вести автопилот'],
      ['Автопилот садится', '', () => false, 'Самолёт сам летит к огням полосы. Нажимай на камеру и смотри']
    ];
  }
  go(i) {
    const A = this.app;
    this.i = i;
    this.t = 0;
    if (i === 0) this.home = this.slow = 0;
    if (i === 1) A.outside(false);
    if (i > 1 && i < 5) A.sound.beep(880, 0.09, 0.05);
    this.leg.talk(this.steps[i][3], 4.6, 'Инструктор');
  }
  step(dt, p) {
    if (this.i < 0) return;
    const L = this.leg,
      H = this.app.desk.hold;
    this.t += dt;
    if (this.steps[this.i][2]()) this.go(this.i + 1);
    if (this.app.fast && !this.slow && L.k !== 'route' && L.rel().along < 2300) {
      this.slow = 1;
      this.app.fast = false;
    }
    if (H.on || p.gnd) return;
    /* включил автопилот сам, раньше подсказки, — тоже хорошо */
    /* второй пилот не даёт опуститься низко или задеть гору */
    const need = Math.max(L.over(p), p.y < 230 ? (230 - p.y) * 0.06 : -90);
    if (need > p.gam) {
      p.gam += (need - p.gam) * Math.min(1, dt * 1.6);
      if (need > 0) L.once('keep', 'Второй пилот помогает держать высоту', 3, 'Инструктор');
    }
    if (this.i > 0 && this.i < 6 && (L.rel().along < 2600 || L.time > 100)) this.go(6);
  }
  /* автопилот ведёт домой: если полоса близко или сбоку, сначала разворот по кругу */
  land() {
    const L = this.leg,
      A = this.app,
      p = A.p,
      H = A.desk.hold,
      q = L.rel(),
      e = L.R.head ? 1 : -1,
      s = Math.sign(p.x - L.lx(L.R.X)) || 1,
      off = Math.abs(((p.head - L.R.head + 540) % 360) - 180);
    this.home = 1;
    /* по кругу летим быстро, а саму посадку смотрим не торопясь */
    A.fast = true;
    p.gearOn = true;
    p.flap = 3;
    A.input.start(0.4);
    Object.assign(H, { on: true, at: true, alt: 400, spd: Math.round((L.ref * KMH * 1.12) / 10) * 10 });
    if (q.along > 3600 && Math.abs(q.side) < 2000 && off < 70 && p.y < (q.along + 280) * 0.0524 + 130) {
      L.i = L.L.length;
      L.k = 'final';
      H.lat = H.ver = 'app';
    } else {
      L.k = 'route';
      L.L = [
        [L.R.X + 1700 * s, L.R.z - e * 2500, 400, 'КРУГ1'],
        [L.R.X + 1700 * s, L.R.z - e * 6200, 400, 'КРУГ2'],
        [L.R.X, L.R.z - e * 7300, 400, 'КРУГ3']
      ];
      if (p.z > L.R.z + 2300) L.L.shift();
      L.i = 0;
      H.lat = 'nav';
      H.ver = 'alt';
    }
    A.desk.draw();
    A.sound.click();
  }
  /* плашка вверху и огонёк вокруг того, что нажать */
  html() {
    const q = this.steps[Math.max(0, this.i)];
    this.leg.e.classList.add('big');
    for (const k of ['#stick', '#b-view']) {
      const e = $(k),
        on = q[1] === k;
      if (e.classList.contains('hey') !== on) e.classList.toggle('hey', on);
    }
    $('#stick').dataset.go = q[1] === '#stick' ? q[4] : '';
    return (
      `<p><b>${q[0]}</b></p>` +
      (this.i === 7 ? `<div><button class="ck${this.app.fast ? ' ok' : ''}" data-do="leg:fast">Время ×4</button></div>` : '') +
      (this.i === 6 ? '<button class="ask" data-do="leg:home">Автопилот, посади нас</button>' : '') +
      (this.i > 0 && this.i < 6 ? '<div><button class="ck w" data-do="leg:skip">Пропустить</button></div>' : '')
    );
  }
  stop() {
    this.i = -1;
    for (const k of ['#stick', '#b-view']) $(k).classList.remove('hey');
    $('#stick').dataset.go = '';
    this.leg.e.classList.remove('big');
  }
  card() {
    return `<h2 class="rh">Первый полёт <b class="st3">${icon('ok')}</b></h2><p class="word">Ты управлял лайнером, а он довёз всех домой. Теперь попробуй взлететь сам: второй пилот подскажет каждый шаг.</p><div class="row"><button data-do="leg:done">В меню</button><button class="go" data-do="lesson:3">Взлететь самому</button></div>`;
  }
}
