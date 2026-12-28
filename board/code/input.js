/* Board 121.5 — input.js: Input — левый палец держит ручку, правый тягу. На компьютере стрелки, W и S */
'use strict';

class Input {
  constructor(stage, stick, lever, cfg) {
    this.sx = this.sy = 0;
    this.th = 0.42;
    this.cfg = cfg;
    this.k = {};
    this.on = false;
    this.ids = {};
    this.stick = stick;
    this.lever = lever;
    stage.addEventListener('pointerdown', (e) => {
      if (!this.on || e.target.closest('button')) return;
      const [x, y] = Stage.at(e);
      if (e.target.closest('#lever')) {
        this.ids[e.pointerId] = 'th';
        this.pull(y);
      } else if (!(this.gate && this.gate(x, y)) && x < Stage.w * 0.55 && !Object.values(this.ids).includes('st')) {
        this.ids[e.pointerId] = 'st';
        this.x0 = clamp(x, 76, Stage.w * 0.5);
        this.y0 = clamp(y, 76, Stage.h - 76);
        this.hold(x, y);
      }
    });
    window.addEventListener('pointermove', (e) => {
      const w = this.ids[e.pointerId];
      if (!w) return;
      const [x, y] = Stage.at(e);
      if (w === 'th') this.pull(y);
      else this.hold(x, y);
    });
    for (const n of ['pointerup', 'pointercancel'])
      window.addEventListener(n, (e) => {
        if (this.ids[e.pointerId] === 'st') this.free();
        delete this.ids[e.pointerId];
      });
    window.addEventListener('keydown', (e) => {
      this.k[e.code] = 1;
      if (/Arrow|Space/.test(e.code)) e.preventDefault();
    });
    window.addEventListener('keyup', (e) => {
      this.k[e.code] = 0;
    });
    window.addEventListener('blur', () => {
      this.k = {};
      this.ids = {};
      this.free();
    });
  }
  /* в середине ручка мягкая: мелкие движения пальца не дёргают самолёт */
  soft(v) {
    const s = this.cfg.sens === undefined ? 0.5 : this.cfg.sens;
    return Math.sign(v) * Math.min(1, Math.pow(Math.abs(v), mix(1.9, 1, s)) * mix(0.75, 1.25, s));
  }
  hold(x, y) {
    const R = 62;
    let dx = (x - this.x0) / R,
      dy = (y - this.y0) / R;
    const d = Math.hypot(dx, dy);
    if (d > 1) {
      dx /= d;
      dy /= d;
    }
    this.sx = this.soft(dx);
    this.sy = this.soft(-dy) * (this.cfg.pull ? -1 : 1);
    this.show(dx, dy, true);
  }
  free() {
    this.sx = this.sy = 0;
    this.show(0, 0, false);
  }
  show(dx, dy, on) {
    const s = this.stick;
    s.classList.toggle('on', on);
    if (on) {
      s.style.left = this.x0 + 'px';
      s.style.top = this.y0 + 'px';
    } else {
      s.style.left = '104px';
      s.style.top = Stage.h - 104 + 'px';
    }
    s.firstElementChild.style.transform = `translate(${dx * 40}px, ${dy * 40}px)`;
  }
  pull(y) {
    const r = this.lever,
      h = r.offsetHeight - 44,
      top = r.offsetTop + 22;
    this.th = clamp(1 - (y - top) / h, 0, 1);
  }
  start(th) {
    this.th = th;
    this.ids = {};
    this.free();
    this.on = true;
  }
  stop() {
    this.on = false;
    this.ids = {};
    this.free();
  }
  step(dt) {
    const K = this.k,
      x = (K.ArrowRight ? 1 : 0) - (K.ArrowLeft ? 1 : 0),
      y = ((K.ArrowUp ? 1 : 0) - (K.ArrowDown ? 1 : 0)) * (this.cfg.pull ? -1 : 1),
      any = x || y;
    if (this.on && (any || this.kb)) {
      const q = Math.min(1, dt * 5);
      this.sx += (x * 0.7 - this.sx) * q;
      this.sy += (y * 0.7 - this.sy) * q;
      this.kb = any || Math.abs(this.sx) + Math.abs(this.sy) > 0.02;
      if (!this.kb) this.sx = this.sy = 0;
    }
    if (this.on) this.th = clamp(this.th + ((K.KeyW ? 1 : 0) - (K.KeyS ? 1 : 0)) * dt * 0.6, 0, 1);
  }
}
