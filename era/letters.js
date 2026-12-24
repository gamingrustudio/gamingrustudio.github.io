/* Сообщения студии: оценка и рассказ о баге. Уходят прямо из игры, почту открывать не нужно.
   Письмо на адрес студии пересылает сервис FormSubmit. Без интернета сообщение ждёт на устройстве и уходит само. */
const VERSION = '2.8.1', MAIL = 'gamingrustudio@gmail.com', MAILER = `https://formsubmit.co/ajax/${MAIL}`, SITE = 'https://gamingrustudio.github.io/era/';

/* модель телефона новый Chrome отдаёт только по запросу */
let DEVICE = '';
if (navigator.userAgentData && navigator.userAgentData.getHighEntropyValues) navigator.userAgentData.getHighEntropyValues(['model', 'platformVersion']).then((v) => { DEVICE = `${v.model || ''} ${v.platform} ${v.platformVersion}`.trim().slice(0, 60); }).catch(() => {});

/* досылает сообщения, написанные до версии 2.8.1 */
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
  /* общая форма студии: отзыв, баг или идея. С ответом уходят версия игры и модель телефона */
  feedback() {
    if (navigator.onLine === false) { this.app.toast.show('Нужен интернет: форма откроется в браузере.', 4200); return; }
    const m = /Android [^;)]+; ([^;)]+)/.exec(navigator.userAgent), a = document.createElement('a');
    a.href = `https://tally.so/r/0VPAqQ?game=${encodeURIComponent('Era of Provinces')}&version=${VERSION}&device=${encodeURIComponent(DEVICE || (m && m[1] !== 'K' ? m[1].slice(0, 60) : ''))}`;
    a.target = '_blank'; a.rel = 'noopener'; document.body.append(a); a.click(); a.remove();
  },
  /* шестерёнка: всё, что не нужно каждый раз */
  more() {
    this.root = null;
    const row = (k, t, note) => `<button data-x="${k}" id="b-${k}"><span>${t}${note ? `<small>${note}</small>` : ''}</span>${ico('go')}</button>`, web = (t, h) => `<a href="${h}" target="_blank" rel="noopener"><span>${t}</span>${ico('go')}</a>`;
    this.dlg.open('Меню', `<div class="more"><div><div class="group">${row('set', 'Настройки', 'музыка, звуки, голос')}${this.app.saves.any() ? row('load', 'Сохранения') : ''}${row('help', 'Как играть')}${row('editor', 'Редактор мира')}</div></div><div><div class="group">${row('bug', 'Отзыв или баг')}${row('about', 'Об игре', `версия ${VERSION}`)}</div><div class="group two">${web('YouTube', 'https://www.youtube.com/@gamingru_studio')}${web('TikTok', 'https://www.tiktok.com/@gamingrustudio')}</div></div></div>`, (d) => {
      const go = { set: () => this.settings(), load: () => this.saves(), help: () => this.help(), editor: () => { this.dlg.close(); this.app.editor.open(); }, bug: () => this.feedback(), about: () => this.about() }[d.x]; if (go) { this.root = () => this.more(); this.app.sound.play('tap'); go(); }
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
  }
});
