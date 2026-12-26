/* Змейка — coach.js: Coach — первые шаги. Четыре коротких дела, пока учишься, врезаться нельзя */
'use strict';

class Coach {
  constructor(el, done) { this.el = el; this.done = done; this.k = -1; /* pointerup, а не click: второй палец может ещё лежать на экране */ const hit = (e) => { if (e.target.closest('[data-skip]')) this.end(); else if (e.target.closest('[data-ok]')) this.next(); }; el.addEventListener('pointerup', hit); el.addEventListener('click', (e) => { if (!e.detail) hit(e); }); }
  get on() { return this.k >= 0; }
  start(me, finger, lefty) { this.me = me; this.a = me.a; this.sum = 0; this.ate = me.ate; this.rush = 0; this.L = [[finger ? 'Укажи пальцем, куда ползти' : `Веди пальцем ${lefty ? 'справа' : 'слева'}`, 'Змейка поворачивает за ним'], ['Съешь 6 ягод', 'От еды змейка растёт'], [finger ? 'Зажми красную кнопку' : `Зажми экран ${lefty ? 'слева' : 'справа'}`, 'Это рывок: быстрее, но тратит размер'], ['Не врезайся головой', 'Чужие змеи и колючки опасны. А если врежутся в тебя, рассыплются на ягоды', 1]]; this.k = -1; this.next(); }
  next() { this.k++; if (this.k >= this.L.length) return this.end(); if (this.k === 1) this.ate = this.me.ate; if (this.k === 2) this.me.mass = Math.max(this.me.mass, 45); const [a, b, ok] = this.L[this.k]; this.el.innerHTML = `<div><b>${a}</b><span>${b}</span><i><i></i></i></div>${ok ? '<button data-ok>Понятно</button>' : '<button data-skip>Пропустить</button>'}`; this.el.hidden = false; this.bar(0); document.getElementById('dash').classList.toggle('call', this.k === 2); }
  bar(p) { this.el.querySelector('i i').style.transform = `scaleX(${Math.min(1, p)})`; }
  step(dt) {
    if (!this.on) return; const m = this.me; m.shield = Math.max(m.shield, 2.5); const e = Math.hypot(m.x, m.y), R = ARENA - m.r - 60; if (e > R) { m.x *= R / e; m.y *= R / e; } let p = 0; if (this.k === 0) { this.sum += Math.abs(wrap(m.a - this.a)); this.a = m.a; p = this.sum / 3; } else if (this.k === 1) p = (m.ate - this.ate) / 6; else if (this.k === 2) { m.mass = Math.max(m.mass, 40); if (m.boost && m.canBoost) this.rush += dt; p = this.rush / 0.8; } this.bar(p); if (p >= 1) this.next();
  }
  hide() { this.k = -1; this.el.hidden = true; document.getElementById('dash').classList.remove('call'); }
  end() { this.hide(); this.done(); }
}
