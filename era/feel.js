/* Приятные мелочи, как в приложениях телефона: свой звук у каждого вида кнопок, подсказка по долгому нажатию,
   окно закрывается, если потянуть его вниз, числа прокручиваются. Двигаем только transform. */
class Feel {
  /* o.kinds: [что нажали, имя звука]; o.tips: [кнопка, её подсказка]; o.sheet(): { el, head, close } или пусто; o.buzz(мс) */
  constructor(root, o) {
    this.o = o; this.root = root; this.hold = null; this.pull = null; this.mute = 0; this.kind = ''; this.calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
    root.addEventListener('click', (e) => {
      if (e.isTrusted && performance.now() < this.mute) { this.mute = 0; e.stopPropagation(); e.preventDefault(); return; }
      this.kind = ''; for (const [q, k] of o.kinds || []) if (e.target.closest && e.target.closest(q)) { this.kind = k; break; }
      setTimeout(() => { this.kind = ''; }, 0);
    }, true);
    root.addEventListener('pointerdown', (e) => this.down(e));
    addEventListener('pointermove', (e) => this.move(e), { passive: true }); addEventListener('pointerup', (e) => this.up(e)); addEventListener('pointercancel', (e) => this.up(e, true));
    root.addEventListener('contextmenu', (e) => { if (this.tipOf(e.target)) e.preventDefault(); });
  }
  /* звук нажатия с учётом того, что нажали */
  sound(name) { const k = this.kind; if (name !== 'tap' || !k) return name; this.kind = ''; return k; }
  tipOf(t) { for (const [q, f] of this.o.tips || []) { const b = t.closest && t.closest(q); if (b) return [b, f]; } return null; }
  down(e) {
    if (e.button) return; this.tipOff(); const T = this.tipOf(e.target);
    if (T) { const h = this.hold = { id: e.pointerId, x: e.clientX, y: e.clientY }; h.t = setTimeout(() => { const s = T[1](T[0]); if (!s || !T[0].isConnected) return; h.on = true; this.tipOn(T[0], s); if (this.o.buzz) this.o.buzz(12); }, 430); }
    const S = this.o.sheet && this.o.sheet(); if (S && e.target.closest(S.head) && !e.target.closest('.x,.back,a,input,[data-x],[data-action]')) this.pull = { id: e.pointerId, y: e.clientY, x: e.clientX, d: 0, v: 0, t: e.timeStamp, S, base: getComputedStyle(S.el).transform };
  }
  move(e) {
    const h = this.hold; if (h && h.id === e.pointerId && Math.hypot(e.clientX - h.x, e.clientY - h.y) > 10) { clearTimeout(h.t); if (!h.on) this.hold = null; }
    const p = this.pull; if (!p || p.id !== e.pointerId) return; const d = e.clientY - p.y, dt = Math.max(1, e.timeStamp - p.t);
    if (!p.on) { if (Math.abs(d) < 8) return; if (d < 0 || Math.abs(e.clientX - p.x) > d) { this.pull = null; return; } p.on = true; }
    p.v = (d - p.d) / dt; p.t = e.timeStamp; p.d = d; const q = d > 0 ? d : d / 5; p.S.el.style.transform = `translateY(${q}px) ${p.base === 'none' ? '' : p.base}`; p.S.el.style.transition = 'none';
  }
  up(e, off) {
    const h = this.hold; if (h && h.id === e.pointerId) { clearTimeout(h.t); this.hold = null; if (h.on) { this.mute = performance.now() + 350; clearTimeout(this.tt); this.tt = setTimeout(() => this.tipOff(), 1500); } }
    const p = this.pull; if (!p || p.id !== e.pointerId) return; this.pull = null; if (!p.on) return; const el = p.S.el, b = p.base === 'none' ? '' : p.base, H = innerHeight, go = !off && (p.d > Math.min(130, H * 0.28) || (p.d > 30 && p.v > 0.6));
    const from = el.style.transform, end = () => { el.style.transform = el.style.transition = ''; }; this.mute = performance.now() + 60;
    if (!el.animate || this.calm) { end(); if (go) p.S.close(); return; }
    end(); const a = el.animate([{ transform: from }, { transform: `translateY(${go ? H : 0}px) ${b}` }], { duration: go ? 170 : 240, easing: go ? 'ease-in' : 'cubic-bezier(.3,1.35,.5,1)' }); if (go) { a.onfinish = () => p.S.close(); if (this.o.buzz) this.o.buzz(8); }
  }
  tipOn(b, text) {
    const t = this.tip = document.createElement('div'); t.className = 'feel-tip'; t.setAttribute('role', 'status'); t.textContent = text; document.body.append(t);
    const r = b.getBoundingClientRect(), w = t.offsetWidth, h = t.offsetHeight, up = r.top > h + 16; t.style.left = `${Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2))}px`; t.style.top = `${up ? r.top - h - 10 : r.bottom + 10}px`;
  }
  tipOff() { clearTimeout(this.tt); if (this.tip) { this.tip.remove(); this.tip = null; } }
  /* число едет к новому значению; to всегда ставится в конце */
  static roll(el, from, to, show) {
    const f = show || String; if (el._roll) cancelAnimationFrame(el._roll); if (from === to || !isFinite(from) || document.hidden || matchMedia('(prefers-reduced-motion:reduce)').matches) { el.textContent = f(to); return; }
    const t0 = performance.now(), T = 480; el.textContent = f(from); const go = (t) => { const k = Math.min(1, Math.max(0, (t - t0) / T)), q = 1 - (1 - k) ** 3; el.textContent = f(k < 1 ? Math.round(from + (to - from) * q) : to); if (k < 1 && el.isConnected) el._roll = requestAnimationFrame(go); else el._roll = 0; }; el._roll = requestAnimationFrame(go);
  }
}
