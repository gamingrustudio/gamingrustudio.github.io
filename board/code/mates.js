/* Board 121.5 — mates.js: Mates — жизнь в салоне: пассажиры смотрят в окно, дремлют, поворачиваются к тебе и разговаривают */
'use strict';

/* что говорят: слова, когда подходит, чей голос (ж, м или любой) */
const GUESTS = [
  ['Какие облака! Будто вата', (A, p) => !p.gnd && !A.world.night, 'ж'],
  ['Капитан, а кто сейчас за штурвалом?', (A, p) => !p.gnd, 'м'],
  ['Лечу к бабушке, везу ей яблоки', () => true, 'ж'],
  ['Я первый раз лечу. Совсем не страшно', (A) => A.calm.v > 60, 'м'],
  ['Немного трясёт. Это нормально?', (A, p) => !p.gnd && (p.w.wind || p.w.storm || p.w.rain), 'ж'],
  ['Смотри, сколько огней внизу', (A, p) => !p.gnd && (A.world.night || p.w.dusk), 'ж'],
  ['Скоро прилетим? Меня встречают', (A, p) => !p.gnd, 'м'],
  ['Спасибо, что летите так мягко', (A, p) => !p.gnd && A.calm.v > 75, 'ж'],
  ['Можно мне ещё чаю?', (A, p) => !p.gnd, 'м'],
  ['В детстве я тоже хотел стать пилотом', () => true, 'м'],
  ['Мы ещё не взлетели? Я уже готов', (A, p) => p.gnd, 'м'],
  ['Какое удобное место, у самого окна', () => true, 'ж']
];
const MEN_FOLK = ['p2', 'p3', 'p6', 'p7', 'p9'];
const LENA_SAY = [
  ['Все накормлены, все пристёгнуты', (A, p) => !p.gnd],
  ['Во втором ряду уже спят. Веди потише', (A, p) => !p.gnd],
  ['В салоне порядок, командир', () => true]
];

class Mates {
  constructor(walk) {
    this.walk = walk;
    this.app = walk.app;
    this.cab = walk.cab;
    this.y = this.cab.fp.map(() => 0);
    this.t = 0;
    this.last = [];
  }
  get on() {
    return this.walk.place === 'cab' && this.cab.folk.visible;
  }
  /* кто сидит перед тобой */
  near() {
    if (!this.on || this.walk.z < 3.2) return null;
    const w = this.walk,
      sx = -Math.sin(w.yaw),
      sz = -Math.cos(w.yaw);
    let best = null,
      b = 0.55;
    const try1 = (x, z, i) => {
      const dx = x - w.x,
        dz = z - w.z,
        d = Math.hypot(dx, dz);
      if (d > 1.9 || d < 0.2) return;
      const k = (dx * sx + dz * sz) / d;
      if (k > b) {
        b = k;
        best = i;
      }
    };
    try1(this.cab.lena.position.x, this.cab.lena.position.z, -1);
    this.cab.fp.forEach((q, i) => try1(q[0], q[2], i));
    return best;
  }
  chat() {
    const A = this.app,
      i = this.near();
    if (i === null) return;
    const lena = i < 0,
      kind = lena ? '' : FOLK[this.cab.fp[i][3]],
      sex = MEN_FOLK.includes(kind) ? 'м' : 'ж',
      all = (lena ? LENA_SAY : GUESTS).filter((q) => q[1](A, A.p) && (!q[2] || q[2] === sex)),
      fresh = all.filter((q) => !this.last.includes(q[0])),
      q = (fresh.length ? fresh : all)[Math.floor(Math.random() * (fresh.length || all.length))];
    if (!q) return;
    this.last.push(q[0]);
    if (this.last.length > 6) this.last.shift();
    this.who = i;
    this.until = this.t + 4;
    A.radio.say(q[0], 3.4, 0, lena ? 'Лена' : sex === 'м' ? 'Пассажир' : 'Пассажирка');
  }
  step(dt) {
    if (!this.on) return;
    this.t += dt;
    this.light(dt);
    /* головы поворачиваем через кадр: глазу хватает, телефону легче */
    if ((this.n = (this.n || 0) + 1) % 2) return;
    const A = this.app,
      p = A.p,
      w = this.walk,
      t = this.t,
      E = 1 - Math.exp(-dt * 2 * 3.2),
      s = p.gnd ? 0 : Math.min(1, (p.shake || 0) * 2);
    A.story.sitters(this.cab, (q, i) => {
      const dx = w.x - q[0],
        dz = w.z - q[2],
        d = Math.hypot(dx, dz),
        m = Math.sin(t * 0.11 + i * 7.3);
      let y = m > 0.35 ? -Math.sign(q[0]) * 0.95 : m < -0.7 ? 0.12 : Math.sin(t * 0.4 + i * 3.1) * 0.25;
      if ((d < 1.7 && i % 3) || (this.who === i && t < this.until)) y = clamp(Math.atan2(-dx, -dz), -1.15, 1.15);
      this.y[i] += (y - this.y[i]) * E;
      return [Math.sin(t * 9 + i * 2.1) * 0.02 * s, Math.sin(t * 0.9 + i) * 0.008, -p.bank * 0.0012 + Math.sin(t * 7 + i) * 0.02 * s, this.y[i]];
    });
  }
  /* свет в салоне: днём белый из окон, на закате тёплый, ночью приглушённый */
  light(dt) {
    const c = this.cab,
      W = this.app.world,
      k = W.night ? [1.05, 0xffd9a8, 0x4a5a86] : W.mood === 'dusk' ? [1.9, 0xffe3c2, 0xc99a78] : [2.25, 0xffffff, 0xb4b9c0],
      e = Math.min(1, dt * 2);
    c.amb.intensity += (k[0] - c.amb.intensity) * e;
    c.amb.color.lerp(this.c || (this.c = new THREE.Color()).set(k[1]), e);
    this.c.set(k[1]);
    (this.g || (this.g = new THREE.Color())).set(k[2]);
    c.amb.groundColor.lerp(this.g, e);
  }
}
