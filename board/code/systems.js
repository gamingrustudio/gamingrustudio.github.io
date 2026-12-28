/* Board 121.5 — systems.js: Sys — то, что внутри самолёта: ток, воздух, топливо, гидравлика и два двигателя.
   Двигатель оживает по-настоящему: воздух крутит турбину, искра и топливо поджигают её, потом она крутится сама */
'use strict';

/* отказы для режима «Аварии»: что сломалось и что сделать по порядку. f — Flight */
const FAULTS = {
  engine: {
    n: 'Отказ двигателя',
    say: 'Отказал правый двигатель! Держи тягу левым',
    hit: (S) => (S.bad.e2 = 1),
    steps: [
      ['cut2', 'Кран 2 закрыть', (S) => !S.on.cut2],
      ['gen2', 'Генератор 2 выключить', (S) => !S.on.gen2],
      ['apu', 'Запустить ВСУ', (S) => S.on.apu]
    ]
  },
  fire: {
    n: 'Пожар двигателя',
    say: 'Пожар! Горит левый двигатель',
    hit: (S) => {
      S.bad.fire = 1;
      S.desk.burn = 'fireL';
    },
    steps: [
      ['cut1', 'Кран 1 закрыть', (S) => !S.on.cut1],
      ['fireL', 'Дёрнуть ручку пожара 1', (S) => S.on.fireL],
      ['ext', 'Нажать «Тушить»', (S) => S.bad.out]
    ]
  },
  hyd: {
    n: 'Отказ гидравлики',
    say: 'Давление гидравлики падает',
    hit: (S) => {
      S.bad.hyd = 1;
      S.on.hyd2 = false;
    },
    steps: [
      ['hyd', 'Гидравлику 1 выключить', (S) => !S.on.hyd],
      ['hyd2', 'Гидравлику 2 включить', (S) => S.on.hyd2]
    ]
  },
  elec: {
    n: 'Нет электричества',
    say: 'Оба генератора отключились! Экраны гаснут',
    hit: (S) => (S.bad.gen = 1),
    steps: [
      ['batt', 'АКБ включён', (S) => S.on.batt],
      ['apu', 'Запустить ВСУ', (S) => S.on.apu]
    ]
  },
  ice: {
    n: 'Обледенение',
    say: 'Лёд на крыльях! Самолёт теряет скорость',
    hit: (S) => (S.bad.ice = 1),
    steps: [
      ['ice', 'Обогрев крыла', (S) => S.on.ice],
      ['ice2', 'Обогрев двигателей', (S) => S.on.ice2],
      ['pitot', 'Обогрев ППД', (S) => S.on.pitot]
    ]
  },
  air: {
    n: 'Разгерметизация',
    say: 'Давление в салоне падает! Маски и вниз',
    hit: (S) => (S.on.press = false),
    steps: [
      ['press', 'Наддув включить', (S) => S.on.press],
      ['pack', 'Кондиционер включён', (S) => S.on.pack],
      ['belts', 'Табло «Ремни»', (S) => S.on.belts]
    ]
  }
};

class Sys {
  constructor(app) {
    this.app = app;
    this.desk = app.desk;
    this.reset(true);
  }
  get on() {
    return this.desk.on;
  }
  reset(run) {
    this.bad = {};
    this.run = [run ? 1 : 0, run ? 1 : 0];
    this.n1 = run ? [0.2, 0.2] : [0, 0];
    this.n2 = run ? [0.6, 0.6] : [0, 0];
    this.egt = run ? [420, 420] : [15, 15];
    this.apu = 0;
    this.irs = run ? 1 : 0;
    this.cabin = 0;
    this.msg = [];
    this.seen = {};
    this.said = {};
  }
  /* есть ли ток, воздух, давление */
  get live() {
    const o = this.on;
    return (
      (o.batt || (o.gpu && this.app.p.gnd && this.app.p.v < 1) || (o.apu && this.apu >= 1) || this.gens > 0) && !this.dark
    );
  }
  get gens() {
    const o = this.on;
    return this.bad.gen ? 0 : (o.gen1 && this.run[0] ? 1 : 0) + (o.gen2 && this.run[1] ? 1 : 0);
  }
  get air() {
    return this.on.bleed && (this.apu >= 1 || this.run[0] || this.run[1]);
  }
  /* нажали тумблер */
  press(k) {
    this.seen[k] = (this.seen[k] || 0) + 1;
    const o = this.on,
      R = this.app.radio,
      no = (t) => R.say(t, 3, 1, 'Второй пилот');
    if ((k === 'st1' || k === 'st2') && o[k]) {
      if (!this.air) {
        o[k] = false;
        no('Нет воздуха. Сначала ВСУ, потом «Отбор»');
      } else if (!o.ign) no('Включи «Зажиг», без искры не загорится');
    }
    if (k === 'apu' && o.apu && !this.live) {
      o.apu = false;
      no('Нет тока. Сначала АКБ');
    }
    if (k === 'ext' && o.fireL && this.bad.fire) {
      this.bad.out = 1;
      this.desk.burn = '';
      this.bad.fire = 0;
      R.say('Пожар потушен. Летим на одном двигателе', 3.4, 0, 'Второй пилот');
    }
    if (k === 'gpu' && o.gpu && !(this.app.p.gnd && this.app.p.v < 1)) {
      o.gpu = false;
      no('Аэродромное питание есть только на стоянке');
    }
  }
  step(dt, p) {
    const o = this.on,
      S = this.app.sound;
    /* вспомогательный двигатель раскручивается семь секунд */
    const a0 = this.apu;
    this.apu = clamp(this.apu + (o.apu ? dt / 7 : -dt / 4), 0, 1);
    if (a0 < 1 && this.apu >= 1) S.beep(660, 0.12, 0.05);
    this.irs = clamp(this.irs + (o.irs && this.live ? dt / 20 : -dt), 0, 1);
    for (let i = 0; i < 2; i++) {
      const st = i ? 'st2' : 'st1',
        fuel = o[i ? 'cut2' : 'cut1'] && (o[i ? 'pump2' : 'pump'] || (o.xfeed && o[i ? 'pump' : 'pump2'])),
        dead = (i ? this.bad.e2 : this.bad.e1) || o[i ? 'fireR' : 'fireL'] || (!i && this.bad.out);
      if (this.run[i] && (!fuel || dead || p.fuel === 0)) {
        this.run[i] = 0;
        if (this.live && !p.gnd) S.alarm();
      }
      if (!this.run[i]) {
        const spin = o[st] && this.air ? 0.26 : !p.gnd ? 0.14 : 0;
        this.n2[i] += clamp(spin - this.n2[i], -dt * 0.05, dt * 0.05);
        if (o[st] && this.n2[i] > 0.19 && fuel && o.ign && !dead) {
          this.run[i] = 1;
          S.burst(180, 420, 1.6, 0.35);
        }
      } else {
        const want = 0.6 + clamp(p.th, 0, 1) * 0.38;
        this.n2[i] += clamp(want - this.n2[i], -dt * 0.12, dt * (this.n2[i] < 0.58 ? 0.07 : 0.16));
        /* стартер отключается сам */
        if (o[st] && this.n2[i] > 0.5) {
          o[st] = false;
          S.click();
        }
      }
      const up = this.run[i] && this.n2[i] > 0.55;
      this.n1[i] += ((up ? 0.2 + clamp(p.th, 0, 1) * 0.8 : this.n2[i] * 0.25) - this.n1[i]) * Math.min(1, dt * 1.6);
      const hot = this.run[i] ? (this.n2[i] < 0.55 ? 610 : 400 + this.n1[i] * 330) : 15 + this.n2[i] * 120;
      this.egt[i] += (hot + (this.bad.fire && !i ? 300 : 0) - this.egt[i]) * Math.min(1, dt * 0.7);
    }
    const g = this.run.map((r, i) => (r && this.n2[i] > 0.55 ? 1 : 0)),
      n = g[0] + g[1];
    /* сколько тяги на самом деле */
    p.push = n === 2 ? 1 : n ? 0.56 : 0;
    p.cut = false;
    p.failed = false;
    this.dark = this.bad.gen && !(this.apu >= 1) && (this.off = (this.off || 0) + dt) > 14;
    p.power = !!(o.power && this.live);
    const main = o.hyd && !this.bad.hyd && (g[0] || this.live),
      spare = o.hyd2 && (g[1] || this.live);
    p.hyd = !!(main || spare);
    p.spoil = o.spoil;
    p.park = o.park;
    p.brk = [2.6, 4, 6, 9][this.desk.brk] + (o.spoil ? 1 : 0);
    p.tab = this.desk.trim;
    /* высота в салоне и лёд */
    const real = Math.max(0, p.y),
      safe = o.press && o.pack && (n || this.apu >= 1);
    this.cabin += clamp((safe ? Math.min(real, 1800) * 0.4 : real) - this.cabin, -60 * dt, 60 * dt);
    const W = p.w || {},
      frost = this.bad.ice || (p.y > 900 && (W.snow || W.storm || W.rain) && !p.gnd);
    this.rime = clamp((this.rime || 0) + (frost && !o.ice ? dt / 40 : -dt / 9), 0, 1.2);
    if (this.bad.ice && !o.ice) this.rime = 1.2;
    if (this.bad.ice && o.ice && o.ice2 && o.pitot) this.bad.ice = 0;
    p.ice = this.rime > 1;
    p.blind = !o.pitot && frost;
    /* без давления на высоте темнеет в глазах */
    this.faint = clamp((this.faint || 0) + (this.cabin > 2700 ? dt / 45 : -dt / 5), 0, 0.88);
    if (this.faint > 0.02 || this.veil) {
      $('#shade').style.opacity = this.veil = this.faint > 0.02 ? this.faint : 0;
    }
    this.warn(p, g);
  }
  /* список сообщений: красные срочные, жёлтые потом, белые просто для сведения */
  warn(p, g) {
    const o = this.on,
      M = [],
      red = (t) => M.push([t, 2]),
      amb = (t) => M.push([t, 1]),
      inf = (t) => M.push([t, 0]),
      W = p.w || {};
    if (this.bad.fire) red('ПОЖАР ДВ 1');
    if (this.cabin > 2700) red('ВЫСОТА В САЛОНЕ');
    if (p.gnd && p.th > 0.55 && g[0] + g[1] && (p.flap < 1 || o.park)) red(o.park ? 'СТОЯН ТОРМОЗ' : 'ЗАКРЫЛКИ НЕ ВЫПУЩЕНЫ');
    if (p.stall && !p.gnd) red('МАЛАЯ СКОРОСТЬ');
    [0, 1].forEach((i) => {
      if (!g[i]) (p.gnd ? inf : amb)('ДВ ' + (i + 1) + (this.n2[i] > 0.03 && this.on[i ? 'st2' : 'st1'] ? ' ЗАПУСК' : ' ВЫКЛЮЧЕН'));
      else if (!o[i ? 'gen2' : 'gen1'] || this.bad.gen) amb('ГЕНЕРАТОР ' + (i + 1));
      if (!o[i ? 'pump2' : 'pump']) amb('ТОПЛ НАСОС ' + (i + 1));
    });
    if (!p.hyd || this.bad.hyd) amb('ГИДРАВЛИКА 1');
    if (!o.hyd2) amb('ГИДРАВЛИКА 2');
    if (p.ice) amb('ЛЁД НА КРЫЛЕ');
    else if (this.rime > 0.3) amb('ОБЛЕДЕНЕНИЕ');
    if (!o.pitot) amb('ОБОГРЕВ ППД');
    if (!o.press || !o.pack) amb('НАДДУВ САЛОНА');
    if (p.fuel !== undefined && p.fuel < 900) amb('МАЛО ТОПЛИВА');
    if (!o.irs) amb('ИНС ВЫКЛЮЧЕНА');
    else if (this.irs < 1) inf('ИНС: ВЫСТАВКА ' + Math.ceil((1 - this.irs) * 20) + ' С');
    if (!o.yd) amb('ДЕМПФЕР');
    if (o.apu) inf(this.apu < 1 ? 'ВСУ ЗАПУСК' : 'ВСУ РАБОТАЕТ');
    if (o.gpu) inf('АЭРОДР ПИТАНИЕ');
    if (o.park) inf('СТОЯН ТОРМОЗ');
    if (!o.beacon && g[0] + g[1]) amb('МАЯК');
    if (!o.belts && !p.gnd && p.y < 900) inf('РЕМНИ');
    if ((W.rain || W.storm) && !o.wiper && p.y < 400) inf('ДВОРНИКИ');
    M.sort((a, b) => b[1] - a[1]);
    this.msg = M;
    const top = M.length && M[0][1] === 2 ? M[0][0] : '';
    p.emer2 = !!top;
    if (top && top !== this.red) this.app.sound.alarm();
    this.red = top;
  }
  /* сделать всё одним махом: так готовит самолёт помощник */
  ready() {
    this.desk.reset(true);
    this.reset(true);
  }
  cold() {
    this.desk.reset(false);
    this.on.ap = false;
    this.on.gen = this.on.dome = true;
    this.on.park = true;
    this.reset(false);
    this.desk.draw();
  }
}
