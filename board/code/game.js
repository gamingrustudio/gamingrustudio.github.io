/* Board 121.5 — game.js: App связывает всё вместе. Черновик: одна посадка, три сложности и четыре неприятности */
'use strict';

const $ = (s) => document.querySelector(s);
const WHY = {
  house: ['Задели здание', 'Город справа от полосы. Держись огней и не уходи в сторону.'],
  hill: ['Задели гору', 'Держись середины долины. Если Марк кричит про гору, сразу уходи в другую сторону.'],
  gear: ['Шасси не вышло', 'Колёса были убраны. Нажми «Шасси» заранее, выход занимает три секунды.'],
  miss: ['Мимо полосы', 'Смотри на ось полосы и поправляй курс заранее, маленькими движениями.'],
  hard: ['Слишком жёсткая посадка', 'У самой земли плавно подними нос, чтобы самолёт опускался медленнее.'],
  side: ['Съехал с полосы', 'После касания держи самолёт по центру ручкой.'],
  long: ['Полоса кончилась', 'Садись ближе к началу полосы и сразу включай тормоз и реверс.'],
  far: ['Полоса осталась позади', 'Держись огней: два белых и два красных.']
};

/* места для свободного полёта: имя, x, высота, z, курс */
const SITES = [
  ['Долина', 200, 520, 8800, -4],
  ['Озеро', 380, 120, 6700, -25],
  ['Посёлок', -900, 130, 5200, 10],
  ['Город', 1500, 190, 1500, -15],
  ['Аэропорт', 60, 130, 500, 12],
  ['Перрон', 250, 45, -500, 0],
  ['Горы', -2300, 900, 3000, -60],
  ['Пик над долиной', -300, 1500, -4600, -14],
  ['Южный аэропорт', 100, 140, 11300, 0]
];

/* как называть приборы в подсказках */
const NAMES = {
  th: 'Тяга',
  gear: 'Шасси',
  flap: 'Закрылки',
  spoil: 'Щитки',
  freqUp: 'Радио: 121.5',
  ap: 'Автопилот',
  park: 'Тормоз стоянки',
  fireL: 'Огонь левый',
  fireR: 'Огонь правый',
  ext: 'Тушить',
  tab: 'Планшет',
  power: 'Питание'
};

class App {
  constructor() {
    const base = {
      mode: 'easy',
      trouble: {},
      pull: false,
      real: true,
      aid: true,
      vol: 0.7,
      sens: 0.5,
      buzz: true,
      talk: true,
      fps: false,
      gfx: 'auto',
      kind: 'liner'
    };
    this.cfg = Object.assign({}, base);
    try {
      Object.assign(this.cfg, Saves.read() || {});
    } catch (e) {
      /* первая игра */
    }
    /* мир сразу строим там, где остановился игрок */
    {
      const h = this.cfg.here;
      Region.open = this.cfg.open || {};
      /* кто уже гулял в другой долине до появления замков, тому она остаётся открытой */
      if (!this.cfg.open && h && typeof h === 'object' && h.r !== Region.home) for (let i = Math.min(h.r, Region.home); i <= Math.max(h.r, Region.home); i++) Region.open[i] = 1;
      this.cfg.open = Region.open;
      if (h && typeof h === 'object' && this.cfg.free && Region.has(h.r)) Region.cur = h.r;
      else if (h && typeof h !== 'object') delete this.cfg.here;
    }
    /* с версии 0.48 настоящий полёт включён сразу. Кто хочет проще, выключит в настройках */
    if (!this.cfg.sim) {
      this.cfg.sim = 1;
      this.cfg.real = true;
    }
    if (!MODES[this.cfg.mode]) this.cfg.mode = 'easy';
    if (!this.cfg.trouble || typeof this.cfg.trouble !== 'object') this.cfg.trouble = {};
    {
      const c = this.cfg;
      for (const k of ['vol', 'sens'])
        if (typeof c[k] !== 'number' || !(c[k] >= 0 && c[k] <= 1)) c[k] = base[k];
      if (!FLEET[c.kind]) c.kind = 'liner';
      if (!['auto', 'high', 'low', 'max'].includes(c.gfx)) c.gfx = 'auto';
      c.mute = c.vol === 0;
    }
    /* в «Красиво» и «Сама» края сглаживает холст из shine.js, второй раз на экране не нужно */
    this.view = new View($('#field'), this.cfg.gfx !== 'low');
    this.view.gfx(this.cfg.gfx);
    if (this.cfg.gfx === 'max') Max.start(this.view);
    else Shine.start(this.view);
    this.world = new World();
    this.pit = new Cockpit();
    this.desk = new Desk(this.pit);
    this.purse = new Purse(this);
    Pages.purse = this.purse.d;
    this.bonus = new Bonus(this);
    this.trials = new Trials(this);
    this.replay = new Replay(this);
    this.calm = new Calm(this);
    this.aboard = new Aboard(this);
    this.sys = new Sys(this);
    this.leg = new Flight(this);
    this.moments = new Moments(this);
    this.others = new Others(this);
    this.hum = new Hum(this);
    this.cams = new Cams(this);
    this.taxi = new Taxi(this);
    this.phone = new Phone(this);
    this.jobs = new Jobs(this);
    this.hero = new Hero();
    this.view.before = (dt, cab, ext) => {
      if (cab || ext) return;
      /* в кабине рук не видно: ничто не закрывает приборы и кнопки. Тело героя остаётся снаружи и на селфи */
      this.hero.hide();
    };
    this.view.aim = { up: this.desk.up, side: this.desk.side };
    this.tablet = new Tablet(this);
    this.wreck = new Wreck(this);
    this.radar = new Radar(this);
    this.rail = new Rail(this);
    this.work = new Work(this);
    this.amb = new Ambient(this);
    this.cases = new Cases(this);
    this.pit.radar = this.radar;
    this.pit.state = () => this.wreck.hp;
    this.orders = new Orders(this);
    this.auto2 = new Autopilot(this);
    this.atlas = new Atlas(this);
    this.walk = new Walk(this);
    this.world.hurt = () => !this.wreck.dead;
    this.sound = new Sound(this.cfg);
    this.world.boom = () => {
      setTimeout(() => this.sound.thunder(), 700);
    };
    this.radio = new Radio($('#radio'));
    this.radio.beep = () => this.sound.radio();
    this.radio.voice = (t, bad) => {
      if (this.cfg.talk !== false) Voice.say(this.sound, t, bad);
    };
    this.radio.hush = () => Voice.stop();
    this.input = new Input($('#stage'), $('#stick'), $('#lever'), this.cfg);
    this.state = 'menu';
    this.ctl = { sx: 0, sy: 0, th: 0.42 };
    this.fresh();
    this.menu();
    this.spin = {};
    const drag = (e) => {
      const q = this.spin[e.pointerId];
      if (!q) return;
      if (this.walk.on) {
        const [x, y] = Stage.at(e);
        this.walk.turn(x - q[0], y - q[1]);
        q[0] = x;
        q[1] = y;
        return;
      }
      if (!this.view.ext) return;
      const [x, y] = Stage.at(e),
        L = Object.values(this.spin);
      if (L.length === 1) this.view.turn(x - q[0], y - q[1]);
      else {
        const o = L.find((w) => w !== q),
          a = Math.hypot(q[0] - o[0], q[1] - o[1]),
          b = Math.hypot(x - o[0], y - o[1]);
        this.view.turn(0, 0, clamp(a / Math.max(20, b), 0.8, 1.25));
      }
      q[0] = x;
      q[1] = y;
    };
    addEventListener('pointermove', drag);
    /* рычаг тяги: ведём пальцем вверх и вниз. На земле ниже нуля включаются тормоз и реверс */
    addEventListener('pointermove', (e) => {
      const g = this.pull;
      if (!g || g[0] !== e.pointerId) return;
      const y = Stage.at(e)[1],
        v = g[2] + (g[1] - y) / 170;
      this.input.th = clamp(v, 0, 1);
      if (v < -0.12 && !this.p.air) this.act('stop');
    });
    addEventListener('pointermove', (e) => {
      const n = this.neck;
      if (!n || n[0] !== e.pointerId) return;
      const [x, y] = Stage.at(e),
        H = this.view.head;
      H[0] = clamp(H[0] - (x - n[1]) * 0.0062, -2.35, 2.35);
      H[1] = clamp(H[1] - (y - n[2]) * 0.005, -0.75, 1.25);
      n[1] = x;
      n[2] = y;
      H[2] = 0.7;
    });
    for (const n of ['pointerup', 'pointercancel'])
      addEventListener(n, (e) => {
        if (this.neck && this.neck[0] === e.pointerId) this.neck = null;
        if (this.pull && this.pull[0] === e.pointerId) this.pull = null;
      });
    for (const n of ['pointerup', 'pointercancel'])
      addEventListener(n, (e) => {
        delete this.spin[e.pointerId];
      });
    addEventListener('wheel', (e) => {
      if (this.view.ext) this.view.turn(0, 0, e.deltaY > 0 ? 1.1 : 0.9);
    });
    $('#stage').addEventListener('pointerdown', (e) => {
      if (this.state !== 'fly' || e.target.closest('button') || e.target.closest('#lever')) return;
      const [x, y] = Stage.at(e);
      if (this.walk.on) {
        if (x > Stage.w * 0.55) this.spin[e.pointerId] = [x, y];
        return;
      }
      if (this.view.ext) {
        if (x > Stage.w * 0.55 || Object.keys(this.spin).length) this.spin[e.pointerId] = [x, y];
        return;
      }
      this.touch(e, x, y);
    });
    /* в кабине ручка живёт в левом нижнем углу, остальной экран отдан кнопкам и взгляду */
    this.input.gate = (x, y) => {
      if (this.state !== 'fly' || this.walk.on || this.view.ext) return false;
      if (!this.stickAt(x, y)) return true;
      const H = this.view.head;
      return (Math.abs(H[0]) > 0.35 || Math.abs(H[1]) > 0.3) && !!this.desk.pick(x, y, this.view.cam);
    };
    $('#stage').addEventListener('input', (e) => {
      const k = e.target.dataset && e.target.dataset.set;
      if (!k) return;
      this.cfg[k] = Number(e.target.value) / 10;
      this.cfg.mute = this.cfg.vol === 0;
      this.sound.wake();
      this.sound.level();
      if (k === 'vol') this.sound.click();
      this.save();
    });
    for (const n of ['pointerdown', 'keydown']) $('#load').addEventListener(n, () => Ready.tap(this));
    addEventListener('resize', () => {
      this.view.size();
      this.input.show(0, 0, false);
    });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        Saves.keep(this);
        this.save();
      }
      if (document.hidden && this.state === 'fly' && !this.passing) this.pause(true);
    });
    $('#stage').addEventListener('click', (e) => {
      const b = e.target.closest('[data-do]');
      this.sound.wake();
      if (b) this.sound.click();
      if (b) this.act(b.dataset.do, b);
    });
    addEventListener('keydown', (e) => {
      if (this.state !== 'fly') return;
      const k = {
        KeyG: 'gear',
        KeyF: 'flap',
        KeyB: 'stop',
        KeyR: 'stop',
        KeyQ: 'look:up',
        KeyE: 'look:side',
        KeyC: 'cam',
        KeyM: 'site',
        KeyT: 'sky',
        Escape: 'pause',
        KeyN: 'map',
        KeyP: 'ap'
      }[e.code];
      if (k && !e.repeat) this.act(k);
    });
    this.last = performance.now();
    requestAnimationFrame((t) => this.frame(t));
    Ready.run(this);
  }
  buzz(v) {
    if (this.cfg.buzz && navigator.vibrate) navigator.vibrate(v);
  }
  save() {
    Saves.write(this.cfg);
  }
  /* job — настоящая посадка: старинные самолёты в неё не пускаем */
  fresh(from, job) {
    const kind = job && FLEET[this.cfg.kind].old ? 'liner' : this.cfg.kind;
    this.p = new Plane(this.cfg.mode, this.cfg.trouble, from, null, kind);
    this.world.pick(kind);
    this.view.fit3(FLEET[kind]);
    if (this.wreck) {
      this.wreck.fix();
      this.wreck.show();
      this.orders.stop();
      this.replay.clear();
    }
    this.p.on = (t, v) => this.event(t, v);
    this.world.look(this.cfg.trouble);
    if (job) this.trials.rig(this.p);
    this.ctl.th = this.p.th;
  }
  /* книга в зале: читаем, не выходя из здания */
  book() {
    this.input.stop();
    const e = $('#end');
    e.className = 'card';
    e.innerHTML = this.trials.read(Region.cur);
    e.hidden = false;
  }
  /* самолёт на время заказа */
  lend(kind) {
    const p = this.p;
    p.kind = kind;
    p.k = FLEET[kind];
    this.world.pick(kind);
    this.view.fit3(p.k);
    this.col = '';
    this.world.tint('');
    this.purse.wear();
    this.auto2.stop();
    this.wreck.fix();
    this.wreck.show();
    this.ways();
  }
  menu() {
    if (this.work) this.work.stop();
    if (this.p && this.state !== 'menu') {
      Saves.keep(this);
      this.save();
    }
    if (this.newer) {
      location.reload();
      return;
    }
    this.trials.cur = null;
    this.orders.stop();
    this.leg.stop();
    if (this.rescue) this.rescue.stop();
    this.walk.stop();
    this.outside(false);
    this.state = 'menu';
    $('#skip').hidden = $('#later').hidden = true;
    $('#dark').classList.remove('on');
    $('#shade').style.opacity = $('#flash').style.opacity = 0;
    this.input.stop();
    this.radio.clear();
    $('#hud').hidden = $('#deck').hidden = $('#end').hidden = true;
    $('#menu').hidden = false;
    $('#menu').classList.remove('torn');
    this.view.seat = 0;
    this.fresh();
    this.scene('sky');
    /* главный экран открывается без списков: самолёт, небо и одна кнопка «дальше» */
    this.cfg.tabm = '';
    $('#menu').innerHTML = Pages.main(this.cfg, this.purse.d);
    this.purse.show();
  }
  /* за меню летит наш самолёт, в ангаре он стоит на полосе */
  scene(k) {
    const p = this.p,
      q = p.k;
    this.look3 = k;
    this.view.ext = true;
    this.view.film = { p: new THREE.Vector3(), a: new THREE.Vector3(), f: k === 'sky' ? 50 : 40 };
    if (k === 'sky') Object.assign(p, { x: 260, z: 7300, y: 430, head: -4, pitch: 3, bank: -5, gear: 0 });
    else
      Object.assign(p, {
        x: 0,
        z: -120,
        y: 0,
        head: 0,
        pitch: 0,
        bank: 0,
        gear: 1,
        air: false,
        v: 0,
        end: 'ok'
      });
    this.size3 = q.D ? q.D * (k === 'sky' ? 1 : 0.85) : k === 'sky' ? 30 + 22 * q.L : 14 + 27 * q.L;
  }
  film() {
    const f = this.view.film,
      p = this.p,
      t = this.view.t,
      s = this.size3,
      a = this.look3 === 'sky' ? 2.5 + Math.sin(t * 0.06) * 0.5 : t * 0.2 + 2.2;
    if (this.look3 === 'sky') {
      /* самолёт вьётся змейкой по долине, камера летит следом, билет слева */
      const w = 0.62,
        q = t * w,
        z = 9600 - ((t * 46) % 5600),
        x = 160 + Math.sin(q) * 34,
        y = 400 + Math.sin(q * 0.7) * 9;
      p.head = (Math.atan2(Math.cos(q) * 34 * w, 46) / RAD) * 1.5;
      p.bank = -Math.sin(q) * 34;
      p.pitch = 3 + Math.cos(q * 0.7) * 6;
      p.x = x;
      p.y = y;
      p.z = z;
      const c = 160 + Math.sin(q - 0.7) * 12;
      f.p.set(c + 10, 412 + Math.sin(q * 0.7 - 0.6) * 5, z + s * 1.05);
      f.a.set(c - s * 0.1, 400, z);
    } else {
      f.p.set(p.x + Math.sin(a) * s, 8 * p.k.R + 3, p.z + Math.cos(a) * s);
      f.a.set(p.x, 3.4 * p.k.R - s * 0.15, p.z);
    }
  }
  /* после рейса: камера медленно ходит у хвоста, самолёт справа, карточка слева */
  pose(dt) {
    const V = this.view,
      p = this.p;
    if (!dt) {
      this.look('');
      V.ext = true;
      V.film = this.posed = { p: new THREE.Vector3(), a: new THREE.Vector3(), f: 38, t: 0 };
    }
    const f = this.posed;
    f.t += dt || 0;
    const s = (p.k.D || 14 + 27 * p.k.L) * 1.2,
      a = (p.head + 180 - 52) * RAD + Math.sin(f.t * 0.16) * 0.3,
      x = Math.sin(a),
      z = -Math.cos(a),
      side = s * 0.4;
    f.p.set(p.x + x * s, p.y + 5 * p.k.R + 4, p.z + z * s);
    /* смотрим левее самолёта, поэтому он стоит справа */
    f.a.set(p.x - z * side, p.y + 3 * p.k.R, p.z + x * side);
  }
  /* карточку закрыли: камера возвращается в кабину */
  unpose() {
    if (!this.posed) return;
    if (this.view.film === this.posed) {
      this.view.film = null;
      this.view.ext = false;
    }
    this.posed = null;
  }
  /* листы поверх игры: настройки и ангар */
  page(k) {
    if (k === 'awards' || k === 'trials') {
      this.back = this.state;
      const e = $('#end');
      $('#menu').hidden = true;
      e.hidden = false;
      e.className = 'card wide prize';
      e.innerHTML = this[k === 'awards' ? 'purse' : 'trials'].page();
    } else if (k === 'saves' || k === 'sky') {
      this.back = this.state;
      const e = $('#end');
      $('#menu').hidden = true;
      e.hidden = false;
      e.className = 'card wide prize ' + k + 'p';
      e.innerHTML = k === 'saves' ? Saves.page(this) : Pages.weather(this.cfg);
    } else if (k === 'set') {
      this.back = this.state;
      const e = $('#end');
      $('#menu').hidden = true;
      e.hidden = false;
      e.className = 'card wide';
      e.innerHTML = Pages.set(this.cfg);
    } else if (k === 'hangar') {
      this.back = 'menu';
      $('#menu').hidden = true;
      $('#deck').hidden = false;
      $('#deck').innerHTML = Pages.hangar(this.cfg);
      this.scene('floor');
    }
  }
  /* свободный полёт: без заданий и аварий, вся карта открыта */
  free(same) {
    this.walk.stop();
    this.leg.stop();
    Ruin.clear();
    this.others.clear();
    this.outside(false);
    this.view.film = null;
    $('#menu').hidden = $('#end').hidden = true;
    this.fresh();
    this.col = '';
    this.world.tint('');
    const p = this.p;
    p.free = true;
    p.m = Object.assign({}, p.m, { auto: false, ring: 0, path: false });
    this.view.seat = 1;
    this.jobs.d = this.desk;
    this.jobs.cur = null;
    this.sys.ready();
    Object.assign(p, { power: true, hyd: true, gear: 0, gearOn: false, air: true });
    this.site = -1;
    this.stand();
    this.auto2.stop();
    this.fast = false;
    this.state = 'fly';
    $('#hud').hidden = false;
    $('#hud').className = 'free';
    this.aboard.start();
    this.input.start(0);
    this.walk.hudOn();
    this.outside(true);
    this.view.o2.A = this.view.o2.a = 0.5;
    this.ways();
    this.purse.wear();
    Mall.tune(this);
    this.from = Region.cur;
    this.radio.clear();
    this.radio.say('Тягу вверх, разгонись, потом ручку вверх', 4, 0, REGIONS[Region.cur].a);
    if (same) Saves.back(this);
  }
  /* задели деревья: большое бьёт по крылу и сбивает с курса, маленькое только качнёт */
  trees(p) {
    for (const q of Grove.hit(p)) {
      this.purse.add('tree');
      const s = Math.sign(q.side) || 1,
        mid = Math.abs(q.side) < 3;
      if (q.big) {
        p.shake = 1.2;
        p.v *= q.down ? 0.86 : 0.76;
        p.bank += s * (mid ? 6 : 24);
        p.head += s * (mid ? 0 : 5);
        if (mid) p.gam = Math.max(p.gam, 5);
        this.event('bump', { part: mid ? 'belly' : s > 0 ? 'wr' : 'wl', power: 4 + p.v * 0.08, tree: 1 });
      } else {
        p.shake = Math.max(p.shake, 0.5);
        p.v *= 0.96;
        p.bank += s * (mid ? 1 : 6);
        this.sound.touch(1.5);
        this.buzz([30]);
      }
    }
  }
  /* подсказки к кнопкам: в первый раз сами */
  tips(k, again) {
    if (!this.ready || this.film0) return;
    if (!this.guide) this.guide = new Guide(this);
    again ? this.guide.open(k) : this.guide.first(k);
  }
  /* самолёт стоит в начале полосы */
  stand() {
    Object.assign(this.p, {
      lake: '',
      x: 0,
      y: 0,
      z: -70,
      head: 0,
      gam: 0,
      bank: 0,
      pitch: 0,
      v: 0,
      gear: 1,
      gearOn: true,
      gnd: true,
      kx: 0,
      kz: 0,
      jolt: 0
    });
  }
  ways() {
    const A = this.auto2;
    $('#b-ap').classList.toggle('on', A.on);
    $('#b-fast').hidden = !A.on;
    $('#b-fast').classList.toggle('on', !!this.fast);
  }
  /* карта всех долин: игра на паузе, пока она открыта */
  map(on) {
    if (on && this.state === 'fly' && this.p.free && !this.hold) {
      this.state = 'atlas';
      this.input.stop();
      $('#hud').hidden = true;
      this.radio.clear();
      this.atlas.open();
    } else if (!on && this.state === 'atlas') {
      this.atlas.close();
      this.state = 'fly';
      $('#hud').hidden = false;
      this.input.start(this.input.th);
      this.ways();
    }
  }
  /* пересесть в другой самолёт: свой остаётся стоять */
  swap(t) {
    const p = this.p;
    this.world.leave(p, this.col);
    this.world.take(t);
    p.kind = t.kind;
    p.k = FLEET[t.kind];
    this.world.pick(t.kind);
    this.view.fit3(p.k);
    this.col = t.col;
    this.world.tint(t.col);
    this.purse.wear();
    Object.assign(p, {
      lake: '',
      x: t.x,
      z: t.z,
      head: t.head,
      y: 0,
      v: 0,
      gnd: true,
      gear: 1,
      gearOn: true,
      bank: 0,
      pitch: 0,
      gam: 0
    });
    this.auto2.stop();
    this.wreck.fix();
    this.ways();
  }
  /* автопилот доехал до стоянки */
  arrive() {
    this.purse.add('auto');
    this.fast = false;
    this.input.th = 0;
    this.ways();
    this.radio.say('Приехали. ' + REGIONS[Region.cur].n, 4, 0, REGIONS[Region.cur].a);
    this.buzz([40, 60, 40]);
  }
  /* летим через перевал: в облаках собираем следующую долину */
  /* над каким районом летим */
  part(p) {
    if (South.near(p.x, p.z)) return ', Южный аэропорт';
    const n = Region.part(p.x, p.z, this.world.towns);
    return n && ', ' + n;
  }
  /* край карты: самолёт сам разворачивается, чтобы не упереться в невидимую стену */
  turnBack(p, c, dt) {
    const side = Math.abs(p.x) > 6300 && !Region.has(Region.cur + Math.sign(p.x));
    this.edge = Math.max(0, (this.edge || 0) - dt);
    if (!side && p.z < 11500 && p.z > -8300) return;
    const d = ((((Math.atan2(-p.x, p.z - 1500) / RAD - p.head) % 360) + 540) % 360) - 180;
    if (Math.abs(d) < 50) return;
    c.sx = Math.sign(d) * 0.85;
    if (!this.edge) this.radio.say(side && Region.is(Region.cur + Math.sign(p.x)) ? 'Дальше закрытый город. Открой его на карте' : Sea.on ? 'Дальше только море. Разворачиваемся' : 'Дальше только горы. Разворачиваемся', 3.4, 1);
    this.edge = 14;
  }
  /* полёт по плану из меню */
  async depart() {
    const P = this.cfg.plan;
    if (this.hold) return;
    if (P.to === 'free') P.to = P.from === 's' ? 0 : 's';
    return this.leg.begin({ from: P.from, to: P.to, start: P.start, fault: '' });
  }
  /* свободный полёт: выбрал город, где начать, и лети */
  async wander() {
    const P = this.cfg.plan;
    if (this.hold) return;
    $('#menu').hidden = true;
    if (Region.cur !== P.from) await this.shift(P.from);
    this.free();
    this.world.look(this.cfg.trouble);
    this.leg.q = null;
    this.outside(false);
    if (P.fs === 'cold') this.sys.cold();
    if (P.fs !== 'sky') return;
    /* в небе над озером, нос к городу, колёса убраны. Самолёт берём после free(): там он собирается заново */
    const p = this.p;
    Object.assign(p, { x: 380, z: 6700, y: Math.max(560, Alps.at(380, 6700) + 320), head: -6, v: Math.max(p.low * 1.9, 60), pitch: 2, gnd: false, gear: 0, gearOn: false, flap: 0 });
    this.input.start(0.55);
    p.th = 0.55;
    this.radio.clear();
    this.radio.say('Управление у тебя. Лети куда хочешь', 4, 0, REGIONS[Region.cur].a);
  }
  /* начать в другом городе: долина собирается под облаками */
  async shift(i) {
    return this.cross(i - Region.cur, true);
  }
  async cross(dir, start) {
    if (this.hold || this.passing) return;
    this.passing = true;
    const i = Region.cur + dir,
      r = REGIONS[i],
      e = $('#over'),
      k = (v) => e.style.setProperty('--k', v);
    k(0);
    e.querySelector('b').textContent = r.n;
    e.querySelector('span').textContent = 'Аэропорт «' + r.a + '»';
    e.classList.add('on');
    await Ready.rest(700);
    this.hold = true;
    try {
      await this.world.move(i, (v) => {
        k(v * 0.7);
        return Ready.rest(40);
      });
      this.wreck.show();
      this.radar.map = null;
      this.radar.draw();
      await Ready.draw(this, this.world.scene, this.view.out, 8, 0, 1, '', (v) => k(0.72 + v * 0.28));
    } catch (err) {
      console.error('перелёт', err);
    }
    if (start) {
      this.hold = false;
      this.passing = false;
      this.last = performance.now();
      e.classList.remove('on');
      return;
    }
    const p = this.p;
    p.x -= dir * Region.span;
    p.x = clamp(p.x, -6400, 6400);
    p.y = Math.max(p.y, Alps.at(p.x, p.z) + 160);
    this.view.near3 = 1;
    this.hold = false;
    this.last = performance.now();
    e.classList.remove('on');
    setTimeout(() => {
      this.passing = false;
    }, 1500);
    if (!this.auto2.on) this.radio.say(r.t, 4, 0, r.n);
  }
  /* новый самолёт на том же месте, повыше */
  repair() {
    const p = this.p;
    if (p.gnd) {
      this.wreck.fix();
      p.gone = false;
      p.v = 0;
      this.wreck.show();
      this.radio.say('Как новый!', 1.4, 0, 'Починили');
      return;
    }
    const a = Math.max(Alps.at(p.x, p.z), Kit.at(p.x, p.z));
    this.wreck.fix();
    p.gone = false;
    if (p.y < a + 90) p.y = a + 90;
    Object.assign(p, { gam: 3, bank: 0, v: 90, kx: 0, kz: 0, jolt: 0 });
    this.wreck.show();
    this.radio.say('Как новый!', 1.4, 0, 'Починили');
  }
  next() {
    const S = SITES[(this.site = (this.site + 1) % SITES.length)],
      p = this.p;
    this.auto2.stop();
    this.ways();
    Object.assign(p, {
      x: S[1],
      y: S[2],
      z: S[3],
      head: S[4],
      lake: '',
      gam: 0,
      bank: 0,
      pitch: 2,
      v: 90,
      gnd: false,
      want: undefined,
      back: false
    });
    if (this.input.th < 0.2) this.input.th = 0.3;
    this.view.o2.A = this.view.o2.a = 0.25;
    if (this.site || this.state === 'fly') this.radio.say(S[0], 2, 0, 'Место');
  }
  /* погода по кругу, одна за другой */
  turn() {
    const K = ['', 'dusk', 'night', 'snow', 'rain', 'storm', 'fog'],
      T = this.cfg.trouble,
      i = K.findIndex((k) => k && T[k]),
      n = K[(Math.max(0, i) + 1) % K.length];
    for (const k of K) if (k) delete T[k];
    if (n) T[n] = true;
    this.save();
    this.world.look(T);
    this.radio.say(n ? TROUBLE[n] : 'Ясный день', 1.6, 0, 'Погода');
  }
  act(k) {
    const p = this.p,
      c = this.cfg,
      [a, v] = k.split(':'),
      redo = () => {
        this.save();
        if (this.state === 'menu') {
          $('#menu').innerHTML = Pages.main(c, this.purse.d);
          this.purse.show();
        }
        if (!$('#end').hidden && $('#end').classList.contains('skyp')) $('#end').innerHTML = Pages.weather(c);
      };
    if (a === 'trials') {
      if (this.state === 'menu' && $('#end').hidden) this.page(a);
      else $('#end').innerHTML = this.trials.page();
    } else if (a === 'code') $('#end').innerHTML = this.trials.keys(Number(v));
    else if (a === 'digit') $('#end').innerHTML = this.trials.digit(v);
    else if (a === 'trial') this.trials.go(Number(v));
    else if (a === 'orders') {
      if (this.state === 'fly' && p.free && !this.hold) {
        this.pause(true);
        const e = $('#end');
        e.className = 'card wide prize';
        e.innerHTML = this.orders.page();
      }
    } else if (a === 'order') {
      this.pause(false);
      this.orders.start(v);
    } else if (a === 'order-no') {
      this.orders.stop();
      $('#end').innerHTML = this.orders.page();
    } else if (a === 'replay') {
      if (this.replay.can()) this.replay.play();
    } else if (a === 'cab') this.taxi.act(v);
    else if (a === 'bus') Bus.act(this, v);
    else if (a === 'work') this.work.act(v);
    else if (a === 'speed') Speed.act(v);
    else if (a === 'shop') this.mall.buy(v);
    else if (a === 'ph') this.phone.act(v);
    else if (a === 'phone') {
      if (this.state === 'fly') this.taxi.open();
    } else if (a === 'round') {
      if (this.state === 'fly') this.calm.round();
    } else if (a === 'replay-off') {
      if (this.state === 'replay') this.replay.stop();
    } else if (a === 'shut') {
      $('#end').hidden = true;
      this.input.start(this.input.th);
    } else if (a === 'tabm') {
      c.tabm = v;
      c.fresh = (c.fresh || []).filter((q) => q !== v || Pages.gate(c, v));
      redo();
    } else if (a === 'plan') {
      const [k, q] = v.split('.'),
        P = c.plan;
      P[k] = isNaN(q) ? q : Number(q);
      if (P.to === P.from) P.to = 's';
      redo();
      const w = $('#menu .ops');
      if (w) w.classList.add('calm');
    } else if (a === 'depart') this.depart();
    else if (a === 'wander') this.wander();
    else if (a === 'lesson') this.leg.lesson(Number(v));
    else if (a === 'first') this.leg.first.begin();
    else if (a === 'chap') {
      const [k, i] = v.split('.'),
        n = Number(i);
      if (n >= Chapters.open(c, this.purse.d)) return;
      if (k === 'sel') {
        c.chapS = n;
        redo();
      } else if (k === 'in') this.leg.chap.intro(n);
      else this.leg.chap.begin(n);
    }
    else if (a === 'task') this.leg.task(Number(v));
    else if (a === 'fault') this.leg.begin({ from: Region.cur, to: 's', start: 'air', kind: 'liner', fault: v });
    else if (a === 'exam') this.leg.begin(Object.assign({ exam: Number(v) }, GRADES[Number(v)].exam));
    else if (a === 'sheet') this.atlas.turn(v);
    else if (a === 'mode') {
      c.free = v === 'free';
      if (!c.free) c.mode = v;
      redo();
    } else if (a === 'tr') {
      const T = c.trouble;
      T[v] = !T[v];
      if (T[v]) for (const q of APART[v] || []) T[q] = false;
      this.world.look(T);
      redo();
    } else if (['set', 'hangar', 'awards', 'saves', 'sky'].includes(a)) {
      Saves.sure = 0;
      this.page(a);
    } else if (a === 'slot') Saves.pick(this, Number(v));
    else if (a === 'drop') Saves.drop(this, Number(v));
    else if (a === 'anew') {
      delete c.here;
      redo();
    }
    else if (a === 'tab') {
      this.purse.tab = v;
      $('#end').innerHTML = this.purse.page();
    } else if (a === 'claim') {
      this.purse.take(v);
      $('#end').innerHTML = this.purse.page();
    } else if (a === 'back') {
      this.save();
      if (this.back === 'pause') this.rest();
      else this.menu();
    } else if (a === 'sw') {
      c[v] = !c[v];
      this.save();
      $('#end').innerHTML = Pages.set(c);
      if (v === 'buzz') this.buzz(30);
    } else if (a === 'lang') {
      if (v !== Lang.is) {
        c.lang = v;
        this.save();
        location.reload();
      }
    } else if (a === 'gfx') {
      const was = c.gfx;
      c.gfx = v;
      this.save();
      /* «Максимум» собирает картинку иначе, поэтому игра открывается заново */
      if ([was, v].includes('max') || [was, v].includes('high')) {
        location.reload();
        return;
      }
      this.view.gfx(v);
      this.world.look(c.trouble);
      $('#end').innerHTML = Pages.set(c);
    } else if (a === 'kind') {
      const K = Object.keys(FLEET);
      c.kind = K[(K.indexOf(c.kind) + Number(v) + K.length) % K.length];
      this.save();
      this.fresh();
      this.scene('floor');
      $('#deck').innerHTML = Pages.hangar(c);
    } else if (a === 'free') this.free();
    else if (a === 'go') {
      if (this.torn) return;
      this.torn = true;
      $('#menu').classList.add('torn');
      setTimeout(() => {
        this.torn = false;
        if (this.state === 'menu') this.cfg.free ? this.free(true) : this.cfg.seen ? this.go() : this.intro();
      }, 420);
    } else if (a === 'again')
      p.free
        ? this.free()
        : this.trials.cur
          ? this.trials.go(this.trials.i, p.end === 'ok' || p.dry ? 0 : FLY.retry)
          : this.go(p.end === 'ok' ? 0 : FLY.retry);
    else if (a === 'home') this.menu();
    else if (a === 'intro') this.intro();
    else if (a === 'say') {
      if (this.state === 'rescue') this.rescue.say(Number(v));
    } else if (a === 'skip') this.state === 'rescue' ? this.helped() : this.after();
    else if (a === 'pause') this.pause(this.state === 'fly');
    else if (a === 'resume') this.pause(false);
    else if (a === 'tips') {
      this.pause(false);
      this.tips(this.walk.on ? 'walk' : 'fly', true);
    } else if (a === 'town') {
      if (Region.buy(this, Number(v))) {
        this.atlas.panel();
        this.atlas.draw();
      }
    } else if (a === 'daily') {
      if (v === 'go') this.leg.daily();
      else {
        $('#menu').hidden = true;
        const e = $('#end');
        e.className = 'card side';
        e.hidden = false;
        e.innerHTML = Daily.card(c);
      }
    } else if (a === 'moment') this.moments.pick(Number(v));
    else if (a === 'leg') this.leg.act(v);
    else if (a === 'map-close') this.map(false);
    else if (a === 'fly-to') {
      const t = this.atlas.pick;
      this.map(false);
      this.auto2.go(t);
      this.ways();
    } else if (this.state === 'fly') {
      if (a === 'crew') {
        if (p.free) this.aboard.act(v);
        return;
      }
      if (p.free && a === 'flap') {
        this.leg.flap();
        return;
      }
      if (p.free && a === 'gear') {
        if (p.gnd) return this.radio.say('На земле шасси не убирают', 2, 1);
        if (p.hyd === false) return this.radio.say('Без гидравлики не выйдет. Тумблер на потолке', 2.6, 1);
        p.gearOn = !p.gearOn;
        p.hand = true;
      } else if (a === 'gear' && p.air) {
        if (p.hyd === false) this.radio.say('Без гидравлики не выйдет. Тумблер на потолке', 2.6, 1);
        p.gearOn = !p.gearOn;
        this.hero.poke(this.pit.gear.children[1], true);
      }
      if (a === 'flap' && p.air && p.noflap)
        this.radio.say('Закрылки заклинило. Садимся на скорости', 2.4, 1);
      else if (a === 'flap' && p.air) {
        {
          const v = Math.round(p.v * KMH),
            top = p.flap >= 3 ? 999 : p.flap === 2 ? 285 : 310;
          if (v > top) this.radio.say(`Рано: закрылки только ниже ${top} км/ч`, 2.4, 1);
          else if (p.flap >= 3 && p.y < 250) this.radio.say('Закрылки уже до конца', 1.8);
          else {
            p.flap = p.flap >= 3 ? 1 : p.flap + 1;
            this.hero.poke(this.pit.flap.children[1], true);
          }
        }
      }
      if (a === 'stop' && !p.air) {
        p.brake = p.rev = true;
      }
      if (a === 'map' && p.free) {
        this.map(true);
        return;
      }
      if (a === 'ap' && p.free && p.lake) {
        this.radio.say('Сначала взлети с озера', 2.4, 1, 'Автопилот');
        return;
      }
      if (a === 'ap' && p.free) {
        if (this.auto2.on) {
          this.manual();
        } else {
          this.map(true);
          return;
        }
      }
      if (a === 'walk' && p.free) this.walk.start();
      if (a === 'use') this.walk.act(v);
      if (a === 'mv') this.walk.move(v);
      if (a === 'fast') {
        this.fast = !this.fast;
        this.ways();
      }
      if (a === 'fix') this.repair();
      if (a === 'drop') this.orders.drop();
      if (a === 'site') this.next();
      if (a === 'sky') this.turn();
      if (a === 'look') this.look(this.view.to === v ? '' : v);
      if (a === 'cam') this.outside(!this.view.ext);
      if (a === 'view') this.cams.next();
      this.hud(true);
    }
  }
  /* зона ручки в кабине */
  stickAt(x, y) {
    return x < Stage.w * 0.36 && y > Stage.h * 0.42;
  }
  /* палец в кабине: нажать прибор, схватить рычаг или повернуть голову */
  touch(e, x, y) {
    if (this.input.ids[e.pointerId]) return;
    const k = this.desk.pick(x, y, this.view.cam);
    if (!k) {
      this.neck = [e.pointerId, x, y];
      return;
    }
    if (k === 'tab') {
      this.sys.seen.tab = 1;
      if (!this.tablet.tap(this.desk.uv)) this.neck = [e.pointerId, x, y];
      else this.sound.click();
      return;
    }
    if (k === 'th') {
      this.pull = [e.pointerId, y, this.input.th];
      this.sound.click();
      return;
    }
    this.press(k);
    this.tell(k);
    if (this.tour && this.tour[0][0] === k) this.nextTip();
  }
  /* что ты сейчас нажал: подпись рядом с прибором */
  tell(k) {
    const p = this.p,
      on = this.desk.on,
      q = SWITCH.find((s) => s[0] === k),
      w = MODEKEY.find((s) => s[0] === k) || TUMBA.find((s) => s[0] === k);
    let t = '';
    if (q) t = `${q[1]}: ${on[k] ? 'включено' : 'выключено'}. ${q[2]}`;
    else if (w) t = w[2];
    else if (k === 'spoil') t = on.spoil ? 'Щитки готовы: тормозят самолёт' : 'Щитки убраны';
    else if (k === 'park') t = on.park ? 'Стояночный тормоз затянут' : 'Стояночный тормоз отпущен';
    else if (k === 'flap') t = `Закрылки: ${p.flap} из 3. Помогают лететь медленно`;
    else if (k === 'gear') t = p.gearOn ? 'Шасси выпускаем' : 'Шасси убираем';
    else if (k === 'ap') t = this.desk.hold.on || this.auto2.on ? 'Автопилот включён' : 'Автопилот выключен';
    if (t) this.told2 = { k, t, end: performance.now() + 2600 };
  }
  /* одно нажатие на прибор */
  press(k) {
    this.hum.click(k);
    this.buzz(12);
    if (this.p.free && (k === 'gear' || k === 'flap')) this.sys.seen[k] = 1;
    if (k === 'gear' || k === 'flap') return this.act(k);
    this.desk.press(k);
    if (this.p.free) {
      this.sys.press(k);
      this.desk.draw();
      this.aboard.press(k);
    }
    else this.jobs.press(k);
    this.p.park = this.desk.on.park;
    const m = this.desk.hits.find((q) => q.key === k);
    if (m && this.hero.man.visible) this.hero.poke(m);
  }
  /* автопилот в свободном полёте: в воздухе держит курс, высоту и скорость; на земле предлагает выбрать город */
  keep() {
    const p = this.p,
      H = this.desk.hold;
    if (this.auto2.on) return this.manual();
    if (H.on) {
      H.on = false;
      this.desk.draw();
      this.input.th = p.th;
      this.radio.say('Управление у тебя', 1.8, 0, 'Автопилот');
      return;
    }
    if (p.gnd || p.lake) {
      this.desk.on.ap = false;
      return this.radio.say('Автопилот включают в воздухе', 2.4, 1, 'Приборы');
    }
    if (this.leg.on) {
      /* в рейсе автопилот сразу берётся за маршрут */
      H.on = H.at = true;
      const w = this.leg.L[this.leg.i];
      if (!['app'].includes(H.lat)) H.lat = w ? 'nav' : 'app';
      H.ver = H.lat === 'app' ? 'app' : 'alt';
      H.head = (Math.round(p.head / 10) * 10 + 360) % 360;
      H.alt = w ? Math.round(w[2] / 100) * 100 : clamp(Math.round(p.y / 100) * 100, 200, 3400);
      H.spd = clamp(Math.round((p.v * KMH) / 20) * 20, Math.ceil((p.low * 1.5 * KMH) / 20) * 20, 900);
      if (w) H.spd = Math.round((this.leg.pace(w) * KMH) / 10) * 10;
      this.desk.draw();
      this.radio.say(w ? 'Автопилот ведёт по маршруту' : 'Автопилот заходит на посадку', 2.4, 0, 'Приборы');
      return;
    }
    H.on = H.at = true;
    H.lat = 'hdg';
    H.ver = 'alt';
    H.head = (Math.round(p.head / 10) * 10 + 360) % 360;
    H.alt = clamp(Math.round(p.y / 100) * 100, 200, 3200);
    H.spd = clamp(Math.round((p.v * KMH) / 20) * 20, 200, 900);
    this.desk.draw();
    this.radio.say('Держу курс, высоту и скорость', 2.4, 0, 'Автопилот');
  }
  /* куда вести самолёт, чтобы держать выбранные числа */
  /* помощь при посадке: чем ближе земля, тем сильнее игра сглаживает ручку. Больше половины всегда у игрока.
     Тяга вперёд значит «ухожу на второй круг»: тогда не мешаем */
  aid(c) {
    const L = this.leg,
      p = this.p;
    if (!this.cfg.aid || !L.on || p.gnd || c.th > 0.75 || (L.k !== 'final' && L.k !== 'land')) return c;
    const q = L.lead(p);
    if (!q) return c;
    const k = clamp((260 - p.y) / 200, 0, 1) * 0.42,
      a = this.aided || (this.aided = Object.create(c));
    a.sx = mix(c.sx, clamp(q[0] * 0.06, -1, 1), k);
    a.sy = mix(c.sy, clamp(q[1] * 0.4, -1, 1), k);
    return a;
  }
  steady(dt) {
    return this.leg.steer(this.p, dt);
  }
  /* первый раз в кабине: коротко показываем, что где */
  nextTip() {
    this.tour.shift();
    this.tourT = 0;
    if (!this.tour.length) this.tour = null;
  }
  showCabin() {
    const c = this.cfg;
    if (!c.help || typeof c.help !== 'object') c.help = {};
    if (c.help.cab || !this.p.free || this.p.k.old) return;
    c.help.cab = 1;
    this.save();
    this.tourT = 0;
    this.tour = [
      ['th', 'Тяга: веди пальцем вверх'],
      ['tab', 'Компьютер: карты, погода, салон'],
      ['ap', 'Автопилот держит курс'],
      ['gear', 'Шасси'],
      ['flap', 'Закрылки'],
      ['power', 'На потолке тумблеры']
    ];
  }
  /* стрелка показывает, что нажать: сама находит нужный прибор, даже если он за краем экрана */
  hint() {
    const e = $('#aim'),
      p = this.p,
      J = this.jobs.cur,
      far = p.z - RUNWAY.mark;
    let k = '',
      t = '';
    if (this.state === 'fly' && !this.view.ext && !this.walk.on) {
      const N = this.told2;
      if (N && performance.now() < N.end) [k, t] = [N.k, N.t];
      else if (this.tour) {
        [k, t] = this.tour[0];
        /* каждую подсказку показываем шесть секунд или пока игрок не нажмёт этот прибор */
        const now = performance.now();
        if (!this.tourT) this.tourT = now;
        if (now - this.tourT > 6000) this.nextTip();
      }
      else if (!p.free && p.m.hint) {
        const w = Object.keys(this.desk.want)[0];
        if (w) k = w;
        else if (J && J.id === 'radio') k = 'freqUp';
        else if (!p.air && !p.brake && p.v > 6) [k, t] = ['th', 'Тяни вниз'];
        else if (p.air && far < 3900 && !p.gearOn) k = 'gear';
        else if (p.air && far < 3700 && p.flap < 3) k = 'flap';
      }
    }
    const m = k && this.desk.hits.find((q) => q.key === k);
    e.hidden = !m;
    if (!m) return;
    const v = this.hv || (this.hv = new THREE.Vector3()),
      cam = this.view.cam;
    m.getWorldPosition(v);
    cam.updateMatrixWorld();
    v.applyMatrix4(cam.matrixWorldInverse);
    const back = v.z > -0.05;
    let x, y;
    if (back) {
      x = Math.sign(v.x) * 9;
      y = -v.y;
    } else {
      v.applyMatrix4(cam.projectionMatrix);
      x = v.x;
      y = -v.y;
    }
    const inside = !back && Math.abs(x) < 0.9 && Math.abs(y) < 0.86,
      X = (clamp(x, -0.84, 0.84) * 0.5 + 0.5) * Stage.w;
    let Y = (clamp(y, -0.74, 0.74) * 0.5 + 0.5) * Stage.h;
    /* слева вверху говорит инструктор, справа вверху список: стрелка встаёт под ними */
    if (!inside && this.leg.on) Y = Math.max(Y, X < 340 ? 122 : X > Stage.w - 340 ? 150 : 0);
    e.className = inside ? 'on' : 'off';
    e.style.transform = `translate(${X}px, ${Y}px)`;
    e.firstElementChild.style.transform = inside ? '' : `rotate(${Math.atan2(y - Y / Stage.h, x)}rad)`;
    const n = t || NAMES[k] || (SWITCH.find((q) => q[0] === k) || ['', ''])[1];
    if (e.lastElementChild.textContent !== n) e.lastElementChild.textContent = n;
    /* подпись не вылезает за край: у низа встаёт над стрелкой, у боков отодвигается внутрь */
    const b = e.lastElementChild,
      half = b.offsetWidth / 2 + 10;
    b.style.top = Y > Stage.h - 90 ? '-66px' : '34px';
    b.style.left = clamp(X, half, Stage.w - half) - X + 'px';
  }
  /* игрок взял управление */
  manual() {
    this.auto2.stop();
    this.fast = false;
    this.p.want = undefined;
    this.input.th = this.p.th;
    this.ways();
    this.radio.say('Управление у тебя', 1.8, 0, 'Автопилот');
  }
  /* вступление: первый раз само, потом по кнопке в меню */
  intro() {
    if (!this.story) this.story = new Story(this);
    this.cfg.seen = 1;
    this.save();
    this.outside(false);
    $('#deck').hidden = $('#menu').hidden = $('#end').hidden = true;
    $('#skip').hidden = false;
    this.radio.clear();
    this.state = 'intro';
    this.story.start();
  }
  title(t) {
    const e = $('#later');
    if (e.textContent !== t) e.textContent = t;
    e.hidden = !t;
  }
  /* затемнение: проходит двадцать минут, впереди полоса */
  after() {
    if (this.state !== 'intro') return;
    this.state = 'cut';
    $('#skip').hidden = true;
    this.radio.clear();
    $('#shade').style.opacity = 0;
    $('#dark').classList.add('on');
    this.met = 1;
    this.title('Двадцать минут спустя');
    setTimeout(() => {
      if (this.state !== 'cut') return;
      this.view.flash = 0;
      $('#flash').style.opacity = 0;
      $('#later').hidden = true;
      $('#dark').classList.remove('on');
      this.go();
      this.view.seat = 1;
      this.fly();
    }, 2200);
  }
  /* камера идёт из прохода в левое кресло, самолёт в это время летит сам */
  go(from) {
    this.calm.start();
    this.outside(false);
    this.late = !!from;
    this.view.to = '';
    this.fresh(from, 1);
    if (this.p.m.auto && !from) {
      this.auto = true;
    } else this.auto = !!this.p.m.auto;
    $('#menu').hidden = $('#end').hidden = true;
    this.radio.clear();
    this.state = 'seat';
    this.view.seat = from ? 1 : 0;
    if (from) this.fly();
    else {
      this.radio.say(
        this.met
          ? 'Самолёт пока летит сам. Готовься'
          : 'Меня зовут Марк, я диспетчер. Самолёт пока летит сам',
        3.4
      );
      this.met = 1;
    }
  }
  /* смотрим на потолок, на пульт или снова в окно */
  outside(on) {
    if (!on && this.p && this.p.free && this.p.k.old && this.state === 'fly') {
      /* у открытого самолёта вместо кабины вид из-за спины лётчика */ on = true;
      const o = this.view.o2,
        D = this.p.k.D;
      const near = o.d > D * 0.7;
      o.d = near ? D * 0.52 : D;
      if (near) {
        o.a = 0;
        o.e = 0.16;
      }
    }
    this.view.film = null;
    if (on) this.look('');
    this.view.ext = on;
    this.spin = {};
    $('#b-cam').classList.toggle('on', on);
    if (this.cams) this.cams.set(on);
    $('#hud').classList.toggle('ext', on);

    if (on && !this.tipCam) {
      this.tipCam = 1;
      this.radio.say('Справа води пальцем, и камера повернётся', 3, 0, '');
    }
  }
  look(v) {
    if (v && this.view.ext) this.outside(false);
    this.view.to = v;
    this.input.free();
    $('#hud').classList.toggle('away', !!v);
    if (v) this.aboard.shut();
  }
  fly() {
    this.jobs.start(this.late);
    this.look('');
    this.state = 'fly';
    $('#hud').hidden = false;
    $('#hud').className =
      (this.p.m.auto ? 'auto' : '') + (this.trials.cur && this.trials.cur.blind ? ' blind' : '');
    this.input.start(this.p.th);
    this.hud(true);
  }
  pause(on) {
    if (on && this.state !== 'fly') return;
    if (!on && this.state !== 'pause') return;
    if (on) {
      this.phone.lens(false);
      this.phone.close();
    }
    this.state = on ? 'pause' : 'fly';
    $('#end').hidden = !on;
    $('#hud').hidden = on;
    if (on) {
      this.radio.el.classList.remove('on');
      this.input.stop();
      this.rest();
    } else this.input.start(this.input.th);
  }
  rest() {
    $('#end').className = 'card';
    $('#end').innerHTML =
      `<h2>Пауза</h2><div class="row"><button class="go" data-do="resume">${icon('play')}Продолжить</button><button data-do="set">${icon('gear')}Настройки</button><button data-do="awards" data-hot="${this.purse.hot() || ''}">Награды</button>${this.p.free ? '<button data-do="tips">Подсказки</button>' : ''}<button data-do="home">В меню</button></div>`;
  }
  /* сели в свободном полёте: счётчики и монеты за рейс. Автопилот получает половину */
  paid(v) {
    const B = this.purse,
      p = this.p,
      far = this.from !== undefined && this.from !== Region.cur,
      own = !this.auto2.on,
      crew = this.aboard.bonus(v);
    B.add('land');
    let n = 10;
    if (v < 1.5) {
      B.add('soft');
      n += 10;
    }
    B.uniq('cities', Region.cur);
    if (p.k.old) {
      B.add('old');
      n += 10;
    }
    if (far) {
      B.add('cityN');
      n += 35;
      if (this.wreck.hp >= 100) {
        B.add('clean');
        n += 20;
      }
    }
    this.from = Region.cur;
    if (performance.now() - (this.paidT || -1e6) < 45000 && !far) n = 0;
    else n += crew;
    this.paidT = performance.now();
    if (n) B.pay(own ? n : n / 2, far ? 'Рейс выполнен' : 'За посадку');
  }
  event(t, v) {
    if (t === 'bump' && this.p.free) this.aboard.bump(v.power);
    if (t === 'empty') {
      this.radio.say('Баки сухие. Двигатели встали. Планируй!', 3.4, 1);
      this.sound.alarm();
      return;
    }
    if (t === 'up' && this.p.free) {
      this.purse.uniq('types', this.p.kind);
      if (this.p.k.old) this.purse.add('oldN');
    }
    if (t === 'down' && this.p.free) {
      this.replay.mark(v);
      this.paid(v);
      this.orders.landed(v);
      this.leg.down(v);
      if (v > 6.5 && !this.p.lake) {
        Ruin.why = 'hard';
        this.wreck.end();
        this.p.gone = true;
        this.p.v = 0;
      }
    }
    if (t === 'lake') {
      const p = this.p,
        ice = p.lake === 'ice';
      this.replay.mark(v);
      this.purse.add('lake');
      if (performance.now() - (this.lakeT || -1e6) > 45000) {
        this.lakeT = performance.now();
        this.purse.pay(ice ? 30 : 20, ice ? 'Посадка на лёд' : 'Посадка на воду');
      }
      this.radio.say(ice ? 'Сели прямо на лёд! Тормози плавно' : 'Сели на воду! Красота', 3, 0, 'Озеро');
      this.sound.burst(ice ? 500 : 1400, 120, 1.1, 0.8);
      if (!ice) {
        const h = p.head * RAD;
        for (let i = 0; i < 26; i++)
          this.wreck.fx.add(
            4,
            p.x + (Math.random() - 0.5) * 9,
            0.8,
            p.z + (Math.random() - 0.5) * 9,
            (Math.random() - 0.5) * 16 + Math.sin(h) * 9,
            7 + Math.random() * 8,
            (Math.random() - 0.5) * 16 - Math.cos(h) * 9,
            1.8,
            7,
            0.9
          );
      }
    }
    if (t === 'shore' && performance.now() - (this.ft || 0) > 5000) {
      this.ft = performance.now();
      this.radio.say('Тут берег. Разворачивайся и взлетай', 2.6, 1, 'Озеро');
    }
    if (t === 'bump') {
      const W = this.wreck,
        was = Object.values(W.part).filter((h) => h > 0).length;
      this.sound.touch(3 + v.power / 14);
      this.buzz([70, 40, 70]);
      if (this.p.free && v.power >= 7 && !(this.p.gnd && Math.abs(this.p.v) < 22) && !W.dead) {
        /* самолёт хрупкий: разбивается с первого удара */
        const p = this.p,
          a = Alps.at(p.x, p.z);
        Ruin.why = v.tree ? 'tree' : Ruin.hit(this, p) || (a > 3 ? 'hill' : 'ground');
        W.end();
      } else W.hit(v.part, v.power);
      if (W.dead) {
        this.p.gone = true;
        this.radio.say(this.p.free ? 'Самолёт разбит' : 'Самолёт разбит. Сейчас починим', 2.6, 1, 'Взрыв');
      } else if (Object.values(W.part).filter((h) => h > 0).length < was)
        this.radio.say(W.last(), 2.2, 1, 'Отломилось');
      return;
    }
    if (t === 'fence' && performance.now() - (this.ft || 0) > 5000) {
      this.ft = performance.now();
      this.radio.say('Дальше нельзя, тут граница аэропорта', 2.4, 1, 'Диспетчер');
    }
    if (t === 'down')
      this.radio.say(
        v < 1.5 ? 'Мягкая посадка!' : v < 4 ? 'Сели хорошо' : 'Сели, но жёстко',
        2.2,
        0,
        REGIONS[Region.cur].a
      );
    if (t === 'touch') {
      this.sound.touch(v);
      if (!this.p.lake) Air.touch(this.p, v);
      if (!this.p.free) this.calm.touch(v);
    }
    if (t === 'engine') {
      this.sound.burst(700, 60, 1.2, 1);
      this.sound.alarm();
    }
    if (t === 'touch') this.buzz(v > 3 ? [60, 40, 90] : 40);
    if (t === 'end') {
      const p = this.p;
      setTimeout(
        () => {
          if (this.p === p && this.state === 'fly') v === 'ok' ? this.help() : this.result();
        },
        v === 'ok' ? 700 : 1100
      );
      if (v === 'far') $('#dark').classList.add('on');
      else if (v !== 'ok') {
        this.wreck.crash(v);
      }
    }
  }
  /* после посадки к самолёту едет помощь */
  help() {
    if (!this.rescue) this.rescue = new Rescue(this);
    this.rescue.start();
  }
  helped() {
    this.view.o2.A = this.view.o2.a = 0.7;
    this.rescue.stop();
    this.result();
  }
  result() {
    const p = this.p,
      s = p.score(),
      L = p.land;
    this.state = 'end';
    this.input.stop();
    this.radio.el.classList.remove('on');
    $('#hud').hidden = true;
    $('#dark').classList.remove('on');
    const e = $('#end');
    e.hidden = false;
    e.className = 'card';
    if (s) {
      const J = this.jobs.score,
        w = J ? Math.round((J.done / J.total) * 100) : 0;
      /* работа в кабине — пятая часть оценки */
      if (J) s.n = Math.max(10, Math.round(s.n * 0.8 + w * 0.2));
      const B = this.purse,
        W = p.w,
        hard = { easy: 1, norm: 2, pilot: 4 }[this.cfg.mode] || 1,
        bad = Object.keys(TROUBLE).filter((k) => W[k]).length,
        sum = Math.round(s.n * 0.6 * hard * (1 + bad * 0.25));
      if (!p.paid) {
        p.paid = 1;
        B.add('save');
        if (s.n >= 90) B.add('three');
        if (this.cfg.mode === 'pilot') B.add('hard');
        if (W.storm) B.add('storm');
        if (W.night) B.add('dark');
        if (W.engine) B.add('one');
        B.d.c += sum;
        this.save();
      }
      const row = (n, k, t) => `<li><span>${n}</span><b>${t}</b>${Pages.mark(k)}</li>`;
      e.innerHTML = `<p class="when">Все живы</p><h2 class="rh">${!s.soft ? 'Сели, но жёстко' : s.n >= 90 ? 'Идеальная посадка' : s.n >= 65 ? 'Хорошая посадка' : 'Сели'} ${Pages.score(s.n)}</h2>${B.d.st.save === 1 ? `<p class="open">${icon('ok')}<span>Открылась глава <b>Первая форма</b></span></p>` : ''}${this.trials.done(p, s)}<p class="word">${s.n >= 90 ? '<b>Капитан</b> Ни капли не пролил' : s.soft ? '<b>Лена</b> Слышишь? Весь салон хлопает' : '<b>Лена</b> Кофе на потолке, зато все целы'}</p><ul class="rep">${row('Мягкость', s.P.soft, `${L.vs.toFixed(1).replace('.', ',')} м/с`)}${row('От места', s.P.spot, `${Math.round(Math.abs(L.z - RUNWAY.spot))} м`)}${row('От оси', s.P.axis, `${Math.round(Math.abs(L.x))} м`)}${J ? row('Работа', w, `${J.done} из ${J.total}`) : ''}</ul>${this.calm.row()}<p class="coins sum">${Purse.coin}<b>+${sum}</b></p><div class="row"><button data-do="home">В меню</button>${this.replay.can() ? '<button data-do="replay">Повтор</button>' : ''}<button class="go" data-do="again">Ещё раз</button></div>`;
      e.className = 'card side';
      this.pose(0);
    } else {
      const w = WHY[p.end] || WHY.far,
        B = this.purse;
      /* неудача тоже чего-то стоит: монеты за опыт и подсказка, на что их хватит */
      if (!p.paid) {
        p.paid = 1;
        B.d.c += 10;
        this.save();
      }
      const own = this.cfg.gar || {},
        k = Object.keys(GARAGE)
          .filter((q) => !own[q] && q !== 'boat' && q !== 'heli' && GARAGE[q][3] <= B.d.c)
          .pop();
      e.innerHTML = `<h2>${w[0]}</h2><p>${w[1]}</p><p class="coins sum">${Purse.coin}<b>+10</b> <span>за опыт</span></p>${k ? `<p class="sm">Хватит, чтобы прокатиться: ${Lang.t(GARAGE[k][0])}</p>` : ''}<div class="row"><button class="go" data-do="again">Ещё раз с последней минуты</button><button data-do="home">В меню</button></div>`;
    }
  }
  /* числа и кнопки обновляем 8 раз в секунду, метки каждый кадр */
  hud(now) {
    {
      /* в кабине на экране только ручка: всё остальное нажимают на приборах */
      const seat = !this.view.ext && !this.walk.on && !this.p.k.old,
        L = $('#hud').classList;
      L.toggle('seat', seat);
      L.toggle('old', !!this.p.k.old);
      L.toggle('still', this.p.gnd && Math.abs(this.p.v) < 1);
      this.tablet.step(0.02);
      this.hint();
    }
    const p = this.p,
      M = p.m,
      t = performance.now();
    if (p.free) {
      if (now || t - (this.ht || 0) > 125) {
        this.ht = t;
        $('#n-v b').textContent = p.power === false ? '---' : Math.round(Math.abs(p.v) * KMH);
        $('#n-y b').textContent = p.power === false ? '---' : Math.round(p.y);
        $('#where').textContent = `${this.fps || 0} FPS   ${REGIONS[Region.cur].n}${this.part(p)}`;
      }
      $('#path').toggleAttribute('hidden', true);
      $('#ring').hidden = true;
      $('#bar').hidden = true;
      $('#lever i').style.height = Math.round(p.th * 100) + '%';
      $('#lever').classList.toggle('up', this.input.th > 0.72 || p.th > 0.72);
      $('#lever b').style.transform =
        `translateY(${-(this.auto2.on ? p.th : this.input.th) * ((this.lh && this.lt > t ? this.lh : ((this.lt = t + 1000), (this.lh = $('#lever').offsetHeight))) - 44)}px)`;
      return;
    }
    if (now || t - (this.ht || 0) > 125) {
      this.ht = t;
      const set = (s, v) => {
        const e = $(s);
        if (e.textContent !== v) e.textContent = v;
      };
      set('#n-v b', String(Math.round(p.v * KMH)));
      set('#n-y b', String(Math.round(p.y)));
      set(
        '#n-s b',
        (p.vs > 0.05 ? '+' : p.vs < -0.05 ? '−' : '') + Math.abs(p.vs).toFixed(1).replace('.', ',')
      );
      $('#n-v').classList.toggle('bad', p.free ? !p.gnd && (p.stall || p.v < p.low * 1.12) : p.air && (p.stall || p.v < 61));
      $('#n-s').classList.toggle('bad', p.y < 40 && p.vs < -4.5);
      {
        const J = this.jobs,
          j = J.cur,
          b = $('#bar');
        b.hidden = !j;
        if (j) {
          b.firstElementChild.style.width = Math.max(0, (J.left / J.all) * 100) + '%';
          b.classList.toggle('bad', !!j.harm || J.left < 4);
        }
        if (p.power === false) for (const q of ['#n-v b', '#n-y b', '#n-s b']) set(q, '---');
      }
      const g = $('#b-gear'),
        f = $('#b-flap'),
        d = p.z - RUNWAY.mark;
      g.className = p.gear >= 1 ? 'ok' : p.gearOn ? 'mid' : d < 3900 ? 'call' : '';
      g.lastElementChild.textContent = p.gear >= 1 ? 'выпущено' : p.gear > 0 ? 'движется' : 'убрано';
      f.className = p.flap >= 3 ? 'ok' : d < 3700 ? 'call' : '';
      f.lastElementChild.textContent = `${p.flap} из 3`;
      g.disabled = f.disabled = !p.air;
      const s = $('#b-stop');
      s.hidden = p.air || M.auto;
      s.className = p.brake ? 'ok' : 'call';
      $('#lever i').style.height = Math.round(p.th * 100) + '%';
      $('#lever').classList.toggle('up', this.input.th > 0.72 || p.th > 0.72);
    }
    $('#lever b').style.transform =
      `translateY(${-(M.auto ? p.th : this.input.th) * ((this.lh && this.lt > t ? this.lh : ((this.lt = t + 1000), (this.lh = $('#lever').offsetHeight))) - 44)}px)`;
    const a = $('#path'),
      r = $('#ring'),
      on = p.air && !p.end && !this.view.ext;
    a.toggleAttribute('hidden', !(on && M.path && !this.view.to));
    r.hidden = !(on && M.ring);
    if (!on) return;
    if (M.ring && p.y < M.ring) r.hidden = M.ring > 1;
    if (this.view.to) {
      r.hidden = true;
      return;
    }
    const drift = Math.asin(clamp(p.wind / p.v, -0.3, 0.3)) / RAD;
    if (M.path) {
      const [x, y] = this.view.spot(p.gam, p.head + drift);
      a.style.transform = `translate(${x}px, ${y}px) rotate(${p.bank}deg)`;
    }
    if (M.ring) {
      const D = clamp(p.z - RUNWAY.mark, 420, 950),
        y = Math.max(0, (p.z - D - RUNWAY.mark) * Math.tan(3 * RAD)),
        gt = p.y < FLY.flare ? FLY.soft : clamp(Math.atan2(y - p.y, D) / RAD, -7, 1),
        ht = clamp(Math.atan2(-p.x, D) / RAD, -14, 14),
        [x, z] = this.view.spot(gt, ht);
      this.rx = this.rx === undefined ? x : this.rx + (x - this.rx) * 0.2;
      this.ry = this.ry === undefined ? z : this.ry + (z - this.ry) * 0.2;
      r.style.transform = `translate(${this.rx}px, ${this.ry}px)`;
      const at = M.path ? this.view.spot(p.gam, p.head + drift) : [this.rx, this.ry],
        ox = this.rx - at[0],
        oy = this.ry - at[1];
      this.radio.off = [ox, oy];
      r.classList.toggle('in', Math.hypot(ox, oy) < 24);
      r.classList.toggle('dim', p.y < 130);
      a.classList.toggle('dim', p.y < 130);
    }
  }
  /* под открытой карточкой меню картинка замирает: списки листаются плавно, телефон не греется */
  still(dt) {
    const e = $('#end'),
      on = this.state === 'menu' && !Speed.on && !e.hidden && e.classList.contains('card'),
      k = on ? e.innerHTML.length + '.' + innerWidth + '.' + this.view.q : '';
    if (k !== this.stillK) {
      this.stillK = k;
      this.stillT = 0;
    }
    this.stillT += dt;
    return on && this.stillT > 0.8;
  }
  frame(t) {
    requestAnimationFrame((q) => this.frame(q));
    if (!this.ready || this.hold) {
      this.last = t;
      return;
    }
    const dt = Math.min(0.05, (t - this.last) / 1000);
    this.fn = (this.fn || 0) + 1;
    if (t - (this.f0 || 0) > 500) {
      this.fps = Math.round((this.fn * 1000) / (t - (this.f0 || t - 500)));
      this.f0 = t;
      this.fn = 0;
      const e = $('#fps');
      e.hidden = !this.cfg.fps || (this.p.free && this.state === 'fly');
      if (!e.hidden) e.textContent = this.fps + ' FPS';
    }
    this.last = t;
    if (!this.still(dt)) this.step(dt);
  }
  step(dt) {
    const p = this.p,
      c = this.ctl;
    /* в меню всё легко: чёткость подбираем только в полёте */
    if (this.state === 'fly') this.view.watch(dt);
    this.input.step(dt);
    if (this.state === 'intro' || this.state === 'cut') {
      const S = this.story;
      if (this.state === 'intro' && S.step(dt)) this.after();
      this.pit.step(dt, S.p, c, S.place !== 'pit');
      if (this.state === 'intro') $('#shade').style.opacity = this.view.shade;
      this.view.draw(dt, S.p, this.world, this.pit, S.cab);
      $('#flash').style.opacity = this.view.flash;
      return;
    }
    if (this.state === 'replay') {
      this.replay.step(dt);
      return;
    }
    if (this.state === 'menu' && this.view.film) this.film();
    if (this.posed) this.state === 'end' ? this.pose(dt) : this.unpose();
    this.wreck.step(dt);
    if (this.state === 'crash' && this.wreck.slide(dt)) this.result();
    if (this.state === 'fly') {
      this.radar.step(dt);
      if (this.p.free) Ruin.step(this, dt);
      if (this.p.free && this.wreck.dead > 4.2) Ruin.card(this);
    }
    if (this.state === 'rescue') {
      c.sx = c.sy = 0;
      if (this.rescue.step(dt)) this.helped();
    }
    if (this.state === 'fly') {
      c.sx = this.input.sx;
      c.sy = this.input.sy;
      c.th = this.input.th;
      if (this.view.to) c.sx = c.sy = 0;
      this.view.head[3] = Math.hypot(c.sx, c.sy) > 0.25;
      const A = this.auto2,
        W = p.w || {};
      /* настоящий полёт: только когда за ручкой сам игрок. Самые старые самолёты летают просто */
      c.real = !!(this.cfg.real && !(this.leg.on && this.leg.q.lesson < 0) && p.free && !this.walk.on && p.range[0] > 25);
      c.gale = W.storm ? 1.6 : W.wind ? 1.2 : W.rain || W.snow ? 0.6 : 0.12;
      if (this.walk.on) {
        this.walk.step(dt);
        c.sx = c.sy = c.th = 0;
      }
      if (A.on && Math.hypot(c.sx, c.sy) > 0.45) this.manual();
      const H = this.desk.hold;
      if (H.on && (Math.hypot(c.sx, c.sy) > 0.45 || p.gnd || p.gone || this.walk.ride)) {
        H.on = true;
        this.keep();
      }
      if (p.free && !p.gnd && !A.on && !this.walk.on && !(this.leg.on && H.on)) this.turnBack(p, c, dt);
      const D = dt * (this.fast && (A.on || (H.on && !p.gnd)) ? 4 : 1);
      if (p.free) this.sys.step(D, p);
      else p.push = undefined;
      for (let n = Math.max(1, Math.ceil(D / 0.017)), i = 0; i < n; i++) {
        p.step(D / n, A.on ? A.step(D / n) : H.on && !p.gnd ? this.steady(D / n) : this.aid(c));
      }
      if (p.free && !p.gnd && !p.gone && p.y < 26) this.trees(p);
      if (p.free && !this.passing && Math.abs(p.x) > 6500) {
        const d = Math.sign(p.x);
        if (Region.has(Region.cur + d)) this.cross(d);
      }
      if (!p.free) this.jobs.step(dt);
      if (!p.air && this.view.to) this.look('');
      this.radio.busy = !!this.jobs.cur || p.ap;
      this.radio.step(dt, p.free ? { end: 1 } : p);
      this.hud();
      if (p.free) {
        this.aboard.step(dt);
        this.orders.step(dt);
        this.leg.step(dt);
        this.moments.step(dt);
        this.replay.fresh();
      } else this.calm.step(dt);
      this.replay.note(dt);
    } else if (this.state !== 'rescue' && this.state !== 'crash') {
      c.sx = Math.sin(this.view.t * 0.5) * 0.05;
      c.sy = 0;
      if (this.state === 'seat') {
        this.view.seat = Math.min(1, this.view.seat + dt / 2.6);
        this.radio.step(dt, { end: 1 });
        p.shake = Math.max(0, 0.25 - this.view.seat * 0.25);
        if (this.view.seat >= 1) this.fly();
      }
    }
    this.purse.step(dt);
    this.bonus.step(this.state === 'pause' ? 0 : dt);
    if (this.state === 'fly') {
      Saves.step(this, dt);
      this.rail.step(dt);
      Bus.step(this.taxi, dt);
      this.work.step(dt);
      if (OPEN) this.cases.step(dt);
      if (OPEN) Toys.step(this, dt, (this.walk.on && this.walk.far) || p);
      Nature.step(this, dt, (this.walk.on && this.walk.far) || p);
      Air.step(this, dt, p);
      if (p.free) this.others.step(dt, p);
    }
    const T0 = this.taxi.mode === 'ride';
    if (T0 && this.state === 'fly') this.sound.fly(-0.5 + (this.taxi.v / 60) * 0.35, this.taxi.v / 110);
    const R0 = this.walk.on && this.walk.ride;
    if (T0 && this.state === 'fly') {
      /* едем в такси */
    } else if (R0 && this.state === 'fly' && R0.k !== 'heli') this.sound.fly(-0.8, 0);
    /* гуляем пешком: самолёт далеко, его не слышно */
    else if (this.walk.on && this.state === 'fly' && this.walk.place !== 'cab') this.sound.fly(-0.8, 0);
    else if (R0 && this.state === 'fly')
      this.sound.fly(-0.45 + (Math.abs(R0.v) / RIDES[R0.k][1]) * 0.5, Math.abs(R0.v) / 90);
    else
      this.sound.fly(
        ['pause', 'end', 'menu', 'crash', 'atlas'].includes(this.state) || p.gone
          ? -0.5
          : p.th * (p.failed ? 0.6 : 1),
        ['pause', 'end', 'menu', 'atlas'].includes(this.state) ? 0 : p.v / 110
      );
    this.amb.step(dt);
    this.hum.step(dt, p);
    this.cams.step(p);
    if (p.stall && this.state === 'fly' && this.view.t > (this.sa || 0)) {
      this.sa = this.view.t + 0.7;
      this.sound.alarm();
    }
    if (this.state !== 'pause' && this.state !== 'atlas') {
      this.pit.idle = this.view.ext;
      this.pit.step(dt, p, c, this.world.night);
      this.desk.step(dt, this.view.t);
    }
    if (this.state !== 'atlas') {
      const T = this.taxi,
        inn = T.mode === 'ride' && T.inn && T.inside;
      this.view.draw(
        dt,
        inn ? this.walk.far : this.rail.on ? this.rail.pose : p,
        this.world,
        this.pit,
        inn ||
          (this.walk.on && (this.walk.place === 'cab' || this.walk.place === 'train') ? this.walk.cab : undefined)
      );
      if (this.phone.want) this.phone.grab();
    }
  }
}
const app = new App();
Back.start(app);
if (
  (location.protocol === 'https:' && /github\.io$/.test(location.hostname)) ||
  location.hostname === 'localhost'
)
  addEventListener('load', () =>
    setTimeout(() => {
      try {
        const S = navigator.serviceWorker,
          was = !!S.controller;
        S.register('sw.js', { updateViaCache: 'none' })
          .then((r) => r.update())
          .catch(() => {});
        /* скачалась новая версия: в меню открываем её сразу, в полёте не мешаем */
        S.addEventListener('controllerchange', () => {
          if (!was) return;
          app.newer = true;
          if (app.state === 'menu') location.reload();
          else app.purse.toast('Вышла новая версия', 'Откроется, когда выйдешь в меню');
        });
      } catch (e) {
        /* не поддерживается */
      }
    }, 4000)
  );
