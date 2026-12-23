/* Заставка: оживает карта мира, выходит воин, по шлему бежит блик, появляется имя.
   Длится три секунды, касание сразу её закрывает. Звук лежит в intro.js и начинается вместе с картинкой.
   Телефон не даёт звучать, пока человек не коснулся экрана: тогда просим коснуться и только потом начинаем. */
class Splash {
  constructor(app) {
    this.app = app; this.el = $('splash'); if (!this.el) return; app.music.hold = true;
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) return this.end(true);
    /* карта разложена на готовые картинки: видеокарта только двигает и проявляет их, ничего не перерисовывая */
    const pic = (n, cls, d) => `<img class="${cls}" src="assets/splash/${n}.webp" alt="" style="animation-delay:${d}s">`;
    this.el.innerHTML = `<div class="land">${pic('map-0', 'dim', 0)}${[1, 2, 3, 4].map((n) => pic(`map-${n}`, 'wave', (0.1 + (n - 1) * 0.22).toFixed(2))).join('')}</div>
      <i class="shadow"></i><div class="hero"><img src="assets/splash/hero.webp" alt="" width="720" height="699"><img class="glint" src="assets/splash/gleam.webp" alt=""><i class="flare"></i></div>
      <button class="tap" hidden>Коснитесь, чтобы начать</button><div class="name" lang="en" role="img" aria-label="Era of Provinces">${['Era of', 'Provinces'].map((w, n) => `<b>${[...w].map((c, i) => `<span style="animation-delay:${(1.15 + n * 0.25 + i * 0.045).toFixed(2)}s">${c === ' ' ? '&nbsp;' : c}</span>`).join('')}</b>`).join('')}<i class="line2"></i></div>`;
    /* начинаем, когда все картинки распакованы и телефон успел нарисовать меню под заставкой */
    const frame = () => new Promise((r) => requestAnimationFrame(r));
    const run = () => { if (this.on || this.done) return; this.on = true; clearTimeout(this.t); this.el.querySelector('.tap').hidden = true; this.sing(); this.el.classList.add('play'); this.t = setTimeout(() => this.end(), 3400); };
    this.run = run;
    const go = () => {
      if (this.done) return; const c = app.cfg.sound && app.core.wake(); if (!c) return run();
      this.load(c).then(() => setTimeout(() => {
        if (this.done || this.on) return; if (c.state === 'running' || !this.buf) return run();
        this.el.querySelector('.tap').hidden = false; this.ask = true; this.t = setTimeout(run, 7000);
      }, 60));
    };
    const ready = Promise.all([...this.el.querySelectorAll('img')].map((x) => (x.decode ? x.decode().catch(() => 0) : 0)));
    Promise.race([ready, new Promise((r) => setTimeout(r, 1500))]).then(frame).then(frame).then(frame).then(go);
    this.el.addEventListener('click', () => { if (this.ask && !this.on) this.touch(); else this.end(); });
    this.key = () => { if (this.ask && !this.on) this.touch(); else this.end(); }; addEventListener('keydown', this.key);
  }
  /* первое касание: звук разрешён, начинаем */
  touch() { const c = this.app.core.wake(); if (!c) return this.run(); this.app.buzz(12); Promise.race([c.resume(), new Promise((r) => setTimeout(r, 250))]).then(() => this.run(), () => this.run()); return undefined; }
  load(c) { return new Promise((r) => { try { const t = atob(INTRO), a = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) a[i] = t.charCodeAt(i); c.decodeAudioData(a.buffer, (b) => { this.buf = b; r(); }, r); } catch (e) { r(); } setTimeout(r, 1500); }); }
  sing() {
    const c = this.app.core.ctx; if (!this.buf || !c || c.state !== 'running') return; const s = c.createBufferSource(), g = this.vol = c.createGain();
    g.gain.value = [0, 0.4, 0.7, 1][this.app.cfg.sound] || 0.7; s.buffer = this.buf; s.connect(g).connect(this.app.core.out); s.start();
  }
  end(now) {
    if (this.done) return; this.done = true; clearTimeout(this.t); removeEventListener('keydown', this.key);
    const M = this.app.music, c = this.app.core.ctx; M.hold = false; if (c && c.state === 'running') M.start();
    /* пропустили раньше времени: звук мягко стихает */
    if (this.vol && c) { const g = this.vol.gain, t = c.currentTime; g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(0, t + (now === true || !this.on ? 0.1 : 1.6)); }
    this.el.classList.add('off'); setTimeout(() => this.el.remove(), now === true ? 0 : 380);
  }
}
