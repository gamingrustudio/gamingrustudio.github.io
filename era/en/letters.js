/* English version of letters.js. Built by a script: edit the Russian file instead. */
const VERSION = '3.3', SITE = 'https://gamingrustudio.github.io/era/', STUDIO = 'https://gamingrustudio.github.io/studio/';
let DEVICE = '';
if (navigator.userAgentData && navigator.userAgentData.getHighEntropyValues) navigator.userAgentData.getHighEntropyValues(['model', 'platformVersion']).then((v) => { DEVICE = `${v.model || ''} ${v.platform} ${v.platformVersion}`.trim().slice(0, 60); }).catch(() => {});
Object.assign(Windows.prototype, {
  feedback() {
    if (navigator.onLine === false) { this.app.toast.show("You need the internet: the form opens in the browser.", 4200); return; }
    const m = /Android [^;)]+; ([^;)]+)/.exec(navigator.userAgent), a = document.createElement('a');
    a.href = `https://tally.so/r/0VPAqQ?game=${encodeURIComponent('Era of Provinces')}&version=${VERSION}&device=${encodeURIComponent(DEVICE || (m && m[1] !== 'K' ? m[1].slice(0, 60) : ''))}`;
    a.target = '_blank'; a.rel = 'noopener'; document.body.append(a); a.click(); a.remove();
  },
  more() {
    this.root = null;
    const T = { set: ['gear', '#7b8488'], load: ['disk', '#2b8fc2'], help: ['book', '#e0791f'], editor: ['pen', '#8a5bd6'], bug: ['bug', '#d8456b'], about: ['info', '#3f7fe0'] }, row = (k, t, note) => `<button data-x="${k}" id="b-${k}">${tile(...T[k])}<span>${t}${note ? `<small>${note}</small>` : ''}</span>${ico('go')}</button>`, web = (t, h, i, c) => `<a href="${h}" target="_blank" rel="noopener">${tile(i, c)}<span>${t}</span>${ico('go')}</a>`;
    this.dlg.open("Menu", `<div class="more"><div><div class="group">${row('set', "Settings", "music, sounds, voice")}${this.app.saves.any() ? row('load', "Saves") : ''}${row('help', "How to play")}${row('editor', "World editor")}</div></div><div><div class="group">${row('bug', "Feedback or bug")}${row('about', "About", `version ${VERSION}`)}</div><div class="group">${web("Studio website: all our games", STUDIO, 'globe', '#4b8f3a')}</div><div class="group two">${web('YouTube', 'https://www.youtube.com/@gamingru_studio', 'play', '#d23c3c')}${web('TikTok', 'https://www.tiktok.com/@gamingrustudio', 'note', '#4a5560')}</div></div></div>`, (d) => {
      const go = { set: () => this.settings(), load: () => this.saves(), help: () => this.help(), editor: () => { this.dlg.close(); this.app.editor.open(); }, bug: () => this.feedback(), about: () => this.about() }[d.x]; if (go) { this.root = () => this.more(); this.app.sound.play('tap'); go(); }
    });
  },
  about() {
    this.dlg.open("About", `<div class="about"><p><b>Era of Provinces ${VERSION}</b>, Gamingru Studio.</p>
${this.app.offline && this.app.offline.text() ? `<p>Game ${this.app.offline.text().replace(/^downloaded/, "downloaded")}.</p>` : ''}<h3>Personal data</h3><p>Games, settings and records are stored only on this device. To erase them, uninstall the game or clear its data. The game itself collects nothing about you. The “Feedback or bug” button opens a Tally form: it receives what you wrote, the game version and the phone model.</p><p><a href="${STUDIO}privacy.html" target="_blank" rel="noopener">Privacy</a>, <a href="${STUDIO}terms.html" target="_blank" rel="noopener">terms</a>, <a href="${STUDIO}" target="_blank" rel="noopener">studio website</a>. Email: gamingrustudio@gmail.com</p>
<h3>Music</h3><p>RandomMind, Spring Spring, Tozan, yd, Indieteur and JamMusix, author of the tune Yoiyami Core Theme. CC0 license.</p>
<h3>Sounds and voice</h3><p>Sounds: Kenney, CC0. The Russian version is voiced by Denis with the program Piper; the voice recordings are CC0.</p>
<h3>Maps, flags, font</h3><p>Coastlines: Natural Earth, public domain. Flags: MIT license. Font Golos Text: OFL license. The pictures were drawn by artificial intelligence from our descriptions.</p>
<h3>History</h3><p>The game shows the past in a simplified way and takes no sides. Province borders are approximate and express no opinion about disputed lands.</p></div>`, () => {});
  }
});
