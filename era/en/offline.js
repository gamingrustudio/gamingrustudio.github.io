/* English version of offline.js. Built by a script: edit the Russian file instead. */
class Offline {
  constructor(app) {
    this.app = app; this.done = 0; this.all = 0; this.state = ''; this.first = document.documentElement.classList.contains('first');
    if (this.first) { $('load-go').addEventListener('click', () => this.enter()); $('load-skip').addEventListener('click', () => this.later()); this.moved(); }
    this.off = !this.first && !!app.store.get('later', 0);
    if (!/^https?:$/.test(location.protocol) || !('serviceWorker' in navigator)) return this.enter();
    try {
      navigator.serviceWorker.addEventListener('message', (e) => this.hear(e.data));
      this.join();
      addEventListener('online', () => this.ask());
    } catch (e) { this.enter(); }
  }
  join() {
    navigator.serviceWorker.register('sw.js').then((r) => {
      this.state = this.off ? 'off' : 'load'; this.show(); const w = r.installing;
      if (w) w.addEventListener('statechange', () => { if (w.state === 'redundant' && !r.active) { if (this.first) $('load-t').textContent = "The connection was lost, trying again"; setTimeout(() => this.join(), 5000); } });
      return navigator.serviceWorker.ready;
    }).then(() => this.ask()).catch(() => { if (navigator.onLine === false) setTimeout(() => this.join(), 5000); else this.enter(); }); 
  }
  later() { this.off = true; this.app.store.set('later', 1); if (this.state) this.state = 'off'; navigator.serviceWorker.ready.then((r) => r.active && r.active.postMessage('stop')); this.enter(); this.show(); }
  begin() {
    if (navigator.onLine === false) return this.app.toast.show("There is no internet now. Download it when it appears.", 4200);
    this.off = false; this.app.store.del('later'); this.app.store.del('dlseen'); this.state = 'load'; this.show(); this.app.toast.show("The download has started. You can play, it will not stop.", 4200); return this.ask();
  }
  row() {
    const S = this.app.store, line = (t, note, end) => `<div class="dl" id="dl"><div><b>${t}</b><small>${note}</small></div>${end}</div>`, mb = Math.round((this.all || 29.4e6) / 1e6);
    if (/claude/.test(location.hostname) || (window.claude && !this.state)) return line("Play without internet", "You can download it on the game's website", `<a class="btn act" href="${SITE}" target="_blank" rel="noopener">Open the website</a>`);
    if (!this.state) return '';
    if (this.state === 'ok') { if (S.get('dlseen', 0)) return ''; S.set('dlseen', 1); this.keep = 1; return line(`${ico('check')} Everything is downloaded`, "You can play without the internet", ''); }
    if (this.state === 'off') return line("Play without the internet", `Download the game: ${mb} MB, once`, btn('data-dl', "Download", false, 'act'));
    return line(this.state === 'wait' ? "Waiting for the internet" : "Downloading the game", `${(this.done / 1e6).toFixed(1)} of ${mb} MB. You can play`, `<div class="bar"><i style="transform:scaleX(${this.part()})"></i></div>`);
  }
  ask() { if (this.off || this.state === 'ok' || !this.state) return; navigator.serviceWorker.ready.then((r) => r.active && r.active.postMessage('fill')); }
  hear(d) {
    if (!d || d.k !== 'fill') return; if (this.off && d.done < d.all) { this.done = d.done; this.all = d.all; return; } if (d.done !== this.done) this.moved(); this.done = d.done; this.all = d.all;
    if (d.done >= d.all) {
      this.loud = this.state !== 'ok' && !this.app.store.get('offline', ''); if (this.state !== 'ok') { this.state = 'ok'; this.app.store.del('later'); this.app.store.set('offline', VERSION); }
      if (this.first) { $('load-t').textContent = "Done!"; $('load-n').textContent = "The game is on your device. The internet is no longer needed."; $('load-go').textContent = "Play"; $('load-go').hidden = false; $('load-skip').hidden = true; } else if (this.loud) this.app.toast.show("The game is downloaded. Now you can play without the internet.", 4200);
    } else if (d.fail) { this.state = 'wait'; clearTimeout(this.t); this.t = setTimeout(() => this.ask(), 5000); if (this.first) $('load-t').textContent = "The connection was lost, trying again"; } else this.state = 'load';
    this.show();
  }
  moved() { clearTimeout(this.w); if (this.first) { if (this.state !== 'ok') $('load-go').hidden = true; this.w = setTimeout(() => { if (this.first && this.state !== 'ok') { $('load-n').textContent = "The internet is very slow. You can start now, the rest will download while you play."; $('load-go').textContent = "Play now"; $('load-go').hidden = false; } }, 20000); } }
  enter() { clearTimeout(this.w); if (!this.first) return; this.first = false; document.documentElement.classList.remove('first'); this.app.splash = new Splash(this.app); }
  part() { return this.all ? this.done / this.all : 0; }
  text() { return this.state === 'ok' ? "works without internet" : this.state && this.state !== 'off' ? `downloaded for playing without internet: ${Math.floor(this.part() * 100)}%` : ''; }
  show() {
    const t = this.text(); $('ver').textContent = `Version ${VERSION}${t ? `, ${t}` : ''}`; $('ver').classList.toggle('busy', this.state === 'load' || this.state === 'wait'); const e = $('dl'), h = e && this.row(); if (h) e.outerHTML = h; if (!this.first) return;
    $('load-b').style.transform = `scaleX(${this.part()})`; if (this.state === 'load') $('load-t').textContent = this.all ? `Downloading the game: ${(this.done / 1e6).toFixed(1)} of ${(this.all / 1e6).toFixed(0)} MB` : "Downloading the game";
  }
}
epoha.offline = new Offline(epoha);
