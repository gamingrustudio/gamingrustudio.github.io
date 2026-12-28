/* Board 121.5 — desk.js: Desk — всё, что можно нажать в кабине пальцем: потолок, пульт автопилота, радио, рычаги.
   Ловит палец и двигает рычажки. Что от этого меняется, решают Jobs (рейс) и Aboard (свободный полёт) */
'use strict';

/* потолок: шесть столбцов, пять рядов. Ключ, подпись на щите и что тумблер делает — это показываем при нажатии */
const SWITCH = [
  ['batt', 'АКБ', 'Аккумулятор. С него начинается любой запуск'],
  ['gpu', 'АЭР.ПИТ', 'Питание от аэропорта, пока стоим у здания'],
  ['power', 'АВИОНИКА', 'Питание экранов и приборов'],
  ['gen1', 'ГЕН 1', 'Генератор левого двигателя'],
  ['gen2', 'ГЕН 2', 'Генератор правого двигателя'],
  ['apu', 'ВСУ', 'Маленький двигатель в хвосте: даёт ток и воздух для запуска'],
  ['pump', 'НАСОС 1', 'Топливо идёт в левый двигатель'],
  ['pump2', 'НАСОС 2', 'Топливо идёт в правый двигатель'],
  ['xfeed', 'КОЛЬЦЕВ', 'Один насос кормит оба двигателя'],
  ['hyd', 'ГИДРО 1', 'Гидравлика. Нужна, чтобы двигать шасси и закрылки'],
  ['hyd2', 'ГИДРО 2', 'Вторая гидравлика, запасная'],
  ['yd', 'ДЕМПФЕР', 'Гасит покачивание хвоста'],
  ['bleed', 'ОТБОР', 'Воздух для запуска двигателей'],
  ['st1', 'ЗАПУСК 1', 'Стартер левого двигателя'],
  ['st2', 'ЗАПУСК 2', 'Стартер правого двигателя'],
  ['ign', 'ЗАЖИГ', 'Искра, которая поджигает топливо'],
  ['pack', 'КОНДИЦ', 'Свежий воздух в салоне'],
  ['press', 'НАДДУВ', 'Держит в салоне давление, на высоте без него не дышать'],
  ['heat', 'СТЕКЛО', 'Обогрев стекла, убирает лёд'],
  ['pitot', 'ППД', 'Обогрев трубки, которая меряет скорость'],
  ['ice', 'КРЫЛО', 'Убирает лёд с крыльев'],
  ['ice2', 'ДВИГ', 'Убирает лёд с двигателей'],
  ['wiper', 'ДВОРНИК', 'Чистят стекло от дождя и снега'],
  ['irs', 'ИНС', 'Инерциальная система: самолёт узнаёт, где он'],
  ['lights', 'ФАРЫ', 'Посадочные фары освещают полосу'],
  ['nav', 'АНО', 'Огни на концах крыльев: красный и зелёный'],
  ['beacon', 'МАЯК', 'Красный мигающий маяк: двигатели запущены'],
  ['strobe', 'СТРОБ', 'Белые вспышки, включают на полосе'],
  ['belts', 'РЕМНИ', 'Табло «Пристегните ремни»'],
  ['call', 'САЛОН', 'Вызвать Лену']
];
const ROWS = ['ЭЛЕКТРИКА', 'ТОПЛИВО   ГИДРАВЛИКА', 'ЗАПУСК   ВОЗДУХ', 'ОБОГРЕВ', 'ОГНИ   ТАБЛО'];
/* пульт автопилота: четыре окна с ручками, под ними режимы */
const WINDOWS = [
  ['head', 'КУРС'],
  ['alt', 'ВЫСОТА'],
  ['spd', 'СКОРОСТЬ'],
  ['vs', 'ВЕРТИК']
];
const MODEKEY = [
  ['ap', 'АП', 'Автопилот ведёт самолёт'],
  ['at', 'А/ТЯГА', 'Автомат тяги держит скорость'],
  ['hdg', 'КУРС', 'Автопилот держит курс из окна'],
  ['lnav', 'НАВ', 'Автопилот летит по маршруту'],
  ['althold', 'ВЫС', 'Автопилот держит высоту из окна'],
  ['vsm', 'ВЕРТ', 'Автопилот держит вертикальную скорость'],
  ['app', 'ЗАХОД', 'Автопилот сам заходит по курсу и глиссаде'],
  ['fd', 'ДИР', 'Директор: розовый крест показывает, куда вести']
];
/* тумба между креслами */
const TUMBA = [
  ['cut1', 'КРАН 1', 'Топливный кран левого двигателя', -0.13, 0.0],
  ['cut2', 'КРАН 2', 'Топливный кран правого двигателя', 0, 0.0],
  ['abrk', 'АВТОТОРМ', 'Автотормоз: сам тормозит после касания', 0.13, 0.0],
  ['trimDn', 'ТРИМ −', 'Триммер опускает нос', -0.15, -0.095],
  ['trimUp', 'ТРИМ +', 'Триммер поднимает нос', -0.05, -0.095],
  ['xpdr', 'ОТВЕТ', 'Ответчик: диспетчер видит тебя на радаре', 0.05, -0.095],
  ['gpws', 'ССОС', 'Голосовые предупреждения об опасности', 0.15, -0.095]
];
/* что не включено само, когда самолёт уже готов к полёту */
const COLD = new Set(['gpu', 'apu', 'xfeed', 'st1', 'st2', 'ice', 'ice2', 'heat', 'wiper', 'call']);

/* много одинаковых рычажков или ламп рисуются за один раз */
class Bank {
  constructor(g, geo, mat, n, color) {
    this.m = new THREE.InstancedMesh(geo, mat, n);
    this.m.frustumCulled = false;
    this.o = new THREE.Object3D();
    this.c = new THREE.Color();
    this.v = [];
    this.col = color;
    g.add(this.m);
    if (color) for (let i = 0; i < n; i++) this.m.setColorAt(i, this.c.set(0x20262c));
  }
  put(i, x, y, z, rx) {
    if (this.v[i] === rx && this.v[i] !== undefined) return;
    this.v[i] = rx;
    this.o.position.set(x, y, z);
    this.o.rotation.set(rx, 0, 0);
    this.o.updateMatrix();
    this.m.setMatrixAt(i, this.o.matrix);
    this.m.instanceMatrix.needsUpdate = true;
  }
  paint(i, c) {
    if (this.v['c' + i] === c) return;
    this.v['c' + i] = c;
    this.m.setColorAt(i, this.c.set(c));
    this.m.instanceColor.needsUpdate = true;
  }
}

class Desk {
  constructor(pit) {
    this.pit = pit;
    pit.desk = this;
    this.hits = [];
    this.lamps = {};
    this.caps = {};
    this.sw = {};
    this.ray = new THREE.Raycaster();
    this.v2 = new THREE.Vector2();
    this.eye = new THREE.Vector3(-0.5, 1.3, -0.14);
    this.hold = { head: 0, alt: 900, spd: 380, on: false };
    this.overhead();
    this.pilot();
    this.radio();
    this.levers();
    this.reset();
  }

  /* потолочный щит повёрнут лицом к левому креслу: сверху пожарные ручки, ниже тумблеры */
  overhead() {
    const U = (this.up = this.pit.pivot(-0.382, 1.705, -0.47)),
      p = this.pit;
    U.lookAt(this.eye);
    U.scale.setScalar(0.74);
    this.face(U, 'up', 0.9, 0.76, 1080, 912);
    this.xy = SWITCH.map((q, i) => [-0.375 + (i % 6) * 0.15, 0.176 - Math.floor(i / 6) * 0.124]);
    const n = SWITCH.length;
    this.lev = new Bank(U, Paint.soft(0.022, 0.024, 0.05), p.m(0xe6e9ec), n);
    this.lam = new Bank(U, new THREE.BoxGeometry(0.05, 0.011, 0.006), new THREE.MeshBasicMaterial(), n, true);
    SWITCH.forEach(([k], i) => {
      const [x, y] = this.xy[i];
      this.sw[k] = 0.6;
      this.lev.put(i, x, y, 0.03, 0.6);
      this.lam.put(i, x, y + 0.043, 0.004, 0);
      this.hit(k, U, x, y - 0.006, 0.148, 0.122);
    });
    for (const [k, x, c] of [
      ['fireL', -0.27, 0xc4242f],
      ['ext', 0, 0xe0a21a],
      ['fireR', 0.27, 0xc4242f]
    ]) {
      const g = p.pivot(x, 0.312, 0.012, U);
      p.box(k === 'ext' ? 0.1 : 0.14, 0.06, 0.022, 0, 0, 0, c, g);
      if (k !== 'ext') p.box(0.1, 0.02, 0.05, 0, 0, 0.03, 0xf4f4ee, g);
      this.lampOf(k, g, 0.09, 0, 0.009);
      this.caps[k] = g;
      this.hit(k, U, x, 0.312, 0.24, 0.12);
    }
  }

  /* пульт автопилота: что держать и в каком режиме */
  pilot() {
    const R = (this.mcp = this.pit.pivot(-0.2, 1.09, -0.85));
    R.rotation.x = -0.32;
    this.face(R, 'mcp', 0.98, 0.16, 1372, 224);
    WINDOWS.forEach(([k], i) => {
      const x = -0.3675 + i * 0.245;
      this.hit(k + 'Dn', R, x - 0.088, 0.036, 0.07, 0.08);
      this.hit(k + 'Up', R, x + 0.088, 0.036, 0.07, 0.08);
    });
    MODEKEY.forEach(([k], i) => this.hit(k, R, -0.42875 + i * 0.1225, -0.042, 0.12, 0.076));
  }

  /* тумба: радио, топливные краны, автотормоз, триммер */
  radio() {
    const S = (this.side = this.pit.pivot(0, 0.575, 0.03));
    S.rotation.x = -Math.PI / 2 + 0.55;
    this.face(S, 'side', 0.41, 0.3, 820, 600);
    this.hit('freqDn', S, 0.04, 0.1, 0.09, 0.09);
    this.hit('freqUp', S, 0.145, 0.1, 0.1, 0.09);
    for (const [k, , , x, y] of TUMBA) this.hit(k, S, x, y, y ? 0.1 : 0.13, 0.092);
  }

  /* рычаги: места, где их можно схватить */
  levers() {
    const P = this.pit;
    this.grab('th', P.th, 0, 0.17, 0.12, 0.2);
    this.grab('flap', P.flap, 0.02, 0.12, 0.09, 0.2);
    this.grab('spoil', P.spoil, -0.02, 0.12, 0.09, 0.2);
    this.grab('gear', P.gear.parent, 0, 0.0, 0.14, 0.34);
    this.grab('park', P.park, 0, 0.02, 0.12, 0.12);
    this.lampOf('spoil', P.spoil, 0, 0.155, 0.008);
  }
  /* невидимый щиток, который всегда смотрит на глаза пилота */
  grab(k, to, x, y, w, h) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ visible: false }));
    m.position.set(x, y, 0.06);
    m.key = k;
    to.add(m);
    to.updateWorldMatrix(true, false);
    m.lookAt(this.eye);
    this.hits.push(m);
  }

  /* плоская картинка с подписями */
  face(g, k, w, h, pw, ph) {
    const cv = document.createElement('canvas');
    cv.width = pw;
    cv.height = ph;
    const t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t }));
    g.add(m);
    this.pit.box(w + 0.025, h + 0.025, 0.02, 0, 0, -0.012, 0x3d4650, g);
    this[k + 'C'] = { c: cv.getContext('2d'), t, w: pw, h: ph, k: pw / w, m };
  }
  hit(k, g, x, y, w, h) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ visible: false }));
    m.position.set(x, y, 0.04);
    m.key = k;
    g.add(m);
    this.hits.push(m);
  }
  lampOf(k, g, x, y, r) {
    this.lamps[k] = this.pit.box(
      r * 2.2,
      r * 1.1,
      0.008,
      x,
      y,
      0.006,
      new THREE.MeshBasicMaterial({ color: 0x20262c }),
      g
    );
  }
  /* all: true — самолёт готов к полёту, false — всё выключено */
  reset(all) {
    this.on = {};
    for (const [k] of SWITCH) this.on[k] = !!all && !COLD.has(k);
    Object.assign(this.on, { gen: true, dome: true, park: false, ap: !all, spoil: !!all, fireL: false, fireR: false, ext: false });
    Object.assign(this.on, { cut1: !!all, cut2: !!all, fd: true, xpdr: !!all, gpws: true });
    this.freq = all ? 121.5 : 118;
    this.brk = 2;
    this.trim = 0;
    this.want = {};
    this.burn = '';
    Object.assign(this.hold, { on: false, at: false, lat: 'hdg', ver: 'alt', vs: 0 });
    this.draw();
  }
  get tuned() {
    return Math.abs(this.freq - 121.5) < 0.05;
  }
  /* что под пальцем: x, y в точках экрана. Вместе с ключом помним точку на картинке планшета */
  pick(x, y, cam) {
    this.v2.set((x / Stage.w) * 2 - 1, 1 - (y / Stage.h) * 2);
    this.ray.setFromCamera(this.v2, cam);
    /* щитки рычагов заходят друг на друга: берём тот, чья середина ближе к пальцу */
    const near = (q) => {
      const c = q.object.getWorldPosition(this.v3 || (this.v3 = new THREE.Vector3())).project(cam);
      return Math.hypot((c.x - this.v2.x) * 2, c.y - this.v2.y);
    };
    const L = this.ray.intersectObjects(this.hits, false),
      h = L.length > 1 ? L.map((q) => [near(q), q]).sort((a, b) => a[0] - b[0])[0][1] : L[0];
    this.uv = h ? h.uv : null;
    if (h) return h.object.key;
    /* промахнулся совсем чуть-чуть: берём ближайшую кнопку */
    let best = '',
      d0 = 24;
    const v = this.v3 || (this.v3 = new THREE.Vector3());
    for (const m of this.hits) {
      if (m.key === 'tab' || m.key === 'th') continue;
      m.getWorldPosition(v).project(cam);
      if (v.z > 1) continue;
      const d = Math.hypot(((v.x - this.v2.x) * Stage.w) / 2, ((v.y - this.v2.y) * Stage.h) / 2);
      if (d < d0) {
        d0 = d;
        best = m.key;
      }
    }
    return best;
  }
  press(k) {
    const H = this.hold,
      up = k.endsWith('Up'),
      n = k.slice(0, -2);
    if (n === 'freq') this.freq = clamp(Math.round((this.freq + (up ? 0.5 : -0.5)) * 10) / 10, 118, 136.5);
    else if (n === 'trim') this.trim = clamp(this.trim + (up ? 1 : -1), -8, 8);
    else if (n === 'head') H.head = (H.head + (up ? 10 : 350)) % 360;
    else if (n === 'alt') H.alt = clamp(H.alt + (up ? 100 : -100), 100, 3400);
    else if (n === 'spd') H.spd = clamp(H.spd + (up ? 20 : -20), 200, 900);
    else if (n === 'vs') H.vs = clamp(H.vs + (up ? 1 : -1), -15, 15);
    else if (k === 'abrk') this.brk = (this.brk + 1) % 4;
    else if (k === 'ext') this.on.ext = true;
    else if (['hdg', 'lnav', 'althold', 'vsm', 'app', 'at'].includes(k)) this.mode(k);
    else if (!['th', 'gear', 'flap', 'tab'].includes(k)) this.on[k] = !this.on[k];
    this.draw();
    return k;
  }
  /* режимы автопилота */
  mode(k) {
    const H = this.hold;
    if (k === 'at') H.at = !H.at;
    else if (k === 'hdg') H.lat = 'hdg';
    else if (k === 'lnav') H.lat = 'nav';
    else if (k === 'althold') H.ver = 'alt';
    else if (k === 'vsm') H.ver = 'vs';
    else if (k === 'app') {
      const on = H.lat === 'app';
      H.lat = on ? 'hdg' : 'app';
      H.ver = on ? 'alt' : 'app';
    }
  }
  /* горит ли лампочка режима */
  lit(k) {
    const H = this.hold;
    return k === 'ap'
      ? H.on
      : k === 'at'
        ? H.at
        : k === 'hdg'
          ? H.lat === 'hdg'
          : k === 'lnav'
            ? H.lat === 'nav'
            : k === 'althold'
              ? H.ver === 'alt'
              : k === 'vsm'
                ? H.ver === 'vs'
                : k === 'app'
                  ? H.lat === 'app'
                  : !!this.on[k];
  }

  /* подписи */
  draw() {
    this.drawUp();
    this.drawPilot();
    this.drawRadio();
  }
  plate(S) {
    const c = S.c;
    c.fillStyle = '#56616b';
    c.fillRect(0, 0, S.w, S.h);
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = '#fff';
    return c;
  }
  drawUp() {
    if (this.upDone) return;
    this.upDone = 1;
    const U = this.upC,
      c = this.plate(U),
      X = (x) => (x + 0.45) * U.k,
      Y = (y) => (0.38 - y) * U.k,
      F = "'PT Narrow', 'Arial Narrow', sans-serif";
    c.font = '700 26px ' + F;
    c.fillText('ПОЖАР ДВ 1', X(-0.27), Y(0.258));
    c.fillText('ТУШИТЬ', X(0), Y(0.258));
    c.fillText('ПОЖАР ДВ 2', X(0.27), Y(0.258));
    SWITCH.forEach(([, n], i) => {
      const [x, y] = this.xy[i];
      c.fillStyle = '#20262c';
      c.beginPath();
      c.roundRect(X(x) - 32, Y(y + 0.031), 64, 74, 8);
      c.fill();
      c.fillStyle = '#fff';
      c.font = '700 30px ' + F;
      c.fillText(n, X(x), Y(y - 0.05), 168);
    });
    ROWS.forEach((n, r) => {
      const y = Y(0.236 - r * 0.124);
      c.fillStyle = 'rgba(255,255,255,.2)';
      c.fillRect(10, y, U.w - 20, 2);
      c.fillStyle = '#a9d2e6';
      c.font = '700 17px ' + F;
      c.save();
      c.translate(16, y + 74);
      c.rotate(-Math.PI / 2);
      c.fillText(n, 0, 0, 132);
      c.restore();
    });
    /* винты и рамки, как на настоящем щите */
    for (const x of [14, U.w - 14])
      for (const y of [14, U.h - 14]) {
        c.fillStyle = '#2b333a';
        c.beginPath();
        c.arc(x, y, 7, 0, 7);
        c.fill();
      }
    U.t.needsUpdate = true;
  }
  drawPilot() {
    const S = this.mcpC,
      c = this.plate(S),
      H = this.hold,
      X = (x) => (x + 0.49) * S.k,
      N = "'PT Narrow', sans-serif";
    WINDOWS.forEach(([k, n], i) => {
      const x = X(-0.3675 + i * 0.245);
      for (const [s, t] of [
        [-1, '−'],
        [1, '+']
      ]) {
        c.fillStyle = '#20272d';
        c.beginPath();
        c.arc(x + s * 123, 64, 42, 0, 7);
        c.fill();
        c.strokeStyle = '#8b97a1';
        c.lineWidth = 4;
        c.stroke();
        c.fillStyle = '#fff';
        c.font = '700 58px ' + N;
        c.fillText(t, x + s * 123, 64);
      }
      c.fillStyle = '#0c1013';
      c.fillRect(x - 74, 34, 148, 64);
      c.fillStyle = H.on || (k === 'spd' && H.at) ? '#49e07c' : '#ffb000';
      c.font = "400 46px 'PT Mono', monospace";
      const v = k === 'head' ? String(Math.round(H.head)).padStart(3, '0') : k === 'vs' ? (H.vs > 0 ? '+' : '') + H.vs : H[k];
      c.fillText(v, x, 68);
      c.fillStyle = '#fff';
      c.font = '700 25px ' + N;
      c.fillText(n, x, 17);
    });
    MODEKEY.forEach(([k, n], i) => {
      const x = X(-0.42875 + i * 0.1225),
        on = this.lit(k);
      c.fillStyle = on ? '#16653a' : '#20272d';
      c.beginPath();
      c.roundRect(x - 76, 128, 152, 84, 10);
      c.fill();
      c.strokeStyle = on ? '#6bff9f' : '#8b97a1';
      c.lineWidth = 3;
      c.stroke();
      c.fillStyle = on ? '#d9ffe6' : '#fff';
      c.font = '700 40px ' + N;
      c.fillText(n, x, 172, 140);
    });
    S.t.needsUpdate = true;
  }
  drawRadio() {
    const S = this.sideC,
      c = this.plate(S),
      X = (x) => (x + 0.205) * S.k,
      Y = (y) => (0.15 - y) * S.k,
      N = "'PT Narrow', sans-serif",
      key = (x, y, w, h, on) => {
        c.fillStyle = on ? '#16653a' : '#20272d';
        c.beginPath();
        c.roundRect(X(x) - w / 2, Y(y) - h / 2, w, h, 12);
        c.fill();
        c.strokeStyle = on ? '#6bff9f' : '#8b97a1';
        c.lineWidth = 3;
        c.stroke();
        c.fillStyle = '#fff';
      };
    c.fillStyle = '#0c1013';
    c.fillRect(26, 52, 340, 110);
    c.fillStyle = this.tuned ? '#49e07c' : '#ffb000';
    c.font = "400 84px 'PT Mono', monospace";
    c.fillText(this.freq.toFixed(1), 196, 110);
    c.fillStyle = '#fff';
    c.font = '700 28px ' + N;
    c.fillText('РАДИО 1', 196, 28);
    c.font = '700 80px ' + N;
    key(0.04, 0.1, 150, 130);
    c.fillText('−', X(0.04), Y(0.1));
    key(0.145, 0.1, 150, 130);
    c.fillText('+', X(0.145), Y(0.1));
    for (const [k, n, , x, y] of TUMBA) {
      const w = y ? 184 : 244,
        on = k === 'abrk' ? this.brk > 0 : this.on[k];
      key(x, y, w, 150, on);
      c.font = '700 38px ' + N;
      c.fillText(n, X(x), Y(y) - 26, w - 16);
      c.font = "400 38px 'PT Mono', monospace";
      c.fillStyle = on ? '#b6ffd0' : '#ffb000';
      const v = k === 'abrk' ? ['ВЫКЛ', '1', '2', 'МАКС'][this.brk] : k.startsWith('trim') ? this.trim : k.startsWith('cut') ? (on ? 'ОТКР' : 'ЗАКР') : on ? 'ВКЛ' : 'ВЫКЛ';
      c.fillText(v, X(x), Y(y) + 32);
    }
    S.t.needsUpdate = true;
  }

  step(dt, time) {
    const q = Math.min(1, dt * 14),
      blink = time % 0.7 < 0.36,
      on = this.on;
    SWITCH.forEach(([k], i) => {
      const to = on[k] ? -0.6 : 0.6,
        d = to - this.sw[k],
        [x, y] = this.xy[i];
      this.sw[k] = Math.abs(d) < 0.01 ? to : this.sw[k] + d * q;
      this.lev.put(i, x, y, 0.03, this.sw[k]);
      this.lam.paint(i, this.want[k] ? (blink ? 0xffb000 : 0x4a3500) : on[k] ? 0x49e07c : 0x20262c);
    });
    for (const k in this.caps) {
      const g = this.caps[k],
        deep = k === 'ext' ? !on.ext : k.startsWith('fire') ? on[k] : !on[k],
        z = k.startsWith('fire') ? (deep ? 0.05 : 0.012) : deep ? 0.012 : 0.003;
      g.position.z += (z - g.position.z) * q;
    }
    for (const k in this.lamps) {
      let c = 0x20262c;
      if (k === this.burn) c = blink ? 0xff2a1a : 0x551510;
      else if (this.want[k]) c = blink ? 0xffb000 : 0x4a3500;
      else if (on[k] && !k.startsWith('fire')) c = 0x49e07c;
      this.lamps[k].material.color.set(c);
    }
  }
}
