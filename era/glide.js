/* Скользящая подсветка, как в приложениях телефона: ведёшь пальцем по кнопкам в ряду, и она едет следом.
   Двигаем только transform: на слабых телефонах это не тормозит. Нет места или размеров: остаётся обычная подсветка. */
class Glide {
  /* groups: [ряд, кнопка в нём, нажатая кнопка или пусто] */
  constructor(root, groups) {
    this.groups = groups; this.last = new Map(); this.drag = null; this.mute = 0;
    root.addEventListener('pointerdown', (e) => this.down(e)); addEventListener('pointermove', (e) => this.move(e), { passive: true });
    addEventListener('pointerup', (e) => this.up(e)); addEventListener('pointercancel', () => this.stop());
    root.addEventListener('click', (e) => { if (e.isTrusted && performance.now() < this.mute) { e.stopPropagation(); e.preventDefault(); } }, true);
    root.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('.gl'); if (b) setTimeout(() => this.fit(b), 0); });
    addEventListener('resize', () => { clearTimeout(this.t); this.t = setTimeout(() => this.scan(root), 120); });
    new MutationObserver((L) => { for (const m of L) for (const n of m.addedNodes) if (n.nodeType === 1 && n.tagName !== 'I') { const b = n.closest && n.closest('.gl'); if (b) this.fit(b); this.scan(n); } }).observe(root, { childList: true, subtree: true });
    this.scan(root);
  }
  rule(box) { return this.groups.find((r) => box.matches(r[0])); }
  scan(n) { for (const r of this.groups) if (r[2]) { if (n.matches && n.matches(r[0])) this.fit(n); else n.querySelectorAll(r[0]).forEach((b) => this.fit(b)); } }
  key(box) { const b = box.querySelector('button'); return box.id || (b ? Object.keys(b.dataset)[0] || b.className : ''); }
  pill(box) { let p = box.querySelector(':scope>.pill'); if (!p) { p = document.createElement('i'); p.className = 'pill'; p.setAttribute('aria-hidden', 'true'); box.prepend(p); } return p; }
  put(p, b) { p.style.width = `${b.offsetWidth}px`; p.style.height = `${b.offsetHeight}px`; p.style.transform = `translate(${b.offsetLeft}px,${b.offsetTop}px)`; }
  /* подсветка стоит под нажатой кнопкой; ряд перерисовали: едет туда со старого места */
  fit(box) {
    const r = this.rule(box); if (!r || !r[2] || !box.isConnected) return; const b = box.querySelector(r[2]);
    if (!b || !b.offsetWidth) { box.classList.remove('gl'); return; }
    const p = this.pill(box), k = this.key(box), was = this.last.get(k), now = performance.now(), x = b.offsetLeft, y = b.offsetTop, w = b.offsetWidth;
    box.classList.add('gl'); this.put(p, b);
    if (was && now - was.t < 900 && was.y === y && (was.x !== x) && p.animate && !matchMedia('(prefers-reduced-motion:reduce)').matches) p.animate([{ transform: `translate(${was.x}px,${y}px)`, width: `${was.w}px` }, { transform: `translate(${x}px,${y}px)`, width: `${w}px` }], { duration: 260, easing: 'cubic-bezier(.3,1.25,.5,1)' });
    this.last.set(k, { x, y, w, t: now });
  }
  items(box, r) { return [...box.querySelectorAll(r[1])].filter((b) => !b.disabled && b.offsetWidth); }
  down(e) {
    const b = e.target.closest && e.target.closest('button'), box = b && b.parentElement, r = box && this.rule(box); if (!r || e.button || !b.matches(r[1])) return;
    this.drag = { id: e.pointerId, box, r, from: b, at: b, x: e.clientX, y: e.clientY, on: false };
    const k = r[2] && box.querySelector(r[2]); if (k) this.last.set(this.key(box), { x: k.offsetLeft, y: k.offsetTop, w: k.offsetWidth, t: performance.now() + 5000 });
    if (!r[2]) { this.put(this.pill(box), b); box.classList.add('gl'); }
  }
  move(e) {
    const d = this.drag; if (!d || e.pointerId !== d.id) return; const dx = e.clientX - d.x;
    if (!d.on) { if (Math.abs(e.clientY - d.y) > 14) return this.stop(); if (Math.abs(dx) < 9) return; d.on = true; d.list = this.items(d.box, d.r); d.rc = d.list.map((b) => b.getBoundingClientRect()); d.box.classList.add('gl', 'gl-drag'); this.pill(d.box); }
    let n = 0, far = 1e9; d.rc.forEach((q, i) => { const v = Math.abs(e.clientX - (q.left + q.right) / 2) + (e.clientY < q.top - 20 || e.clientY > q.bottom + 20 ? 2000 : 0); if (v < far) { far = v; n = i; } });
    const b = d.list[n], p = d.box.querySelector(':scope>.pill'), o = d.box.getBoundingClientRect(), w = b.offsetWidth, max = d.box.clientWidth - w;
    p.style.width = `${w}px`; p.style.height = `${b.offsetHeight}px`; p.style.transform = `translate(${Math.max(0, Math.min(max, e.clientX - o.left - w / 2))}px,${b.offsetTop}px)`;
    if (b !== d.at || !d.lit) { d.list.forEach((z) => z.classList.toggle('gl-on', z === b)); d.at = b; d.lit = true; if (this.tick) this.tick(); }
  }
  up(e) {
    const d = this.drag; if (!d || e.pointerId !== d.id) return; const go = d.on && d.at, box = d.box;
    if (go) { const o = box.getBoundingClientRect(), p = box.querySelector(':scope>.pill').getBoundingClientRect(); this.last.set(this.key(box), { x: p.left - o.left, y: go.offsetTop, w: p.width, t: performance.now() }); this.mute = performance.now() + 60; }
    else this.last.forEach((v) => { v.t = Math.min(v.t, performance.now()); });
    this.stop(); if (go && go.isConnected) go.click();
  }
  stop() {
    const d = this.drag; this.drag = null; if (!d) return; d.box.classList.remove('gl-drag'); d.box.querySelectorAll('.gl-on').forEach((b) => b.classList.remove('gl-on'));
    if (d.r[2]) { const k = d.box.querySelector(d.r[2]), p = d.box.querySelector(':scope>.pill'); if (k && p) this.put(p, k); } else setTimeout(() => { if (!this.drag) d.box.classList.remove('gl'); }, 120);
  }
}
