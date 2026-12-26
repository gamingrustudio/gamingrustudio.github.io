/* Змейка — tasks.js: Tasks — задания, подарок дня, жёлуди и прокачка. Награду всегда забирает игрок */
'use strict';

const todayN = () => { const d = new Date(); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };

class Tasks {
  constructor(store) { this.store = store; this.d = store.d; this.fill(); }
  /* всегда три разных задания; новое берём из самых лёгких, которых сейчас нет */
  fill() { const d = this.d; while (d.tasks.length < 3) { const K = Object.keys(TASKS).filter((k) => !d.tasks.some((t) => t.k === k) && k !== this.last), s = (k) => Math.min(4, d.steps[k] || 0), m = Math.min(...K.map(s)), L = K.filter((k) => s(k) === m), k = L[Math.floor(Math.random() * L.length)]; d.tasks.push({ k, s: m, h: 0 }); } }
  goal(t) { return TASKS[t.k].N[t.s]; }
  done(t) { return TASKS[t.k].down ? t.h > 0 && t.h <= this.goal(t) : t.h >= this.goal(t); }
  prize(t) { return 8 + t.s * 6; }
  text(t) { return TASKS[t.k].t(this.goal(t)); }
  /* add — прибавить к счётчику, best — лучший результат одной партии */
  add(k, n) { const t = this.d.tasks.find((x) => x.k === k); if (!t || this.done(t)) return null; t.h += n; return this.done(t) ? t : null; }
  best(k, n) { const t = this.d.tasks.find((x) => x.k === k); if (!t || this.done(t)) return null; t.h = TASKS[k].down ? (t.h ? Math.min(t.h, n) : n) : Math.max(t.h, n); return this.done(t) ? t : null; }
  claim(i) { const d = this.d, t = d.tasks[i]; if (!t || !this.done(t)) return 0; const p = this.prize(t); d.acorns += p; d.steps[t.k] = Math.min(4, t.s + 1); this.last = t.k; d.tasks.splice(i, 1); this.fill(); /* новое задание встаёт на место старого: список не прыгает под пальцем */ d.tasks.splice(i, 0, d.tasks.pop()); this.store.save(); return p; }
  get giftReady() { return todayN() > this.d.gift; }
  get giftDay() { return todayN() - this.d.gift === 1 ? this.d.days % 7 : 0; }
  takeGift() { if (!this.giftReady) return 0; const k = this.giftDay, p = GIFTS[k]; this.d.days = k + 1; this.d.gift = todayN(); this.d.acorns += p; this.store.save(); return p; }
  get ready() { return this.d.tasks.filter((t) => this.done(t)).length + (this.giftReady ? 1 : 0); }
  cost(k) { return UP_COST[this.d.up[k]]; }
  buy(k) { const c = this.cost(k); if (c === undefined || this.d.acorns < c) return false; this.d.acorns -= c; this.d.up[k]++; this.store.save(); return true; }
  get canBuy() { return Object.keys(UPS).some((k) => this.cost(k) <= this.d.acorns); }
}
