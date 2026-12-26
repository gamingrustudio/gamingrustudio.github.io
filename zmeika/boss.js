/* Змейка — boss.js: хозяин поляны. Крадётся, замирает и прицеливается, потом кидается по прямой.
   Победить можно только ловкостью: увернись и подставь бок, чтобы он врезался. Число ударов до победы у каждого своё */
'use strict';

class Boss extends Brain {
  /* rank — сколько раз его уже побеждали: с каждой победой он быстрее и крепче */
  constructor(w, lvl, rank) { super(w); const o = GLADES[lvl].boss, k = Math.min(6, rank || 0), q = Math.pow(0.94, k); this.o = { ...o, aim: o.aim * q, lock: Math.max(0.24, o.lock * q), wait: o.wait * q, dash: o.dash * (1 + k * 0.03) }; this.kind = 'boss'; this.turn = 0; this.st = 'stalk'; this.t = 1.6; this.life = this.full = o.life + (k > 2 ? 1 : 0); this.more = 0; this.sp = 2.5; this.drip = 0; this.v = 0.9; this.line = null; }
  get angry() { return Math.min(3, this.full - this.life); }
  set(st, t) { this.st = st; this.t = t; }
  /* каждый шаг мира, а не раз в пять: бросок должен быть точным */
  tick(s, dt) {
    const w = this.w, me = w.me, o = this.o; this.t -= dt; s.boost = false; if (s.inv > 0) s.inv -= dt;
    if (!me || !me.alive) { this.line = null; this.v = 0.7; if (this.st !== 'stalk') this.set('stalk', 9); s.want = s.a + 0.6; return; }
    const dx = me.x - s.x, dy = me.y - s.y, d = Math.hypot(dx, dy), to = Math.atan2(dy, dx);
    /* залп: сначала раскрывает пасть, потом веером плюёт туда, где ты будешь */
    if (o.spit && this.st === 'stalk') { this.sp -= dt; if (this.sp < 0.45) s.jaw = 1; if (this.sp <= 0) { this.sp = o.every; if (d > 230 && d < 950) { const q = Math.atan2(dy + Math.sin(me.a) * me.speed * d / 900, dx + Math.cos(me.a) * me.speed * d / 900); for (let i = 0; i < o.spit; i++) w.shot(s.x + Math.cos(q) * s.r, s.y + Math.sin(q) * s.r, q + (i - (o.spit - 1) / 2) * 0.24, 360); w.on('spit', s); } } }
    if (o.pool && this.st === 'dash') { this.drip -= s.speed * dt; if (this.drip <= 0) { this.drip = 105; w.pool(s.x, s.y); } }
    if (this.st === 'stalk') {
      const late = this.t < -4; /* от него не убежать по кругу: издали догоняет, а если долго не выходит прицелиться, согласен на угол похуже */ this.v = (d > 480 ? 1.5 : 0.95) + this.angry * 0.05; if (w.tick % 5 === 0) this.steer(s, d > 260 ? to : to + (this.side || (this.side = w.rnd() < 0.5 ? 1 : -1)) * 0.9);
      if (this.t <= 0 && d < (late ? 700 : 560) && d > (late ? 90 : 130) && Math.abs(wrap(to - s.a)) < (this.t < -8 ? 4 : late ? 1.5 : 0.7)) { this.more = o.twice && w.rnd() < o.twice ? o.chain || 1 : 0; this.aim(s); }
    } else if (this.st === 'aim') {
      this.v = 0.12; s.jaw = 1; const lock = o.lock; if (this.t > lock) { /* целится чуть впереди головы: ползёшь как полз — попадёшься, рванёшь — он ударит в бок и поранится */ const k = (this.t + d / (TUNE.speed * o.dash)) * me.speed * o.lead; this.dir = Math.atan2(dy + Math.sin(me.a) * k, dx + Math.cos(me.a) * k); } s.a = wrap(s.a + wrap(this.dir - s.a) * Math.min(1, dt * 9)); s.want = s.a; this.line = { x: s.x, y: s.y, a: s.a, l: o.dash * TUNE.speed * 0.8 + 90, hot: this.t <= lock };
      if (this.t <= 0) { this.set('dash', 0.8); s.a = s.want = this.dir; w.on('dash', s); }
    } else if (this.st === 'dash') { this.v = o.dash; s.want = s.a; s.jaw = 1; this.line = null; if (this.t <= 0) this.more ? (this.more--, this.aim(s, 0.75)) : this.rest(); }
    else if (this.st === 'rest') { this.v = 0.45; if (this.t <= 0) this.set('stalk', o.wait - this.angry * 0.35); } else if (this.st === 'stun') { this.v = 0.02; s.jaw = 0.5; if (this.t <= 0) { this.set('stalk', 0.9); /* очнулся злым: снаряды во все стороны */ if (o.spit) { for (let i = 0; i < o.spit * 2; i++) w.shot(s.x, s.y, i * Math.PI / o.spit, 300); w.on('spit', s); } } }
  }
  aim(s, k) { this.set('aim', (this.o.aim - this.angry * 0.06) * (k || 1)); this.dir = s.a; this.w.on('aim', s); }
  rest() { this.set('rest', 1.1); }
  /* крадучись обходит твоё тело: просто так сам не врежется */
  steer(s, to) { let b = s.a, m = -1e9; for (let k = -4; k <= 4; k++) { const a = s.a + k * 0.42, f = this.free(s, a, 330), v = f / 330 * 2.4 - Math.abs(wrap(to - a)) * 0.8; if (v > m) { m = v; b = a; } } s.want = b; }
  hurt(s) { this.life--; this.line = null; s.inv = 3; s.mass *= 0.8; this.set('stun', 2.1); }
}
