/* Письма студии: оценка и сообщение о баге. Игра ничего не отправляет сама:
   письмо открывается в почте игрока, а текст можно просто скопировать. */
const VERSION = '2.1.3', MAIL = 'gamingrustudio@gmail.com';
Object.assign(Windows.prototype, {
  /* что помогает найти ошибку: версия, экран и партия, без личных данных */
  facts() {
    const g = this.g || (this.app.saves.info('auto') && new Game(this.app.saves.read('auto')));
    return `Версия ${VERSION}. Экран ${innerWidth}×${innerHeight}.${g ? ` Партия: ${MAPS[g.s.map].name}, ${g.s.c[g.s.me].n}, ${ad(g.year())}, ход ${g.s.turn}.` : ''}`;
  },
  letter(title, intro, head, extra, ready) {
    const text = () => { const t = this.dlg.el.querySelector('textarea').value.trim(); return `${head()}${t ? `\n${t}` : ''}\n\n${this.facts()}`; };
    this.dlg.open(title, `<p>${intro}</p>${extra}<textarea class="field" rows="2" maxlength="800" aria-label="Текст письма" placeholder="Напишите здесь">${this.typed2 || ''}</textarea><p class="small">Письмо откроется в вашей почте. Не открылось? Скопируйте текст и отправьте на ${MAIL}. Имя, телефон и адрес писать не нужно.</p><div class="go"><a class="act mail" target="_blank" rel="noopener" href="#">Открыть письмо</a>${btn('data-copy', 'Скопировать текст')}</div>`, (d) => {
      if (d.star) { this.typed2 = this.dlg.el.querySelector('textarea').value; return ready(+d.star); }
      if ('copy' in d) { const T = (t) => this.app.toast.show(t); try { navigator.clipboard.writeText(text()).then(() => T('Скопировано.'), () => T('Не получилось скопировать. Выделите текст пальцем.')); } catch (e) { T('Не получилось скопировать. Выделите текст пальцем.'); } }
    });
    const a = this.dlg.el.querySelector('.mail'); a.addEventListener('click', () => { a.href = `mailto:${MAIL}?subject=${encodeURIComponent(`Era of Provinces: ${title}`)}&body=${encodeURIComponent(text())}`; });
  },
  /* авторы и личные данные: этого просит и Google Play */
  about() {
    this.dlg.open('Об игре', `<div class="about"><p><b>Era of Provinces ${VERSION}</b>, Gamingru Studio.</p>
      ${this.app.offline && this.app.offline.text() ? `<p>Игра ${this.app.offline.text().replace(/^скачано/, 'скачана')}.</p>` : ''}<h3>Личные данные</h3><p>Игра ничего о вас не собирает и никуда не отправляет. Партии, настройки и рекорды хранятся только на этом устройстве. Чтобы стереть их, удалите игру или очистите её данные. Письмо о баге отправляете вы сами из своей почты.</p>
      <h3>Музыка</h3><p>RandomMind, Spring Spring, Tozan, yd, Indieteur и JamMusix, автор мелодии Yoiyami Core Theme. Лицензия CC0.</p>
      <h3>Звуки и голос</h3><p>Звуки: Kenney, CC0. Голос: Denis, программа Piper; записи голоса отданы по CC0.</p>
      <h3>Карты, флаги, шрифт</h3><p>Береговые линии: Natural Earth, общее достояние. Флаги: лицензия MIT. Шрифт Golos Text: лицензия OFL. Картинки нарисованы искусственным интеллектом по нашим описаниям.</p>
      <h3>История</h3><p>Игра показывает прошлое упрощённо и ни за кого не болеет. Границы провинций условные и не выражают мнения о спорных землях.</p></div>`, () => {});
  },
  bug() { this.typed2 = ''; this.letter('Сообщить о баге', 'Что случилось и после какой кнопки? Мы читаем каждое письмо.', () => 'Нашёл баг.', '', null); },
  rate(n) {
    if (n === undefined) { this.typed2 = ''; n = this.app.store.get('stars', 0); } else this.app.store.set('stars', n);
    const say = ['Нажмите на звёзды.', 'Жаль! Расскажите, что исправить.', 'Расскажите, что мешает играть.', 'Неплохо! Чего не хватает?', 'Спасибо! Что сделать ещё лучше?', 'Спасибо, правитель! Что понравилось больше всего?'][n];
    this.letter('Оценить игру', say, () => `Оценка: ${n || 'без оценки'} из 5.`, `<div class="stars" role="group" aria-label="Оценка">${[1, 2, 3, 4, 5].map((i) => `<button data-star="${i}" aria-pressed="${i <= n}" aria-label="${i} из 5">${ico('star')}</button>`).join('')}</div>`, (k) => { this.app.sound.play('tap'); this.rate(k); });
  }
});
