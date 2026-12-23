/* Сообщения студии: оценка и рассказ о баге. Уходят прямо из игры, почту открывать не нужно.
   Письмо на адрес студии пересылает сервис FormSubmit. Без интернета сообщение ждёт на устройстве и уходит само. */
const VERSION = '2.2.3', MAIL = 'gamingrustudio@gmail.com', MAILER = `https://formsubmit.co/ajax/${MAIL}`, SITE = 'https://gamingrustudio.github.io/era/';

class Post {
  constructor(app) { this.app = app; addEventListener('online', () => this.flush()); setTimeout(() => this.flush(), 4000); }
  /* игра открыта не на сайте: внутри Claude или файлом */
  static outside() { return !/^https?:$/.test(location.protocol) || !!window.claude || /claude/.test(location.hostname); }
  /* ответ: sent — ушло, wait — уйдёт позже, no — отсюда отправить нельзя */
  async send(m, again) {
    const later = () => (again ? 'no' : this.keep(m)); if (navigator.onLine === false) return later();
    const stop = new AbortController(), t = setTimeout(() => stop.abort(), 15000);
    try {
      const r = await fetch(MAILER, { method: 'POST', signal: stop.signal, headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(m) }), d = await r.json().catch(() => ({}));
      return String(d.success) === 'true' ? 'sent' : 'no';
    } catch (e) { return navigator.onLine === false || e.name === 'AbortError' ? later() : 'no'; } finally { clearTimeout(t); }
  }
  keep(m) { const L = this.app.store.get('post', []); L.push(m); return this.app.store.set('post', L.slice(-5)) === false ? 'no' : 'wait'; }
  async flush() {
    if (this.busy || navigator.onLine === false) return; const L = this.app.store.get('post', []); if (!Array.isArray(L) || !L.length) return;
    this.busy = 1;
    /* убираем из очереди только то, что точно дошло */
    for (const m of L) { if (await this.send(m, true) !== 'sent') break; this.app.store.set('post', this.app.store.get('post', []).slice(1)); }
    this.busy = 0;
  }
}

Object.assign(Windows.prototype, {
  /* что помогает найти ошибку: версия, экран и партия, без личных данных */
  facts() {
    let g = this.g; if (!g) { const s = this.app.saves.info('auto') && this.app.saves.read('auto'); if (s) try { g = new Game(s); } catch (e) { g = null; } }
    return `Версия ${VERSION}. Экран ${innerWidth}×${innerHeight}.${g ? ` Партия: ${MAPS[g.s.map].name}, ${g.s.c[g.s.me].n}, ${ad(g.year())}, ход ${g.s.turn}.` : ''}`;
  },
  /* окно сообщения: почта для ответа и текст */
  letter(title, intro, ask, head, extra, ready) {
    const el = this.dlg.el, keep = () => { this.typed = { mail: el.querySelector('#l-mail').value, text: el.querySelector('#l-text').value }; }, old = this.typed || { mail: this.app.store.get('mail', ''), text: '' };
    const body = () => `${head()}${this.typed.text.trim() ? `\n${this.typed.text.trim()}` : ''}\n\n${this.facts()}`, T = (t) => this.app.toast.show(t, 4200);
    const out = Post.outside(), send = out ? '<a class="btn act" data-out target="_blank" rel="noopener" href="#">Отправить</a>' : btn('data-send', 'Отправить', false, 'act');
    this.dlg.open(title, `${extra ? `<p>${intro}</p>${extra}` : ''}<div class="form"><label>Ваша почта<input class="field" id="l-mail" type="email" inputmode="email" autocomplete="email" maxlength="80" placeholder="name@gmail.com" value="${safeText(old.mail)}"></label><label>${ask}<textarea class="field" id="l-text" rows="3" maxlength="800" placeholder="Напишите здесь">${safeText(old.text)}</textarea></label>${send}</div><p class="small" id="l-note">Почта нужна, чтобы мы могли ответить; можно не писать. Письмо пересылает сервис FormSubmit. Вместе с ним уйдут версия игры, размер экрана и какая партия идёт: страна, год и ход.</p>`, async (d) => {
      keep(); if (d.star) return ready(+d.star);
      if ('mailto' in d) { location.href = `mailto:${MAIL}?subject=${encodeURIComponent(`Era of Provinces: ${title}`)}&body=${encodeURIComponent(body())}`; return; }
      if ('copy' in d) { try { await navigator.clipboard.writeText(body()); T('Скопировано.'); } catch (e) { T('Не получилось скопировать.'); } return; }
      if (!('send' in d) || !check()) return; const b = el.querySelector('[data-send]');
      b.disabled = true; b.textContent = 'Отправляем…';
      const r = await this.app.post.send(pack()); if (!this.dlg.isOpen || !el.contains(b)) return;
      if (r === 'no') { b.disabled = false; b.textContent = 'Отправить'; el.querySelector('#l-note').innerHTML = 'Отправить не вышло. Попробуйте ещё раз чуть позже или так: <button data-mailto>Открыть почту</button> <button data-copy>Скопировать текст</button>'; return; }
      this.sentAt = Date.now(); this.typed = null; this.dlg.close(); this.app.sound.play('win'); T(r === 'sent' ? 'Отправлено. Спасибо!' : 'Связь плохая. Сообщение сохранено и уйдёт само.');
    });
    const check = () => {
      const mail = this.typed.mail.trim();
      if (mail && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(mail)) { T('Проверьте почту: в ней ошибка.'); el.querySelector('#l-mail').focus(); return false; }
      if (this.typed.text.trim().length < 3 && !/Оценка: [1-5]/.test(head())) { T('Напишите пару слов.'); el.querySelector('#l-text').focus(); return false; }
      if (Date.now() - (this.sentAt || 0) < 20000) { T('Подождите немного и отправьте ещё раз.'); return false; }
      this.app.store.set('mail', mail); return true;
    };
    const pack = () => { const mail = this.typed.mail.trim(), m = { _subject: `Era of Provinces: ${title}`, _template: 'box', _captcha: 'false', message: body() }; if (mail) m.email = mail; return m; };
    /* внутри Claude прямая отправка запрещена: письмо отправит наша страница send.html */
    const link = el.querySelector('[data-out]');
    if (link) link.addEventListener('click', (e) => { keep(); if (!check()) return e.preventDefault(); link.href = `${SITE}send.html#${encodeURIComponent(JSON.stringify(pack()))}`; this.sentAt = Date.now(); setTimeout(() => { this.typed = null; this.dlg.close(); }, 300); return undefined; });
  },
  /* шестерёнка: всё, что не нужно каждый раз */
  more() {
    this.root = null;
    const row = (k, t, note) => `<button data-x="${k}" id="b-${k}"><span>${t}${note ? `<small>${note}</small>` : ''}</span>${ico('go')}</button>`, web = (t, h) => `<a href="${h}" target="_blank" rel="noopener"><span>${t}</span>${ico('go')}</a>`;
    this.dlg.open('Меню', `<div class="more"><div><div class="group">${row('set', 'Настройки', 'музыка, звуки, голос')}${this.app.saves.any() ? row('load', 'Сохранения') : ''}${row('help', 'Как играть')}${row('editor', 'Редактор мира')}</div></div><div><div class="group">${row('rate', 'Оценить игру')}${row('bug', 'Сообщить о баге')}${row('about', 'Об игре', `версия ${VERSION}`)}</div><div class="group two">${web('YouTube', 'https://www.youtube.com/@gamingru_studio')}${web('TikTok', 'https://www.tiktok.com/@gamingrustudio')}</div></div></div>`, (d) => {
      const go = { set: () => this.settings(), load: () => this.saves(), help: () => this.help(), editor: () => { this.dlg.close(); this.app.editor.open(); }, rate: () => this.rate(), bug: () => this.bug(), about: () => this.about() }[d.x]; if (go) { this.root = () => this.more(); this.app.sound.play('tap'); go(); }
    });
  },
  /* авторы и личные данные: этого просит и Google Play */
  about() {
    this.dlg.open('Об игре', `<div class="about"><p><b>Era of Provinces ${VERSION}</b>, Gamingru Studio.</p>
      ${this.app.offline && this.app.offline.text() ? `<p>Игра ${this.app.offline.text().replace(/^скачано/, 'скачана')}.</p>` : ''}<h3>Личные данные</h3><p>Партии, настройки и рекорды хранятся только на этом устройстве. Чтобы стереть их, удалите игру или очистите её данные. Сама игра ничего о вас не собирает. Если вы пишете нам, студия получает ваше сообщение, почту (если вы её указали), версию игры, размер экрана и данные партии: карту, страну, год и ход. Письмо пересылает сервис FormSubmit. Почта нужна только для ответа; введённый адрес хранится на устройстве, чтобы не писать его снова. Чтобы мы удалили вашу переписку, напишите об этом на gamingrustudio@gmail.com. <a href="privacy.html" target="_blank" rel="noopener">Политика конфиденциальности</a></p>
      <h3>Музыка</h3><p>RandomMind, Spring Spring, Tozan, yd, Indieteur и JamMusix, автор мелодии Yoiyami Core Theme. Лицензия CC0.</p>
      <h3>Звуки и голос</h3><p>Звуки: Kenney, CC0. Голос: Denis, программа Piper; записи голоса отданы по CC0.</p>
      <h3>Карты, флаги, шрифт</h3><p>Береговые линии: Natural Earth, общее достояние. Флаги: лицензия MIT. Шрифт Golos Text: лицензия OFL. Картинки нарисованы искусственным интеллектом по нашим описаниям.</p>
      <h3>История</h3><p>Игра показывает прошлое упрощённо и ни за кого не болеет. Границы провинций условные и не выражают мнения о спорных землях.</p></div>`, () => {});
  },
  bug() { this.typed = null; this.letter('Сообщить о баге', '', 'Какую проблему вы нашли?', () => 'Нашёл баг.', '', null); },
  rate(n) {
    if (n === undefined) { this.typed = null; n = this.app.store.get('stars', 0); } else this.app.store.set('stars', n);
    this.letter('Оценить игру', 'Как вам игра?', 'Ваш отзыв', () => `Оценка: ${n || 'без оценки'} из 5.`, `<div class="stars" role="group" aria-label="Оценка">${[1, 2, 3, 4, 5].map((i) => `<button data-star="${i}" aria-pressed="${i <= n}" aria-label="${i} из 5">${ico('star')}</button>`).join('')}</div>`, (k) => { this.app.sound.play('tap'); this.rate(k); });
  }
});
