/* Board 121.5 — aboard.js: Aboard — кто на борту в свободном полёте. Обычно ты один. Можно пустить пассажиров:
   тогда объявления, ремни и плавный полёт важны, а Лена отвечает. Потолок и пульт здесь тоже работают */
'use strict';

/* кнопка, что говорит герой, что отвечает Лена */
const SPEECH = {
  hello: ['Приветствие', 'Добро пожаловать на борт! Ведро я убрал, можно лететь', 'Пассажиры улыбаются'],
  belts: ['Ремни', 'Пристегните ремни, пожалуйста', 'Все пристёгнуты'],
  shake: ['Болтанка', 'Сейчас немного потрясёт. Сидите на местах', 'Все сидят и держатся'],
  view: ['Вид в окно', 'Посмотрите в окна, внизу очень красиво', 'Все фотографируют'],
  food: ['Раздать еду', 'Лена, можно раздавать еду', 'Раздаю. Веди плавно, у людей горячий чай'],
  land: ['Скоро посадка', 'Скоро посадка. Спинки прямо, столики закрыть', 'Салон к посадке готов'],
  brace: ['Держитесь!', 'Приготовиться к удару! Головы вниз!', 'Головы вниз! Держитесь!']
};

class Aboard {
  constructor(app) {
    this.app = app;
    this.on = {};
    this.say = [];
    this.k = [0, 0];
    this.t = 0;
  }
  /* люди есть, если их пустили сами или взяли заказ «Пассажиры» */
  get full() {
    const A = this.app,
      q = A.orders.q;
    return !!A.p && !!A.p.free && !A.p.k.old && (!!A.cfg.crowd || !!(q && q.k === 'trip'));
  }
  get belts() {
    return !!this.app.desk.on.belts;
  }
  start() {
    this.shut();
    this.said = {};
    this.till = {};
    this.say = [];
    this.flown = 0;
    this.warn = 0;
    this.cool = 0;
    this.t = 0;
    this.was = null;
    this.app.calm.v = 100;
  }
  /* объявления лежат на планшете у окна */
  shut() {}
  open() {
    const A = this.app;
    if (A.tablet) A.tablet.show('crew');
    /* голова поворачивается к планшету */
    A.view.head[0] = 0.95;
    A.view.head[1] = -0.02;
  }
  act(k) {
    const A = this.app,
      p = A.p;
    if (!k) return this.open();
    if (k === 'people') {
      const q = A.orders.q;
      if (q && q.k === 'trip') return A.radio.say('Сначала довези пассажиров по заказу', 2.6, 1, 'Лена');
      if (!p.gnd || Math.abs(p.v) > 1)
        return A.radio.say('Дверь открывают только на земле, когда самолёт стоит', 3, 1, 'Лена');
      A.cfg.crowd = !A.cfg.crowd;
      A.save();
      this.start();
      A.radio.say(
        A.cfg.crowd
          ? 'Все сели. Предупреждай нас, когда взлетаем и садимся'
          : 'Все вышли. Теперь ты на борту один',
        3,
        0,
        'Лена'
      );
      return;
    }
    if (k === 'belts') {
      A.desk.on.belts = !this.belts;
      A.desk.draw();
      this.tell(this.belts ? 'belts' : 'free');
    } else this.tell(k);
  }
  /* объявление: сигнал, голос героя, потом ответ Лены */
  tell(k) {
    const A = this.app,
      p = A.p,
      C = A.calm,
      now = this.t;
    if (now < this.cool) return;
    this.cool = now + 1.2;
    A.sound.beep(784, 0.16, 0.08);
    A.sound.beep(587, 0.3, 0.08, 0.17);
    const [, t, r] =
      k === 'free' ? ['', 'Табло погасло, можно встать и походить', 'Кто-то уже пошёл к кухне'] : SPEECH[k];
    this.say = [];
    A.radio.say(t, 3, k === 'brace', 'Ты');
    if (!this.full) {
      if (!this.echo) {
        this.echo = 1;
        this.say = [[3.2, 'В салоне пусто. Отвечает только эхо', 2.6]];
      }
      return;
    }
    let a = r;
    const up = (n, s) => {
      if (now < (this.till[k + '+'] || 0)) return;
      this.till[k + '+'] = now + s;
      C.v = Math.min(100, C.v + n);
    };
    if (k === 'hello') up(6, 600);
    if (k === 'view') {
      if (p.gnd) a = 'Мы ещё на земле, но самолёты тоже красивые';
      up(8, 120);
      this.till.view = now + 9;
    }
    if (k === 'shake') this.till.shake = now + 60;
    if (k === 'brace') this.till.brace = now + 40;
    if (k === 'land') this.said.land = 1;
    if (k === 'food') {
      if (p.gnd || p.y < 150) a = 'Рано. Сначала набери высоту';
      else if (this.belts) a = 'Погаси табло «Ремни», тогда я смогу пройти';
      else {
        this.till.food = now + 60;
        up(10, 90);
      }
    }
    this.say = [[3.2, a, 3]];
  }
  /* тумблеры на потолке и пульте в свободном полёте */
  press(k) {
    const A = this.app,
      p = A.p,
      d = A.desk,
      on = d.on;
    if (k === 'call') {
      on.call = false;
      this.open();
    }
    if (k === 'belts') this.tell(on.belts ? 'belts' : 'free');
    if (k === 'ap') {
      A.keep();
      return;
    }
    if (k === 'tab') return;
    const was = p.cut;
    p.power = on.power && on.gen;
    p.hyd = on.hyd;
    p.spoil = on.spoil;
    p.cut = on.fireL || on.fireR || (!on.pumpL && !on.pumpR);
    if (p.cut && !was)
      A.radio.say(
        k.startsWith('fire') ? 'Подача топлива закрыта. Тяга упала' : 'Оба насоса выключены. Тяга упала',
        3,
        1
      );
    if (k === 'ext') {
      A.sound.burst(4200, 900, 1.1, 0.5);
      setTimeout(() => {
        on.ext = false;
      }, 900);
    }
  }
  bump(n) {
    if (!this.full) return;
    const C = this.app.calm;
    C.v = Math.max(0, C.v - n * (this.belts ? 0.5 : 1) * (this.t < (this.till.brace || 0) ? 0.4 : 1));
  }
  /* доплата за спокойный рейс */
  bonus(v) {
    if (!this.full) return 0;
    const C = this.app.calm,
      ok = this.flown > 40,
      c = (C.touch(v), C.v);
    let n = 0;
    if (ok) {
      n = c >= 80 ? 30 : c >= 50 ? 12 : 0;
      if (this.belts && this.said.land) n += 15;
      this.say = [
        [
          2.4,
          c >= 80
            ? 'Пассажиры хлопают тебе!'
            : c >= 50
              ? 'Долетели. Было немного страшно'
              : 'Все целы, но больше так не летай',
          3.4
        ]
      ];
    }
    this.flown = 0;
    this.said = {};
    this.warn = 0;
    return n;
  }
  step(dt) {
    const A = this.app,
      p = A.p,
      C = A.calm,
      f = this.full,
      t = (this.t += dt),
      H = $('#hud');
    if (f !== this.was) {
      this.was = f;
      H.classList.toggle('crowd', f);
      C.shown = -1;
      }
    A.desk.on.ap = A.auto2.on || A.desk.hold.on;
    if (this.say.length && (this.say[0][0] -= dt) <= 0) {
      const [, a, s] = this.say.shift();
      A.radio.say(a, s, 0, f ? 'Лена' : 'Салон');
    }
    if (!f) return;
    const fly = !p.gnd && !p.gone;
    if (fly) this.flown += dt;
    const eat = t < (this.till.food || 0),
      bad = fly
        ? Math.max(0, Math.abs(p.bank) - 20) * 0.12 +
          Math.max(0, Math.abs(p.vs) - 11) * 0.5 +
          p.shake * 2.2 +
          (p.stall ? 7 : 0)
        : 0;
    C.v = clamp(
      C.v + (bad > 0.25 ? -bad * (this.belts ? 0.6 : 1) * (t < (this.till.shake || 0) ? 0.6 : 1) : 0.8) * dt,
      0,
      100
    );
    if (eat && Math.abs(p.bank) > 24) {
      this.till.food = 0;
      C.v = Math.max(0, C.v - 12);
      this.say = [[0, 'Чай на полу! Предупреждай перед поворотом', 3]];
    } else if (fly && this.flown > 3 && !(this.warn & 1)) {
      this.warn |= 1;
      if (!this.belts) {
        C.v -= 8;
        this.say = [[0, 'Взлетаем, а ремни не пристёгнуты!', 3]];
      }
    } else if (C.v < 45 && !(this.warn & 2)) {
      this.warn |= 2;
      this.say = [[0, 'Пассажирам страшно. Веди плавнее', 3]];
    } else if (
      fly &&
      this.flown > 40 &&
      p.y < 170 &&
      p.vs < -1 &&
      p.gear > 0.5 &&
      !this.said.land &&
      !(this.warn & 4)
    ) {
      this.warn |= 4;
      this.say = [[0, 'Скоро земля? Предупреди салон', 3]];
    }
    const n = Math.round(C.v);
    if (n !== C.shown) {
      C.shown = n;
      const e = $('#calm');
      e.lastElementChild.textContent = n + '%';
      e.className = n < 45 ? 'bad' : n < 75 ? 'mid' : '';
    }
    /* в салоне видно: люди смотрят в окна или пригибаются */
    const k = this.k,
      q = Math.min(1, dt * 4),
      g = [t < (this.till.brace || 0) ? 1 : 0, t < (this.till.view || 0) ? 1 : 0];
    if (
      A.walk.on &&
      A.walk.place === 'cab' &&
      (Math.abs(g[0] - k[0]) > 0.01 || Math.abs(g[1] - k[1]) > 0.01)
    ) {
      k[0] += (g[0] - k[0]) * q;
      k[1] += (g[1] - k[1]) * q;
      A.story.sitters(A.walk.cab, (w) => [0, 0.32 * k[0], 0, (w[0] < 0 ? 1 : -1) * 1.1 * k[1]]);
    }
  }
}
