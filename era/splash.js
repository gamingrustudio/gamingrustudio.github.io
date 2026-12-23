/* Заставка: оживает карта мира, выходит воин, по шлему бежит блик, появляется имя.
   Длится меньше трёх секунд, касание сразу её закрывает. */
class Splash {
  constructor() {
    this.el = $('splash'); if (!this.el) return;
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) return this.end(true);
    /* карта разложена на готовые картинки: видеокарта только двигает и проявляет их, ничего не перерисовывая */
    const pic = (n, cls, d) => `<img class="${cls}" src="assets/splash/${n}.webp" alt="" style="animation-delay:${d}s">`;
    this.el.innerHTML = `<div class="land">${pic('map-0', 'dim', 0)}${[1, 2, 3, 4].map((n) => pic(`map-${n}`, 'wave', (0.1 + (n - 1) * 0.22).toFixed(2))).join('')}</div>
      <i class="shadow"></i><div class="hero"><img src="assets/splash/hero.webp" alt="" width="720" height="699"><img class="glint" src="assets/splash/gleam.webp" alt=""></div>
      <div class="name" lang="en" role="img" aria-label="Era of Provinces">${['Era of', 'Provinces'].map((w, n) => `<b>${[...w].map((c, i) => `<span style="animation-delay:${(1.15 + n * 0.25 + i * 0.045).toFixed(2)}s">${c === ' ' ? '&nbsp;' : c}</span>`).join('')}</b>`).join('')}<i class="line2"></i></div>`;
    /* начинаем, когда все картинки распакованы и телефон успел нарисовать меню под заставкой */
    const frame = () => new Promise((r) => requestAnimationFrame(r));
    const go = () => { if (this.on || this.done) return; this.on = true; this.el.classList.add('play'); this.t = setTimeout(() => this.end(), 3100); };
    const ready = Promise.all([...this.el.querySelectorAll('img')].map((x) => (x.decode ? x.decode().catch(() => 0) : 0)));
    Promise.race([ready, new Promise((r) => setTimeout(r, 1500))]).then(frame).then(frame).then(frame).then(go);
    this.el.addEventListener('pointerdown', (e) => { e.preventDefault(); this.end(); });
    this.key = () => this.end(); addEventListener('keydown', this.key);
  }
  end(now) {
    if (this.done) return; this.done = true; clearTimeout(this.t); removeEventListener('keydown', this.key);
    this.el.classList.add('off'); setTimeout(() => this.el.remove(), now === true ? 0 : 380);
  }
}
