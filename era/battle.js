/* Движение войск и бой. Всё рисуется отдельным слоем поверх карты: его двигает видеокарта,
   а сама карта в это время не перерисовывается, поэтому слабый телефон не тормозит. */
const FIGHT = 1080; // сколько длится сам бой, мс
Object.assign(MapView.prototype, {
  /* точка на экране для провинции */
  spotOf(id) { const p = this.by[id].p; return [(p.x - this.x) * this.z, (p.y - this.y) * this.z]; },
  fxClear() { const L = $('fx'); L.textContent = ''; this.fxAt = ''; },
  /* карту сдвинули: летящее уже не на своём месте, убираем */
  fxCheck() { if (this.fxAt && this.fxAt !== [this.x, this.y, this.z].join()) this.fxClear(); },
  fxPut(cls, x, y, frames, ms, delay, set) {
    const e = document.createElement('i'); e.className = cls; e.style.left = x + 'px'; e.style.top = y + 'px'; if (set) set(e); $('fx').append(e);
    const a = e.animate(frames, { duration: ms, delay: delay || 0, fill: 'both', easing: 'ease-in-out' }); a.onfinish = () => e.remove(); return e;
  },
  fxPic(name, w) { const n = ART2_NO[name]; return (e) => { e.style.width = e.style.height = w + 'px'; e.style.margin = `${-w / 2}px`; e.style.backgroundSize = `${w * 8}px`; e.style.backgroundPosition = `${-(n % 8) * w}px ${-Math.floor(n / 8) * w}px`; }; },
  /* name — картинка отряда; end — чем кончается удар с воздуха; fight — итог боя { win, lostA, lostD, age } */
  fly(from, to, name, end, fight) {
    if (!this.by[from] || !this.by[to] || ART2_NO[name] === undefined || document.hidden || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
    const [ax, ay] = this.spotOf(from), [bx, by] = this.spotOf(to), W = this.map.w * this.z, far = Math.abs(ax - bx) > W * 0.5, dx = far ? 0 : bx - ax, dy = far ? 0 : by - ay, x = far ? bx : ax, y = far ? by : ay;
    this.fxAt = [this.x, this.y, this.z].join();
    const flip = dx < 0 && !end ? ' scaleX(-1)' : '', ms = end ? 720 : 760, at = (k, up) => `translate(${dx * k}px,${dy * k - (up || 0)}px)`;
    if (end) this.fxPut('fx-p', x, y, [0, 0.25, 0.5, 0.75, 1].map((k) => ({ transform: at(k, Math.sin(k * Math.PI) * 46) + ` rotate(${name === 'silo' ? (dx < 0 ? -70 : 70) * k : 0}deg)` })), ms, 0, this.fxPic(name, 52));
    else for (const [i, ox, oy] of [[0, 0, 0], [1, -15, 9], [2, 13, 11]]) {
      /* шагают: чуть подпрыгивают */
      const F = Array.from({ length: 9 }, (_, n) => ({ opacity: n === 8 && !fight ? 0 : 1, transform: `${at(n / 8 * (fight ? 0.86 : 1), n % 2 ? 5 : 0)}${flip}` }));
      this.fxPut('fx-p', x + ox, y + oy, F, ms + i * 40, i * 50, this.fxPic(name, i ? 36 : 46));
    }
    if (end) return this.fxBoom(bx, by, end === 'nuke' ? 230 : 84, ms, end === 'nuke' ? 1500 : 620);
    /* исход: победители входят в землю, проигравшие бегут назад */
    if (fight) for (const [i, ox, oy] of [[0, 0, 0], [1, -15, 9], [2, 13, 11]]) {
      const win = fight.win, back = dx < 0 ? '' : ' scaleX(-1)', on = `${at(0.86)}${flip}`;
      const F = [{ opacity: 0, transform: on }, { opacity: 1, transform: on, offset: 0.02 }, { opacity: 1, transform: `${at(0.8, 3)}${flip}`, offset: 0.2 }, { opacity: 1, transform: `${at(0.88)}${flip}`, offset: 0.38 }, { opacity: 1, transform: `${at(0.84)}${win ? flip : back}`, offset: 0.5 }, { opacity: win ? 1 : 0.9, transform: win ? `${at(1)}${flip}` : `${at(0.5, 4)}${back}`, offset: 0.82 }, { opacity: 0, transform: win ? `${at(1, 8)}${flip}` : `${at(0.25)}${back}` }];
      this.fxPut('fx-p', x + ox, y + oy, F, FIGHT + 720, ms, this.fxPic(name, i ? 36 : 46));
    }
    if (fight) { this.fxHold = performance.now() + ms + FIGHT; this.fxFight(bx, by, fight, ms - 60, dx < 0 ? 1 : -1, name); }
  },
  /* защитники выходят навстречу: победят — стоят, проиграют — падают */
  fxFoes(x, y, f, d, side) {
    if (!f.foe || ART2_NO[f.foe] === undefined) return; const face = side < 0 ? ' scaleX(-1)' : '', T = (k, r) => `translate(${-side * k}px,0)${r || ''}${face}`;
    for (const [i, ox, oy] of [[0, 22, 2], [1, 36, 11], [2, 34, -9]]) {
      const F = [{ opacity: 0, transform: T(16) }, { opacity: 1, transform: T(4), offset: 0.14 }, { opacity: 1, transform: T(-5), offset: 0.3 }, { opacity: 1, transform: T(5), offset: 0.42 }, { opacity: 1, transform: T(-4), offset: 0.54 }, { opacity: 1, transform: T(f.win ? 6 : -3), offset: 0.64 }, { opacity: f.win ? 0 : 1, transform: f.win ? T(18, ` translateY(8px) rotate(${-side * 80}deg)`) : T(-8), offset: 0.8 }, { opacity: 0, transform: f.win ? T(18, ` translateY(8px) rotate(${-side * 80}deg)`) : T(-8) }];
      this.fxPut('fx-p', x - side * ox, y + oy, F, FIGHT + 640, d - 200 + i * 60, this.fxPic(f.foe, i ? 32 : 40));
    }
  },
  /* стрелы, пули или снаряды летят в обе стороны */
  fxShots(x, y, f, d, side) {
    const old = f.age < 1480, n = f.age < 1916 ? 7 : 10;
    for (let i = 0; i < n; i++) {
      const mine = i % 2, s = mine ? -side : side, up = old ? 26 : 3, oy = (i * 7) % 24 - 14, at = (k) => `translate(${s * 62 * k}px,${-Math.sin(k * Math.PI) * up}px) rotate(${s * (old ? (k - 0.5) * 70 : 0)}deg)`;
      this.fxPut(old ? 'fx-a' : 'fx-t', x - s * 31, y + oy, [0, 0.25, 0.5, 0.75, 1].map((k) => ({ opacity: k === 1 ? 0 : 1, transform: at(k) })), old ? 420 : 190, d + 40 + i * (old ? 105 : 90), null);
    }
  },
  /* победа: над землёй поднимается флаг */
  fxFlag(id, pic, delay) {
    const [x, y] = this.spotOf(id); if (!pic) return;
    this.fxPut('fx-f', x, y, [{ opacity: 0, transform: 'translateY(26px) scale(.5)' }, { opacity: 1, transform: 'translateY(-6px) scale(1.12)', offset: 0.3 }, { opacity: 1, transform: 'translateY(0)', offset: 0.42 }, { opacity: 1, transform: 'translateY(0)', offset: 0.85 }, { opacity: 0, transform: 'translateY(-4px)' }], 1700, delay, (e) => { const c = document.createElement('canvas'); c.width = 48; c.height = 36; c.getContext('2d').drawImage(pic, 0, 0, 48, 36); e.append(c); });
  },
  fxBoom(x, y, w, delay, ms) {
    const size = (e) => { e.style.width = e.style.height = w + 'px'; e.style.margin = `${-w / 2}px`; };
    this.fxPut('fx-b', x, y, [{ opacity: 0, transform: 'scale(.2)' }, { opacity: 1, transform: 'scale(.8)', offset: 0.25 }, { opacity: 0, transform: 'scale(1.25)' }], ms, delay, size);
    this.fxPut('fx-r', x, y, [{ opacity: 0, transform: 'scale(.2)' }, { opacity: 0.9, offset: 0.2 }, { opacity: 0, transform: 'scale(1.5)' }], ms * 1.2, delay + 60, size);
  },
  /* сам бой: мечи сходятся, вспышки, потери сторон и кольцо победителя */
  fxFight(x, y, f, d, side, name) {
    const old = f.age < 1480, n = f.age < 1916 ? 5 : 6;
    this.fxFoes(x, y, f, d, side); this.fxShots(x, y, f, d, side);
    this.fxPut('fx-s', x, y - 8, [{ opacity: 0, transform: 'scale(.3) rotate(-25deg)' }, { opacity: 1, transform: 'scale(1.25) rotate(8deg)', offset: 0.25 }, { transform: 'scale(1) rotate(-8deg)', offset: 0.45 }, { transform: 'scale(1.15) rotate(6deg)', offset: 0.65 }, { opacity: 1, transform: 'scale(1)', offset: 0.85 }, { opacity: 0, transform: 'scale(.8)' }], FIGHT + 40, d, (e) => { e.innerHTML = art(':swords:'); });
    for (let i = 0; i < n; i++) this.fxBoom(x + [-20, 19, -4, 12, -14, 6][i], y + [6, -9, 15, 10, -12, 2][i], old ? 40 : 62, d + 110 + i * 170, 340);
    const num = (v, ox, cls, wait) => { if (v > 0) this.fxPut('fx-n ' + cls, x + ox, y - 26, [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'translateY(-4px)', offset: 0.2 }, { opacity: 1, transform: 'translateY(-16px)', offset: 0.75 }, { opacity: 0, transform: 'translateY(-26px)' }], 1300, d + wait, (e) => { e.textContent = '−' + Math.round(v); }); };
    num(f.lostA, -34, 'mine', 520); num(f.lostD, 22, 'foe', 700);
    this.fxPut('fx-n ' + (f.win ? 'yes' : 'no'), Math.max(80, x), y < 190 && x < 340 ? Math.max(y + 34, 176) : y - 52, [{ opacity: 0, transform: 'translate(-50%,6px) scale(.7)' }, { opacity: 1, transform: 'translate(-50%,0) scale(1.08)', offset: 0.18 }, { opacity: 1, transform: 'translate(-50%,0)', offset: 0.75 }, { opacity: 0, transform: 'translate(-50%,-10px)' }], 1500, d + FIGHT, (e) => { e.textContent = f.win ? 'Победа!' : 'Атака отбита'; });
    this.fxPut('fx-r ' + (f.win ? 'good' : 'bad'), x, y, [{ opacity: 0, transform: 'scale(.3)' }, { opacity: 1, transform: 'scale(1)', offset: 0.4 }, { opacity: 0, transform: 'scale(1.6)' }], 800, d + FIGHT - 60, (e) => { e.style.width = e.style.height = '84px'; e.style.margin = '-42px'; });
  }
});
{ const old = MapView.prototype.paint; MapView.prototype.paint = function (...a) {
  this.fxCheck();
  /* пока идёт бой, карта прежняя: новый флаг появится вместе с итогом */
  const left = this.fxAt ? (this.fxHold || 0) - performance.now() : 0; if (left > 0) { if (!this.holdT) this.holdT = setTimeout(() => { this.holdT = 0; this.fxHold = 0; this.draw(); }, left); return undefined; }
  this.fxHold = 0; return old.apply(this, a);
}; }
