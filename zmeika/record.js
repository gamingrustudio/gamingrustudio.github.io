/* Змейка — record.js: окно «Новый рекорд»: лучи, корона падает на голову, счёт бежит от прошлого рекорда */
'use strict';

const RecordShow = {
  /* o: from, to, title, facts [[число, подпись]], text, acts */
  show(app, e, o) {
    const up = Math.round((o.to / o.from - 1) * 100), B = ['#e8264b', '#2f55d8', '#ff9a1f', '#8a35c9']; e.className = 'rec';
    e.innerHTML = `<i class="rays"></i><div class="rain">${Array.from({ length: 18 }, (_, i) => `<s style="--x:${(i * 37 + 9) % 100}%;--d:${(1.9 + (i * 7 % 10) / 9).toFixed(2)}s;--t:${(2.2 + (i * 5 % 9) / 6).toFixed(2)}s;--c:${B[i % 4]};--z:${10 + i * 3 % 9}px"></s>`).join('')}</div><div class="hero"><canvas width="600" height="520" aria-hidden="true"></canvas><svg class="cap" viewBox="0 0 64 48" aria-hidden="true"><path d="M8 43L3 14l15 11L32 4l14 21 15-11-5 29z"/></svg></div><div class="txt"><h2>${o.title}</h2><div class="cnt"><b>${num(o.from)}</b>${up > 0 ? `<em>+${num(up)}%</em>` : ''}</div><ul>${o.facts.map(([a, b]) => `<li><b>${a}</b>${b}</li>`).join('')}</ul><p>${o.text}</p><div class="acts">${o.acts}</div></div>`; e.hidden = false;
    this.snake(app, e.querySelector('canvas')); const S = app.sound, my = this.id = (this.id || 0) + 1, alive = () => this.id === my && !e.hidden && e.className === 'rec', b = e.querySelector('.cnt b'); if (matchMedia('(prefers-reduced-motion: reduce)').matches) { b.textContent = num(o.to); return S.fanfare(); }
    setTimeout(() => alive() && S.thud(), 720); const t0 = performance.now() + 850; let beat = 0; const step = (n) => { if (!alive()) return; const k = Math.max(0, Math.min(1, (n - t0) / 1150)); b.textContent = num(Math.round(o.from + (o.to - o.from) * (1 - Math.pow(1 - k, 3)))); if (k > 0 && k < 1 && Math.floor(k * 9) > beat) { beat = Math.floor(k * 9); S.tap(); } if (k < 1) return requestAnimationFrame(step); S.fanfare(); S.buzz([30, 40, 60]); }; requestAnimationFrame(step);
  },
  /* змея игрока свёрнута в «S», как на логотипе: голова вверху, на неё падает корона */
  snake(app, el) {
    const c = el.getContext('2d'), { s, K } = app.view.letter(app.d.skin), z = 4.6; s.stage = Math.max(1, stageOf(app.peak)); s.jaw = 0.5; const A = document.createElement('canvas'), B = document.createElement('canvas'); A.width = B.width = el.width; A.height = B.height = el.height; const a = A.getContext('2d'), b = B.getContext('2d'); a.translate(300 - 39 * z, 48); a.scale(z / K, z / K); app.view.snake(a, s, () => true, 1.2);
    b.drawImage(A, 0, 0); b.globalCompositeOperation = 'source-in'; b.fillStyle = '#fffdf2'; b.fillRect(0, 0, B.width, B.height); for (let i = 0; i < 24; i++) c.drawImage(B, Math.cos(i * Math.PI / 12) * 10, Math.sin(i * Math.PI / 12) * 10); c.drawImage(A, 0, 0);
  }
};
