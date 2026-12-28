/* Board 121.5 — story.js: Story — вступление. Герой — ночной уборщик самолётов. Капитан учил его держать ручку.
   Он уснул в салоне и улетел вместе с рейсом. Камера — глаза героя, тело и руки рисует Hero */
'use strict';

/* кто и когда говорит. Молния бьёт на 32-й секунде */
const LINES = [
  [2.2, 'Капитан', 'Опять ты? Каждую ночь кабина блестит', 2.8],
  [5, 'Капитан', 'Садись, покажу. Заслужил', 2.2],
  [9, 'Капитан', '@nose', 2.6],
  [10.45, 'Капитан', 'А ну-ка, сам попробуй', 2],
  [11.95, 'Капитан', 'Мягче. Как стакан с водой', 2.2],
  [13.15, 'Капитан', 'Вот! Руки запомнят', 1.6],
  [16.4, 'Ты', 'Последний ряд, и домой', 2.4],
  [20.6, 'Ты', 'Присяду к окну на минутку…', 2.2],
  [26.1, 'Ты', 'А?.. Мы что, летим?!', 2.2],
  [27, 'Лена', 'Вы сидели у окна. Я думала, пассажир уснул', 3.2],
  [28.35, 'Лена', 'Я вас пристегнула, а ведро убрала в туалет', 3.2],
  [29.7, 'Лена', 'Сидите, скоро Чорух', 2],
  [32.6, '', 'Молния!', 2, 1],
  [35.6, 'Лена', 'Пилоты без сознания!', 2],
  [37.8, 'Лена', 'Кто-нибудь умеет летать?!', 2.6],
  [41, 'Лена', 'Уборщик! Капитан говорил, что учил тебя!', 3],
  [44.4, 'Ты', 'Я знаю, где ручка', 2.4],
  [52.8, 'Ты', 'Оба без сознания…', 1.8],
  [54.9, 'Ты', 'Держись, капитан…', 2.2],
  [59.3, 'Ты', 'И ты, второй…', 1.8],
  [65.8, 'Ты', 'Мягко. Как стакан с водой', 2.6],
  [70, '121.5', 'Борт 215, выровнялся! Кто за штурвалом?', 2.6],
  [72.8, 'Ты', 'Уборщик', 1.4],
  [74.4, '121.5', '…Понял. Я Марк. Внизу Чорух, полоса в долине', 2.8]
];
const TITLES = [
  [0, 1.5, 'Три месяца назад'],
  [14.4, 16.4, 'Вчера, поздно вечером'],
  [24.3, 25.8, 'Сегодня утром']
];
/* где сценарий идёт медленнее: разговор с Леной и перенос пилотов */
const SLOW = [
  [9, 13.9, 0.5],
  [20.4, 22.8, 0.8],
  [26, 29.8, 0.4],
  [54.4, 62.2, 0.6]
];
/* как пилота вынимают из кресла: доля пути, место бёдер, поворот, наклон спины, бёдра и голени. Спина уходит в проход, ноги проходят над сиденьем, потом в проход между креслами */
const LIFT = [
  [0, 0.5, 0.58, 0.1, 0, -0.15, -1.4, -0.1],
  [0.15, 0.46, 0.68, 0.08, 0.5, -0.2, -1.45, -0.7],
  [0.32, 0.22, 0.74, 0.14, 1.2, -0.5, -1.52, -1.45],
  [0.45, 0.03, 0.74, 0.4, 0.8, -0.75, -1.52, -1.5],
  [0.6, 0, 0.7, 0.72, 0.28, -0.95, -1.52, -1.5],
  [0.76, 0, 0.56, 1.12, 0.06, -1.15, -1.53, -1.52],
  [0.88, 0.3, 0.28, 1.36, 0, -1.4, -1.55, -1.55],
  [1, 0.86, 0.14, 1.5, 0, -1.56, -1.57, -1.57]
];

/* плавный путь через точки [время, числа…]: без рывков и без перелёта */
const track = (K, t) => {
  const n = K.length;
  if (t <= K[0][0]) return K[0].slice(1);
  if (t >= K[n - 1][0]) return K[n - 1].slice(1);
  let i = 0;
  while (t >= K[i + 1][0]) i++;
  const a = K[i],
    b = K[i + 1],
    h = b[0] - a[0],
    u = (t - a[0]) / h,
    sl = (j, q) => (j < 0 || j >= n - 1 ? 0 : (K[j + 1][q] - K[j][q]) / (K[j + 1][0] - K[j][0])),
    tan = (j, q) => {
      const l = sl(j - 1, q),
        r = sl(j, q);
      return l * r <= 0 ? 0 : (2 * l * r) / (l + r);
    },
    u2 = u * u,
    u3 = u2 * u,
    R = [];
  for (let q = 1; q < a.length; q++)
    R.push(
      (2 * u3 - 3 * u2 + 1) * a[q] +
        (u3 - 2 * u2 + u) * h * tan(i, q) +
        (3 * u2 - 2 * u3) * b[q] +
        (u3 - u2) * h * tan(i + 1, q)
    );
  return R;
};

class Story {
  constructor(app) {
    this.app = app;
    this.cab = new Cabin();
    this.len = 77.6;
    this.v = new THREE.Vector3();
    this.v2 = new THREE.Vector3();
    this.p = {
      x: 0,
      y: 0,
      z: 0,
      v: 0,
      pitch: 0,
      bank: 0,
      head: 0,
      shake: 0,
      vs: 0,
      th: 0,
      flap: 0,
      gear: 1,
      gearOn: true,
      slope: 3,
      t: 99
    };
  }
  start() {
    const c = this.cab;
    this.t = this.al = this.n = this.c = 0;
    this.done = {};
    this.place = '';
    for (const b of c.bags) {
      b.visible = false;
      b.p0 = b.p0 || b.position.clone();
      b.position.copy(b.p0);
      b.rotation.set(0, 0, 0);
    }
    c.door.rotation.y = 0;
    this.app.view.shade = 1;
    this.app.hero.fresh();
  }
  E(a, b) {
    const v = clamp((this.t - a) / (b - a), 0, 1);
    return v * v * (3 - 2 * v);
  }
  /* смена места: стоянка ночью или гроза в небе */
  at(k) {
    if (this.place === k) return;
    this.place = k;
    const p = this.p,
      c = this.cab,
      sky = k === 'sky';
    this.app.hero.fresh();
    this.app.world.look(sky ? { storm: true } : { night: true });
    Object.assign(
      p,
      sky
        ? { x: 0, y: 3000, z: 5200, v: 160, pitch: 1, bank: 0, head: 0, gear: 0, gearOn: false, th: 0.45 }
        : {
            x: 118,
            y: 0,
            z: -1300,
            v: 0,
            pitch: 0,
            bank: 0,
            head: 62,
            gear: 1,
            gearOn: true,
            th: 0,
            shake: 0,
            vs: 0
          }
    );
    c.folk.visible = c.crew.visible = sky;
    c.cap.visible = c.rag.visible = k === 'pit';
    c.lena.visible = false;
    c.belt.visible = sky;
    c.mop.visible = c.pail.visible = k === 'night';
  }
  /* пассажиры: f даёт сдвиг вбок, наклон вперёд, качку и поворот головы */
  sitters(c, f) {
    const o = c.o,
      k = c.kinds.map(() => 0),
      v = this.v,
      w = this.v2;
    c.fp.forEach((q, i) => {
      const [x, bow, roll, yaw] = f(q, i),
        m = c.kinds[q[3]],
        n = k[q[3]]++;
      o.scale.set(1, 1, 1);
      o.position.set(q[0] + x, q[1], q[2]);
      o.rotation.set(bow, Math.PI, roll);
      o.updateMatrix();
      m[0].setMatrixAt(n, o.matrix);
      v.fromArray(m.neck).applyMatrix4(o.matrix);
      o.rotation.set(bow, Math.PI + yaw, roll);
      o.position.set(0, 0, 0);
      o.updateMatrix();
      w.fromArray(m.neck).applyMatrix4(o.matrix);
      o.position.copy(v).sub(w);
      o.updateMatrix();
      m[1].setMatrixAt(n, o.matrix);
    });
    for (const m of c.kinds) m[0].instanceMatrix.needsUpdate = m[1].instanceMatrix.needsUpdate = true;
  }
  /* возвращает true, когда всё показано */
  step(dt) {
    const w = SLOW.find((q) => this.t > q[0] && this.t < q[1]),
      t = (this.t += dt * (w ? w[2] : 1)),
      A = this.app,
      E = (a, b) => this.E(a, b),
      V = A.view.pose,
      c = this.cab;
    this.c += dt;
    while (this.n < LINES.length && t > LINES[this.n][0]) {
      const l = LINES[this.n++];
      A.radio.say(
        l[2] === '@nose'
          ? A.cfg.pull
            ? 'Смотри: ручку на себя, и нос вверх'
            : 'Смотри: ручку вверх, и нос вверх'
          : l[2],
        l[3],
        l[4],
        l[1]
      );
    }
    A.radio.step(dt, { end: 1 });
    const T = TITLES.find((q) => t >= q[0] && t < q[1]);
    A.title(T ? (T[0] > 24 && A.cfg.trouble.night ? 'Следующей ночью' : T[2]) : '');
    A.view.flash = 0;
    A.ctl.sx = A.ctl.sy = 0;
    A.hero.into(c.scene);
    if (t < 14.9) this.lesson(t, E, V, c, A, dt);
    else if (t < 24.6) this.night(t, E, V, c, A, dt);
    else this.storm(t, E, V, c, A, dt);
    return t >= this.len;
  }
  /* руки в левом кресле: левая на ручке, правая на тяге */
  seated(H, pit) {
    H.grip(1, pit.sticks[0], -0.035, 0.115, 0.1, [0.25, 0.25, -1], [1, -0.1, 0.2], 0.85, 12);
    H.grip(0, pit.th, 0, 0.215, 0.11, [0, -0.25, -1], [0, -1, -0.1], 0.6, 12);
  }
  /* взяться за палку или ручку ведра: предмет ложится в ладонь */
  wrap(H, i, obj, x, y, z, d, p, fist, fast) {
    const v = this.v.set(x, y, z);
    obj.updateWorldMatrix(true, false);
    v.applyMatrix4(obj.matrixWorld);
    const L = Math.hypot(...d),
      Q = Math.hypot(...p);
    H.hold(
      i,
      v.x - (d[0] / L) * 0.09 - (p[0] / Q) * 0.035,
      v.y - (d[1] / L) * 0.09 - (p[1] / Q) * 0.035,
      v.z - (d[2] / L) * 0.09 - (p[2] / Q) * 0.035,
      d,
      p,
      fist,
      undefined,
      fast
    );
  }
  /* урок: ночь, самолёт на стоянке, капитан показывает ручку */
  lesson(t, E, V, c, A, dt) {
    this.at('pit');
    const C = c.cap,
      H = A.hero,
      pit = A.pit;
    A.view.shade = Math.max(1 - E(1.1, 1.8), E(13.9, 14.5));
    this.calm(c);
    A.sound.fly(-0.5, 0.03);
    const [x, y, z, a, b, by, sit, lean] = track(
      [
        [0, -0.02, 1.36, 0.0, -0.5, 0, 0, 0, 0.5],
        [2.2, -0.02, 1.36, 0.0, -0.5, 0, 0, 0, 0.5],
        [3.2, 0, 1.54, 0.3, -0.05, 2.95, 2.8, 0, 0.05],
        [5.3, 0, 1.54, 0.3, -0.05, 2.95, 2.8, 0, 0.05],
        [6.2, -0.02, 1.52, 0.2, -0.35, 0.3, 0.2, 0, 0.1],
        [6.9, -0.26, 1.48, 0.0, -0.45, 0.15, 0.1, 0.25, 0.15],
        [7.6, -0.5, 1.34, -0.1, -0.25, 0.03, 0, 0.9, 0.1],
        [8.1, -0.5, 1.3, -0.14, -0.165, 0, 0, 1, 0.1]
      ],
      t
    );
    V[0] = x;
    V[1] = y + Math.sin(t * 1.4) * 0.004;
    V[2] = z;
    const see = E(8.7, 9) * (1 - E(10.6, 10.9)) + 0.8 * E(12.9, 13.1) * (1 - E(13.6, 13.9)),
      own = E(10.8, 11.1) * (1 - E(12.8, 13));
    V[3] = a - 0.12 * see - 0.2 * own;
    V[4] = b - 0.8 * see + 0.32 * own;
    V[5] = 0;
    H.body(dt, x, y, z, by, sit, lean, t > 5.6 && t < 6.6);
    /* протирает панель, потом тряпка остаётся на козырьке */
    const off = E(2.1, 2.6),
      wx = 0.12 + Math.sin(t * 5.5) * 0.17;
    c.rag.position.set(
      mix(wx, 0.3, off),
      mix(0.9 + Math.cos(t * 11) * 0.02, 1.03, off),
      mix(-0.79, -0.95, off)
    );
    c.rag.rotation.set(mix(1.1, 0, off), 0, Math.sin(t * 5.5) * 0.2 * (1 - off));
    if (t < 2.35) {
      H.hold(
        0,
        c.rag.position.x + 0.02,
        c.rag.position.y + 0.05,
        c.rag.position.z + 0.17,
        [-0.05, -0.15, -1],
        [0, -0.75, -0.65],
        0.12,
        undefined,
        30
      );
      H.hold(1, -0.22, 0.6, -0.28, [0.1, -0.2, -1], [0, -1, 0], 0.15);
    } else if (t < 5.7) {
      H.free(0);
      H.free(1);
    } else if (t < 7.5) {
      H.hold(0, 0.08, 0.6, -0.15, [-0.2, -0.2, -1], [0, -1, 0], 0.25, undefined, 7);
      H.hold(1, -0.62, 1.0, -0.6, [-0.2, 0, -1], [0, -1, 0], 0.3, undefined, 7);
    } else {
      this.seated(H, pit);
      if (t < 11) H.hold(1, -0.63, 0.74, -0.24, [-0.05, -0.2, -1], [0, -1, 0], 0.25, undefined, 7);
      if (t < 13.6) H.hold(0, -0.36, 0.74, -0.24, [0.05, -0.2, -1], [0, -1, 0], 0.25, undefined, 7);
    }
    H.arms(dt);
    /* капитан: в дверях, проходит между креслами и садится справа */
    const [cx, cz, cy, cs] = track(
        [
          [0, 0.1, 2.35, 0, 0],
          [6.4, 0.1, 2.35, 0, 0],
          [7.3, 0, 1.0, 0, 0],
          [7.9, 0, 0.32, 0, 0],
          [8.4, 0.3, 0.02, -0.4, 0.4],
          [9, 0.5, 0.1, 0, 1]
        ],
        t
      ),
      go = t > 6.4 && t < 8.3;
    C.visible = true;
    C.position.set(cx, mix(0, 0.58 - C.hip, cs), cz);
    C.rotation.set(0, Math.PI + cy, 0);
    C.walk(go, t);
    if (cs > 0.01) C.sit(cs);
    C.b.Neck.rotation.set(cs * 0.05, 0.75 * E(8.7, 9) * (1 - E(9.2, 9.4)) + 0.8 * E(10.3, 10.5), 0);
    if (t < 6.4) {
      C.arms[0].rotation.x = -1.0 * E(4.6, 5.2) * (1 - E(5.8, 6.3));
      C.bend(0, 0.3 + 0.5 * E(4.6, 5.2));
    }
    if (t > 9) {
      C.updateWorldMatrix(true, true);
      const q = pit.sticks[1],
        v = this.v;
      q.updateWorldMatrix(true, false);
      v.set(0.035, 0.115, 0.1).applyMatrix4(q.matrixWorld);
      C.reach(0, v, this.v2.set(-0.25, 0.25, -1), new THREE.Vector3(-1, -0.1, 0.2));
      C.arms[1].rotation.x = -0.4;
      C.bend(1, 1.1);
    }
    /* сначала показывает капитан, потом пробует герой: дёрнул резко, потом повёл мягко */ A.ctl.sy =
      0.95 * E(9.3, 9.8) * (1 - E(10.05, 10.4)) +
      E(11.4, 11.52) * (1 - E(11.75, 11.9)) +
      0.6 * E(12.2, 12.7) * (1 - E(13, 13.5));
    A.ctl.sx =
      -0.7 * E(11.5, 11.6) * (1 - E(11.75, 11.9)) +
      0.3 * Math.sin((t - 12.1) * 5) * E(12.1, 12.3) * (1 - E(13, 13.4));
  }
  calm(c) {
    c.amb.intensity = 1.5;
    c.red.intensity = 0;
    c.exit.material.color.set(0x1f8a4d);
    for (const g of c.glow) g.material.color.set(0xfff6dc);
    c.bolt.visible = false;
    this.hang(c, 0, 0, 0);
  }
  hang(c, fall, sw, t) {
    c.seats.forEach((s, i) => {
      const f = s[0] === c.me[0] && s[1] === c.me[1] ? 0 : fall,
        l = f * (0.46 + (i % 3) * 0.05),
        a = sw + Math.sin(t * 6 + i) * 0.06,
        k = Math.min(1, l * 3) + 0.0001;
      c.put(
        c.cords,
        i,
        s[0] * 0.94 + (Math.sin(a) * l) / 2,
        1.95 - (Math.cos(a) * l) / 2,
        s[1] - 0.12,
        0.012 * k,
        Math.max(0.0001, l),
        0.012,
        a
      );
      c.put(
        c.masks,
        i,
        s[0] * 0.94 + Math.sin(a) * l,
        1.95 - Math.cos(a) * l,
        s[1] - 0.12,
        0.09 * k,
        0.08 * k,
        0.08 * k,
        a
      );
    });
    c.masks.instanceMatrix.needsUpdate = c.cords.instanceMatrix.needsUpdate = true;
  }
  /* пустой салон: моет, пока ведро стоит; потом берёт его за ручку, переносит и ставит. Садится к окну */
  night(t, E, V, c, A, dt) {
    this.at('night');
    this.calm(c);
    A.sound.fly(-0.5, 0.03);
    const H = A.hero,
      M = c.me,
      zb = M[1] - 0.46,
      za = (5.2 + zb) / 2,
      hop = (a, b) => E(a, a + 0.35) * (1 - E(b - 0.35, b)),
      take = Math.max(E(17.35, 17.7) * (1 - E(18.35, 18.65)), E(19.35, 19.6) * (1 - E(20.2, 20.5))),
      nod = E(23, 24),
      blink = Math.max(0, Math.sin((t - 22.9) * 3.4)) * E(22.9, 23.3);
    A.view.shade = Math.max(1 - E(16, 16.7), t > 22.9 ? Math.max(blink * 0.8, E(23.7, 24.3)) : 0);
    const go =
        (t > 17 && t < 17.35) ||
        (t > 17.6 && t < 18.45) ||
        (t > 18.7 && t < 19.3) ||
        (t > 19.6 && t < 20.3) ||
        (t > 21.2 && t < 21.8),
      down = Math.max(hop(17.1, 17.8), hop(18.3, 18.95), hop(19.1, 19.75), hop(20.15, 20.75)) * 0.2;
    const [x, y, z, a, b, by, sit] = track(
      [
        [15, 0.02, 1.56, 5.2, -0.6, Math.PI, Math.PI, 0],
        [16.9, 0.02, 1.56, 5.2, -0.6, Math.PI, Math.PI, 0],
        [17.35, 0.02, 1.56, 5.65, -0.95, Math.PI, Math.PI, 0],
        [17.65, 0.02, 1.56, 5.7, -0.9, Math.PI, Math.PI, 0],
        [18.35, 0.02, 1.58, za + 0.4, -0.7, Math.PI, Math.PI, 0],
        [18.65, 0.02, 1.56, za + 0.45, -0.95, Math.PI, Math.PI, 0],
        [19.05, 0.02, 1.56, za, -0.6, Math.PI, Math.PI, 0],
        [19.35, 0.02, 1.56, za + 0.45, -0.9, Math.PI, Math.PI, 0],
        [19.6, 0.02, 1.56, za + 0.5, -0.85, Math.PI, Math.PI, 0],
        [20.2, 0.02, 1.58, zb - 0.05, -0.7, Math.PI, Math.PI, 0],
        [20.5, 0.02, 1.58, zb, -0.9, Math.PI, Math.PI, 0],
        [20.75, 0.02, 1.58, zb, -0.6, Math.PI, Math.PI, 0],
        [21.2, -0.08, 1.58, zb, -0.4, 1.7, 1.75, 0],
        [21.8, M[0] + 0.1, 1.56, zb, -0.4, 1.2, 1.4, 0],
        [22.3, M[0], 1.5, M[1] - 0.3, -0.35, 0.35, 0.1, 0.45],
        [22.9, M[0], 1.4, M[1] - 0.06, -0.05, 0.5, 0, 1]
      ],
      t
    );
    V[0] = x;
    V[1] = y - down - nod * 0.12 + (go ? Math.abs(Math.sin(H.t * 9)) * 0.02 : 0);
    V[2] = z;
    V[3] = a - nod * 0.4;
    V[4] = b;
    V[5] = nod * 0.22;
    H.body(dt, x, y - down, z, by, sit, 0.12 * (1 - sit) + down, go);
    /* швабра: в двух руках, пока моет; в правой, пока несёт ведро; потом прислонена к креслу */
    const s = Math.sin(t * 5) * (1 - take),
      put = E(20.7, 21.1);
    c.mop.visible = c.pail.visible = true;
    c.mop.position.set(
      mix(mix(0.02 - s * 0.2, -0.26, take), 0.36, put),
      0.8 + 0.14 * take * (1 - put),
      mix(z + 0.66 - 0.2 * take, zb + 0.5, put)
    );
    if (t > 21.1) c.mop.position.set(0.36, 0.8, zb + 0.5);
    c.mop.rotation.set(mix(mix(-0.3, -0.05, take), 0, put), 0, mix(s * 0.26, -0.12, put));
    c.mop.updateMatrixWorld();
    /* ведро: стоит на полу или в левой руке, само не едет */
    const px = 0.3,
      z0 = t < 18 ? 6.2 : t < 19.9 ? za + 0.95 : zb + 0.5;
    c.pail.position.set(px, take * 0.27, mix(z0, z + 0.5, take));
    if (t > 20.7) c.pail.position.set(px, 0, zb + 0.5);
    c.pail.updateMatrixWorld();
    if (t < 20.9) {
      this.wrap(H, 0, c.mop, 0, 0.4, 0, [0.75, 0.3, 0.6], [0.5, -0.1, 0.8], 0.9, 24);
      if (take > 0.02 || (t > 17.15 && t < 17.4) || (t > 19.2 && t < 19.4))
        this.wrap(H, 1, c.pail, 0, 0.41, 0, [0, -1, 0.15], [-1, 0, 0], 0.95, 16);
      else this.wrap(H, 1, c.mop, 0, 0.12, 0, [-0.75, 0.1, 0.65], [-0.5, -0.1, 0.8], 0.9, 16);
    } else if (t < 22.3) {
      H.hold(0, x - 0.2, 1.36, M[1] - 0.6, [-0.8, -0.1, -0.5], [0, -1, 0], 0.25, undefined, 8);
      H.free(1);
    } else this.lap(H, M);
    H.arms(dt);
    if (t > 23.6) A.sound.fly(0.25 * E(23.6, 24.6), 0.2);
  }
  /* сидит, руки на коленях */
  lap(H, M) {
    for (const i of [0, 1])
      H.hold(
        i,
        M[0] + (i ? -0.13 : 0.13),
        0.75,
        M[1] - 0.3,
        [i ? 0.1 : -0.1, -0.12, -1],
        [0, -1, 0],
        0.2,
        undefined,
        7
      );
  }
  /* поза пилота на пути из кресла на пол */
  haul(g, k, i, t) {
    const s = g.side,
      [x, y, z, f, tilt, th, sh] = track(LIFT, k),
      limp = Math.sin(t * 2.2 + i) * 0.03;
    g.position.set(s * x, y, z);
    g.rotation.set(tilt, Math.PI - s * f, limp * (1 - k));
    g.legs.forEach((l, n) => {
      l.rotation.set(th - tilt, n ? 0.07 : -0.07, 0);
      g.knees[n].rotation.x = Math.max(0, sh - th);
    });
    g.arms.forEach((a, n) => {
      a.rotation.x = -0.3 - 0.25 * Math.sin(k * Math.PI);
      g.bend(n, 0.7 - 0.4 * k);
    });
    g.b.Neck.rotation.set(mix(0.5, -0.1, k), 0, s * 0.2 * (1 - k));
    g.updateMatrixWorld(true);
  }
  /* где стоит герой, пока держит пилота под мышки, и куда смотрит */
  behind(g, k) {
    const v = this.v,
      w = this.v2;
    g.arms[0].getWorldPosition(v);
    g.arms[1].getWorldPosition(w);
    v.add(w).multiplyScalar(0.5);
    const x = v.x * mix(0.08, 0.36, k),
      z = Math.max(0.6, v.z + 0.45),
      y = clamp(v.y + 0.6, 1.08, 1.5),
      dx = v.x - x,
      dz = v.z - z;
    return [x, y, z, clamp(Math.atan2(v.y - 0.12 - y, Math.hypot(dx, dz)), -1.02, 0), Math.atan2(-dx, -dz)];
  }
  /* небо, Лена, молния, пике, бегом в кабину */
  storm(t, E, V, c, A, dt) {
    this.at('sky');
    const p = this.p,
      B = 32,
      hit = t - B,
      H = A.hero,
      M = c.me,
      pulse = (a, l) => (t > a && t < a + l ? 1 - (t - a) / l : 0),
      once = (k, a, f) => {
        if (t > a && !this.done[k]) {
          this.done[k] = 1;
          f();
        }
      },
      S = A.sound;
    c.mop.visible = c.pail.visible = c.cap.visible = false;
    A.view.shade = 1 - E(24.9, 25.9);
    /* самолёт: ровно, удар, крен и пике, потом игрок тянет ручку */
    const dive = E(B + 0.6, B + 4) * (1 - E(65.8, 70.4));
    p.pitch = 1 - 17 * dive + (hit > 0 && hit < 2 ? Math.sin(hit * 9) * 3 * (1 - hit / 2) : 0);
    p.bank =
      (hit > 0 ? -34 * Math.exp(-hit * 0.45) * Math.sin(hit * 1.35 + 0.3) : 0) * (hit < 6 ? 1 : 0.4) +
      10 * dive * Math.sin(t * 0.7);
    p.vs = -82 * dive;
    p.y = Math.max(460, p.y + p.vs * dt);
    p.z -= p.v * dt;
    if (p.z < -2600 && t < 47) p.z = 9900;
    p.emer = hit > 0.4;
    p.shake = Math.max(
      hit < 0 ? 0.015 : 0,
      pulse(B, 1.6) * 1.5,
      pulse(B + 2.6, 0.8),
      0.32 * dive,
      pulse(48.6, 0.6),
      pulse(57.6, 0.5),
      pulse(61.8, 0.5)
    );
    S.fly(0.45 + dive * 0.4, 0.3 + dive);
    once('b1', B, () => {
      S.thunder();
      if (navigator.vibrate) navigator.vibrate([90, 50, 140]);
    });
    once('b2', 44.3, () => S.burst(300, 50, 2.2, 0.8));
    once('zz', 47.5, () => {
      p.z = 9900;
    });
    once('bk', 45, () => S.burst(2600, 900, 0.07, 0.5));
    once('d', 51, () => S.burst(1500, 200, 0.25, 0.7));
    once('f1', 57.6, () => S.burst(260, 60, 0.25, 0.5));
    once('f2', 61.8, () => S.burst(260, 60, 0.25, 0.5));
    if (hit > 1.4 && t < 68.4 && t > this.al) {
      this.al = t + (t > 51 ? 0.62 : 1.25);
      S.alarm();
    }
    /* свет: вспышка, темнота, красный аварийный */
    const flash = Math.max(pulse(B, 0.16), pulse(B + 0.26, 0.2), pulse(44.25, 0.14)),
      dark = hit > 0.45,
      on = !dark || (hit < 3 && Math.sin(t * 31) > 0.55);
    c.amb.intensity = flash ? 6 : on ? 2 : 0.85;
    c.red.intensity = dark ? 5 * (0.55 + 0.45 * Math.sin(t * 6.2)) : 0;
    for (const g of c.glow) g.material.color.set(on ? 0xfff6dc : 0x3a1512);
    c.exit.material.color.set(dark ? 0xff3b2e : 0x1f8a4d);
    c.bolt.visible = flash > 0.1;
    A.view.flash = flash;
    this.hang(c, clamp((hit - 1) / 0.5, 0, 1), Math.sin(t * 5) * (0.12 + p.shake * 0.25) - p.bank * 0.012, t);
    for (const b of c.bags) {
      const u = t - (b.go - 6 + B);
      if (u > 0) {
        b.visible = true;
        b.position.set(
          clamp(b.p0.x + b.v[0] * u, -1.2, 1.2),
          Math.max(0.14, b.p0.y + b.v[1] * u - 4.6 * u * u),
          Math.max(3.6, b.p0.z + b.v[2] * Math.min(u, 1.1))
        );
        if (b.position.y > 0.15) b.rotation.set(b.w * u, u * 2, b.w * u * 0.6);
      }
    }
    /* пассажиры вздрагивают; на вопрос Лены все качают головой, потом оборачиваются на героя */
    const no = E(39, 39.4) * (1 - E(40.6, 41)),
      look = E(41.6, 42.4) * (1 - E(45.6, 46.6));
    this.sitters(c, (q, i) => {
      const j = dark ? Math.sin(t * 9 + i * 2.1) * 0.03 * Math.min(1, p.shake * 2) : 0;
      return [
        j + p.bank * 0.0016,
        0.3 * E(B + 0.6, B + 2) * (1 - 0.6 * look),
        j * 2,
        Math.sin(t * 9 + i) * 0.45 * no + (q[2] < M[1] - 0.2 ? (q[0] < 0 ? -1 : 1) * 1.35 * look : 0)
      ];
    });
    /* Лена: будит героя, уходит вперёд, прибегает, потом бежит впереди к двери и отходит к стене */
    const L = c.lena,
      off = E(30.2, 31.9),
      run = E(B + 2.4, B + 4.6),
      back = E(46.2, 50.6),
      aside = E(50, 51),
      W = (t > 30.2 && t < 31.9) || (t > B + 2.4 && t < B + 4.6) || (t > 46.2 && t < 51),
      far = mix(10.3, 6.4, off);
    L.visible = true;
    L.position.set(0.04 - 0.98 * aside, 0, t < B ? far : mix(mix(6.4, 10.1, run), 4.1, back));
    const face =
      t < 30
        ? -0.75
        : t < 34
          ? Math.PI * E(30, 30.4) * (1 - E(33.6, 34.2)) - 0.75 * (1 - E(30, 30.4))
          : t < 46
            ? -0.7 * E(40.8, 41.3)
            : Math.PI * E(45.9, 46.4) - 1.9 * E(50.6, 51.2);
    L.rotation.set(0, face, p.bank * RAD * 0.8 + (dark ? Math.sin(t * 3) * 0.05 : 0));
    L.walk(W, t);
    if (!W) {
      L.bend(1, t > 41 && t < 46 ? 0.1 : t < 40 && t > 37.6 ? 0.5 : 0.9);
      L.arms[1].rotation.x =
        t < 29.6
          ? -0.9 - 0.3 * Math.sin(this.c * 3)
          : t > 37.6 && t < 40
            ? -2.4 + Math.sin(t * 8) * 0.25
            : t > 41 && t < 46
              ? -1.45
              : -0.2;
      L.arms[0].rotation.x = t < 29.6 ? -0.4 : dark ? -0.6 : -0.1;
    }
    c.door.rotation.y = -1.6 * E(50.4, 51.2);
    /* кого не видно, того не рисуем: так легче телефону */ c.crew.visible = t > 45;
    c.folk.visible = t < 52.6;
    L.visible = t < 53;
    if (t < 45.3) this.ride(t, E, V, c, H, dt, B, hit);
    else if (t < 53.9) this.dash(t, V, c, H, dt);
    else this.rescue(t, E, V, c, A, H, dt, dive);
    V[5] -= p.bank * RAD * 0.45 * (1 - E(63, 64.5));
    V[0] += p.bank * -0.0015;
  }
  /* сидит у окна: проснулся, слушает Лену, молния, вопрос */
  ride(t, E, V, c, H, dt, B, hit) {
    const M = c.me,
      wake = 1 - E(25, 26),
      lena =
        E(26.5, 26.9) * (1 - E(29.9, 30.6)) * (1 - 0.75 * E(28.4, 28.6) * (1 - E(29.1, 29.3))) +
        E(B + 4, B + 4.7),
      win = E(B, B + 0.25) * (1 - E(B + 0.9, B + 1.8)),
      belt = Math.max(E(28.4, 28.6) * (1 - E(29.1, 29.3)), E(44.5, 44.8) * (1 - E(45.05, 45.3)) * 1.15);
    V[0] = M[0];
    V[1] = 1.4 - wake * 0.12;
    V[2] = M[1] - 0.06;
    V[3] = -0.02 - wake * 0.3 - 0.95 * belt;
    V[4] = 0.95 * (1 - E(26.5, 26.9)) + 0.7 * win - (t < 34 ? 0.72 : 0.66) * lena;
    V[5] = wake * 0.15;
    c.belt.visible = t < 45;
    H.body(dt, V[0], 1.4, V[2], 0, 1, 0.05, false);
    if (hit > 0 && hit < 3.4)
      for (const i of [0, 1])
        H.hold(
          i,
          M[0] + (i ? -0.15 : 0.15),
          1.16,
          M[1] - 0.52,
          [0, 0.1, -1],
          [i ? 0.3 : -0.3, -0.7, -0.3],
          0.55,
          undefined,
          14
        );
    else if (t > 44.5)
      for (const i of [0, 1])
        H.hold(
          i,
          M[0] + (i ? -0.13 : 0.13),
          0.84,
          M[1] - 0.24,
          [i ? 0.8 : -0.8, -0.15, -0.4],
          [0, -0.7, 0.7],
          0.55,
          undefined,
          9
        );
    else this.lap(H, M);
    H.arms(dt);
  }
  /* встал, боком вышел в проход и побежал за Леной */
  dash(t, V, c, H, dt) {
    const M = c.me,
      go = t > 45.9 && t < 53.5;
    c.belt.visible = false;
    const [x, y, z, a, b, by, sit] = track(
      [
        [45.3, M[0], 1.4, M[1] - 0.06, -0.1, -0.4, 0, 1],
        [45.9, M[0] + 0.06, 1.56, M[1] - 0.36, -0.3, -0.9, -0.7, 0.2],
        [46.3, M[0] + 0.4, 1.6, M[1] - 0.46, -0.2, -1.15, -1.3, 0],
        [46.9, -0.02, 1.6, M[1] - 0.52, -0.08, -0.5, -0.6, 0],
        [47.4, 0.06, 1.6, M[1] - 1.2, -0.06, 0, 0, 0],
        [50.6, 0.12, 1.6, 4.9, -0.08, 0, 0, 0],
        [51.8, 0.14, 1.6, 3.4, -0.12, 0, 0, 0],
        [53, 0.03, 1.56, 1.5, -0.35, 0, 0, 0],
        [53.9, 0, 1.5, 0.68, -0.5, 0.3, 0.15, 0]
      ],
      t
    );
    V[0] = x;
    V[1] = y + (go ? Math.abs(Math.sin(H.t * 9)) * 0.045 : 0);
    V[2] = z;
    V[3] = a;
    V[4] = b;
    V[5] = go ? Math.sin(H.t * 9) * 0.012 : 0;
    H.body(dt, x, y, z, by, sit, 0.06, go);
    if (t < 47) {
      H.hold(1, x + 0.12, 1.36, M[1] - 0.62, [0.7, -0.05, -0.6], [0, -1, 0], 0.3, undefined, 9);
      H.hold(0, Math.min(-0.42, x + 0.45), 1.3, M[1] - 0.6, [0.6, -0.1, -0.7], [0, -1, 0], 0.3, undefined, 9);
    } else if (t > 51 && t < 52.4) {
      H.hold(0, 0.42, 1.2, 3.1, [0.1, 0.3, -1], [0.9, 0, -0.3], 0.1, undefined, 9);
      H.hold(1, -0.3, 1.15, 3.0, [-0.1, 0.3, -1], [-0.9, 0, -0.3], 0.1, undefined, 9);
    } else {
      const s = Math.sin(H.t * 9) * 0.2;
      H.hold(0, x + 0.24, y - 0.42 + s * 0.4, z - 0.34 - s, [-0.2, 0.45, -1], [-1, 0, 0], 0.8, undefined, 20);
      H.hold(1, x - 0.24, y - 0.42 - s * 0.4, z - 0.34 + s, [0.2, 0.45, -1], [1, 0, 0], 0.8, undefined, 20);
    }
    H.arms(dt);
    this.pilots(t, c);
  }
  pilots(t, c) {
    const k = [clamp((t - 55) / 2.8, 0, 1), clamp((t - 59.4) / 2.6, 0, 1)];
    c.pilots.forEach((g, i) => this.haul(g, k[i], i, t));
    return k;
  }
  /* вытаскивает пилотов по одному и садится за штурвал */
  rescue(t, E, V, c, A, H, dt, dive) {
    const k = this.pilots(t, c),
      w = E(58.1, 59.1),
      a = this.behind(c.pilots[0], k[0]),
      b = this.behind(c.pilots[1], k[1]);
    let q = a.map((v, i) => mix(v, b[i], w));
    q[1] += Math.sin(w * Math.PI) * 0.2;
    const s = E(53.9, 54.4),
      g = c.pilots[t < 58.6 ? 0 : 1],
      kk = t < 58.6 ? k[0] : k[1];
    q = [0, 1.5, 0.68, -0.5, 0.3].map((v, i) => mix(v, q[i], s));
    let sit = 0,
      by = q[4] * 0.8,
      lean = 0.3 * s * (1 - Math.sin(w * Math.PI) * 0.7),
      go = (t > 55.4 && t < 57.6) || (t > 58.2 && t < 59.1) || (t > 59.8 && t < 61.8);
    if (t > 62.2) {
      const [x, y, z, p, yw, bb, st, l] = track(
        [
          [62.2, ...q, q[4] * 0.8, 0, 0.3],
          [62.9, 0.04, 1.52, 1.35, -0.3, 0, 0, 0, 0.08],
          [63.6, 0, 1.52, 0.5, -0.3, 0.12, 0.1, 0, 0.08],
          [64.1, -0.04, 1.5, 0.18, -0.42, 0.25, 0.15, 0, 0.12],
          [64.7, -0.3, 1.44, -0.02, -0.45, 0.12, 0.06, 0.35, 0.15],
          [65.4, -0.5, 1.3, -0.14, -0.165, 0, 0, 1, 0.1]
        ],
        t
      );
      q = [x, y, z, p, yw];
      by = bb;
      sit = st;
      lean = l;
      go = t < 64.4;
    }
    for (let i = 0; i < 5; i++) V[i] = q[i];
    if (go) V[1] += Math.abs(Math.sin(H.t * 6)) * 0.02;
    V[3] += t > 62.2 ? 0 : 0;
    V[5] = t < 62 ? Math.sin(t * 5) * 0.02 * Math.min(1, kk * 4) * (1 - w) : 0;
    H.body(dt, q[0], q[1], q[2], by, sit, lean, go);
    const hold = (t > 54.4 && t < 58) || (t > 59.05 && t < 62.15);
    if (hold)
      for (const i of [0, 1]) {
        const v = this.v;
        g.arms[i].getWorldPosition(v);
        const d = this.v2.set(q[0] - v.x, q[1] - 0.4 - v.y, q[2] - v.z).normalize();
        H.hold(
          i,
          v.x + d.x * 0.13,
          v.y - 0.06 + d.y * 0.1,
          v.z + d.z * 0.13,
          [-d.x + (i ? 0.25 : -0.25), -0.35, -d.z],
          [i ? 0.7 : -0.7, 0.55, -0.3],
          0.5,
          undefined,
          16
        );
      }
    else if (t < 62.6) {
      H.free(0);
      H.free(1);
    } else if (t < 63.9) {
      H.hold(0, 0.24, 1.28, 0.44, [0.4, -0.1, -1], [0, -1, 0], 0.4, undefined, 7);
      H.hold(1, -0.24, 1.28, 0.44, [-0.4, -0.1, -1], [0, -1, 0], 0.4, undefined, 7);
    } else if (t < 65) {
      H.hold(0, 0.08, 0.6, -0.15, [-0.2, -0.2, -1], [0, -1, 0], 0.25, undefined, 8);
      H.hold(1, -0.62, 1.0, -0.6, [-0.2, 0, -1], [0, -1, 0], 0.3, undefined, 8);
    } else this.seated(H, A.pit);
    H.arms(dt);
    if (sit > 0.9) {
      A.ctl.sx = Math.sin(t * 3) * 0.3 * dive;
      A.ctl.sy = 0.95 * E(65.8, 66.8) * (1 - E(70.4, 71.9));
    }
  }
}
