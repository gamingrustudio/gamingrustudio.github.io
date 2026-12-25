/* English version of ui.js. Built by a script: edit the Russian file instead. */
const $ = (id) => document.getElementById(id);
const ico = (name) => `<svg aria-hidden="true"><use href="#i-${name}"/></svg>`;
const dot = (color) => `<i class="dot" style="background:${color}"></i>`;
const NEUTRAL = '#8f918b';
function plural(n, one, few, many) { return `${n} ${n === 1 ? one : many}`; }
const much = (n) => (n < 10000 ? n : n < 1e6 ? (n / 1000).toFixed(n < 1e5 ? 1 : 0) + "k" : (n / 1e6).toFixed(1) + "m");
const provs = (n) => plural(n, "province", "provinces", "provinces");
const units = (n) => plural(n, "unit", "units", "units");
const turns = (n) => plural(n, "turn", "turns", "turns");
const years = (n) => plural(n, "year", ",", "years");
const AGAINST = { "Artillery": "artillery", "Tanks": "tanks", "Chariots": "chariots", "Spearmen": "spearmen", "Pikemen": "pikemen", "Infantry": "infantry", "Archers": "archers", "Slingers": "slingers", "Musketeers": "musketeers", "Riflemen": "riflemen", "Raiders": "raiders", "Cavalry": "cavalry" };
const pips = (n, max) => `<span class="pips" role="img" aria-label="${n} of ${max}">${'●'.repeat(n)}${'○'.repeat(max - n)}</span>`;
const costs = (cost, have) => `<span class="cost">${cost.map((v, i) => (v ? `<span class="${have && have[i] < v ? 'no' : ''}">${ico(RULES.RES[i])} ${v}</span>` : '')).join('')}</span>`;
const row = (title, note, cost, button) => `<div class="row"><div><b>${title}</b>${note ? `<span class="small">${note}</span>` : ''}${cost || ''}</div>${button}</div>`;
const safeText = (t) => String(t || '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const btn = (attr, text, off, cls) => `<button ${attr} class="${cls || ''}" ${off ? 'disabled' : ''}>${text}</button>`;
const seg = (attr, names, now) => `<div class="seg" role="group">${names.map((t, i) => `<button data-${attr}="${i}" aria-pressed="${i === now}">${t}</button>`).join('')}</div>`;
const tile = (name, color) => `<i class="tile" style="--c:${color}" aria-hidden="true">${ico(name)}</i>`;
const sw = (attr, on, name) => `<button class="sw" role="switch" data-${attr}="${on ? 0 : 1}" aria-checked="${!!on}" aria-label="${name}"><i></i></button>`;
const tabs = (attr, names, now) => seg(attr, names, now).replace('class="seg"', 'class="seg tabs"');
class Toast {
  constructor(el) { this.el = el; }
  show(text, ms) {
    if (this.el.lastChild && this.el.lastChild.dataset.t === text) return;
    const p = document.createElement('p'); p.textContent = text; p.innerHTML = art(p.innerHTML); p.dataset.t = text; this.el.append(p);
    while (this.el.children.length > 2) this.el.firstChild.remove();
    setTimeout(() => p.remove(), ms || 3200);
  }
  clear() { this.el.textContent = ''; }
}
class Dialog {
  constructor(el, veil) {
    this.el = el; this.veil = veil; this.onPick = null;
    el.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b || b.disabled || (this.must && performance.now() - this.at < 400)) return;
      if ('close' in b.dataset) this.close(); else if ('why' in b.dataset) this.onWhy(); else if ('back' in b.dataset && this.back) this.back(); else if (this.onPick) this.onPick(b.dataset);
    });
    veil.addEventListener('click', () => this.cancel());
  }
  get isOpen() { return !this.el.hidden; }
  open(title, html, onPick, must, back) {
    const same = this.isOpen && this.title === title, y = this.el.scrollTop;
    if (!same) this.at = performance.now();
    this.title = title; this.must = !!must; this.onPick = onPick; this.back = back;
    this.el.innerHTML = art(`<div class="top">${back ? "<button class=\"back\" data-back>‹ Back</button>" : ''}<h2>${title}</h2>${must ? '' : `<button class="x" data-close aria-label="Close">${ico('x')}</button>`}</div>${html}`);
    const t = this.el.querySelector('.tabs'); if (t) this.el.querySelector('.top h2').after(t);
    this.el.hidden = this.veil.hidden = false; this.el.parentNode.classList.add('modal'); this.lock(true); this.el.tabIndex = -1; this.el.focus();
    this.el.scrollTop = same ? y : 0; if (this.onShow) this.onShow(title);
  }
  lock(on) { for (const n of this.el.parentNode.children) if (n !== this.el && n !== this.veil && n.id !== 'toast' && n.id !== 'talk' && n.id !== 'shade') n.inert = on; }
  close() { this.lock(false); this.el.hidden = this.veil.hidden = true; this.el.parentNode.classList.remove('modal'); this.onPick = null; }
  cancel() { if (this.isOpen && !this.must) this.close(); }
  ask(title, text, yes, onYes) {
    this.open(title, `<p>${text}</p><div class="go">${btn('data-yes', yes, false, 'act')}${btn('data-close', "Cancel")}</div>`, (d) => { if ('yes' in d) { this.close(); onYes(); } });
  }
}
