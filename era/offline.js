/* Игра без интернета. На своём сайте и в приложении файлы один раз скачиваются на устройство,
   дальше всё берётся оттуда: карты, музыка, картинки и голоса на обоих языках. Двойным кликом игра и так работает без сети. */
class Offline {
  constructor(app) {
    this.app = app; this.done = 0; this.all = 0; this.state = ''; this.first = document.documentElement.classList.contains('first');
    if (this.first) { $('load-go').addEventListener('click', () => this.enter()); $('load-skip').addEventListener('click', () => this.later()); this.moved(); }
    /* отложил скачивание: ждём, пока сам нажмёт «Скачать» в настройках */
    this.off = !this.first && !!app.store.get('later', 0);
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
      this.state = this.off ? 'off' : 'load'; this.show(); const w = r.installing;
      if (w) w.addEventListener('statechange', () => { if (w.state === 'redundant' && !r.active) { if (this.first) $('load-t').textContent = 'Связь пропала, пробуем ещё раз'; setTimeout(() => this.join(), 5000); } });
      return navigator.serviceWorker.ready;
    }).then(() => this.ask()).catch(() => { if (navigator.onLine === false) setTimeout(() => this.join(), 5000); else this.enter(); }); /* внутри чужой страницы скачать нельзя: играем через сеть */
  }
  /* просим докачать недостающее; уже скачанное второй раз не качается */
  /* «Пропустить»: играем сейчас, скачать можно потом */
  later() { this.off = true; this.app.store.set('later', 1); if (this.state) this.state = 'off'; navigator.serviceWorker.ready.then((r) => r.active && r.active.postMessage('stop')); this.enter(); this.show(); }
  /* «Скачать» в настройках: качается в фоне, играть можно сразу */
  begin() {
    if (navigator.onLine === false) return this.app.toast.show('Сейчас нет интернета. Скачайте, когда он появится.', 4200);
    this.off = false; this.app.store.del('later'); this.app.store.del('dlseen'); this.state = 'load'; this.show(); this.app.toast.show('Скачивание началось. Можно играть, оно не остановится.', 4200); return this.ask();
  }
  /* строка в настройках. Скачано: один раз показываем галочку, потом строки нет */
  row() {
    const S = this.app.store, line = (t, note, end) => `<div class="dl" id="dl"><div><b>${t}</b><small>${note}</small></div>${end}</div>`, mb = Math.round((this.all || 49e6) / 1e6);
    if (/claude/.test(location.hostname) || (window.claude && !this.state)) return line('Игра без интернета', 'Скачать можно на сайте игры', `<a class="btn act" href="${SITE}" target="_blank" rel="noopener">Открыть сайт</a>`);
    if (!this.state) return '';
    if (this.state === 'ok') { if (S.get('dlseen', 0)) return ''; S.set('dlseen', 1); this.keep = 1; return line(`${ico('check')} Всё скачано`, 'Можно играть без интернета', ''); }
    if (this.state === 'off') return line('Играть без интернета', `Скачать игру: ${mb} МБ, один раз`, btn('data-dl', 'Скачать', false, 'act'));
    return line(this.state === 'wait' ? 'Ждём интернет' : 'Скачиваем игру', `${(this.done / 1e6).toFixed(1).replace('.', ',')} из ${mb} МБ. Можно играть`, `<div class="bar"><i style="transform:scaleX(${this.part()})"></i></div>`);
  }
  ask() { if (this.off || this.state === 'ok' || !this.state) return; navigator.serviceWorker.ready.then((r) => r.active && r.active.postMessage('fill')); }
  hear(d) {
    if (!d || d.k !== 'fill') return; if (this.off && d.done < d.all) { this.done = d.done; this.all = d.all; return; } if (d.done !== this.done) this.moved(); this.done = d.done; this.all = d.all;
    if (d.done >= d.all) {
      this.loud = this.state !== 'ok' && !this.app.store.get('offline', ''); if (this.state !== 'ok') { this.state = 'ok'; this.app.store.del('later'); this.app.store.set('offline', VERSION); }
      if (this.first) { $('load-t').textContent = 'Готово!'; $('load-n').textContent = 'Игра на вашем устройстве. Интернет больше не нужен.'; $('load-go').textContent = 'Играть'; $('load-go').hidden = false; $('load-skip').hidden = true; } else if (this.loud) this.app.toast.show('Игра скачана. Теперь можно играть без интернета.', 4200);
    } else if (d.fail) { this.state = 'wait'; clearTimeout(this.t); this.t = setTimeout(() => this.ask(), 5000); if (this.first) $('load-t').textContent = 'Связь пропала, пробуем ещё раз'; } else this.state = 'load';
    this.show();
  }
  /* если долго ничего не качается, даём войти и так: докачается во время игры */
  moved() { clearTimeout(this.w); if (this.first) { if (this.state !== 'ok') $('load-go').hidden = true; this.w = setTimeout(() => { if (this.first && this.state !== 'ok') { $('load-n').textContent = 'Интернет очень медленный. Можно начать сейчас, остальное скачается во время игры.'; $('load-go').textContent = 'Играть сейчас'; $('load-go').hidden = false; } }, 20000); } }
  /* вход: касание кнопки заодно разрешает телефону звук */
  enter() { clearTimeout(this.w); if (!this.first) return; this.first = false; document.documentElement.classList.remove('first'); this.app.splash = new Splash(this.app); }
  part() { return this.all ? this.done / this.all : 0; }
  text() { return this.state === 'ok' ? 'работает без интернета' : this.state && this.state !== 'off' ? `скачано для игры без интернета: ${Math.floor(this.part() * 100)}%` : ''; }
  show() {
    const t = this.text(); $('ver').textContent = `Версия ${VERSION}${t ? `, ${t}` : ''}`; $('ver').classList.toggle('busy', this.state === 'load' || this.state === 'wait'); const e = $('dl'), h = e && this.row(); if (h) e.outerHTML = h; if (!this.first) return;
    $('load-b').style.transform = `scaleX(${this.part()})`; if (this.state === 'load') $('load-t').textContent = this.all ? `Скачиваем игру: ${(this.done / 1e6).toFixed(1).replace('.', ',')} из ${(this.all / 1e6).toFixed(0)} МБ` : 'Скачиваем игру';
  }
}
epoha.offline = new Offline(epoha);
