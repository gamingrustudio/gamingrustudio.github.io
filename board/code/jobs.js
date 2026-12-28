/* Board 121.5 — jobs.js: Jobs — работа пилота: что сделать, за сколько секунд и что будет, если не успел */
'use strict';

/* need — что должно стать включённым, off — выключенным; far — с какого расстояния просим; sec — сколько секунд на «Обычной» */
const JOBS = [
  {
    id: 'radio',
    view: 'side',
    say: 'Покрути радио до 121.5',
    done: (d) => d.tuned,
    keys: ['freqUp'],
    sec: 16
  },
  {
    id: 'power',
    view: 'up',
    say: 'Молния выбила питание. Включи питание и генератор',
    need: ['power', 'gen'],
    sec: 13
  },
  {
    id: 'belts',
    view: 'up',
    say: 'Скажи салону пристегнуться: ремни. И включи фары',
    need: ['belts', 'lights'],
    sec: 12
  },
  { id: 'pumps', view: 'up', say: 'Топливо: включи оба насоса', need: ['pumpL', 'pumpR'], sec: 11 },
  { id: 'hyd', view: 'up', say: 'Гидравлика, иначе шасси не выйдет', need: ['hyd'], sec: 10 },
  { id: 'spoil', view: 'side', say: 'Приготовь щитки, они помогут затормозить', need: ['spoil'], sec: 11 }
];
/* неприятности: приходят сами, у каждой своя расплата */
const HARM = {
  fire: {
    view: 'side',
    sec: 13,
    say: (d) =>
      `Горит ${d.burn === 'fireL' ? 'левый' : 'правый'} двигатель! Дёрни его ручку и нажми «Тушить»`,
    lost: 'Двигатель сгорел. Тяни на одном'
  },
  frost: {
    view: 'up',
    sec: 12,
    say: () => 'Лёд на крыльях, теряем скорость! Антилёд',
    lost: 'Крылья во льду. Держи больше тяги'
  },
  leak: {
    view: 'up',
    sec: 11,
    say: () => 'Гидравлику выбило! Включи её снова',
    lost: 'Шасси выйдет медленно. Выпускай раньше'
  }
};
const noise = (t) =>
  Lang.t(t).replace(/[а-яёa-z]+/gi, (w, i) => (w.length < 3 ? w : i % 3 === 0 ? 'пш…' : w.slice(0, 2) + '…'));

class Jobs {
  constructor(app) {
    this.app = app;
  }
  /* late — попытка с последней минуты: дела уже сделаны */
  start(late) {
    const A = this.app,
      P = A.p,
      M = P.m;
    this.d = A.desk;
    this.d.reset(late);
    this.L = late ? [] : JOBS.slice();
    this.cur = null;
    this.wait = late ? 1e9 : 1.2;
    this.done = this.miss = 0;
    this.total = 0;
    this.plan = [];
    P.ap = !late;
    P.power = !!late;
    P.hyd = !!late;
    P.spoil = !!late;
    P.ice = false;
    this.k = M.slow;
    this.crew = 0;
    if (late) return;
    const H = Object.keys(HARM)
      .sort(() => P.rnd() - 0.5)
      .slice(0, M.harm);
    this.plan = H.map((id, i) => ({ id, z: 4100 - i * 1250 - P.rnd() * 350 }));
  }
  /* сколько дел сделано, для оценки */
  get score() {
    return this.total ? { done: this.done, total: this.total } : null;
  }
  ask(j) {
    this.cur = j;
    this.left = this.all = j.sec * this.k;
    this.total++;
    const r = this.app.radio,
      t = typeof j.say === 'function' ? j.say(this.d) : j.say;
    {
      const clear = this.d.tuned || j.id === 'radio' || j.harm;
      if (!clear) r.raw = t;
      r.say(clear ? t : noise(t), 60, !!j.harm);
    }
    if (j.harm) this.app.sound.alarm();
    this.mark();
  }
  ready(j) {
    const d = this.d;
    if (j.done) return j.done(d);
    if (j.id === 'fire') return d.on[d.burn] && d.on.ext;
    return j.need.every((k) => d.on[k]);
  }
  mark() {
    const j = this.cur,
      d = this.d,
      w = (d.want = {});
    if (!j || !this.app.p.m.hint) return;
    for (const k of j.id === 'fire' ? [d.burn, 'ext'] : j.need || []) if (!d.on[k]) w[k] = 1;
    if (j.id === 'ap') w.ap = 1;
  }
  finish(ok) {
    const A = this.app,
      j = this.cur,
      p = A.p;
    this.cur = null;
    this.d.want = {};
    this.wait = 1.6;
    if (ok) {
      this.done++;
      A.sound.beep(880, 0.09, 0.09);
      A.sound.beep(1320, 0.12, 0.09, 0.1);
      if (!j.quiet) A.radio.say(['Есть!', 'Отлично', 'Принял', 'Молодец'][this.done % 4], 1.3);
    } else {
      this.miss++;
      A.sound.beep(240, 0.35, 0.12);
      A.radio.say(j.lost || 'Не успели. Летим так', 2.4, 1);
    }
    if (j.id === 'fire') {
      this.d.burn = '';
      if (!ok) p.dead = p.failed = true;
    }
    if (j.id === 'frost' && !ok) p.ice = 2;
    if (j.id === 'leak') p.slowGear = !ok;
    if (j.id === 'ap' && !ok) p.ap = this.d.on.ap = false;
  }
  press(k) {
    const d = this.d,
      p = this.app.p,
      on = d.on;
    if (k === 'ap') {
      p.ap = on.ap;
      if (!on.ap) this.app.radio.say('Управление у тебя. Веди мягко', 2.4);
    }
    p.power = on.power && on.gen;
    p.hyd = on.hyd;
    p.spoil = on.spoil;
    if (k === 'ice' && on.ice && p.ice === 1) p.ice = false;
    if ((k === 'fireL' || k === 'fireR') && on[k] && k !== d.burn)
      this.app.radio.say('Не та ручка! Верни назад', 2, 1);
    p.cut = on.fireL || on.fireR;
    if (k === 'call' && on.call) this.app.radio.say('Все держатся. Ты справишься!', 2.4, 0, 'Лена');
    if (k === 'ext') {
      this.app.sound.burst(4200, 900, 1.1, 0.5);
      if (!d.burn)
        setTimeout(() => {
          on.ext = false;
        }, 900);
    }
    this.mark();
  }
  step(dt) {
    const A = this.app,
      p = A.p,
      d = this.d;
    if (!p.air || p.end) return;
    const j = this.cur;
    if (j) {
      this.left -= dt;
      if (this.ready(j)) this.finish(true);
      else if (this.left <= 0) this.finish(false);
      else if (j.harm && (this.al = (this.al || 0) - dt) <= 0) {
        this.al = 1.4;
        A.sound.alarm();
      }
      return;
    }
    if ((this.wait -= dt) > 0) return;
    const far = p.z;
    if (p.y < 45) return;
    if (this.plan.length && far < this.plan[0].z && this.L.length < 3) {
      const h = this.plan.shift(),
        H = HARM[h.id];
      if (h.id === 'fire') {
        d.burn = p.rnd() < 0.5 ? 'fireL' : 'fireR';
        d.on.ext = false;
        p.failed = true;
      }
      if (h.id === 'frost') {
        p.ice = 1;
        d.on.ice = false;
      }
      if (h.id === 'leak') {
        d.on.hyd = false;
        p.hyd = false;
      }
      A.pit.jolt = 1;
      return this.ask({
        id: h.id,
        harm: true,
        view: H.view,
        sec: H.sec,
        say: H.say,
        lost: H.lost,
        need: h.id === 'frost' ? ['ice'] : ['hyd']
      });
    }
    if (p.ap && far < 4700)
      return this.ask({
        id: 'ap',
        view: 'side',
        sec: 9,
        say: 'Полоса близко. Отключи автопилот, дальше ты',
        lost: 'Автопилот отключился сам!',
        done: () => !p.ap
      });
    if (!this.L.length && !this.plan.length && !p.ap && !this.crew && far < 2900) {
      this.crew = 1;
      d.on.call = false;
      return this.ask({
        id: 'crew',
        view: 'up',
        sec: 13,
        quiet: 1,
        need: ['call'],
        say: 'Скоро земля. Предупреди салон: тумблер «Салон»'
      });
    }
    if (this.L.length) {
      const n = this.L.shift();
      if (this.ready(n)) {
        this.total++;
        this.done++;
        this.wait = 0.2;
        return;
      }
      this.ask(n);
    }
  }
}
