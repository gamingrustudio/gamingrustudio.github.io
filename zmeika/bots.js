/* Змейка — bots.js: Brain — ум соперника. Смотрит вперёд лучами, ищет еду, иногда охотится. Подсмотреть за экран не может */
'use strict';

class Brain {
  constructor(w) { this.w = w; const q = w.rnd(); this.kind = w.hunt ? 'shy' : q < (w.calm ? 0.65 : 0.5 - w.heat * 0.15) ? 'eater' : q < (w.calm ? 0.7 : 0.86) ? 'hunter' : 'shy'; this.turn = Math.floor(w.rnd() * 5); this.goal = null; this.next = 0; this.prey = null; this.wave = w.rnd() * 9; }
  /* насколько далеко свободно в эту сторону */
  free(s, a, D) { const w = this.w, c = Math.cos(a), n = Math.sin(a), g = Math.max(26, s.r * 1.3); for (let d = g; d <= D; d += g) { const x = s.x + c * d, y = s.y + n * d; if (Math.hypot(x, y) > ARENA - s.r * 1.6 || w.hit(s, x, y, s.r * 0.9) >= 0) return d - g; } return D; }
  /* чужая голова скоро будет там же, где я: лучше отвернуть заранее */
  heads(s) { const L = []; for (const o of this.w.snakes) { if (o === s || (o.shield > 0 && !o.pet)) continue; const d = Math.hypot(o.x - s.x, o.y - s.y); if (d > 330 + s.r * 2) continue; L.push([o.x + Math.cos(o.a) * o.speed * 0.45, o.y + Math.sin(o.a) * o.speed * 0.45, o.r * 1.6 + s.r]); } return L; }
  /* лучшая кучка еды рядом */
  look(s) {
    const F = this.w.food; let best = null, m = 0; F.near(s.x, s.y, 430, (i) => { const dx = F.x[i] - s.x, dy = F.y[i] - s.y, d = Math.hypot(dx, dy); if (d < s.r * 2) return; const v = (F.v[i] + 0.3) / (d + 60) * (1.25 - Math.abs(wrap(Math.atan2(dy, dx) - s.a)) / 4); if (v > m) { m = v; best = [F.x[i], F.y[i]]; } });
    /* усилитель рядом важнее ягод: за него теперь спорят */ if (!this.w.calm && !this.w.hunt) for (const i of this.w.items) { const d = Math.hypot(i.x - s.x, i.y - s.y); if (i.k !== 'acorn' && d < 380 && d > s.r * 2 && Math.abs(wrap(Math.atan2(i.y - s.y, i.x - s.x) - s.a)) < 1.3) return [i.x, i.y]; }
    return best;
  }
  /* кого подрезать. За новичком гонится один охотник, за опытным двое */
  hunt(s) {
    if (this.kind !== 'hunter' || s.mass < 60) return null; let best = null, m = this.w.calm ? 480 : 620;
    for (const o of this.w.snakes) { /* малышей и тех, кто только вполз, не трогаем */ if (o === s || o.shield > 0 || o.age < 15 || o.mass < 60) continue; if (o.me && this.w.snakes.filter((q) => q !== s && q.brain && q.brain.prey === o).length >= (this.w.heat > 0.4 ? 2 : 1)) continue; const d = Math.hypot(o.x - s.x, o.y - s.y); if (d < m) { m = d; best = o; } } return best;
  }
  /* простак для новичка: сам ползёт в середину тела игрока и рассыпается. Голову игрока обходит */
  silly(s) { const m = this.w.me, p = World.P; if (!m || !m.alive) return; m.at(m.len * 0.55, p); s.want = Math.atan2(p.y - s.y, p.x - s.x); if (Math.hypot(m.x - s.x, m.y - s.y) < 120 + m.r && Math.hypot(p.x - s.x, p.y - s.y) > 70) s.want = Math.atan2(s.y - m.y, s.x - m.x) + 0.9; s.boost = false; }
  think(s) {
    if (s.easy) return this.silly(s); const w = this.w; if (w.t > this.next) { this.next = w.t + 0.35 + w.rnd() * 0.4; this.prey = this.hunt(s); this.goal = this.look(s); this.wave += 0.7; }
    const R = w.rain; if (R && this.kind !== 'shy' && !this.prey) { const d = Math.hypot(R.x - s.x, R.y - s.y); if (d < 1000 && d > R.r * 0.7) this.goal = [R.x, R.y]; }
    let to = s.a + Math.sin(this.wave) * 0.3, rush = false; const p = this.prey;
    if (p && p.alive) { const k = p.speed * 0.9; to = Math.atan2(p.y + Math.sin(p.a) * k - s.y, p.x + Math.cos(p.a) * k - s.x); rush = s.mass > 90 && Math.hypot(p.x - s.x, p.y - s.y) < (w.calm ? 330 : 460); } else if (this.goal) to = Math.atan2(this.goal[1] - s.y, this.goal[0] - s.x);
    if (Math.hypot(s.x, s.y) > ARENA - 260) to = Math.atan2(-s.y, -s.x);
    /* из девяти направлений берём свободное и ближе всего к цели */
    const D = (150 + s.r * 5) * TUNE.smart * (this.kind === 'shy' ? 1.3 : 1); const H = this.prey ? [] : this.heads(s); let best = s.a, m = -1e9, front = D;
    for (let k = -4; k <= 4; k++) { const a = s.a + k * 0.42, f = this.free(s, a, D), v = f / D * 2.2 - Math.abs(wrap(to - a)) * 0.6 - (f < s.r * 3 ? 3 : 0) - H.reduce((q, h) => { const x = s.x + Math.cos(a) * s.speed * 0.5, y = s.y + Math.sin(a) * s.speed * 0.5, d = Math.hypot(h[0] - x, h[1] - y); return q + (d < h[2] * 2 ? 1.4 * (1 - d / h[2] / 2) : 0); }, 0); if (!k) front = f; if (v > m) { m = v; best = a; } }
    /* прямо к цели ползём, только если свободна сама эта дорога, а не просто путь впереди */ const clear = Math.abs(wrap(to - s.a)) < 1.1 && front > D * 0.6 && this.free(s, to, D) > D * 0.9; s.want = clear ? to : best; s.boost = clear && rush && s.mass > 60;
  }
}
