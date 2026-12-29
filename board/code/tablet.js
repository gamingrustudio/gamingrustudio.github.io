/* Board 121.5 — tablet.js: Tablet — бортовой компьютер у левого окна. Зелёные строки, кнопки по краям экрана, цифры внизу.
   Здесь маршрут, данные захода, карты, салон и погода. Курс, высоту и скорость автопилота можно набрать цифрами */
'use strict';

class Tablet {
  constructor(app) {
    this.app = app;
    const P = app.pit,
      D = app.desk,
      g = (this.g = P.pivot(-1.25, 1.115, -0.46));
    g.lookAt(-0.52, 1.33, -0.14);
    P.box(0.45, 0.57, 0.02, 0, 0, -0.014, 0x2c343b, g);
    this.s = P.display('tab', 640, 820);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.538), new THREE.MeshBasicMaterial({ map: this.s.t }));
    m.key = 'tab';
    g.add(m);
    D.hits.push(m);
    this.mesh = m;
    this.page = 'home';
    this.hot = '';
    this.pad = '';
    this.zones = [];
  }
  show(page) {
    this.page = page;
    this.key = '';
  }
  /* строки страницы: [слева, что делает, справа, что делает] */
  lines() {
    const A = this.app,
      p = A.p,
      L = A.leg,
      full = A.aboard.full,
      km = (d) => (d / 1000).toFixed(1) + ' КМ';
    if (!p.free) return ['МЕНЮ', [['<КАМЕРА', 'cam']]];
    if (this.page === 'route') {
      if (!L.on) return ['МАРШРУТ', [['МАРШРУТА НЕТ'], ['НАЧНИ РЕЙС НА ПОЛОСЕ']]];
      const W = L.L.slice(Math.max(0, Math.min(L.i, L.L.length - 5)), Math.max(5, L.i + 5)),
        rows = W.map((w) => [
          (w === L.L[L.i] ? '►' : ' ') + w[3],
          '',
          w[2] + ' М  ' + km(Math.hypot(L.lx(w[0]) - p.x, w[1] - p.z)),
          '',
          w === L.L[L.i] ? '#ff7be0' : L.L.indexOf(w) < L.i ? '#5d7568' : ''
        ]);
      rows.push(['►' + L.R.code + ' ' + L.R.n.toUpperCase(), '', km(Math.hypot(L.lx(L.R.X) - p.x, L.R.z - p.z)), '', L.i >= L.L.length ? '#ff7be0' : '#fff']);
      return ['МАРШРУТ ' + L.D.code + '-' + L.R.code, rows];
    }
    if (this.page === 'land') {
      const R = L.on ? L.R : PORTS[Region.cur];
      return [
        'ЗАХОД ' + R.code,
        [
          ['ПОЛОСА', '', R.head ? '18' : '36'],
          ['КУРС ПОСАДКИ', '', String(R.head).padStart(3, '0') + '°'],
          ['ДЛИНА', '', R.len + ' М'],
          ['ВЫШКА', '', R.freq.toFixed(1)],
          ['СКОРОСТЬ ЗАХОДА', '', Math.round(p.low * 1.36 * KMH) + ' КМ/Ч'],
          ['ГЛИССАДА 3°', '', 'РЕШЕНИЕ 60 М']
        ]
      ];
    }
    if (this.page === 'crew')
      return [
        full ? 'САЛОН  СПОКОЙНО ' + Math.round(A.calm.v) + '%' : 'САЛОН ПУСТ',
        [
          ['<ПРИВЕТСТВИЕ', 'crew:hello', 'РЕМНИ>', 'crew:belts'],
          ['<БОЛТАНКА', 'crew:shake', 'ВИД В ОКНО>', 'crew:view'],
          ['<ЕДА', 'crew:food', 'ПОСАДКА>', 'crew:land'],
          ['<ДЕРЖИТЕСЬ', 'crew:brace'],
          [full ? '<ВЫСАДИТЬ' : '<ПУСТИТЬ ЛЮДЕЙ', 'crew:people']
        ]
      ];
    const far = A.auto2.on || A.desk.hold.on;
    return [
      'МЕНЮ',
      [
        ['<МАРШРУТ', 'pg:route', 'КАРТЫ>', 'map'],
        ['<ЗАХОД', 'pg:land', 'СНАРУЖИ>', 'cam'],
        ['<САЛОН', 'pg:crew', 'ВСТАТЬ>', 'walk'],
        ['<ПОГОДА', 'sky', far ? (A.fast ? 'ВРЕМЯ ×1>' : 'ВРЕМЯ ×4>') : 'ЗАКАЗЫ>', far ? 'fast' : 'orders'],
        ['МАСШТАБ КАРТЫ', '', [5, 10, 20][Glass.zoom === undefined ? 1 : Glass.zoom] + ' КМ>', 'zoom'],
        [REGIONS[Region.cur].n.toUpperCase(), '', new Date().toTimeString().slice(0, 5)]
      ]
    ];
  }
  step(dt) {
    if ((this.wait = (this.wait || 0) - dt) > 0) return;
    this.wait = 0.25;
    const A = this.app;
    if (this.hot && performance.now() > this.hotT) this.hot = '';
    if (A.view.ext && this.key) return;
    const q = this.lines(),
      key = this.hot + this.pad + (this.note || '') + JSON.stringify(q);
    if (key === this.key) return;
    this.key = key;
    this.draw(q);
  }
  draw([title, rows]) {
    const { c, w, h, t } = this.s,
      M = "'PT Mono', monospace",
      N = "'PT Narrow', sans-serif";
    this.zones = [];
    c.fillStyle = '#4a545d';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#04100a';
    c.fillRect(62, 18, 516, 398);
    c.textBaseline = 'middle';
    c.textAlign = 'center';
    c.fillStyle = '#fff';
    c.font = '400 28px ' + M;
    c.fillText(title, 320, 42, 500);
    const key = (k, n, x, y, W, H, f) => {
      const on = this.hot === k;
      c.fillStyle = on ? '#dfe7ec' : '#1d2429';
      c.beginPath();
      c.roundRect(x, y, W, H, 9);
      c.fill();
      c.strokeStyle = '#8b97a1';
      c.lineWidth = 2;
      c.stroke();
      c.fillStyle = on ? '#1d2429' : '#fff';
      c.textAlign = 'center';
      c.font = `700 ${f || 30}px ` + N;
      c.fillText(n, x + W / 2, y + H / 2 + 1, W - 8);
      if (k) this.zones.push([k, x, y, W, H]);
    };
    for (let i = 0; i < 6; i++) {
      const y = 82 + i * 50,
        r = rows[i] || [];
      key('', '—', 6, y - 19, 48, 38, 26);
      key('', '—', 586, y - 19, 48, 38, 26);
      c.font = '400 27px ' + M;
      c.fillStyle = r[4] || '#4dff94';
      c.textAlign = 'left';
      if (r[0]) c.fillText(r[0], 72, y, r[2] ? 270 : 500);
      c.textAlign = 'right';
      if (r[2]) c.fillText(r[2], 568, y, 270);
      /* строка нажимается целиком, вместе с кнопкой у края */
      if (r[1]) this.zones.push([r[1], 0, y - 25, 320, 50]);
      if (r[3]) this.zones.push([r[3], 320, y - 25, 320, 50]);
    }
    c.fillStyle = '#123';
    c.fillRect(70, 372, 500, 2);
    c.textAlign = 'left';
    c.fillStyle = this.note ? '#ffb000' : '#fff';
    c.font = '400 28px ' + M;
    c.fillText('[' + (this.note || this.pad.padEnd(5, ' ')) + ']', 72, 394);
    [
      ['pg:home', 'МЕНЮ'],
      ['pg:route', 'МАРШР'],
      ['pg:land', 'ЗАХОД'],
      ['map', 'КАРТЫ'],
      ['pg:crew', 'САЛОН'],
      ['zoom', 'МАСШТ']
    ].forEach(([k, n], i) => key(k, n, 10 + i * 105, 430, 95, 72, 27));
    '123456789'.split('').concat(['СБР', '0', '±']).forEach((n, i) => key('n:' + n, n, 10 + (i % 3) * 105, 512 + Math.floor(i / 3) * 76, 95, 68, 34));
    [
      ['set:head', 'КУРС'],
      ['set:alt', 'ВЫСОТА'],
      ['set:spd', 'СКОРОСТЬ'],
      ['set:vs', 'ВЕРТИК']
    ].forEach(([k, n], i) => key(k, n, 332, 512 + i * 76, 298, 68, 32));
    t.needsUpdate = true;
  }
  tap(uv) {
    const x = uv.x * this.s.w,
      y = (1 - uv.y) * this.s.h,
      z = this.zones.find((q) => x > q[1] && x < q[1] + q[3] && y > q[2] && y < q[2] + q[4]);
    if (!z) return false;
    const A = this.app,
      [k, v] = [z[0].split(':')[0], z[0].slice(z[0].indexOf(':') + 1)];
    this.hot = z[0];
    this.hotT = performance.now() + 160;
    this.wait = 0;
    this.note = '';
    if (k === 'pg') this.show(v);
    else if (k === 'zoom') Glass.zoom = ((Glass.zoom === undefined ? 1 : Glass.zoom) + 1) % 3;
    else if (k === 'n') {
      if (v === 'СБР') this.pad = '';
      else if (v === '±') this.pad = this.pad[0] === '-' ? this.pad.slice(1) : '-' + this.pad;
      else this.pad = (this.pad + v).slice(0, 5);
    } else if (k === 'set') this.set(v);
    else if (k === 'crew') A.aboard.act(v);
    else A.act(z[0]);
    return true;
  }
  /* набранное число уходит в окно автопилота */
  set(k) {
    const H = this.app.desk.hold,
      n = Number(this.pad),
      R = { head: [0, 360], alt: [100, 3400], spd: [200, 900], vs: [-15, 15] }[k];
    if (this.pad === '' || isNaN(n) || n < R[0] || n > R[1]) {
      this.note = 'ОТ ' + R[0] + ' ДО ' + R[1];
      return;
    }
    H[k] = k === 'head' ? n % 360 : n;
    this.pad = '';
    this.app.desk.draw();
  }
}
