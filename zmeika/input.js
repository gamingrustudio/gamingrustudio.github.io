/* Змейка — input.js: палец, мышь и клавиши превращаются в две вещи: куда ползти и нужен ли рывок */
'use strict';

/* экран боком: если телефон держат вертикально, вся игра повёрнута, и точки касания тоже */
const Stage = {
  turn: false, w: 0, h: 0,
  fit() { const W = window.innerWidth, H = window.innerHeight, e = document.getElementById('stage'); this.turn = H > W; this.w = Math.max(W, H); this.h = Math.min(W, H); e.style.width = this.w + 'px'; e.style.height = this.h + 'px'; e.style.setProperty('--sh', this.h + 'px'); e.style.transform = this.turn ? `translateX(${W}px) rotate(90deg)` : ''; e.classList.toggle('turn', this.turn); e.classList.toggle('low', this.h < 350); },
  at(e) { return this.turn ? [e.clientY, window.innerWidth - e.clientX] : [e.clientX, e.clientY]; }
};

class Input {
  constructor(el, store) {
    this.el = el; this.d = store.d; this.dir = null; this.main = null; this.coarse = matchMedia('(pointer: coarse)').matches; this.fast = new Set(); this.keys = new Set(); this.knob = document.getElementById('stick');
    el.addEventListener('pointerdown', (e) => this.down(e)); el.addEventListener('pointermove', (e) => this.move(e)); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) el.addEventListener(n, (e) => this.up(e));
    /* кнопка рывка работает вместе с пальцем, который рулит */
    const b = document.getElementById('dash'); b.addEventListener('pointerdown', (e) => { e.preventDefault(); this.fast.add('b' + e.pointerId); b.classList.add('on'); try { b.setPointerCapture(e.pointerId); } catch (x) { /* поддельное касание */ } }); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(n, (e) => { this.fast.delete('b' + e.pointerId); b.classList.remove('on'); });
    window.addEventListener('keydown', (e) => { this.keys.add(e.code); if (/Arrow|Space/.test(e.code)) e.preventDefault(); }); window.addEventListener('keyup', (e) => this.keys.delete(e.code)); window.addEventListener('blur', () => this.reset());
  }
  reset() { this.main = null; this.dir = null; this.fast.clear(); this.keys.clear(); this.knob.hidden = true; }
  /* как в других играх про змей: одна половина экрана рулит, вторая целиком включает рывок. Правша рулит слева */
  steers(x) { return this.d.hand === 'left' ? x > Stage.w / 2 : x < Stage.w / 2; }
  /* джойстик ждёт в углу; коснулся рядом — переедет под палец */
  idle() { if (this.main !== null || !this.knob.hidden || this.d.ctrl !== 'stick' || !this.coarse) return; this.x0 = this.d.hand === 'left' ? Stage.w - 100 : 100; this.y0 = Stage.h - 88; this.show(0, 0); this.knob.classList.add('rest'); this.knob.hidden = false; }
  /* джойстик живёт только в партии: в меню и на паузе касание поляны его не вызывает */
  live() { return !document.getElementById('hud').hidden; }
  down(e) {
    if (!this.live()) return; if (this.main !== null) { this.fast.add(e.pointerId); return; } if (e.pointerType !== 'mouse' && this.d.ctrl !== 'finger' && !this.steers(Stage.at(e)[0])) { this.fast.add(e.pointerId); return; } this.knob.classList.remove('rest'); this.main = e.pointerId; [this.x0, this.y0] = Stage.at(e); /* в режиме «Указать» рывок ещё и двойным касанием с удержанием */ const n = performance.now(), T = this.tap; this.t0 = n; if (this.d.ctrl === 'finger' && e.pointerType !== 'mouse' && T && n - T[2] < 300 && Math.hypot(T[0] - this.x0, T[1] - this.y0) < 70) this.fast.add('d'); this.tap = null; try { this.el.setPointerCapture(e.pointerId); } catch (x) { /* поддельное касание */ }
    if (this.d.ctrl === 'finger' || e.pointerType === 'mouse') this.aim(e); else { this.knob.hidden = this.d.ctrl === 'arrow'; this.show(0, 0); } if (e.pointerType === 'mouse') this.fast.add('m');
  }
  move(e) {
    if (e.pointerType === 'mouse' && this.main === null) return this.aim(e); if (e.pointerId !== this.main) return; if (this.d.ctrl === 'finger' || e.pointerType === 'mouse') return this.aim(e);
    const [x, y] = Stage.at(e); let dx = x - this.x0, dy = y - this.y0; const d = Math.hypot(dx, dy), R = 46, far = 110; if (d > 7) this.dir = Math.atan2(dy, dx);
    /* круг стоит на месте, поэтому рука чувствует, где середина. Едет следом, только если палец ушёл совсем далеко */
    if (d > far) { this.x0 = x - dx / d * far; this.y0 = y - dy / d * far; } if (d > R) { dx *= R / d; dy *= R / d; } this.show(dx, dy);
  }
  aim(e) { const [x, y] = Stage.at(e), dx = x - Stage.w / 2, dy = y - Stage.h / 2; if (Math.hypot(dx, dy) > 12) this.dir = Math.atan2(dy, dx); }
  up(e) { this.fast.delete(e.pointerId); if (e.pointerType === 'mouse') this.fast.delete('m'); if (e.pointerId === this.main) { const n = performance.now(); if (n - this.t0 < 220) this.tap = [...Stage.at(e), n]; this.fast.delete('d'); this.main = null; this.knob.hidden = true; } }
  show(dx, dy) { this.knob.style.transform = `translate(${this.x0}px,${this.y0}px)`; this.knob.firstElementChild.style.transform = `translate(${dx}px,${dy}px)`; }
  apply(s) { this.idle(); const K = this.keys, x = (K.has('ArrowRight') || K.has('KeyD') ? 1 : 0) - (K.has('ArrowLeft') || K.has('KeyA') ? 1 : 0), y = (K.has('ArrowDown') || K.has('KeyS') ? 1 : 0) - (K.has('ArrowUp') || K.has('KeyW') ? 1 : 0); if (x || y) this.dir = Math.atan2(y, x); if (this.dir !== null) s.want = this.dir; s.boost = this.fast.size > 0 || K.has('Space'); if (s.boost !== this.lit) { this.lit = s.boost; document.getElementById('dash').classList.toggle('on', s.boost); } }
}
