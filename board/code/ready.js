/* Board 121.5 — ready.js: Ready — экран загрузки. Телефон собирает шейдеры, загружает людей, салон и карту с первой секунды, пока игрок смотрит заставку.
   Каждую вещь рисуем по разу в крошечном окошке, поэтому в полёте рывков нет. Порядок: «Нажмите, чтобы продолжить», заставка со звуком, загрузка */
'use strict';

const Ready = {
  k: 0,
  look(c) {
    const e = document.querySelector('#load');
    if (e) e.className = c;
  },
  /* звук разрешён только после касания, поэтому заставка ждёт его */
  tap(app) {
    if (this.film && !this.seen && this.full && performance.now() - this.film0 > 900) {
      this.seen = performance.now();
      return;
    }
    if (this.film || !this.open) return;
    this.film0 = performance.now();
    app.sound.wake();
    this.film = true;
    this.look('show');
    app.sound.splash();
    this.dial(app);
    setTimeout(() => {
      if (this.seen) return;
      this.look('work');
      this.seen = performance.now();
    }, 5000);
  },
  /* герой крутит радио до 121.5 */
  dial(app) {
    const e = document.querySelector('#dial'),
      S = [118, 118.5, 119, 119.5, 120, 120.5, 121, 121.5];
    S.forEach((f, i) =>
      setTimeout(
        () => {
          e.textContent = f.toFixed(1);
          if (i === S.length - 1) e.classList.add('hit');
        },
        1950 + i * 125
      )
    );
  },
  bar(k, t) {
    this.k = k;
    const L = document.querySelector('#load');
    if (!L) return;
    L.style.setProperty('--k', k);
    L.querySelector('#pct').textContent = Math.round(k * 100) + '%';
    if (t) L.querySelector('#what').textContent = t;
  },
  rest(ms) {
    return new Promise((ok) => setTimeout(ok, ms || 24));
  },
  /* перерыв между кусками, чтобы заставка и полоска не замирали */
  gap() {
    return this.rest(24);
  },
  close(app) {
    if (app.ready) return;
    const v = app.view;
    v.size();
    app.last = performance.now();
    app.ready = true;
    /* новичок сразу попадает в небо, а не в меню */
    if (app.state === 'menu' && !app.view.film0 && First.need(app.cfg, app.purse.d)) app.leg.first.begin();
    StudioGift.board(app);
    /* настоящие записи двигателей, ветра и моря */
    const s = document.createElement('script');
    s.src = 'voice/snd.js';
    s.async = true;
    s.dataset.soft = '1';
    document.body.appendChild(s);
    Voice.load(Lang.is, Lang.is === 'ru' ? 13 : 12);
    const e = document.querySelector('#load');
    if (!e) return;
    e.classList.add('off');
    setTimeout(() => e.remove(), 600);
  },
  /* рисуем вещи кусками, чтобы полоска и кнопка не замирали */
  async draw(app, scene, cam, parts, from, to, text, on) {
    const r = app.view.r,
      all = [];
    scene.traverse((o) => {
      if ((o.isMesh || o.isPoints || o.isLine) && o.geometry && !o.warm) all.push(o);
    });
    const size = Math.ceil(all.length / parts) || 1;
    for (let i = 0; i < all.length; i += size) {
      /* греем шейдеры не дольше отведённого: остальное соберётся в полёте */
      if (!app.ready && performance.now() - this.t0 > (this.easy ? 6000 : 22000)) break;
      const now = new Set(all.slice(i, i + size)),
        undo = [];
      scene.traverse((o) => {
        if (o.isLight) return;
        const g = o.geometry,
          drawn = o.isMesh || o.isPoints || o.isLine;
        undo.push([
          o,
          o.visible,
          o.frustumCulled,
          o.isInstancedMesh ? o.count : 0,
          g && g.isInstancedBufferGeometry ? g.instanceCount : -1
        ]);
        o.visible = !drawn || now.has(o) || o.children.length > 0;
        if (!now.has(o)) return;
        o.warm = true;
        o.frustumCulled = false;
        if (o.isInstancedMesh && o.count === 0) o.count = 1;
        if (g.isInstancedBufferGeometry && g.instanceCount === 0) g.instanceCount = 1;
      });
      r.setScissorTest(true);
      r.setScissor(0, 0, 4, 4);
      r.setViewport(0, 0, 4, 4);
      r.clear();
      Slim.one = Slim.dirty = true;
      cam.updateMatrixWorld();
      Slim.pre(scene, cam);
      r.render(scene, cam);
      Slim.post();
      Slim.one = false;
      for (const [o, v, f, c, n] of undo) {
        o.visible = v;
        o.frustumCulled = f;
        if (o.isInstancedMesh) o.count = c;
        if (n >= 0) o.geometry.instanceCount = n;
      }
      r.setScissorTest(false);
      r.setViewport(0, 0, Stage.w, Stage.h);
      r.getContext().finish();
      this.bar(from + (to - from) * Math.min(1, (i + size) / all.length), text);
      if (on) on(Math.min(1, (i + size) / all.length));
      await this.gap(app);
    }
  },
  /* два прошлых запуска подряд оборвались сами: значит, телефону тяжело, запускаемся налегке.
     Если игрок просто закрыл страницу или игра обновилась, это не считается */
  lite() {
    let k = 0;
    try {
      k = Number(localStorage.getItem('gs.board.try') || 0);
      localStorage.setItem('gs.board.try', k + 1);
    } catch (e) {
      /* память закрыта */
    }
    addEventListener('pagehide', () => {
      if (this.done) return;
      try {
        localStorage.setItem('gs.board.try', k);
      } catch (e) {
        /* память закрыта */
      }
    });
    return k > 1;
  },
  async run(app) {
    const v = app.view,
      r = v.r;
    window.app0 = 1;
    this.t0 = performance.now();
    this.easy = this.lite();
    if (this.easy) {
      v.q = Math.min(0.85, window.devicePixelRatio || 1);
      Kit.eco = 2;
      v.size();
    }
    r.domElement.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      if (app.ready) return;
      this.done = true;
      try {
        localStorage.setItem('gs.board.try', 2);
      } catch (q) {
        /* память закрыта */
      }
      window.again('Телефону тяжело, запускаю налегке');
    });
    await this.rest(60);
    this.open = true;
    this.look('wait');
    try {
      this.bar(0.12, 'Рисуем горы и озеро');
      await app.world.pics;
      await this.gap(app);
      this.bar(0.2, 'Собираем салон');
      await this.gap(app);
      if (!app.story) app.story = new Story(app);
      await this.gap(app);
      this.bar(0.3, 'Вызываем пожарных и врачей');
      await this.gap(app);
      if (!app.rescue) app.rescue = new Rescue(app);
      await this.gap(app);
      if (!app.radar.map) app.radar.draw();
      if (!app.hall) app.hall = new Hall();
      app.walk.body();
      await this.gap(app);
      this.bar(0.4, 'Пассажиры садятся');
      await Promise.race([Promise.all(PeopleBox.wait), this.rest(6000)]);
      let n = 0;
      const M = Object.values(PeopleBox.mats).filter((m) => m.map);
      for (const m of M) {
        r.initTexture(m.map);
        if (++n % 4 === 0) {
          this.bar(0.4 + (0.1 * n) / M.length);
          await this.gap(app);
        }
      }
      await this.draw(app, app.world.scene, v.out, 14, 0.5, 0.86, 'Строим город и сажаем деревья');
      if (!app.hero.man.parent) app.pit.scene.add(app.hero.man);
      await this.draw(app, app.pit.scene, v.cam, 3, 0.86, 0.93, 'Проверяем приборы');
      await this.draw(app, app.story.cab.scene, v.cam, 3, 0.93, 0.97, 'Закрываем двери');
      await this.draw(app, app.hall.scene, v.cam, 3, 0.97, 1, 'Открываем аэропорт');
    } catch (e) {
      console.warn('подготовка', e);
    }
    this.bar(1, 'Готово');
    this.full = true;
    try {
      localStorage.removeItem('gs.board.try');
      sessionStorage.removeItem('gs.re');
    } catch (e) {
      /* память закрыта */
    }
    while (!this.seen) await this.rest(60);
    await this.rest(120);
    this.close(app);
    this.done = true;
  }
};
