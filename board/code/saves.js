/* Board 121.5 — saves.js: три места для сохранений и память о том, где ты остановился */
'use strict';

const Saves = {
  N: 3,
  /* что общее для всех трёх игр: звук, язык и графика */
  common: ['vol', 'sens', 'buzz', 'talk', 'fps', 'gfx', 'pull', 'lang'],
  get(k) {
    try {
      return localStorage.getItem(k);
    } catch (e) {
      return null; /* память закрыта */
    }
  },
  put(k, v) {
    try {
      localStorage.setItem(k, v);
    } catch (e) {
      /* память закрыта или полна */
    }
  },
  /* номер игры: первая живёт под старым именем, поэтому прежний прогресс никуда не делся */
  get slot() {
    const n = Number(this.get('gs.board.slot'));
    return n >= 1 && n <= this.N ? n : 1;
  },
  key(n) {
    return 'gs.board' + (n > 1 ? '.' + n : '');
  },
  read(n) {
    try {
      const d = JSON.parse(this.get(this.key(n || this.slot)) || 'null');
      return d && typeof d === 'object' && !Array.isArray(d) ? d : null;
    } catch (e) {
      return null;
    }
  },
  write(cfg) {
    if (this.lock) return;
    cfg.at = Date.now();
    this.put(this.key(this.slot), JSON.stringify(cfg));
  },
  /* перейти в другую игру. Пустая начинается с нуля, но с твоими настройками */
  pick(app, n) {
    if (n === this.slot) return app.act('back');
    this.keep(app);
    app.save();
    if (!this.read(n)) {
      const c = { at: Date.now() };
      for (const k of this.common) if (app.cfg[k] !== undefined) c[k] = app.cfg[k];
      this.put(this.key(n), JSON.stringify(c));
    }
    this.put('gs.board.slot', String(n));
    this.lock = true;
    location.reload();
  },
  /* стереть: первое нажатие спрашивает, второе стирает */
  drop(app, n) {
    if (this.sure !== n) {
      this.sure = n;
      $('#end').innerHTML = this.page(app);
      return;
    }
    this.sure = 0;
    try {
      localStorage.removeItem(this.key(n));
    } catch (e) {
      /* память закрыта */
    }
    if (n === this.slot) {
      this.lock = true;
      location.reload();
    } else $('#end').innerHTML = this.page(app);
  },
  /* где стоит герой и самолёт: запоминаем каждые несколько секунд и когда игру сворачивают */
  keep(app) {
    const p = app.p,
      w = app.walk;
    if (!p || !p.free || app.state === 'menu' || app.hold || p.gone || p.end || (app.trials && app.trials.cur)) return;
    const r = (v) => Math.round(v * 10) / 10,
      was = app.cfg.here,
      h = { r: Region.cur, k: p.kind };
    if (p.gnd && !p.lake) Object.assign(h, { px: r(p.x), pz: r(p.z), ph: r(p.head) });
    else if (was && was.r === h.r && was.px !== undefined && w.on)
      Object.assign(h, { px: was.px, pz: was.pz, ph: was.ph });
    if (w.on && w.place === 'out') {
      if ((w.h || 0) > 3 || w.fallen) return;
      Object.assign(h, { t: 'foot', x: r(w.x), z: r(w.z), a: r(w.yaw) });
    } else if (app.taxi.mode === 'ride') return;
    else if (w.on && w.place === 'hall') Object.assign(h, { t: 'foot', x: 470, z: -1215, a: 1.6 });
    else if (w.on && w.place === 'train') return;
    else if (p.gnd && !p.lake) h.t = 'cab';
    else if (p.air && p.y > 60)
      Object.assign(h, { t: 'air', x: r(p.x), z: r(p.z), y: r(Math.max(p.y, 250)), a: r(p.head), v: r(Math.max(p.v, 80)) });
    else return;
    app.cfg.here = h;
  },
  step(app, dt) {
    if ((this.left = (this.left || 0) - dt) > 0) return;
    this.left = 5;
    this.keep(app);
    app.save();
  },
  /* продолжить с того же места */
  back(app) {
    const h = app.cfg.here,
      p = app.p,
      w = app.walk,
      ok = (...L) => L.every((k) => Number.isFinite(h[k]));
    if (!h || h.r !== Region.cur) return false;
    if (ok('px', 'pz', 'ph') && Alps.at(h.px, h.pz) <= 0) {
      p.x = h.px;
      p.z = h.pz;
      p.head = h.ph;
    }
    if (h.t === 'air' && ok('x', 'y', 'z', 'a', 'v')) {
      const top = Alps.at(h.x, h.z) + 200;
      Object.assign(p, { x: h.x, z: h.z, y: Math.max(h.y, top), head: h.a, v: h.v, air: true, gnd: false });
      p.th = app.input.th = 0.62;
      app.keep();
      app.radio.clear();
      app.radio.say('С возвращением! Самолёт держит курс', 3.4, 0, 'Автопилот');
    } else if (h.t === 'foot' && ok('x', 'z', 'a')) {
      app.world.step(0.01, p);
      w.start();
      w.go('out');
      w.path([[h.x, h.z]], 0);
      w.auto = null;
      w.x = h.x;
      w.z = h.z;
      w.yaw = h.a;
      app.radio.clear();
      app.radio.say('С возвращением!', 2.4, 0, REGIONS[Region.cur].a);
    }
    return true;
  },
  /* «пешком, 5 минут назад» */
  ago(t) {
    const m = Math.round((Date.now() - t) / 60000);
    if (!(m >= 0)) return '';
    if (m < 2) return 'только что';
    if (m < 60) return `${m} мин назад`;
    if (m < 1440) return `${Math.round(m / 60)} ч назад`;
    return `${Math.round(m / 1440)} дн назад`;
  },
  place(d) {
    const h = d && d.here;
    if (!h || !REGIONS[h.r]) return 'Новая игра';
    return REGIONS[h.r].a + ', ' + { foot: 'пешком', cab: 'в самолёте', air: 'в полёте' }[h.t];
  },
  page(app) {
    let L = '';
    for (let n = 1; n <= this.N; n++) {
      const on = n === this.slot,
        d = on ? app.cfg : this.read(n),
        c = d && d.purse && d.purse.c;
      L += `<li class="${on ? 'rd' : ''}"><div><b>Игра ${n}${on ? ', эта' : ''}</b><span>${d ? this.place(d) : 'Пусто'}</span>${
        d && d.at ? ` <span class="ag">${this.ago(d.at)}</span>` : ''
      }</div>${d ? `<em class="cc">${Purse.coin}${(c || 0).toLocaleString('ru-RU')}</em>` : ''}${
        d ? `<button class="lk" data-do="drop:${n}">${this.sure === n ? 'Точно стереть?' : 'Стереть'}</button>` : ''
      }${on ? '' : `<button data-do="slot:${n}">${d ? 'Играть' : 'Начать'}</button>`}</li>`;
    }
    return `<header><h2>Сохранения</h2><p class="rank"><span>Игра сохраняется сама</span></p></header><ul class="list tall sv">${L}</ul><button class="go" data-do="back">Готово</button>`;
  }
};
