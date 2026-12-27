/* Змейка — eagle.js: Eagle — хозяин «Скал», единственный не змея. Кружит, метит место красным кругом и падает туда.
   Увернулся — орёл сидит на земле, и его надо обползти кольцом. Идея зрителя с YouTube. Правила здесь, рисует EagleArt */
'use strict';

/* ring — радиус удара, near и far — на каком расстоянии от орла засчитывается круг, turn — сколько надо обойти (в радианах) */
const EAGLE = { ring: 92, body: 46, near: 46, far: 330, turn: Math.PI * 1.75, wind: 1.3 };

class Eagle {
  constructor(w, lvl, rank, x, y) {
    const o = GLADES[lvl].boss, k = Math.min(6, rank || 0), q = Math.pow(0.95, k); this.w = w; /* удар с неба отнимает половину, клюв и перья — двадцать */ this.name = o.n; this.boss = this.bird = this.alive = true; this.me = false; this.mass = 1500; this.x = x; this.y = y; this.a = 0; this.r = EAGLE.body; this.kills = 0;
    this.o = { ...o, aim: o.aim * q, lock: Math.max(0.34, o.lock * q), wait: o.wait * q, sit: o.sit * q }; this.life = this.full = o.life + (k > 2 ? 1 : 0); this.st = 'fly'; this.t = 2.6; /* h — высота: 1 в небе, 0 на земле */ this.h = 1; this.round = 0; this.last = null; this.goal = null; this.more = 0; this.gale = 0; this.nextGale = 6; this.sp = o.every; this.line = null; this.flap = 0;
  }
  /* интерфейс и события спрашивают хозяина через brain, здесь мозг и тело одно и то же */
  get brain() { return this; }
  get angry() { return this.full - this.life; }
  set(st, t) { this.st = st; this.t = t; }
  tick(_, dt) {
    const w = this.w, me = w.me, o = this.o; this.t -= dt; this.flap += dt; if (!me || !me.alive) { this.goal = null; this.h = Math.min(1, this.h + dt * 2); this.st = 'fly'; this.x += Math.cos(this.a) * 120 * dt; this.y += Math.sin(this.a) * 120 * dt; return; }
    const dx = me.x - this.x, dy = me.y - this.y, d = Math.hypot(dx, dy) || 1;
    if (this.st === 'fly') {
      /* кружит вокруг игрока: тень видно, до неё не достать */
      const to = Math.atan2(dy, dx), a = d > 380 ? to : d < 250 ? to + 2.2 : to + 1.35, v = (d > 700 ? 560 : 300) + this.angry * 12; this.a = wrap(this.a + wrap(a - this.a) * Math.min(1, dt * 4)); this.x += Math.cos(this.a) * v * dt; this.y += Math.sin(this.a) * v * dt; this.h = Math.min(1, this.h + dt * 1.6); this.hedge();
      this.nextGale -= dt; if (this.gale > 0) this.blow(me, dt); else if (this.nextGale <= 0 && this.t > 0.6) { this.gale = EAGLE.wind; this.nextGale = 9 - this.angry * 0.5; this.windA = Math.atan2(dy, dx); w.on('gust', this); }
      /* перья веером: только раненый орёл */
      if (this.angry > 1 && (this.sp -= dt) <= 0) { this.sp = o.every; if (d > 180) { for (let i = 0; i < o.spit; i++) w.shot(this.x, this.y, to + (i - (o.spit - 1) / 2) * 0.3, 330); w.on('spit', this); } }
      if (this.t <= 0 && this.gale <= 0 && d < 760) { this.more = w.rnd() < o.twice * Math.min(1, this.angry / 2) ? 1 : 0; this.mark(me, 1); }
    } else if (this.st === 'aim') {
      /* пока круг бледный, он ведёт за головой; яркий стоит на месте, и из него надо выскочить */
      if (this.t > o.lock) this.lead(me); const g = this.goal; g.hot = this.t <= o.lock; g.k = Math.max(0, this.t / g.all); this.a = wrap(this.a + wrap(Math.atan2(g.y - this.y, g.x - this.x) - this.a) * Math.min(1, dt * 8)); if (d > 330) { this.x += dx / d * 260 * dt; this.y += dy / d * 260 * dt; }
      if (this.t <= 0) { this.set('dive', 0.2); this.fx = this.x; this.fy = this.y; w.on('dash', this); }
    } else if (this.st === 'dive') {
      const g = this.goal, k = 1 - Math.max(0, this.t) / 0.2; this.x = this.fx + (g.x - this.fx) * k; this.y = this.fy + (g.y - this.fy) * k; this.h = 1 - k;
      if (this.t <= 0) {
        const hit = Math.hypot(me.x - g.x, me.y - g.y) < EAGLE.ring; this.goal = null; if (hit) { w.sting(me, 0.5); this.rise(); } else if (this.more > 0) { this.more--; w.on('bump', this); this.h = 0.5; this.mark(me, 0.72); } else { this.set('sit', o.sit - this.angry * 0.12); this.round = 0; this.last = Math.atan2(me.y - this.y, me.x - this.x); this.told = false; this.h = 0; w.on('land', this); }
      }
    } else if (this.st === 'sit') {
      /* круг считаем по углу головы вокруг орла: назад пополз — счёт уменьшается */
      const a = Math.atan2(me.y - this.y, me.x - this.x); if (d < EAGLE.far && d > EAGLE.near) this.round += wrap(a - this.last); this.last = a;
      if (!this.told && this.t < o.sit * 0.5 && d > 210 && Math.abs(this.round) < 2.6) { this.told = true; w.on('far', this); } if (d < EAGLE.body + me.r * 0.4) { w.sting(me); if (!me.alive) return; }
      if (Math.abs(this.round) >= EAGLE.turn) { this.hurt(); return; } if (this.t <= 0) this.rise();
    } else if (this.st === 'stun') { this.h = Math.min(1, this.h + dt * 0.5); if (this.t <= 0) this.rise(); }
  }
  /* куда придёт голова, если ползти как ползёшь */
  lead(me) { const k = Math.max(0, this.t) * me.speed * 0.92, g = this.goal; let x = me.x + Math.cos(me.a) * k, y = me.y + Math.sin(me.a) * k; const d = Math.hypot(x, y), R = ARENA - 280 /* у самой изгороди орла не обползти */; if (d > R) { x *= R / d; y *= R / d; } g.x = x; g.y = y; }
  mark(me, k) { const t = (this.o.aim - this.angry * 0.04) * k; this.set('aim', t); this.goal = { x: me.x, y: me.y, all: t, k: 1, hot: false }; this.lead(me); this.w.on('aim', this); }
  rise() { this.goal = null; this.round = 0; this.set('fly', this.o.wait - this.angry * 0.15); }
  /* ветер не толкает, а разворачивает: удержать курс можно */
  blow(me, dt) { this.gale -= dt; if (me.shield > 0 || Math.hypot(me.x, me.y) > ARENA - 330) return; me.a = wrap(me.a + Math.max(-1, Math.min(1, wrap(this.windA - me.a))) * dt * 1.5); }
  hedge() { const d = Math.hypot(this.x, this.y), R = ARENA - 60; if (d > R) { this.x *= R / d; this.y *= R / d; } }
  hurt() {
    const w = this.w; this.life--; this.round = 0; for (let k = 0; k < 10; k++) { const a = k * 0.628, l = 60 + w.rnd() * 90; w.food.add(this.x + Math.cos(a) * l, this.y + Math.sin(a) * l, 3, 2); } if (this.life > 0) { this.set('stun', 0.7); w.on('hurt', this); return; }
    this.alive = false; w.hunt.won = true; w.hunt.boss = null; for (let k = 0; k < LOOT; k++) { const a = k / LOOT * 7, r = 70 + w.rnd() * 110; w.items.push({ k: 'acorn', x: this.x + Math.cos(a) * r, y: this.y + Math.sin(a) * r, b: k, loot: true }); } w.on('won', this);
  }
}

/* картинка орла: вид сверху, смотрит вправо, единица равна полкрылу */
const EagleArt = {
  /* f — взмах от -1 до 1, fold — сложены ли крылья */
  bird(c, f, fold, dark) {
    const ink = '#2a1c14', W = fold ? 0.52 : 1 - Math.abs(f) * 0.16, P = (col, draw) => { c.beginPath(); draw(); c.closePath(); c.fillStyle = dark || col; if (!dark) { c.lineWidth = 0.055; c.strokeStyle = ink; c.stroke(); } c.fill(); }; c.lineJoin = c.lineCap = 'round';
    /* перья: каждое отдельным лепестком, крыло поверх них */
    const plume = (x, y, a, l, w, col) => { c.save(); c.translate(x, y); c.rotate(a); P(col, () => { c.moveTo(0, -w); c.quadraticCurveTo(l * 0.7, -w * 1.1, l, 0); c.quadraticCurveTo(l * 0.7, w * 1.1, 0, w); }); c.restore(); };
    for (const k of [-2, 2, -1, 1, 0]) plume(-0.3, k * 0.035, Math.PI + k * 0.16, 0.6, 0.075, k % 2 ? '#f6ecd6' : '#e6d8b8');
    for (const u of [-1, 1]) {
      for (let i = 0; i < 8; i++) { const k = i / 7; plume(0.02 + k * 0.1, u * W * (0.16 + k * 0.62), u * (1.62 + (1 - k) * 1.2 - k * 0.25), (fold ? 0.26 : 0.36) + k * 0.1, 0.07, i % 2 ? '#4a2c16' : '#5e3a1e'); }
      P('#7a4c24', () => { c.moveTo(0.28, u * 0.05); c.quadraticCurveTo(0.42, u * W * 0.45, 0.2, u * W * 0.9); c.quadraticCurveTo(0.02, u * W * 0.72, -0.02, u * W * 0.45); c.quadraticCurveTo(-0.06, u * W * 0.2, -0.2, u * 0.08); });
      if (!dark) { c.strokeStyle = 'rgba(255,222,160,.6)'; c.lineWidth = 0.035; c.beginPath(); for (const k of [0.3, 0.46, 0.62]) { c.moveTo(0.2, u * W * k); c.quadraticCurveTo(0.12, u * W * (k + 0.06), 0.05, u * W * k); } c.stroke(); }
    }
    P('#6b4423', () => c.ellipse(-0.04, 0, 0.36, 0.17, 0, 0, 7)); P('#fbf5e6', () => { c.moveTo(0.2, -0.12); c.quadraticCurveTo(0.56, -0.18, 0.58, 0); c.quadraticCurveTo(0.56, 0.18, 0.2, 0.12); c.lineTo(0.27, 0.05); c.lineTo(0.17, 0); c.lineTo(0.27, -0.05); }); P('#ffb41f', () => { c.moveTo(0.54, -0.07); c.quadraticCurveTo(0.78, -0.05, 0.76, 0.05); c.quadraticCurveTo(0.68, 0.03, 0.54, 0.07); });
    if (dark) return; c.fillStyle = ink; for (const u of [-1, 1]) { c.beginPath(); c.arc(0.44, u * 0.085, 0.034, 0, 7); c.fill(); } c.strokeStyle = ink; c.lineWidth = 0.028; c.beginPath(); for (const u of [-1, 1]) { c.moveTo(0.38, u * 0.13); c.lineTo(0.49, u * 0.06); } c.stroke();
  },
  /* под змеями: метка удара, тень и дуга обхода */
  under(c, b, t) {
    const g = b.goal; if (g) { const R = EAGLE.ring; c.fillStyle = g.hot ? 'rgba(229,20,50,.5)' : 'rgba(229,32,60,.2)'; c.strokeStyle = g.hot ? '#ff1238' : '#e5203c'; c.lineWidth = g.hot ? 7 : 4; c.beginPath(); c.arc(g.x, g.y, R, 0, 7); c.fill(); c.stroke(); c.lineWidth = 4; c.beginPath(); c.arc(g.x, g.y, R * (0.12 + 0.88 * g.k), 0, 7); c.stroke(); }
    if (b.st === 'sit') { const k = Math.min(1, Math.abs(b.round) / EAGLE.turn), u = b.round < 0; c.lineCap = 'butt'; c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 12; c.beginPath(); c.arc(b.x, b.y, 118, 0, 7); c.stroke(); if (k > 0.01) { c.strokeStyle = '#ffc92e'; c.lineWidth = 14; c.beginPath(); c.arc(b.x, b.y, 118, b.last - b.round, b.last, u); c.stroke(); } /* сколько ещё просидит */ c.strokeStyle = '#17301f'; c.lineWidth = 4; c.beginPath(); c.arc(b.x, b.y, 134, -1.57, -1.57 + 6.283 * Math.max(0, b.t / b.o.sit)); c.stroke(); }
    c.save(); c.translate(b.x + 26 * b.h, b.y + 46 * b.h); c.rotate(b.a); const s = 104 * (1 - b.h * 0.12); c.scale(s, s); c.globalAlpha = 0.34; EagleArt.bird(c, Math.sin(t * 5), b.st === 'sit', '#1d2417'); c.restore(); c.globalAlpha = 1;
  },
  /* над всем: сама птица; высоко в небе она крупнее и прозрачнее, чтобы не закрывать змею */
  over(c, b, t) {
    const sit = b.st === 'sit', wind = b.gale > 0; c.save(); c.translate(b.x, b.y - 58 * b.h); c.rotate(b.a); const s = 108 * (1 + b.h * 0.34); c.scale(s, s); c.globalAlpha = 1 - b.h * 0.22; EagleArt.bird(c, sit ? 0 : Math.sin(t * (wind ? 22 : b.st === 'aim' ? 3 : 7)), sit || b.st === 'dive', ''); c.restore(); c.globalAlpha = 1;
    if (wind) { c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 4; c.lineCap = 'round'; const X = Math.cos(b.windA), Y = Math.sin(b.windA); c.beginPath(); for (let i = 0; i < 12; i++) { const f = (t * 1.6 + i * 0.37) % 1, l = 90 + f * 520, o = ((i * 53) % 11 - 5) * 34; c.moveTo(b.x + X * l - Y * o, b.y + Y * l + X * o); c.lineTo(b.x + X * (l + 60) - Y * o, b.y + Y * (l + 60) + X * o); } c.stroke(); }
  }
};
