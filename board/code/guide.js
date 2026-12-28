/* Board 121.5 — guide.js: Guide — короткие подсказки при первом входе. Кольцо показывает кнопку, рядом написано, что она делает.
   Нажал — следующая. Второй раз сами не появляются, вернуть можно из паузы */
'use strict';

const HELP = {
  fly: [
    ['#stick', 'Руль', 'Веди пальцем: вбок поворачивает, вверх и вниз меняет высоту'],
    ['#lever', 'Тяга', 'Чем выше рычаг, тем быстрее самолёт. Опустишь вниз на земле, он остановится'],
    ['#b-ap', 'Автопилот', 'Сам взлетит, долетит и сядет в другом аэропорту'],
    ['#b-cam', 'Камера', 'Снаружи или из кабины. Снаружи веди пальцем, чтобы осмотреться'],
    ['#b-out', 'Встать', 'Пройти по салону, выйти наружу и в здание аэропорта'],
    ['#map', 'Карта', 'Нажми, чтобы увидеть все долины и выбрать, куда лететь'],
    ['#b-order', 'Заказы', 'Первый урок, почта, пожар и другие задания за монеты'],
    ['#b-site', 'Место', 'Сразу перенесёт в другое место: город, озеро, горы'],
    ['#b-sky', 'Погода', 'Дождь, гроза, снег, ночь'],
    ['#state', 'Самолёт', 'Красное сломано. На земле его можно починить']
  ],
  walk: [
    ['#stick', 'Ходьба', 'Слева палец ходит, справа палец смотрит вокруг'],
    ['#mv-run', 'Бег', 'Нажми один раз, чтобы бежать. Ещё раз, чтобы идти'],
    ['#mv-jump', 'Прыжок', 'Прыгнуть на месте или на бегу'],
    ['#mv-low', 'Присесть', 'Нажми ещё раз, чтобы встать'],
    ['#use', 'Жёлтая кнопка', 'Появится здесь, когда рядом дверь, самолёт или скамейка']
  ]
};

class Guide {
  constructor(app) {
    this.app = app;
    this.e = document.querySelector('#guide');
    this.e.addEventListener('pointerdown', (q) => {
      q.stopPropagation();
      if (performance.now() - this.t < 250) return;
      this.next();
    });
  }
  /* первый раз — сами, потом только по просьбе */
  first(k) {
    const c = this.app.cfg,
      S = c.help && typeof c.help === 'object' ? c.help : (c.help = {});
    if (S[k]) return;
    S[k] = 1;
    this.app.save();
    this.open(k);
  }
  open(k) {
    this.L = HELP[k].filter(([s]) => {
      const e = document.querySelector(s);
      return e && (s === '#use' || e.offsetWidth);
    });
    this.i = -1;
    this.app.input.stop();
    this.e.hidden = false;
    this.next();
  }
  next() {
    if (++this.i >= this.L.length) {
      this.e.hidden = true;
      this.app.input.start(this.app.input.th);
      return;
    }
    this.t = performance.now();
    const [s, n, t] = this.L[this.i],
      b = document.querySelector(s).getBoundingClientRect(),
      A = Stage.at({ clientX: b.left, clientY: b.top }),
      B = Stage.at({ clientX: b.right, clientY: b.bottom });
    let x = Math.min(A[0], B[0]),
      y = Math.min(A[1], B[1]),
      w = Math.abs(A[0] - B[0]),
      h = Math.abs(A[1] - B[1]);
    if (w < 20) {
      w = 150;
      h = 60;
      x = s === '#use' ? Stage.w - 330 : x;
      y = s === '#use' ? Stage.h - 90 : y;
    }
    const r = this.e.querySelector('i'),
      c = this.e.querySelector('div'),
      g = 8;
    Object.assign(r.style, {
      left: x - g + 'px',
      top: y - g + 'px',
      width: w + g * 2 + 'px',
      height: h + g * 2 + 'px',
      borderRadius: Math.abs(w - h) < 14 ? '50%' : '10px'
    });
    c.innerHTML = `<b>${n}</b><p>${t}</p><em>${this.i + 1} из ${this.L.length}</em>`;
    const W = 290,
      left = x + w / 2 > Stage.w / 2;
    c.style.width = W + 'px';
    c.style.left = clamp(left ? x - g - W - 14 : x + w + g + 14, 10, Stage.w - W - 10) + 'px';
    c.style.top = clamp(y + h / 2 - 56, 10, Stage.h - 130) + 'px';
    this.app.sound.click && this.app.sound.click();
  }
}
