/* Установка игры. Игра загружает этот файл, только если её открыли с пометкой ?install. */
(() => {
  'use strict';
  const name = document.title.split(/[,:|]/)[0].trim(), url = location.origin + location.pathname;
  const app = ['standalone', 'fullscreen', 'minimal-ui'].some((m) => matchMedia(`(display-mode: ${m})`).matches) && !document.fullscreenElement;
  const ios = /iPhone|iPad/.test(navigator.userAgent), tg = !!window.TelegramWebviewProxy || /Telegram/i.test(navigator.userAgent);
  const box = document.createElement('div'); box.id = 'gs-install'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', `Установить ${name}`);
  const css = document.createElement('style');
  css.textContent = '#gs-install{position:fixed;inset:0;z-index:2147483000;display:grid;place-items:center;padding:14px;overflow:auto;background:rgba(8,12,34,.78);font:500 17px/1.4 system-ui,sans-serif;color:#101842}#gs-install>div{width:min(100%,420px);padding:18px;border-radius:18px;background:#fff;display:grid;gap:10px}#gs-install h2{margin:0;font:800 23px/1.2 system-ui,sans-serif;color:inherit}#gs-install p{margin:0;color:inherit}#gs-install button{min-height:50px;border:0;border-radius:12px;font:700 17px system-ui,sans-serif;background:#e6efff;color:#101842}#gs-install .gs-go{background:#ffc22e;color:#2b1600}';
  const close = () => { box.remove(); css.remove(); };
  const draw = (text, act, label) => {
    const d = document.createElement('div'), h = document.createElement('h2'), p = document.createElement('p'), x = document.createElement('button');
    h.textContent = `Установить ${name}`; p.textContent = text; d.append(h, p);
    if (act) { const b = document.createElement('button'); b.className = 'gs-go'; b.textContent = label; b.onclick = () => act(b, p); d.append(b); }
    x.textContent = 'Играть без установки'; x.onclick = close; d.append(x); box.replaceChildren(d);
  };
  const copy = async (b) => { try { await navigator.clipboard.writeText(url); b.textContent = 'Скопировано! Вставь в Chrome'; } catch (e) { b.textContent = url.replace('https://', ''); } };
  const ask = async () => { const e = window.gsBip; if (!e) return; window.gsBip = null; e.prompt(); const r = await e.userChoice.catch(() => ({})); if (r.outcome === 'accepted') close(); else hint(); };
  const hint = () => {
    if (window.gsBip) return draw('Игра появится рядом с другими приложениями и будет работать без интернета.', ask, 'Установить');
    if (app || tg) return draw('Отсюда установить нельзя. Скопируй ссылку, открой Chrome и вставь её в строку адреса.', copy, 'Скопировать ссылку');
    if (ios) return draw('Открой игру в Safari, нажми «Поделиться» и выбери «На экран Домой».');
    return draw('Нажми три точки в правом верхнем углу Chrome и выбери «Установить приложение» или «Добавить на главный экран».');
  };
  for (const t of ['pointerdown', 'pointermove', 'pointerup', 'touchstart', 'touchmove', 'keydown', 'click', 'wheel']) box.addEventListener(t, (e) => e.stopPropagation());
  addEventListener('beforeinstallprompt', () => setTimeout(() => { if (box.isConnected) hint(); }, 0)); addEventListener('appinstalled', close);
  hint(); document.head.append(css); document.body.append(box);
})();
