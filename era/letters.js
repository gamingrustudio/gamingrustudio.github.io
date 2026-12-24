/* Окна «Меню» и «Об игре», форма отзыва и ссылки на студию. */
const VERSION = '3.2', SITE = 'https://gamingrustudio.github.io/era/', STUDIO = 'https://gamingrustudio.github.io/studio/';

/* модель телефона новый Chrome отдаёт только по запросу */
let DEVICE = '';
if (navigator.userAgentData && navigator.userAgentData.getHighEntropyValues) navigator.userAgentData.getHighEntropyValues(['model', 'platformVersion']).then((v) => { DEVICE = `${v.model || ''} ${v.platform} ${v.platformVersion}`.trim().slice(0, 60); }).catch(() => {});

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
    this.dlg.open('Меню', `<div class="more"><div><div class="group">${row('set', 'Настройки', 'музыка, звуки, голос')}${this.app.saves.any() ? row('load', 'Сохранения') : ''}${row('help', 'Как играть')}${row('editor', 'Редактор мира')}</div></div><div><div class="group">${row('bug', 'Отзыв или баг')}${row('about', 'Об игре', `версия ${VERSION}`)}</div><div class="group">${web('Сайт студии: все наши игры', STUDIO)}</div><div class="group two">${web('YouTube', 'https://www.youtube.com/@gamingru_studio')}${web('TikTok', 'https://www.tiktok.com/@gamingrustudio')}</div></div></div>`, (d) => {
      const go = { set: () => this.settings(), load: () => this.saves(), help: () => this.help(), editor: () => { this.dlg.close(); this.app.editor.open(); }, bug: () => this.feedback(), about: () => this.about() }[d.x]; if (go) { this.root = () => this.more(); this.app.sound.play('tap'); go(); }
    });
  },
  /* авторы и личные данные: этого просит и Google Play */
  about() {
    this.dlg.open('Об игре', `<div class="about"><p><b>Era of Provinces ${VERSION}</b>, Gamingru Studio.</p>
      ${this.app.offline && this.app.offline.text() ? `<p>Игра ${this.app.offline.text().replace(/^скачано/, 'скачана')}.</p>` : ''}<h3>Личные данные</h3><p>Партии, настройки и рекорды хранятся только на этом устройстве. Чтобы стереть их, удалите игру или очистите её данные. Сама игра ничего о вас не собирает. Кнопка «Отзыв или баг» открывает форму Tally: туда уходит то, что вы написали, версия игры и модель телефона.</p><p><a href="${STUDIO}privacy.html" target="_blank" rel="noopener">Конфиденциальность</a>, <a href="${STUDIO}terms.html" target="_blank" rel="noopener">условия</a>, <a href="${STUDIO}" target="_blank" rel="noopener">сайт студии</a>. Почта: gamingrustudio@gmail.com</p>
      <h3>Музыка</h3><p>RandomMind, Spring Spring, Tozan, yd, Indieteur и JamMusix, автор мелодии Yoiyami Core Theme. Лицензия CC0.</p>
      <h3>Звуки и голос</h3><p>Звуки: Kenney, CC0. Голос: Denis, программа Piper; записи голоса отданы по CC0.</p>
      <h3>Карты, флаги, шрифт</h3><p>Береговые линии: Natural Earth, общее достояние. Флаги: лицензия MIT. Шрифт Golos Text: лицензия OFL. Картинки нарисованы искусственным интеллектом по нашим описаниям.</p>
      <h3>История</h3><p>Игра показывает прошлое упрощённо и ни за кого не болеет. Границы провинций условные и не выражают мнения о спорных землях.</p></div>`, () => {});
  }
});
