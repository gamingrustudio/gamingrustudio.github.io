/* Board 121.5 — tablet.js: Tablet — планшет пилота у левого окна. Заменяет все кнопки, которые раньше лежали
   поверх экрана: карта, погода, место, заказы, салон, вид снаружи, встать */
'use strict';

const PADS = [
  ['map', 'Карта', '#0a84ff'],
  ['orders', 'Заказы', '#5e5ce6'],
  ['crew', 'Салон', '#30b0c7'],
  ['sky', 'Погода', '#3a8fd9'],
  ['cam', 'Снаружи', '#636366'],
  ['walk', 'Встать', '#ff9f0a'],
  ['fast', 'Быстрее', '#30a050']
];

class Tablet {
  constructor(app) {
    this.app = app;
    const P = app.pit,
      D = app.desk,
      g = (this.g = P.pivot(-1.27, 1.1, -0.43));
    g.lookAt(-0.52, 1.28, -0.14);
    P.box(0.44, 0.33, 0.014, 0, 0, -0.01, 0x14181c, g);
    this.s = P.display('tab', 640, 480);
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(0.4, 0.3),
      new THREE.MeshBasicMaterial({ map: this.s.t })
    );
    m.key = 'tab';
    g.add(m);
    D.hits.push(m);
    this.mesh = m;
    this.page = 'home';
    this.hot = '';
    this.zones = [];
  }
  show(page) {
    this.page = page;
    this.key = '';
  }
  /* какие кнопки сейчас есть: в рейсе 215 планшет показывает только вид снаружи */
  list() {
    const p = this.app.p;
    if (!p.free) return PADS.filter(([k]) => k === 'cam');
    /* шесть крупных кнопок. На автопилоте вместо заказов — «Быстрее» */
    const far = this.app.auto2.on;
    return PADS.filter(([k]) => k !== (far ? 'orders' : 'fast'));
  }
  /* рисуем, только когда что-то изменилось */
  step(dt) {
    if ((this.wait = (this.wait || 0) - dt) > 0) return;
    this.wait = 0.2;
    const A = this.app,
      p = A.p,
      full = A.aboard.full,
      key = [
        this.page,
        this.hot,
        p.free,
        A.auto2.on,
        A.fast,
        full,
        A.desk.on.belts,
        full ? Math.round(A.calm.v / 5) : 0
      ].join();
    if (this.hot) this.hot = '';
    if (key === this.key) return;
    this.key = key;
    this.draw(full);
  }
  draw(full) {
    const { c, w, h, t } = this.s,
      A = this.app;
    this.zones = [];
    c.fillStyle = '#10161c';
    c.fillRect(0, 0, w, h);
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    const pad = (k, n, x, y, W, H, col) => {
      c.fillStyle = this.hot === k ? '#ffffff' : col;
      c.beginPath();
      c.roundRect(x, y, W, H, 22);
      c.fill();
      c.fillStyle = this.hot === k ? '#10161c' : '#ffffff';
      c.font = `700 ${W > 180 ? 44 : 34}px 'PT Narrow', sans-serif`;
      const a = n.split(' ');
      if (a.length > 1 && W < 180) {
        c.fillText(a[0], x + W / 2, y + H / 2 - 18);
        c.fillText(a.slice(1).join(' '), x + W / 2, y + H / 2 + 20);
      } else c.fillText(n, x + W / 2, y + H / 2);
      this.zones.push([k, x, y, W, H]);
    };
    const title = (a, b) => {
      c.textAlign = 'left';
      c.fillStyle = '#ffffff';
      c.font = "700 32px 'PT Narrow', sans-serif";
      c.fillText(a, 26, 34);
      c.textAlign = 'right';
      c.fillStyle = '#8fa1b0';
      c.font = "400 28px 'PT Mono', monospace";
      c.fillText(b, w - 26, 34);
      c.textAlign = 'center';
    };
    if (this.page === 'crew') {
      title(full ? 'Салон полный' : 'На борту только ты', full ? Math.round(A.calm.v) + '%' : '');
      Object.keys(SPEECH).forEach((k, i) =>
        pad(
          'crew:' + k,
          SPEECH[k][0],
          20 + (i % 4) * 152,
          66 + Math.floor(i / 4) * 128,
          144,
          116,
          k === 'brace' ? '#c01020' : k === 'belts' && A.desk.on.belts ? '#24803f' : '#2b3640'
        )
      );
      pad('crew:people', full ? 'Высадить пассажиров' : 'Пустить пассажиров', 20, 330, 400, 124, '#0a6cd6');
      pad('home', 'Назад', 436, 330, 184, 124, '#48525c');
    } else {
      const d = new Date();
      title(REGIONS[Region.cur].a, d.toTimeString().slice(0, 5));
      this.list().forEach(([k, n, col], i) =>
        pad(k, n, 20 + (i % 3) * 204, 72 + Math.floor(i / 3) * 200, 192, 186, k === 'fast' && A.fast ? '#d07800' : col)
      );
    }
    t.needsUpdate = true;
  }
  /* палец на планшете: uv — точка на картинке */
  tap(uv) {
    const x = uv.x * this.s.w,
      y = (1 - uv.y) * this.s.h,
      z = this.zones.find((q) => x > q[1] && x < q[1] + q[3] && y > q[2] && y < q[2] + q[4]);
    if (!z) return false;
    const A = this.app,
      k = z[0];
    this.hot = k;
    this.wait = 0;
    if (k === 'home') this.show('home');
    else if (k === 'crew') this.show('crew');
    else if (k.startsWith('crew:')) A.aboard.act(k.slice(5));
    else A.act(k);
    return true;
  }
}
