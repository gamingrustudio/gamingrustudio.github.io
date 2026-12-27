/* Змейка — world.js: правила без экрана. Snake (тело и движение), Food (еда), World (поле, столкновения) */
'use strict';

const wrap = (a) => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };

class Snake {
  constructor(o) {
    Object.assign(this, { name: '', skin: 0, mass: START_MASS, x: 0, y: 0, a: 0, me: false, brain: null, shield: 0 }, o);
    this.want = this.a; this.boost = false; this.alive = true; this.kills = 0; this.ate = 0; this.age = 0; this.acc = 0; this.drip = 0; this.i = TRAIL - 1; this.fly = []; this.gulps = []; this.jaw = 0; this.fx = { magnet: 0, speed: 0, guard: 0, feast: 0, eye: 0 }; this.up = this.up || {}; this.stage = stageOf(this.mass);
    /* след головы: точки через равные промежутки, тело идёт ровно по нему */
    this.tx = new Float32Array(TRAIL); this.ty = new Float32Array(TRAIL);
    for (let k = 0; k < TRAIL; k++) { const d = (TRAIL - 1 - k) * STEP; this.tx[k] = this.x - Math.cos(this.a) * d; this.ty[k] = this.y - Math.sin(this.a) * d; }
    this.len = this.goal;
  }
  get r() { return this.boss ? 54 * TUNE.fat : TUNE.fat * Math.min(48, 10 + Math.sqrt(this.mass) * 0.75); }
  /* какой длины тело должно быть при этой массе; растёт плавно */
  get goal() { return Math.min((TRAIL - 4) * STEP, 120 + Math.pow(this.mass, 0.8) * 6); }
  get canBoost() { return this.mass > START_MASS + 2; }
  get speed() { if (this.boss) return TUNE.speed * this.brain.v; return TUNE.speed * (this.boost && this.canBoost ? TUNE.boost : 1) * (this.fx.speed > 0 ? 1.3 : 1); }
  /* точка тела на расстоянии d от головы */
  at(d, o) {
    const T = TRAIL; let ax, ay, bx, by, t;
    if (d <= this.acc) { ax = this.x; ay = this.y; bx = this.tx[this.i]; by = this.ty[this.i]; t = this.acc ? d / this.acc : 0; }
    else { const q = (d - this.acc) / STEP, k = Math.min(T - 2, Math.floor(q)), p = (this.i - k + T) % T, n = (p - 1 + T) % T; ax = this.tx[p]; ay = this.ty[p]; bx = this.tx[n]; by = this.ty[n]; t = Math.min(1, q - k); }
    o.x = ax + (bx - ax) * t; o.y = ay + (by - ay) * t; return o;
  }
  move(dt) {
    const v = this.speed, m = TUNE.turn * (this.boss ? 1.1 : 1) /* на рывке поворот тот же, поэтому дуга шире */ / (0.82 + this.r / 45) * dt, d = wrap(this.want - this.a), q = Math.min(m, Math.abs(d) * 16 * dt); /* у самой цели поворот мягче, голова не дёргается */ this.a = wrap(this.a + Math.sign(d) * q);
    const c = Math.cos(this.a), s = Math.sin(this.a); this.x += c * v * dt; this.y += s * v * dt; this.acc += v * dt;
    while (this.acc >= STEP) { this.acc -= STEP; this.i = (this.i + 1) % TRAIL; this.tx[this.i] = this.x - c * this.acc; this.ty[this.i] = this.y - s * this.acc; }
    /* пасть открывается к ягоде, проглоченное комком едет по телу */ this.jaw += ((this.fly.length ? 1 : 0) - this.jaw) * Math.min(1, dt * (this.fly.length ? 22 : 9)); if (this.gulps.length) { for (let k = 0; k < this.gulps.length; k++) this.gulps[k] += dt * 340; if (this.gulps[0] > this.len * 0.75) this.gulps.shift(); }
    this.len += (this.goal - this.len) * Math.min(1, dt * 3); this.age += dt; if (this.shield > 0) this.shield -= dt; for (const k in this.fx) if (this.fx[k] > 0) this.fx[k] -= dt;
  }
}

/* еда лежит по клеткам поля, поэтому искать рядом быстро */
class Food {
  constructor(n) { this.max = 5600; this.x = new Float32Array(this.max); this.y = new Float32Array(this.max); this.v = new Float32Array(this.max); this.k = new Uint8Array(this.max); this.on = new Uint8Array(this.max); this.free = []; for (let i = this.max - 1; i >= 0; i--) this.free.push(i); this.n = 0; this.W = n; this.cell = Array.from({ length: n * n }, () => []); }
  key(x, y) { const c = (q) => Math.max(0, Math.min(this.W - 1, Math.floor((q + ARENA) / CELL))); return c(y) * this.W + c(x); }
  /* k: 0–3 ягоды, 10+ — кусочек змеи с обликом k-10 */
  add(x, y, v, k) { const i = this.free.pop(); if (i === undefined) return -1; this.x[i] = x; this.y[i] = y; this.v[i] = v; this.k[i] = k; this.on[i] = 1; this.n++; this.cell[this.key(x, y)].push(i); return i; }
  take(i) { if (!this.on[i]) return; const L = this.cell[this.key(this.x[i], this.y[i])], p = L.indexOf(i); L[p] = L[L.length - 1]; L.pop(); this.on[i] = 0; this.free.push(i); this.n--; }
  near(x, y, d, f) { const W = this.W, a = Math.max(0, Math.floor((x - d + ARENA) / CELL)), b = Math.min(W - 1, Math.floor((x + d + ARENA) / CELL)), c = Math.max(0, Math.floor((y - d + ARENA) / CELL)), e = Math.min(W - 1, Math.floor((y + d + ARENA) / CELL)); for (let j = c; j <= e; j++) for (let i = a; i <= b; i++) { const L = this.cell[j * W + i]; for (let q = L.length - 1; q >= 0; q--) f(L[q]); } }
}

class World {
  /* calm — первые партии: почти нет охотников */
  constructor(rnd, calm, hunt, heat) {
    /* hunt — номер поляны для «Охоты»: сначала время подрасти, потом выходит хозяин */
    this.calm = !!calm; /* heat 0–1: чем лучше рекорд, тем злее поляна */ this.heat = calm ? 0 : heat === undefined ? 0.3 : heat; this.hunt = hunt ? { ...hunt, left: hunt.prep, boss: null } : null; this.rnd = rnd || Math.random; this.W = Math.ceil(2 * ARENA / CELL); this.food = new Food(this.W); this.snakes = []; this.me = null; this.t = 0; this.tick = 0; this.wait = []; this.on = () => {}; this.items = []; this.shots = []; this.pools = []; this.gone = []; this.rares = []; this.nextRare = 5; this.sore = 0; this.boom = 1; this.rain = null; this.nextRain = this.hunt ? 16 : 45; this.nextGold = GOLD.first; /* еды и усилителей столько, чтобы на поляне любого размера было одинаково густо */ this.thick = this.hunt ? 1 : (ARENA / WIDE) ** 2; this.meals = this.hunt ? 520 : Math.round(TUNE.food * this.thick);
    /* тела всех змей в клетках: пересобираем каждый шаг, без мусора в памяти */
    const M = this.M = 12000; this.head = new Int32Array(this.W * this.W); this.next = new Int32Array(M); this.bx = new Float32Array(M); this.by = new Float32Array(M); this.br = new Float32Array(M); this.bo = new Array(M); this.bd = new Float32Array(M); this.bn = 0;
    while (this.food.n < this.meals) this.berry(); for (let i = 0; i < this.many; i++) this.bot(true); this.goods = this.hunt ? 24 : Math.round((POWER_COUNT + ACORNS) * this.thick); while (this.items.length < this.goods) this.item(); this.index();
  }
  get many() { return this.hunt ? (this.hunt.boss || this.hunt.won ? 0 : 2) : TUNE.bots; }
  spot(R) { const a = this.rnd() * 2 * Math.PI, d = Math.sqrt(this.rnd()) * R; return [Math.cos(a) * d, Math.sin(a) * d]; }
  berry() { const [x, y] = this.spot(ARENA - 40); let q = this.rnd() * 13, k = 0; while ((q -= BERRIES[k].w) > 0 && k < 3) k++; this.food.add(x, y, BERRIES[k].v, k); }
  /* усилители и жёлуди: поровну каждого вида, не у самой изгороди */
  item() { const K = Object.keys(POWERS), n = this.items.filter((q) => q.k === 'acorn').length, [x, y] = this.spot(ARENA - 160), k = n < this.goods * 0.46 ? 'acorn' : K.sort((a, b) => this.items.filter((q) => q.k === a).length - this.items.filter((q) => q.k === b).length)[0]; this.items.push({ k, x, y, b: this.rnd() * 7 }); }
  /* свободное место подальше от чужих тел; для соперников ещё и не на глазах у игрока */
  place(far) { let best = null; for (let n = 0; n < 24; n++) { let [x, y] = this.spot(ARENA - 350); /* на большой поляне новые змеи вползают неподалёку от игрока, но не на глазах */ const m = far && !this.hunt && this.me && this.me.alive ? this.me : null; if (m) { const a = this.rnd() * 7, l = 950 + this.rnd() * 900, q = m.x + Math.cos(a) * l, v = m.y + Math.sin(a) * l; if (Math.hypot(q, v) > ARENA - 250) continue; x = q; y = v; } let d = 1e9; for (const s of this.snakes) if (s.alive) { d = Math.min(d, Math.hypot(s.x - x, s.y - y) - (far && s.me && this.hunt ? 700 : 0)); } const c = Math.min(d, this.clear(x, y, 260)); if (!best || c > best[2]) best = [x, y, c]; if (c > (m ? 200 : 600)) break; } return best || [...this.spot(ARENA - 350), 0]; }
  clear(x, y, d) { let m = d; for (let i = 0; i < this.bn; i++) { const q = Math.hypot(this.bx[i] - x, this.by[i] - y) - this.br[i]; if (q < m) m = q; } return m; }
  join(o) { const [x, y] = this.place(!o.me), a = Math.atan2(-y, -x) + (this.rnd() - 0.5) * 1.5, s = new Snake({ x, y, a, shield: o.me ? SHIELD : 1.5, ...o }); this.snakes.push(s); if (s.me) this.me = s; return s; }
  bot(first) {
    const used = new Set([...this.snakes.map((s) => s.name), ...this.gone]), N = NAMES.filter((n) => !used.has(n));
    /* соперники разные: малыши, средние и редкие крупные */
    const q = this.rnd(), mass = this.hunt ? 20 + q * 35 : q < (this.calm ? 0.6 : 0.5) ? 20 + this.rnd() * 60 : q < (this.calm ? 0.92 : 0.88 - this.heat * 0.08) ? 80 + this.rnd() * 160 : first ? (380 + this.heat * 320) * (0.6 + this.rnd() * 0.4) : /* новички не вползают сразу великанами */ 120 + this.rnd() * 140;
    return this.join({ name: N[Math.floor(this.rnd() * N.length)] || 'Змей', ...this.dress(), mass, brain: new Brain(this) });
  }
  /* рассадить соперников так, чтобы игрок начал ровно с нужного места: остальные чуть меньше него */
  seat(place) {
    this.recolor();
    const m = this.me.mass, B = this.snakes.filter((s) => s !== this.me).sort((a, b) => b.mass - a.mass);
    B.forEach((s, i) => { if (i < place - 1) s.mass = Math.max(s.mass, m * 1.1 + this.rnd() * 25); else s.mass = m * (0.35 + this.rnd() * 0.5); s.len = s.goal; s.stage = stageOf(s.mass); }); this.index();
  }
  /* соперник не должен выглядеть как игрок */
  dress() { const mine = this.me ? Wear.of(this.me).base : ''; let o; for (let i = 0; i < 6; i++) { o = { skin: Math.floor(this.rnd() * SKINS.length), wear: Wear.bot(this.rnd) }; if (Wear.of(o).base !== mine) break; } return { skin: o.skin, wear: o.wear }; }
  /* игрок вошёл на готовую поляну: кто выглядит так же, переодевается */
  recolor() { const mine = Wear.of(this.me).base; for (const s of this.snakes) if (!s.me && !s.boss && Wear.of(s).base === mine) Object.assign(s, this.dress()); }
  index() {
    this.head.fill(-1); let n = 0; const o = World.P, W = this.W;
    for (const s of this.snakes) { if (!s.alive) continue; const r = s.r, g = Math.max(8, r * 0.8); for (let d = 0; d < s.len && n < this.M; d += g) { s.at(d, o); const cx = Math.floor((o.x + ARENA) / CELL), cy = Math.floor((o.y + ARENA) / CELL); if (cx < 0 || cy < 0 || cx >= W || cy >= W) continue; const left = (s.len - d) / (r * 7), k = cy * W + cx; this.bx[n] = o.x; this.by[n] = o.y; this.br[n] = r * Math.min(1, 0.25 + left); this.bo[n] = s; this.bd[n] = d; this.next[n] = this.head[k]; this.head[k] = n++; } }
    this.bn = n;
  }
  /* ближайшее чужое тело в точке: номер кусочка или -1 */
  hit(s, x, y, r) {
    const W = this.W, R = r + 58 * TUNE.fat, a = Math.max(0, Math.floor((x - R + ARENA) / CELL)), b = Math.min(W - 1, Math.floor((x + R + ARENA) / CELL)), c = Math.max(0, Math.floor((y - R + ARENA) / CELL)), e = Math.min(W - 1, Math.floor((y + R + ARENA) / CELL));
    for (let j = c; j <= e; j++) for (let i = a; i <= b; i++) for (let n = this.head[j * W + i]; n >= 0; n = this.next[n]) {
      const o = this.bo[n]; if (o === s ? !TUNE.self || this.bd[n] < s.r * 7 : !o.alive || (o.shield > 0 && !o.pet)) continue;
      const dx = this.bx[n] - x, dy = this.by[n] - y, q = this.br[n] + r; if (dx * dx + dy * dy < q * q) return n;
    } return -1;
  }
  /* новичку: простак неподалёку, пока не будет двух побед */
  gift() {
    const m = this.me; if (!m || !m.alive || m.mass < 40 || m.shield > 0 || this.t < this.rookie) return; const o = this.easy; if (o && o.alive && o.age < 26) return; if (o && o.alive) { o.easy = false; o.brain.kind = 'shy'; }
    for (let n = 0; n < 12; n++) { const a = m.a + (this.rnd() < 0.5 ? -1 : 1) * (0.7 + this.rnd() * 0.8), x = m.x + Math.cos(a) * 520, y = m.y + Math.sin(a) * 520; if (Math.hypot(x, y) > ARENA - 200 || this.clear(x, y, 90) < 80) continue; const s = this.join({ name: 'Простак', mass: 34, x, y, a: Math.atan2(m.y - y, m.x - x), shield: 0, brain: new Brain(this) }); s.easy = true; this.easy = s; this.rookie = this.t + 5; this.on('easy', s); return; }
    this.rookie = this.t + 1;
  }
  step(dt) {
    if (this.rookie) this.gift();
    this.t += dt; this.tick++; if (this.hunt) this.chase(dt); const S = this.snakes; this.sky(dt); this.gold(); this.rare(); if (this.hunt) this.danger(dt); this.pick(dt); /* на экранах 90 и 120 Гц шагов больше, поэтому думать можно через большее их число */ const N = dt < 0.0125 ? 8 : 5;
    for (const s of S) /* далеко от игрока змеи думают вдвое реже: на экране их нет, а телефону легче */ if (s.brain && !s.boss && this.tick % N === s.brain.turn && (!this.me || this.tick % (N * 2) < N || Math.abs(s.x - this.me.x) + Math.abs(s.y - this.me.y) < 1500)) s.brain.think(s);
    for (const s of S) { s.move(dt); this.eat(s, dt); if (s.boost && s.canBoost) this.burn(s, dt); }
    this.index(); const dead = [];
    for (const s of S) {
      if (s.boss) { this.bite(s); continue; } if (Math.hypot(s.x, s.y) > ARENA - s.r * 0.7) { if (this.save(s)) { const q = (ARENA - s.r - 30) / Math.hypot(s.x, s.y); s.x *= q; s.y *= q; s.a = s.want = Math.atan2(-s.y, -s.x); continue; } dead.push([s, null]); continue; } if (s.shield > 0) continue;
      /* голова задевает чужое тело. Радиус головы меньше нарисованного: спорные касания прощаем */
      const n = this.hit(s, s.x, s.y, s.r * (s.me ? 0.34 : 0.45)); if (n < 0) continue; const o = this.bo[n];
      if (this.bd[n] < s.r && o !== s && o.mass < s.mass) continue; /* лоб в лоб: проигрывает меньшая */ if (this.save(s)) continue; dead.push([s, o === s ? null : o]);
    }
    for (const [s, by] of dead) this.kill(s, by);
    if (dead.length || this.snakes.some((s) => !s.alive)) this.snakes = S.filter((s) => s.alive);
    if (this.food.n < this.meals) for (let k = 0; k < 3; k++) this.berry();
    const bots = this.snakes.filter((s) => s.brain && !s.boss).length + this.wait.length; for (let k = bots; k < this.many; k++) this.wait.push(this.hunt ? 1.5 + this.rnd() * 3 : 0.5 + this.rnd() * 1.5);
    this.wait = this.wait.map((t) => t - dt).filter((t) => { if (t > 0) return true; if (this.snakes.filter((s) => s.brain).length < this.many) this.bot(); return false; });
  }
  eat(s, dt) {
    const F = this.food, r = s.r, d = (r * 1.5 + 24) * (1 + 0.12 * (s.up.magnet || 0)) * (s.fx.magnet > 0 ? 2.8 : 1), L = []; F.near(s.x, s.y, d, (i) => { const q = Math.hypot(F.x[i] - s.x, F.y[i] - s.y); if (q < d) L.push(i); });
    /* еда не исчезает сразу, а летит в пасть */
    for (const i of L) { s.fly.push({ x: F.x[i], y: F.y[i], v: F.v[i], k: F.k[i], t: 0 }); F.take(i); }
    if (s.fly.length) s.fly = s.fly.filter((f) => { f.t += dt * 7; const k = Math.min(1, f.t); f.x += (s.x - f.x) * k; f.y += (s.y - f.y) * k; if (f.t < 1) return true; /* в «Охоте» соперники почти не растут: ягоды для игрока */ s.mass += f.v * TUNE.grow * (s.fx.feast > 0 ? 2 : 1) * (this.hunt ? (s.me ? 1 : 0.1) : /* кто мельче игрока, растёт медленнее: иначе с 25 места сразу падаешь на 40 */ !s.me && this.me && this.me.alive && s.mass < this.me.mass * 1.05 ? 0.35 : 1) * this.boom /* маленьким игрок растёт быстрее: место должно расти с первых ягод */ * (s.me && !this.hunt ? (s.mass < 160 ? 1.7 : /* у большой змеи ягода весит больше, иначе после 500 рост не чувствуется */ Math.max(1, Math.sqrt(s.mass / 350))) : 1) * (this.race && !s.me ? 0.45 : 1); s.ate++; { const G = s.gulps; if (G.length < 7 && (!G.length || G[G.length - 1] > s.r * 2.2)) G.push(0); } this.on('eat', s, f); return false; });
  }
  /* цвет рассыпанных кусочков такой же, как у самой змеи */
  static hue(s) { const i = s.wear ? WEAR.tint.findIndex((x) => x.id === s.wear.tint) : 0; return i > 0 ? 40 + i : 10 + s.skin; }
  /* рывок тратит размер, потраченное остаётся ягодами позади */
  burn(s, dt) { const c = Math.min(s.mass - START_MASS, (5 + s.mass * 0.018) * (1 - 0.12 * (s.up.boost || 0)) * dt); s.mass -= c; s.drip += c; if (s.drip > 3) { const p = s.at(s.len * 0.98, World.P); this.food.add(p.x, p.y, s.drip * 0.6, World.hue(s)); s.drip = 0; } }
  kill(s, by) {
    if (!s.alive) return; s.alive = false; /* это имя вернётся не скоро: только что побеждённый не должен сразу появиться снова */ if (!s.me) { this.gone.push(s.name); if (this.gone.length > 12) this.gone.shift(); } if (by) by.kills++; const n = Math.min(70, Math.max(6, Math.floor(s.len / 24))), v = s.mass * 0.55 / n / TUNE.grow, p = World.P, j = s.r * 0.9;
    for (let k = 0; k < n; k++) { s.at(s.len * k / n, p); const x = p.x + (this.rnd() - 0.5) * j, y = p.y + (this.rnd() - 0.5) * j; if (Math.hypot(x, y) < ARENA - 20) this.food.add(x, y, v, World.hue(s)); }
    /* золотая рассыпается ещё и желудями */ if (s.gold) for (let k = 0; k < GOLD.drop; k++) { s.at(s.len * k / GOLD.drop, p); if (Math.hypot(p.x, p.y) < ARENA - 30) this.items.push({ k: 'acorn', x: p.x, y: p.y, b: k }); }
    this.on('dead', s, by);
  }
  /* часы охоты: подготовка, потом хозяин выползает с дальнего края */
  chase(dt) {
    const h = this.hunt; if (h.won) return; if (h.boss) { h.boss.brain.tick(h.boss, dt); return; } if (!h.gave && this.me) { h.gave = true; this.me.fx.guard = h.left; } /* на сборе одна ошибка прощается */ h.left -= dt; if (h.left > 0 || !this.me || !this.me.alive) return;
    const a = Math.atan2(this.me.y, this.me.x) + Math.PI, x = Math.cos(a) * (ARENA - 120), y = Math.sin(a) * (ARENA - 120), o = GLADES[h.lvl].boss, b = o.bird ? null : new Boss(this, h.lvl, h.rank); /* мелкие соперники уходят с поля: дальше только ты и хозяин */ for (const q of this.snakes) if (!q.me) this.kill(q, null); /* орёл не змея: в списке змей его нет */ if (o.bird) { h.boss = new Eagle(this, h.lvl, h.rank, x, y); this.wait = []; this.on('boss', h.boss); return; } const s = new Snake({ x, y, a: a + Math.PI, name: o.n, skin: o.skin, mass: 1500, wear: { ...PLAIN, hat: o.hat }, brain: b, boss: true }); s.inv = 1; s.stage = 4; this.snakes.push(s); h.boss = s; this.wait = []; this.me.fx.guard = Math.max(this.me.fx.guard, [25, 0, 0, 0][h.lvl]); /* с первым хозяином одна ошибка тоже прощается */ this.on('boss', s);
  }
  /* голова хозяина: чужих он давит, об игрока ранится, у изгороди разворачивается */
  bite(s) {
    const d = Math.hypot(s.x, s.y); if (d > ARENA - s.r) { const q = (ARENA - s.r - 2) / d; s.x *= q; s.y *= q; s.a = s.want = Math.atan2(-s.y, -s.x) + 0.3; if (s.brain.st === 'dash') { s.brain.line = null; s.brain.rest(); this.on('bump', s); } }
    if (s.inv > 0) return; const n = this.hit(s, s.x, s.y, s.r * 0.6); if (n < 0) return; const o = this.bo[n]; if (!o.me) { this.kill(o, s); return; } /* въехал шагом: объясняем, почему удар не засчитан */ if (s.brain.st !== 'dash' && s.brain.st !== 'stun' && this.t > (this.told || 0)) { this.told = this.t + 12; this.on('soft', o); } /* ранит только бросок, и не шея рядом с головой */ if (s.brain.st !== 'dash' || this.bd[n] < o.r * 2.2) return;
    /* хвост без брони: хозяин его откусывает и летит дальше */ if (this.bd[n] > Math.max(o.r * 5, o.len * ARMOR)) { if (this.sore <= this.t && o.shield <= 0) { this.sore = this.t + 1.1; const q = o.mass * 0.15; if (o.mass > 40) { o.mass -= q; this.food.add(this.bx[n], this.by[n], q / 5, World.hue(o)); } this.on('tail', o); } return; }
    s.brain.hurt(s); const p = World.P; for (let k = 0; k < 12; k++) { s.at(s.r * 2 + k * 22, p); this.food.add(p.x + (this.rnd() - 0.5) * 120, p.y + (this.rnd() - 0.5) * 120, 3, 10 + s.skin); }
    if (s.brain.life > 0) { this.on('hurt', s); return; } this.hunt.won = true; this.hunt.boss = null; this.kill(s, o); for (let k = 0; k < LOOT; k++) { const a = k / LOOT * 7, r = 70 + this.rnd() * 110; this.items.push({ k: 'acorn', x: s.x + Math.cos(a) * r, y: s.y + Math.sin(a) * r, b: k, loot: true }); } this.on('won', s);
  }
  /* снаряды и лужи хозяев */
  shot(x, y, a, v) { if (this.shots.length < 60) this.shots.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 3.2 }); }
  pool(x, y) { this.pools.push({ x, y, r: 40, t: 6 }); if (this.pools.length > 16) this.pools.shift(); }
  danger(dt) {
    const m = this.me, ok = m && m.alive && !this.hunt.won; for (const p of this.shots) { p.x += p.vx * dt; p.y += p.vy * dt; p.t -= dt; if (ok && Math.hypot(p.x - m.x, p.y - m.y) < m.r * 0.8 + 11) { p.t = 0; this.sting(m); } } this.shots = this.shots.filter((p) => p.t > 0 && Math.hypot(p.x, p.y) < ARENA && !this.hunt.won);
    for (const p of this.pools) { p.t -= dt; if (ok && p.t < 5.7 && Math.hypot(p.x - m.x, p.y - m.y) < p.r + m.r * 0.3) this.sting(m); } this.pools = this.pools.filter((p) => p.t > 0 && !this.hunt.won);
  }
  /* попало в голову: теряешь пятую часть размера, а совсем маленький проигрывает */
  sting(m, k) { if (m.shield > 0 || this.sore > this.t || !m.alive) return; this.sore = this.t + 1.1; /* щит спасает от когтей */ if (k && this.save(m)) return; if (m.mass < (k ? 130 : 40)) { if (!this.save(m)) this.kill(m, this.hunt.boss); return; } const q = m.mass * (k || 0.2); m.mass -= q; const p = World.P; for (let k = 0; k < 8; k++) { m.at(m.len * (0.4 + k * 0.07), p); this.food.add(p.x + (this.rnd() - 0.5) * 60, p.y + (this.rnd() - 0.5) * 60, q / 14, World.hue(m)); } this.on('sting', m); }
  /* редкий плод вырастает недалеко от игрока; уполз далеко — плод исчезает и растёт в другом месте */
  rare() {
    const F = this.food, m = this.me && this.me.alive ? this.me : null; this.rares = this.rares.filter((i) => { if (!F.on[i] || F.k[i] < RARE || F.k[i] > 9) return false; if (m && Math.hypot(F.x[i] - m.x, F.y[i] - m.y) > 2300) { F.take(i); return false; } return true; }); if (this.t < this.nextRare || this.rares.length >= (this.hunt ? 1 : RARE_MAX)) return; this.nextRare = this.t + RARE_EVERY * (0.7 + this.rnd() * 0.6);
    let [x, y] = this.spot(ARENA - 200); if (m && !this.hunt) { const a = this.rnd() * 7, l = 450 + this.rnd() * 900; x = m.x + Math.cos(a) * l; y = m.y + Math.sin(a) * l; if (Math.hypot(x, y) > ARENA - 120) return; } const k = this.rnd() < 0.75 ? 4 : 5, i = F.add(x, y, BERRIES[k].v, k); if (i >= 0) this.rares.push(i);
  }
  /* щит ломается вместо змеи и даёт две секунды, чтобы уползти */
  save(s) { if (s.fx.guard <= 0) return false; s.fx.guard = 0; s.shield = 2.2; this.on('save', s); return true; }
  pick(dt) {
    for (const s of this.snakes) { const g = stageOf(s.mass); if (g > s.stage) this.on('stage', s, g); s.stage = g; }
    if (this.tick % 2 || dt === 0) this.items = this.items.filter((i) => { for (const s of this.snakes) { if (s.boss || Math.abs(s.x - i.x) > 90 || Math.abs(s.y - i.y) > 90 || Math.hypot(s.x - i.x, s.y - i.y) > s.r + 24) continue; if (i.k === 'acorn') { if (!s.me) continue; } else s.fx[i.k] = POWERS[i.k].s; this.on('take', s, i.k); return false; } return true; });
    if (this.items.length < this.goods && this.rnd() < dt * 0.5) this.item();
  }
  /* золотая змея: пугливая, живёт недолго. За ней можно гнаться */
  gold() {
    if (this.hunt) return; const g = this.snakes.find((s) => s.gold); if (g) { if (g.age > GOLD.live) { g.gold = false; g.fx.speed = 0; g.name = 'Беглец'; g.wear = PLAIN; this.nextGold = this.t + GOLD.wait; } return; } if (this.t < this.nextGold) return;
    this.nextGold = this.t + GOLD.wait; const b = new Brain(this); b.kind = 'shy'; const s = this.join({ name: 'Золотая', skin: 0, wear: { ...PLAIN, tint: 'gold', mark: 'white', hat: 'crown' }, mass: 85, brain: b }); s.gold = true; this.on('gold', s);
  }
  /* ягодный дождь: раз в минуту с лишним в одном месте сыплются ягоды, туда сползаются все */
  sky(dt) {
    if (!this.rain) { if (this.t < this.nextRain) return; let [x, y] = this.spot(ARENA - (this.hunt ? 450 : 600)); /* поляна большая: дождь идёт там, куда игрок успеет доползти */ if (!this.hunt && this.me && this.me.alive) { const a = this.rnd() * 7, l = 600 + this.rnd() * 900; x = this.me.x + Math.cos(a) * l; y = this.me.y + Math.sin(a) * l; const d = Math.hypot(x, y), R = ARENA - 400; if (d > R) { x *= R / d; y *= R / d; } } this.rain = { x, y, r: 230, left: 16, q: 0 }; this.on('rain', null, this.rain); return; }
    const R = this.rain; R.left -= dt; R.q += dt * 7; while (R.q > 1) { R.q--; const a = this.rnd() * 7, d = Math.sqrt(this.rnd()) * R.r; this.food.add(R.x + Math.cos(a) * d, R.y + Math.sin(a) * d, 3, 2 + (this.rnd() < 0.4 ? 1 : 0)); } if (R.left <= 0) { this.rain = null; this.nextRain = this.t + (this.hunt ? 1e6 : 55) + this.rnd() * 25; }
  }
  get top() { return this.snakes.slice().sort((a, b) => b.mass - a.mass); }
}
World.P = { x: 0, y: 0 };
