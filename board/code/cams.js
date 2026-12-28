/* Board 121.5 — cams.js: Cams — кнопка камеры: из кабины, сзади, у крыла, спереди и с земли. Каждое нажатие — следующий вид */
'use strict';

const CAMS = ['Кабина', 'Сзади', 'Крыло', 'Спереди', 'С земли'];

class Cams {
  constructor(app) {
    this.app = app;
    this.k = 0;
    this.v = new THREE.Vector3();
    this.b = $('#b-view');
  }
  /* вид сменила сама игра: снаружи всегда начинаем со второй камеры */
  set(on) {
    if (this.own) return;
    this.k = on ? 1 : 0;
    this.name();
  }
  name() {
    if (!this.b) return;
    const t = Lang.t(CAMS[this.k]),
      e = this.b.querySelector('b');
    if (e.textContent !== t) e.textContent = t;
    this.b.classList.toggle('on', this.k > 0);
  }
  next() {
    const A = this.app,
      k = (this.k + 1) % CAMS.length;
    this.own = 1;
    A.outside(k > 0);
    this.own = 0;
    /* у открытых старых самолётов кабины нет, вид остаётся снаружи */
    this.k = k || (A.view.ext ? 1 : 0);
    this.spot = this.side = null;
    this.name();
  }
  /* точка рядом с самолётом: x вправо, y вверх, z назад */
  at(p, x, y, z, to) {
    return to.set(x, y, z).applyQuaternion(this.app.view.pq).add(this.v.set(p.x, p.y, p.z));
  }
  /* между двумя точками нет домов */
  free(a, b) {
    for (let i = 0; i < 12; i++) {
      const t = i / 14,
        y = mix(a.y, b.y, t);
      if (Kit.at(mix(a.x, b.x, t), mix(a.z, b.z, t), y) > y - 1) return false;
    }
    return a.y > Alps.at(a.x, a.z) + 1;
  }
  step(p) {
    const V = this.app.view;
    if (this.k < 2) return;
    if (!V.ext || this.app.state !== 'fly' || p.end) {
      if (V.film === this.f) V.film = null;
      return;
    }
    const f = this.f || (this.f = { p: new THREE.Vector3(), a: new THREE.Vector3(), f: 55 }),
      D = p.k.D || 0,
      L = p.k.L || 1,
      s = D ? D / 42 : L;
    V.film = f;
    if (this.k === 2) {
      /* из окна у крыла */
      this.at(p, 2.6 * s, 5.0 * s, 7.5 * s, f.p);
      this.at(p, 11 * s, 3.9 * s, -3 * s, f.a);
      f.f = 62;
    } else if (this.k === 3) {
      this.at(p, 0, 3.6 * s, -4 * s, f.a);
      /* у здания спереди тесно: ищем место, откуда самолёт видно целиком */
      if (!p.gnd || !this.side || (this.wait = (this.wait || 0) - 1) < 0) {
        this.wait = 40;
        this.side = [[13, 5.5, -36], [-13, 5.5, -36], [34, 7, -14], [-34, 7, -14], [30, 9, 26], [-30, 9, 26]].find((q) => {
          this.at(p, q[0] * s, q[1] * s, q[2] * s, f.p);
          return this.free(f.p, f.a);
        }) || [0, 26, 20];
      }
      this.at(p, this.side[0] * s, this.side[1] * s, this.side[2] * s, f.p);
      f.f = 48;
    } else {
      /* стоим на земле и провожаем взглядом. Улетел далеко — перешли на новое место впереди */
      const h = p.head * RAD,
        q = this.spot;
      if (!q || Math.hypot(q.x - p.x, q.z - p.z) > 620) {
        const near = p.gnd && p.v < 25,
          go = near ? 70 : 430;
        this.spot = null;
        f.a.set(p.x, p.y + 4 * s, p.z);
        /* вперёд справа, вперёд слева, сбоку, сзади: берём первое место без зданий на пути взгляда */
        for (const [a, b] of [[go, 55], [go, -55], [10, 75], [10, -75], [-go * 0.8, 40], [-go * 0.8, -40]]) {
          const x = p.x + Math.sin(h) * a + Math.cos(h) * b,
            z = p.z - Math.cos(h) * a + Math.sin(h) * b,
            low = Alps.at(x, z) + 2.4;
          this.v2 = new THREE.Vector3(x, p.y > 70 ? Math.max(low, p.y - 26) : low, z);
          if (!this.spot) this.first = this.first || this.v2;
          if (this.free(this.v2, f.a)) {
            this.spot = this.v2;
            break;
          }
        }
        if (!this.spot) {
          this.spot = this.first;
          this.spot.y += Kit.at(this.spot.x, this.spot.z) + 14;
        }
        this.first = null;
      }
      f.p.copy(this.spot);
      f.a.set(p.x, p.y + 4 * s, p.z);
      f.f = clamp(4200 / Math.max(60, f.p.distanceTo(f.a)), 16, 52);
    }
    f.p.y = Math.max(f.p.y, Alps.at(f.p.x, f.p.z) + 1.4);
  }
}
