/* Змейка — quest.js: Quest — чтобы в партии всё время что-то было: короткие дела, серии побед и проход впритирку */
'use strict';

const QUESTS = [
  { k: 'eat', n: (l) => 12 + l * 6, t: (n) => `Съешь ${plural(n, 'ягоду', 'ягоды', 'ягод')}` },
  { k: 'power', n: (l) => 1 + (l >> 2), t: (n) => `Подбери ${plural(n, 'усилитель', 'усилителя', 'усилителей')}` },
  { k: 'grow', n: (l) => 50 + l * 35, t: (n) => `Вырасти ещё на ${n}` },
  { k: 'near', n: (l) => 1 + (l >> 2), t: (n) => `Проползи вплотную к змее ${plural(n, 'раз', 'раза', 'раз')}` },
  { k: 'kill', n: (l) => 1 + (l >> 2), t: (n) => `Останови ${plural(n, 'соперника', 'соперников', 'соперников')}` }
];
const STREAK = ['', '', 'Двойная!', 'Тройная!', 'Четвёртая подряд!', 'Гроза поляны!'], STREAK_TIME = 14;

class Quest {
  constructor(app, el) { this.app = app; this.el = el; this.stop(); }
  stop() { this.q = null; this.el.hidden = true; }
  start() { this.l = 0; this.done = 0; this.last = ''; this.chain = 0; this.chainT = 0; this.touch = 0; this.cool = 0; this.wait = 0; this.next(); }
  next() { const L = this.l ? QUESTS.filter((x) => x.k !== this.last && (x.k !== 'kill' || this.l > 1)) : [QUESTS[0]], q = L[Math.floor(Math.random() * L.length)]; this.last = q.k; this.q = { k: q.k, n: q.n(this.l), h: 0, t: '' }; this.q.t = q.t(this.q.n); this.m0 = this.app.world.me ? this.app.world.me.mass : 0; this.draw(); }
  draw() { const q = this.q; if (!q) return; this.el.innerHTML = `<span>${q.t}</span><small>${Math.min(q.h, q.n)}/${q.n}</small><i class="pg"><i style="transform:scaleX(${Math.min(1, q.h / q.n)})"></i></i><b>${2 + Math.min(4, this.l)}${acorn}</b>`; this.el.classList.remove('ok'); }
  add(k, n) { const q = this.q; if (!q || q.k !== k || q.h >= q.n) return; q.h += n; if (k === 'grow') q.h = n; if (q.h >= q.n) this.win(); else { const s = `${Math.max(0, q.h)}/${q.n}`, e = this.el.querySelector('small'); if (e && e.textContent !== s) { e.textContent = s; this.el.querySelector('.pg i').style.transform = `scaleX(${Math.max(0, q.h / q.n)})`; } } }
  /* награда падает впереди змеи: игрок забирает её сам */
  win() { const A = this.app, me = A.world.me, n = 2 + Math.min(4, this.l); this.drop(me, n); this.done++; this.l++; this.el.classList.add('ok'); this.el.innerHTML = `<span>Готово! Жёлуди перед тобой</span>`; A.sound.win(); A.sound.buzz(20); this.wait = 2.2; }
  drop(me, n) { const R = ARENA - 60; for (let i = 0; i < n; i++) { let x = me.x + Math.cos(me.a) * (190 + i * 34) + (i % 2 ? 26 : -26) * Math.sin(me.a), y = me.y + Math.sin(me.a) * (190 + i * 34) - (i % 2 ? 26 : -26) * Math.cos(me.a); const d = Math.hypot(x, y); if (d > R) { x *= R / d; y *= R / d; } this.app.world.items.push({ k: 'acorn', x, y, b: i }); } }
  /* победы одна за другой: каждая следующая ценнее */
  kill() { this.add('kill', 1); this.chain = this.chainT > 0 ? this.chain + 1 : 1; this.chainT = STREAK_TIME; if (this.chain < 2) { this.drop(this.app.world.me, 1); return ''; } const n = Math.min(5, this.chain); this.drop(this.app.world.me, n); return STREAK[n]; }
  step(dt) {
    const A = this.app, w = A.world, me = w.me; if (!this.q || !me || !me.alive) return; this.el.hidden = A.coach.on; if (this.wait > 0 && (this.wait -= dt) <= 0) this.next(); this.chainT -= dt; this.cool -= dt; if (this.q.k === 'grow') { if (this.q.h < this.q.n && this.wait <= 0) this.add('grow', Math.floor(me.mass - this.m0)); }
    /* впритирку: голова прошла совсем рядом с чужим телом и осталась цела */
    if (me.shield > 0 || this.cool > 0) return; const n = w.hit(me, me.x, me.y, me.r * 1.7); if (n >= 0) this.touch += dt; else { if (this.touch > 0.12) { this.cool = 3; me.mass += 4 + me.mass * 0.02; this.add('near', 1); A.view.burst(me.x, me.y, '#ffe14a', 9, 170); A.sound.note(880, 0.06); A.sound.buzz(12); A.news('Впритирку!'); } this.touch = 0; }
  }
}
