/* История партии: карта быстро показывает, как менялись границы.
   Кадры копит Game.shoot() раз в пять лет игры. */
class Film {
  constructor(app) {
    this.app = app; this.el = $('film');
    this.el.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      if ('stop' in b.dataset) return this.close();
      if (this.i >= this.f.length - 1) this.i = -1;
      if (this.timer) this.pause(); else this.run();
    });
    this.el.addEventListener('input', (e) => { this.pause(); this.show(+e.target.value); });
  }
  /* упрощённая партия: карте нужны только владельцы и цвета */
  frame(i) {
    const s = { prov: {}, c: {}, me: this.g.s.me }, own = {};
    [...this.f[i]].forEach((ch, n) => {
      const id = this.ids[n], k = ch === '.' ? null : this.k[ch.charCodeAt(0) - 161], o = k ? 'c' + (ch.charCodeAt(0) - 161) : null;
      if (k && !s.c[o]) { s.c[o] = { n: k[1], color: k[2], cap: null }; if (k[0] === this.g.s.me) s.me = o; }
      s.prov[id] = { o, a: [0, 0, 0], t: [0, 0, 0], u: 0 }; if (o) (own[o] = own[o] || []).push(id);
    });
    return { s, sum: () => 0, alive: () => Object.keys(own), owned: (c) => own[c], sails: false, y: this.year || 1000, isWonder: () => false };
  }
  open(after) {
    const g = this.g = this.app.g, F = g.s.film;
    if (!F || F.f.length < 2) return this.app.toast.show('Пока показывать нечего: пройдите хотя бы 5 лет.');
    this.f = F.f; this.t = F.t; this.k = F.k; this.after = after; this.ids = g.map.provinces.map((p) => p.id);
    this.app.select(null); this.app.layers.set(null); this.app.toast.clear();
    for (const id of ['hud', 'bar', 'quest', 'b-ties']) $(id).hidden = true;
    this.el.innerHTML = `${btn('data-play', '', false, 'act')}<b></b><input type="range" min="0" max="${this.f.length - 1}" value="0" aria-label="Год"><button data-stop>Закрыть</button>`;
    this.el.hidden = false; const v = this.app.view; v.clear(); v.pad = { t: 6, b: 66, r: 0 }; v.fit();
    this.i = -1; this.run();
  }
  show(i) {
    this.i = i; this.app.view.game = this.frame(i); this.app.view.draw();
    this.el.querySelector('b').textContent = ad(this.g.s.start + Math.floor(this.t[i] / 2)); this.el.querySelector('input').value = i;
  }
  run() {
    /* вся история идёт около 20 секунд, на медленном телефоне кадры не копятся */
    const pace = Math.max(130, Math.min(700, 20000 / this.f.length));
    this.el.querySelector('[data-play]').textContent = 'Пауза';
    const step = () => {
      if (this.i >= this.f.length - 1) return this.pause();
      this.show(this.i + 1); this.timer = setTimeout(step, Math.max(pace, (this.app.view.cost || 0) * 1.6));
    };
    step();
  }
  pause() { clearTimeout(this.timer); this.timer = 0; this.el.querySelector('[data-play]').textContent = this.i >= this.f.length - 1 ? 'Сначала' : 'Дальше'; }
  close() {
    clearTimeout(this.timer); this.timer = 0; this.el.hidden = true; const A = this.app;
    A.view.game = A.g; $('hud').hidden = $('bar').hidden = $('b-ties').hidden = false; A.refresh(); A.quests.check(); A.view.pad = A.pad();
    const p = A.g.s.c[A.g.s.me].cap; A.view.go(p, A.view.zoomFor(p)); if (this.after) this.after();
  }
}
