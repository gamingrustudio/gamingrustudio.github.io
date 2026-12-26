/* Змейка — dock.js: нижняя капсула. Ведёшь пальцем по кнопкам, подсветка едет следом и отпускает там, где остановился */
'use strict';

class Dock {
  constructor(el, go, tick) {
    this.el = el; this.go = go; this.tick = tick; this.B = [...el.querySelectorAll('button')]; this.pill = document.createElement('i'); el.prepend(this.pill); this.at = 0; this.drag = null;
    el.addEventListener('pointerdown', (e) => { const i = this.B.indexOf(e.target.closest('button')); if (i < 0) return; try { el.setPointerCapture(e.pointerId); } catch (x) { /* поддельное касание */ } this.drag = { id: e.pointerId, x: Stage.at(e)[0], left: this.B[this.at].offsetLeft, i, far: false }; this.put(i); });
    el.addEventListener('pointermove', (e) => { const d = this.drag; if (!d || e.pointerId !== d.id) return; const dx = Stage.at(e)[0] - d.x; if (!d.far && Math.abs(dx) < 8) return; d.far = true; const w = this.B[0].offsetWidth, x = Math.max(this.B[0].offsetLeft, Math.min(this.B[this.B.length - 1].offsetLeft, this.B[d.i].offsetLeft + dx)), n = Math.max(0, Math.min(this.B.length - 1, Math.round((x - this.B[0].offsetLeft) / w))); el.classList.add('drag'); this.pill.style.transform = `translateX(${x}px)`; if (n !== d.n) { d.n = n; this.light(n); this.tick(); } });
    const up = (e) => { const d = this.drag; if (!d || e.pointerId !== d.id) return; this.drag = null; el.classList.remove('drag'); const n = d.far && d.n !== undefined ? d.n : d.i; e.type === 'pointerup' ? this.go(this.B[n].dataset.tab) : this.put(this.at); }; el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { const b = e.target.closest('button'); if (b) { e.preventDefault(); go(b.dataset.tab); } } });
  }
  light(n) { this.B.forEach((b, i) => b.classList.toggle('on', i === n)); }
  put(n) { const b = this.B[n]; this.light(n); this.pill.style.width = b.offsetWidth + 'px'; this.pill.style.transform = `translateX(${b.offsetLeft}px)`; }
  set(tab) { this.at = Math.max(0, this.B.findIndex((b) => b.dataset.tab === tab)); this.put(this.at); }
}
