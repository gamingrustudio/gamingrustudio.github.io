/* Змейка — wear.js: гардероб. WEAR — список вещей, Wear — что открыто, что надето и как это рисуется */
'use strict';

/* cost — цена в желудях, boss — вещь хозяина поляны, need — нужный рекорд, без пометок — вещь есть сразу */
const WEAR = {
  tint: [
    { id: 'own', n: 'Как у облика' }, { id: 'grass', n: 'Трава', a: '#4fb83a', b: '#17451a' }, { id: 'sky', n: 'Небо', a: '#4fb4f0', b: '#123f63' }, { id: 'sun', n: 'Солнце', a: '#ffcf33', b: '#5a3d08', cost: 30 }, { id: 'berry', n: 'Ягода', a: '#e0315a', b: '#4a0a20', cost: 30 },
    { id: 'plum', n: 'Слива', a: '#8a45c4', b: '#2d1046', cost: 40 }, { id: 'pink', n: 'Зефир', a: '#ff9ec4', b: '#6b2145', cost: 40 }, { id: 'orange', n: 'Морковь', a: '#ff8126', b: '#5c2406', cost: 40 }, { id: 'milk', n: 'Молоко', a: '#fbf7ec', b: '#5b5346', cost: 60 }, { id: 'coal', n: 'Уголь', a: '#3a3f4a', b: '#12141a', cost: 60 }, { id: 'sea', n: 'Волна', a: '#1a9aa0', b: '#083c42', cost: 60 }, { id: 'gold', n: 'Золото', a: '#e6a817', b: '#573a02', need: 1200 }
  ],
  mark: [
    { id: 'own', n: 'Как у облика' }, { id: 'white', n: 'Белый', a: '#fffdf2' }, { id: 'black', n: 'Чёрный', a: '#1b1e26' }, { id: 'lemon', n: 'Лимон', a: '#fff04a', cost: 20 }, { id: 'red', n: 'Красный', a: '#e5203c', cost: 20 }, { id: 'lime', n: 'Лайм', a: '#a8f04a', cost: 20 }, { id: 'aqua', n: 'Лёд', a: '#8df2ff', cost: 30 }, { id: 'rose', n: 'Розовый', a: '#ff8fd0', cost: 30 }, { id: 'blue', n: 'Синий', a: '#2456d8', cost: 30 }, { id: 'fire', n: 'Огонь', a: '#ff7a1a', cost: 30 }
  ],
  pat: [
    { id: 'own', n: 'Как у облика' }, { id: 'none', n: 'Гладкий' }, { id: 'diamond', n: 'Ромбы', cost: 30 }, { id: 'band', n: 'Кольца', cost: 30 }, { id: 'dots', n: 'Точки', cost: 30 }, { id: 'stripe', n: 'Лента', cost: 30 }, { id: 'zig', n: 'Молния', cost: 40 }, { id: 'twin', n: 'Две ленты', cost: 60 }, { id: 'arrow', n: 'Стрелы', cost: 80 }, { id: 'flower', n: 'Цветы', cost: 100 }, { id: 'heart', n: 'Сердца', cost: 120 }, { id: 'star', n: 'Звёзды', cost: 150 }
  ],
  eye: [
    { id: 'own', n: 'Обычные' }, { id: 'kind', n: 'Добрые' }, { id: 'slit', n: 'Кошачьи', cost: 40 }, { id: 'sleepy', n: 'Сонные', cost: 40 }, { id: 'angry', n: 'Грозные', cost: 60 }, { id: 'heart', n: 'Влюблённые', cost: 80 }, { id: 'star', n: 'Звёздные', cost: 100 }, { id: 'shades', n: 'Тёмные очки', cost: 160 }, { id: 'glow', n: 'Огненные', need: 700 }
  ],
  hat: [
    { id: 'own', n: 'Без шапки' }, { id: 'cap', n: 'Кепка', cost: 40 }, { id: 'bow', n: 'Бант', cost: 50 }, { id: 'santa', n: 'Зимний колпак', cost: 70 }, { id: 'wreath', n: 'Венок', cost: 90 }, { id: 'phones', n: 'Наушники', cost: 120 }, { id: 'prop', n: 'Вертушка', cost: 160 }, { id: 'viking', n: 'Викинг', cost: 200 }, { id: 'wizard', n: 'Волшебник', cost: 260 }, { id: 'crown', n: 'Корона', need: 2000 },
    { id: 'straw', n: 'Соломенная', boss: 0 }, { id: 'lily', n: 'Кувшинка', boss: 1 }, { id: 'goggles', n: 'Очки от бурь', boss: 2 }, { id: 'ice', n: 'Ледяная корона', boss: 3 }, { id: 'leaf', n: 'Осенний венец', boss: 4 }, { id: 'magma', n: 'Лавовый шлем', boss: 5 }, { id: 'moon', n: 'Полумесяц', boss: 6 }
  ],
  trail: [
    { id: 'own', n: 'Без следа' }, { id: 'leaf', n: 'Листья', cost: 60 }, { id: 'bubble', n: 'Пузыри', cost: 90 }, { id: 'heart', n: 'Сердца', cost: 120 }, { id: 'spark', n: 'Искры', cost: 150 }, { id: 'star', n: 'Звёзды', cost: 200 }, { id: 'rainbow', n: 'Радуга', cost: 350 }
  ]
};
const PLAIN = { tint: 'own', mark: 'own', pat: 'own', eye: 'own', hat: 'own', trail: 'own' };

const Wear = {
  find: (k, id) => WEAR[k] && WEAR[k].find((x) => x.id === id),
  has(d, k, id) { const x = Wear.find(k, id); if (!x) return false; if (x.boss !== undefined) return d.won[x.boss] > 0; if (x.need) return d.best >= x.need; return !x.cost || d.has.includes(`${k}:${id}`); },
  clean(d) { const L = Array.isArray(d.has) ? d.has.filter((q) => { const [k, id] = String(q).split(':'), x = Wear.find(k, id); return x && x.cost; }) : []; d.has = [...new Set(L)]; const w = d.wear && typeof d.wear === 'object' ? d.wear : {}; d.wear = { ...PLAIN }; for (const k in PLAIN) if (Wear.has(d, k, w[k])) d.wear[k] = w[k]; },
  /* случайный наряд соперника: чаще всего простой */
  bot(rnd) { const w = { ...PLAIN }, one = (k) => { const L = WEAR[k].filter((x) => x.boss === undefined); return L[Math.floor(rnd() * L.length)].id; }; if (rnd() < 0.4) w.hat = one('hat'); if (rnd() < 0.3) w.pat = one('pat'); if (rnd() < 0.3) w.eye = one('eye'); if (rnd() < 0.12) w.trail = one('trail'); return w; },
  /* облик вместе с перекраской. Считается один раз, пока наряд не сменился */
  of(s) {
    if (s.skFor === s.wear && s.skId === s.skin) return s.sk; const k = SKINS[s.skin], w = s.wear || PLAIN, t = Wear.find('tint', w.tint), m = Wear.find('mark', w.mark); s.skFor = s.wear; s.skId = s.skin;
    return (s.sk = { ...k, base: (t && t.a) || k.base, dark: (t && t.b) || k.dark, mark: (m && m.a) || k.mark, pat: w.pat === 'own' ? k.pat : w.pat, look: w });
  },
  /* ---------- фигурки: сердце, звезда, цветок вокруг точки ---------- */
  shape(c, id, x, y, r, a) {
    const X = (u, v) => x + (Math.cos(a) * u - Math.sin(a) * v) * r, Y = (u, v) => y + (Math.sin(a) * u + Math.cos(a) * v) * r;
    if (id === 'heart') { c.moveTo(X(-0.9, 0), Y(-0.9, 0)); c.bezierCurveTo(X(0.1, -1.5), Y(0.1, -1.5), X(1.4, -0.7), Y(1.4, -0.7), X(0.5, 0), Y(0.5, 0)); c.bezierCurveTo(X(1.4, 0.7), Y(1.4, 0.7), X(0.1, 1.5), Y(0.1, 1.5), X(-0.9, 0), Y(-0.9, 0)); } else if (id === 'star') { for (let i = 0; i < 10; i++) { const q = i * Math.PI / 5, l = i % 2 ? 0.45 : 1.05; c[i ? 'lineTo' : 'moveTo'](X(Math.cos(q) * l, Math.sin(q) * l), Y(Math.cos(q) * l, Math.sin(q) * l)); } c.closePath(); } else if (id === 'flower') for (let i = 0; i < 5; i++) { const q = i * 1.2566, u = X(Math.cos(q) * 0.6, Math.sin(q) * 0.6), v = Y(Math.cos(q) * 0.6, Math.sin(q) * 0.6); c.moveTo(u + r * 0.42, v); c.arc(u, v, r * 0.42, 0, 7); }
  },
  /* ---------- след: лежит на траве там, где прополз хвост ---------- */
  trail(c, s, sk, see) {
    const id = sk.look.trail; if (id === 'own') return; const T = TRAIL, from = Math.ceil(s.len / STEP), r = Math.min(20, s.r); if (id === 'rainbow') { const o = { x: 0, y: 0 }; c.lineCap = 'butt'; ['#ef3b4f', '#ff9a26', '#ffe14a', '#4cc25a', '#4a86f0'].forEach((col, i) => { c.strokeStyle = col; c.lineWidth = r * 0.24; c.globalAlpha = 0.85; c.beginPath(); let px = 0, py = 0; for (let k = 0; k < 18; k++) { s.at(s.len - r * 4 + k * 12, o); if (k) { const dx = o.x - px, dy = o.y - py, l = Math.hypot(dx, dy) || 1, f = (i - 2) * r * 0.24; c.lineTo(px - dy / l * f, py + dx / l * f); } px = o.x; py = o.y; } c.stroke(); }); c.globalAlpha = 1; c.lineCap = 'round'; return; }
    for (let k = from; k < from + 36 && k < T - 2; k++) {
      const p = (s.i - k + T) % T; if (p % 4) continue; const x = s.tx[p], y = s.ty[p], f = 1 - (k - from) / 36; if (!see(x, y, 40)) continue; const j = ((p * 7) % 5 - 2) * r * 0.22, q = r * (0.3 + 0.35 * f), a = p * 1.7; c.globalAlpha = Math.min(1, f * 1.4); c.beginPath();
      if (id === 'leaf') { c.fillStyle = ['#5fae3a', '#e0a12c', '#d8602a'][(p >> 2) % 3]; c.ellipse(x + j, y - j, q * 1.1, q * 0.5, a, 0, 7); c.fill(); } else if (id === 'bubble') { c.fillStyle = 'rgba(225,246,255,.6)'; c.strokeStyle = '#fff'; c.lineWidth = 2; c.arc(x + j, y + j, q, 0, 7); c.fill(); c.stroke(); } else if (id === 'spark') { c.fillStyle = (p >> 2) % 2 ? '#fff3a0' : '#ff9a26'; const h = q * 1.2; c.moveTo(x + j - h, y); c.quadraticCurveTo(x + j, y, x + j, y - h); c.quadraticCurveTo(x + j, y, x + j + h, y); c.quadraticCurveTo(x + j, y, x + j, y + h); c.quadraticCurveTo(x + j, y, x + j - h, y); c.fill(); } else { c.fillStyle = id === 'heart' ? '#ff5b86' : '#ffd83a'; Wear.shape(c, id, x + j, y, q, a); c.fill(); }
    } c.globalAlpha = 1;
  },
  /* ---------- глаз: круг уже закрашен контуром, рисуем внутри. u — сторона головы ---------- */
  eye(c, id, sk, u, turn) {
    const y = u * 0.66, disc = (col, r) => { c.fillStyle = col; c.beginPath(); c.arc(0.24, y, r, 0, 7); c.fill(); }, ink = '#10131c', shine = (r) => { c.fillStyle = '#fff'; c.beginPath(); c.arc(0.36, y - 0.1, r, 0, 7); c.fill(); };
    if (id === 'heart' || id === 'star') { disc('#fff', 0.35); c.fillStyle = id === 'heart' ? '#e5203c' : '#f0a800'; c.beginPath(); Wear.shape(c, id, 0.26, y, 0.27, 0); c.fill(); return; }
    if (id === 'glow') { disc('#ff3b1f', 0.35); disc('#ffb02e', 0.24); disc('#fff6c8', 0.12); return; }
    if (id === 'kind') { disc('#fff', 0.36); c.fillStyle = ink; c.beginPath(); c.arc(0.3, y + turn * 0.08, 0.26, 0, 7); c.fill(); shine(0.11); c.beginPath(); c.arc(0.2, y + 0.12, 0.05, 0, 7); c.fill(); return; }
    disc(sk.eye, 0.34); c.fillStyle = ink; c.beginPath(); if (id === 'slit') c.ellipse(0.28, y + turn * 0.12, 0.3, 0.07, 0, 0, 7); else c.ellipse(0.32, y + turn * 0.12, 0.2, 0.13, 0, 0, 7); c.fill(); shine(0.07);
    if (id === 'sleepy') { c.fillStyle = sk.dark; c.beginPath(); c.arc(0.24, y, 0.37, Math.PI / 2, Math.PI * 1.5); c.fill(); } if (id === 'angry') { c.fillStyle = sk.dark; c.beginPath(); c.moveTo(0.72, y - u * 0.4); c.lineTo(0.66, y - u * 0.05); c.lineTo(-0.16, y + u * 0.34); c.lineTo(-0.2, y - u * 0.4); c.closePath(); c.fill(); }
  },
  /* ---------- шапка: вид сверху, голова смотрит вправо, единица равна радиусу головы ---------- */
  hat(c, id, t) {
    const L = 0.1, ink = '#2a1c14', o = (x, y, r, f) => { c.fillStyle = f; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }, ring = (x, y, r, f) => { o(x, y, r, f); c.strokeStyle = ink; c.lineWidth = L; c.stroke(); }, line = (w, f, P) => { c.strokeStyle = f; c.lineWidth = w; c.beginPath(); P.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x, y)); c.stroke(); };
    c.save(); c.lineCap = c.lineJoin = 'round'; c.translate(-0.42, 0);
    if (id === 'cap') { c.fillStyle = '#1f5fd0'; c.strokeStyle = ink; c.lineWidth = L; c.beginPath(); c.moveTo(0.2, -0.55); c.quadraticCurveTo(1.15, -0.5, 1.15, 0); c.quadraticCurveTo(1.15, 0.5, 0.2, 0.55); c.closePath(); c.fill(); c.stroke(); ring(0, 0, 0.62, '#e5333f'); for (const a of [0, 1.05, 2.1]) line(0.05, '#9c1522', [[-Math.cos(a) * 0.55, -Math.sin(a) * 0.55], [Math.cos(a) * 0.55, Math.sin(a) * 0.55]]); o(0, 0, 0.11, '#fff'); }
    if (id === 'bow') { c.fillStyle = '#ff5b96'; c.strokeStyle = ink; c.lineWidth = L; for (const u of [-1, 1]) { c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(0.6, u * 0.3, 0.55, u * 1.05, 0.05, u * 0.92); c.bezierCurveTo(-0.5, u * 1.05, -0.55, u * 0.3, 0, 0); c.fill(); c.stroke(); } ring(0, 0, 0.2, '#ffd0e0'); }
    if (id === 'santa') { c.fillStyle = '#d8232f'; c.strokeStyle = ink; c.lineWidth = L; c.beginPath(); c.moveTo(0.1, -0.6); c.quadraticCurveTo(-0.8, -0.6, -1.25, 0.25); c.quadraticCurveTo(-0.6, 0.35, 0.1, 0.6); c.closePath(); c.fill(); c.stroke(); line(0.42, ink, [[0.16, -0.62], [0.16, 0.62]]); line(0.28, '#fff', [[0.16, -0.62], [0.16, 0.62]]); ring(-1.28, 0.3, 0.24, '#fff'); }
    if (id === 'wreath' || id === 'lily') { if (id === 'lily') { c.fillStyle = '#3f9a4a'; c.strokeStyle = '#17451a'; c.lineWidth = L; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 0.82, 0.3, 6); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#ffb9d6'; c.strokeStyle = '#a34070'; c.lineWidth = 0.05; for (const [n, r] of [[8, 0.46], [5, 0.28]]) for (let i = 0; i < n; i++) { const a = i * 6.283 / n; c.beginPath(); c.ellipse(Math.cos(a) * r * 0.7, Math.sin(a) * r * 0.7, r * 0.62, r * 0.32, a, 0, 7); c.fill(); c.stroke(); } o(0, 0, 0.14, '#ffd23f'); } else { c.strokeStyle = '#2f7a34'; c.lineWidth = 0.2; c.beginPath(); c.arc(0, 0, 0.62, 0, 7); c.stroke(); for (let i = 0; i < 7; i++) { const a = i * 0.8976, x = Math.cos(a) * 0.62, y = Math.sin(a) * 0.62; c.fillStyle = ['#ff6f91', '#fff', '#ffc531'][i % 3]; c.beginPath(); Wear.shape(c, 'flower', x, y, 0.3, a); c.fill(); o(x, y, 0.09, i % 3 === 2 ? '#a8431a' : '#ffb400'); } } }
    if (id === 'phones') { line(0.32, ink, [[0, -0.95], [0, 0.95]]); line(0.18, '#e9edf2', [[0, -0.95], [0, 0.95]]); for (const u of [-1, 1]) { c.fillStyle = '#16a6b8'; c.strokeStyle = ink; c.lineWidth = L; c.beginPath(); c.ellipse(0, u * 1.02, 0.42, 0.24, 0, 0, 7); c.fill(); c.stroke(); } }
    if (id === 'prop') { ring(0, 0, 0.6, '#ffc72e'); c.fillStyle = '#e5333f'; for (const a of [0, 2.094, 4.189]) { c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 0.55, a, a + 1.047); c.fill(); } c.save(); c.rotate(t * 9); c.fillStyle = '#2f7fe0'; c.strokeStyle = ink; c.lineWidth = 0.07; for (const u of [-1, 1]) { c.beginPath(); c.ellipse(u * 0.48, 0, 0.46, 0.15, 0, 0, 7); c.fill(); c.stroke(); } c.restore(); ring(0, 0, 0.12, '#fff'); }
    if (id === 'viking') { for (const u of [-1, 1]) { c.fillStyle = '#fff3d6'; c.strokeStyle = ink; c.lineWidth = L; c.beginPath(); c.moveTo(-0.2, u * 0.5); c.quadraticCurveTo(-0.15, u * 1.25, 0.75, u * 1.4); c.quadraticCurveTo(0.35, u * 1.05, 0.25, u * 0.5); c.closePath(); c.fill(); c.stroke(); } ring(0, 0, 0.64, '#a9b4bf'); line(0.2, '#c98a2b', [[-0.55, 0], [0.55, 0]]); line(0.2, '#c98a2b', [[0, -0.55], [0, 0.55]]); o(0, 0, 0.15, '#ffe08a'); }
    if (id === 'wizard') { c.fillStyle = '#3b2f9c'; c.strokeStyle = ink; c.lineWidth = L; c.beginPath(); c.ellipse(0, 0, 0.72, 0.92, 0, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#5546c8'; c.beginPath(); c.moveTo(0.36, -0.46); c.quadraticCurveTo(-0.7, -0.42, -1.5, 0.12); c.quadraticCurveTo(-0.6, 0.42, 0.36, 0.46); c.quadraticCurveTo(0.56, 0, 0.36, -0.46); c.fill(); c.stroke(); c.fillStyle = '#ffd83a'; c.beginPath(); Wear.shape(c, 'star', 0.05, 0.08, 0.22, 0.3); Wear.shape(c, 'star', -0.6, -0.06, 0.15, 1); c.fill(); }
    if (id === 'straw') { ring(0, 0, 0.98, '#efc65c'); for (const r of [0.86, 0.74]) { c.strokeStyle = '#c4933a'; c.lineWidth = 0.05; c.beginPath(); c.arc(0, 0, r, 0, 7); c.stroke(); } o(0, 0, 0.6, '#b5262f'); ring(0, 0, 0.5, '#f8d981'); c.strokeStyle = '#c4933a'; c.lineWidth = 0.05; c.beginPath(); c.arc(0, 0, 0.27, 0, 7); c.stroke(); }
    if (id === 'crown' || id === 'ice') { const ice = id === 'ice', N = ice ? 9 : 7; c.fillStyle = ice ? '#bdeeff' : '#ffc92e'; c.strokeStyle = ice ? '#1f5f86' : '#6b4206'; c.lineWidth = L; c.beginPath(); for (let i = 0; i < N * 2; i++) { const a = i * Math.PI / N, r = i % 2 ? 0.6 : ice ? (i % 4 ? 0.92 : 1.12) : 0.95; c[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fill(); c.stroke(); o(0, 0, 0.44, ice ? '#5fb6dc' : '#b81636'); c.stroke(); for (let i = 0; i < N; i++) { const a = i * 2 * Math.PI / N; o(Math.cos(a) * 0.68, Math.sin(a) * 0.68, 0.085, ice ? '#fff' : i % 2 ? '#e5203c' : '#2f7fe0'); } }
    if (id === 'leaf') { for (let i = 0; i < 9; i++) { const a = i * 0.6981; c.save(); c.rotate(a); c.fillStyle = ['#d8481c', '#f0a02a', '#a83218'][i % 3]; c.strokeStyle = ink; c.lineWidth = 0.07; c.beginPath(); c.moveTo(0.3, 0); c.quadraticCurveTo(0.65, -0.34, 1.08, 0); c.quadraticCurveTo(0.65, 0.34, 0.3, 0); c.fill(); c.stroke(); c.restore(); } ring(0, 0, 0.36, '#6b3a16'); o(0, 0, 0.16, '#ffd34a'); }
    if (id === 'magma') { ring(0, 0, 0.78, '#3d2a30'); c.strokeStyle = '#ff7a1f'; c.lineWidth = 0.1; c.beginPath(); for (let i = 0; i < 5; i++) { const a = i * 1.2566; c.moveTo(Math.cos(a) * 0.34, Math.sin(a) * 0.34); c.lineTo(Math.cos(a + 0.2) * 0.55, Math.sin(a + 0.2) * 0.55); c.lineTo(Math.cos(a) * 0.72, Math.sin(a) * 0.72); } c.stroke(); o(0, 0, 0.4, '#ff5a1a'); o(0, 0, 0.27, '#ffb52e'); o(0, 0, 0.13, '#fff3b0'); }
    if (id === 'moon') { c.fillStyle = '#2f2a6e'; c.strokeStyle = ink; c.lineWidth = L; c.beginPath(); c.arc(0, 0, 0.66, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#ffe27a'; c.beginPath(); c.arc(0, 0, 0.52, 0.9, 5.4); c.quadraticCurveTo(-0.12, 0, Math.cos(0.9) * 0.52, Math.sin(0.9) * 0.52); c.fill(); c.beginPath(); Wear.shape(c, 'star', 0.3, 0, 0.16, 0.3); c.fill(); }
    if (id === 'goggles') { line(0.34, ink, [[0.2, -1.02], [0.2, 1.02]]); line(0.22, '#8a5a2c', [[0.2, -1.02], [0.2, 1.02]]); for (const u of [-1, 1]) { ring(0.22, u * 0.4, 0.36, '#c98a2b'); o(0.22, u * 0.4, 0.25, '#ff9d2e'); o(0.32, u * 0.4 - 0.09, 0.08, '#fff2c0'); } }
    c.restore();
  },
  shades(c) { c.fillStyle = '#14161d'; c.strokeStyle = '#14161d'; c.lineWidth = 0.16; c.lineJoin = 'round'; c.beginPath(); c.moveTo(0.3, -0.4); c.lineTo(0.3, 0.4); c.stroke(); for (const u of [-1, 1]) { c.beginPath(); c.moveTo(0.52, u * 0.26); c.lineTo(0.5, u * 1.02); c.lineTo(-0.02, u * 0.98); c.lineTo(-0.08, u * 0.34); c.closePath(); c.fill(); c.stroke(); } c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 0.08; for (const u of [-1, 1]) { c.beginPath(); c.moveTo(0.42, u * 0.66 - 0.16); c.lineTo(0.14, u * 0.66 + 0.02); c.stroke(); } }
};
