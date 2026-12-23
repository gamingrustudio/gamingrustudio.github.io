/* Игра без интернета. На своём сайте и в приложении файлы один раз скачиваются на устройство,
   дальше всё берётся оттуда: карты, музыка, картинки и голоса. Двойным кликом игра и так работает без сети. */
class Offline {
  constructor(app) {
    this.app = app; this.done = 0; this.all = 0; this.state = ''; this.first = document.documentElement.classList.contains('first');
    if (this.first) { $('load-go').addEventListener('click', () => this.enter()); this.moved(); }
    if (!/^https?:$/.test(location.protocol) || !('serviceWorker' in navigator)) return this.enter();
    try {
      navigator.serviceWorker.addEventListener('message', (e) => this.hear(e.data));
      this.join();
      addEventListener('online', () => this.ask());
    } catch (e) { this.enter(); }
  }
  /* загрузчик не встал из-за обрыва связи: через 5 секунд ставим его снова */
  join() {
    navigator.serviceWorker.register('sw.js').then((r) => {
      this.state = 'load'; this.show(); const w = r.installing;
      if (w) w.addEventListener('statechange', () => { if (w.state === 'redundant' && !r.active) { if (this.first) $('load-t').textContent = 'Связь пропала, пробуем ещё раз'; setTimeout(() => this.join(), 5000); } });
      return navigator.serviceWorker.ready;
    }).then(() => this.ask()).catch(() => { if (navigator.onLine === false) setTimeout(() => this.join(), 5000); else this.enter(); }); /* внутри чужой страницы скачать нельзя: играем через сеть */
  }
  /* просим докачать недостающее; уже скачанное второй раз не качается */
  ask() { if (this.state === 'ok' || !this.state) return; navigator.serviceWorker.ready.then((r) => r.active && r.active.postMessage('fill')); }
  hear(d) {
    if (!d || d.k !== 'fill') return; if (d.done !== this.done) this.moved(); this.done = d.done; this.all = d.all;
    if (d.done >= d.all) {
      if (this.state !== 'ok') { this.state = 'ok'; this.app.store.set('offline', VERSION); }
      if (this.first) { $('load-t').textContent = 'Готово!'; $('load-n').textContent = 'Игра на вашем устройстве. Интернет больше не нужен.'; $('load-go').textContent = 'Играть'; $('load-go').hidden = false; }
    } else if (d.fail) { this.state = 'wait'; clearTimeout(this.t); this.t = setTimeout(() => this.ask(), 5000); if (this.first) $('load-t').textContent = 'Связь пропала, пробуем ещё раз'; } else this.state = 'load';
    this.show();
  }
  /* если долго ничего не качается, даём войти и так: докачается во время игры */
  moved() { clearTimeout(this.w); if (this.first) { if (this.state !== 'ok') $('load-go').hidden = true; this.w = setTimeout(() => { if (this.first && this.state !== 'ok') { $('load-n').textContent = 'Интернет очень медленный. Можно начать сейчас, остальное скачается во время игры.'; $('load-go').textContent = 'Играть сейчас'; $('load-go').hidden = false; } }, 20000); } }
  /* вход: касание кнопки заодно разрешает телефону звук */
  enter() { clearTimeout(this.w); if (!this.first) return; this.first = false; document.documentElement.classList.remove('first'); this.app.splash = new Splash(); }
  part() { return this.all ? this.done / this.all : 0; }
  text() { return this.state === 'ok' ? 'работает без интернета' : this.state ? `скачано для игры без интернета: ${Math.floor(this.part() * 100)}%` : ''; }
  show() {
    const t = this.text(); $('ver').textContent = `Версия ${VERSION}${t ? `, ${t}` : ''}`; $('ver').classList.toggle('busy', this.state === 'load' || this.state === 'wait'); if (!this.first) return;
    $('load-b').style.transform = `scaleX(${this.part()})`; if (this.state === 'load') $('load-t').textContent = this.all ? `Скачиваем игру: ${(this.done / 1e6).toFixed(1).replace('.', ',')} из ${(this.all / 1e6).toFixed(0)} МБ` : 'Скачиваем игру';
  }
}
epoha.offline = new Offline(epoha);
