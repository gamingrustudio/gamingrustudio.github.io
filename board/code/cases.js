/* Board 121.5 — cases.js: Cases — случаи на улице. Иногда рядом кому-то нужна помощь: сумка, кот, заглохшая машина,
   кошелёк, футбол с детьми. Можно помочь, можно пройти мимо: времени сколько угодно, проиграть нельзя */
'use strict';

for (const [k, a, b] of [
  ['oma', 'oma2', 'stroll'],
  ['kid', 'kid2', 'fwalk'],
  ['boy', 'kid', 'walk'],
  ['man', 'p6', 'walk'],
  ['opa', 'opa', 'stroll']
]) {
  Crew.K['e_' + k] = [a, 'idle'];
  Crew.K['w_' + k] = [a, b];
}

const CASES = {
  bag: { n: 'Соседка', who: 'oma', ask: 'Помоги донести сумку до дома, пожалуйста', do: 'Помочь', go: 'Донеси сумку', end: 'Спасибо тебе! Угощайся', pay: 18 },
  cat: { n: 'Девочка', who: 'kid', ask: 'Мой кот убежал! Поможешь найти?', do: 'Помочь', go: 'Найди кота', end: 'Ура, Рыжик дома! Спасибо!', pay: 22 },
  car: { n: 'Водитель', who: 'man', ask: 'Заглохла и не едет. Подтолкнёшь?', do: 'Толкнуть', go: 'Толкай машину', end: 'Завелась! Спасибо, выручил', pay: 20 },
  purse: { n: 'Прохожий', who: 'opa', ask: '', do: 'Поднять кошелёк', go: 'Верни кошелёк хозяину', end: 'Мой кошелёк! Вот честный человек', pay: 16 },
  goal: { n: 'Мальчик', who: 'boy', ask: 'Забей три гола в наши ворота!', do: 'Играть', go: 'Забей гол', end: 'Вот это удар! Приходи ещё', pay: 20 }
};

class Cases {
  constructor(app) {
    this.app = app;
    this.wait = 40;
    this.M = {};
    this.last = '';
  }
  /* человек, который участвует в случае: стоит или идёт */
  man(k, x, z, r, go) {
    const S = this.app.world.scene,
      id = (go ? 'w_' : 'e_') + k,
      no = (go ? 'e_' : 'w_') + k;
    if (!this.M[id]) {
      this.M[id] = Crew.one(id);
      this.M[id].matrixAutoUpdate = true;
    }
    const m = this.M[id],
      s = Family.K[Crew.K[id][0]] ? Family.K[Crew.K[id][0]][2] : 1;
    if (m.parent !== S) S.add(m);
    if (this.M[no]) this.M[no].visible = false;
    m.visible = true;
    m.position.set(x, Roam.ground(x, z, 0.5), z);
    m.rotation.y = r;
    m.scale.setScalar(s);
  }
  thing(k, f) {
    const S = this.app.world.scene;
    if (!this.M[k]) this.M[k] = f();
    if (this.M[k].parent !== S) S.add(this.M[k]);
    this.M[k].visible = true;
    return this.M[k];
  }
  hide() {
    for (const k in this.M) this.M[k].visible = false;
  }
  /* свободное место на тротуаре рядом */
  spot(x, z, a, b) {
    const L = this.app.world.folks.L.filter((q) => !q[5]);
    /* сначала берём дорожки, что проходят рядом: их немного */
    const N = L.filter((q) => Math.min(Math.hypot(q[0] - x, q[1] - z), Math.hypot(q[2] - x, q[3] - z), Math.hypot((q[0] + q[2]) / 2 - x, (q[1] + q[3]) / 2 - z)) < b + 70);
    if (!N.length) return null;
    for (let i = 0; i < 160; i++) {
      const q = N[Math.floor(Math.random() * N.length)],
        t = 0.15 + Math.random() * 0.7,
        X = q[0] + (q[2] - q[0]) * t,
        Z = q[1] + (q[3] - q[1]) * t,
        d = Math.hypot(X - x, Z - z);
      if (d < a || d > b || Kit.at(X, Z, 3) > 0.1 || Alps.at(X, Z) > 0 || Swim.depth(X, Z) > -3) continue;
      return [X, Z];
    }
    return null;
  }
  begin(k) {
    const w = this.app.walk,
      p = this.spot(w.x, w.z, 26, 90);
    if (!p) return false;
    const q = (this.q = { k, d: CASES[k], x: p[0], z: p[1], X: p[0], Z: p[1], step: 0, r: 0, n: 0 });
    if (k === 'purse') {
      const o = this.spot(p[0], p[1], 25, 80) || this.spot(p[0], p[1], 14, 220);
      if (!o) return (this.q = null), false;
      q.own = o;
    }
    this.app.radio.say(k === 'purse' ? 'На тротуаре что-то лежит' : 'Рядом кому-то нужна помощь', 3, 0, 'Улица');
    return true;
  }
  /* кнопка рядом с человеком */
  can() {
    const q = this.q,
      w = this.app.walk;
    if (!q || q.step || w.ride) return null;
    return Math.hypot(q.x - w.x, q.z - w.z) < 3.4 ? [['case', q.d.do]] : null;
  }
  act() {
    const q = this.q,
      A = this.app;
    if (!q || q.step) return;
    const next = () => {
      const s = this.spot(q.x, q.z, 45, 130) || [q.x + 40, q.z];
      q.tx = s[0];
      q.tz = s[1];
    };
    q.step = 1;
    A.sound.click();
    if (q.k === 'bag') {
      next();
      A.radio.say('Вот спасибо! Тут недалеко', 2.6, 0, q.d.n);
    } else if (q.k === 'cat') {
      next();
      A.radio.say('Он рыжий и любит, когда его гладят', 3, 0, q.d.n);
    } else if (q.k === 'purse') {
      q.tx = q.own[0];
      q.tz = q.own[1];
      A.radio.say('Чей-то кошелёк. Надо вернуть', 2.6, 0, 'Ты');
    } else if (q.k === 'goal') {
      const w = A.walk,
        a = Math.atan2(q.x - w.x, q.z - w.z);
      q.a = a;
      this.ball();
      A.radio.say('Просто беги в мяч', 2.4, 0, q.d.n);
    } else A.radio.say('Упрись в неё сзади и иди вперёд', 2.8, 0, q.d.n);
  }
  /* мяч перед воротами */
  ball() {
    const q = this.q,
      s = Math.sin(q.a),
      c = Math.cos(q.a);
    q.b = Toys.L.find((o) => o.mine) || { k: 'ball', mine: 1 };
    if (!Toys.L.includes(q.b)) Toys.L.push(q.b);
    Object.assign(q.b, { x: q.x - s * 1.5, z: q.z - c * 1.5, y: 0.16, vx: 0, vy: 0, vz: 0, r: 0, a: 0, ax: 1, az: 0, up: 1 });
    q.tx = q.x + s * 9;
    q.tz = q.z + c * 9;
  }
  done() {
    const q = this.q,
      A = this.app;
    A.radio.say(q.d.end, 3.4, 0, q.d.n);
    A.purse.add('help');
    A.purse.pay(q.d.pay, 'Доброе дело');
    A.sound.beep(660, 0.1, 0.07);
    A.sound.beep(880, 0.16, 0.07, 0.12);
    q.step = 9;
    q.t = 0;
  }
  stop() {
    this.q = null;
    this.hide();
    this.app.work.e.hidden = true;
    this.app.work.key = '';
    $('#hud').classList.remove('job');
    if (this.app.work.g) this.app.work.g.visible = false;
    this.wait = 70 + Math.random() * 60;
  }
  step(dt) {
    const A = this.app,
      w = A.walk,
      ok = w.on && w.place === 'out' && !w.ride && !w.air && !w.swim && !A.work.q && A.taxi.mode !== 'ride' && !A.rail.on && !A.hold && (w.h || 0) < 2;
    if (!this.q) {
      if (!ok) return;
      this.wait -= dt;
      if (this.wait > 0) return;
      this.wait = 20;
      const L = Object.keys(CASES).filter((k) => k !== this.last),
        k = L[Math.floor(Math.random() * L.length)];
      if (this.begin(k)) this.last = k;
      return;
    }
    const q = this.q,
      dx = w.x - q.X,
      dz = w.z - q.Z,
      far = Math.hypot(w.x - q.x, w.z - q.z);
    if (A.work.q || !w.on || w.place !== 'out' || far > 260 || A.hold) return this.stop();
    if (q.step === 9) {
      q.t += dt;
      if (q.k === 'car' && q.v !== undefined) {
        q.v = Math.min(9, q.v + dt * 3);
        q.cx += Math.sin(q.cr) * q.v * dt;
        q.cz += Math.cos(q.cr) * q.v * dt;
        this.auto();
      }
      if (q.t > 5) this.stop();
      return;
    }
    let near = far,
      text = '?',
      tx = q.x,
      tz = q.z;
    const face = Math.atan2(dx, dz);
    if (q.k === 'purse') this.wallet(!q.step);
    if (q.k === 'car') this.push(dt);
    if (this.q !== q || q.step === 9) return;
    if (!q.step) {
      if (q.k !== 'purse') this.man(q.d.who, q.x, q.z, face);
      if (q.d.ask && far < 7 && !q.said) {
        q.said = 1;
        A.radio.say(q.d.ask, 4, 0, q.d.n);
      }
      text = q.k === 'purse' ? 'Находка' : 'Нужна помощь';
    } else {
      text = q.d.go;
      if (q.tx !== undefined) {
        tx = q.tx;
        tz = q.tz;
      }
      near = Math.hypot(w.x - tx, w.z - tz);
      if (q.k === 'bag') {
        this.follow(q, dt, 2.1);
        this.man('oma', q.X, q.Z, q.r, q.go);
        if (near < 4) this.done();
      } else if (q.k === 'cat') this.seek(dt, near, face);
      else if (q.k === 'purse') {
        const f = Math.atan2(w.x - tx, w.z - tz);
        this.man('opa', tx, tz, f);
        if (near < 2.6) this.done();
      } else if (q.k === 'goal') {
        this.man('boy', q.x + Math.cos(q.a) * 3.4, q.z - Math.sin(q.a) * 3.4, face);
        this.gate();
        const b = q.b,
          s = Math.sin(q.a),
          c = Math.cos(q.a),
          fwd = (b.x - q.tx) * s + (b.z - q.tz) * c,
          side = (b.x - q.tx) * c - (b.z - q.tz) * s;
        if (fwd > 0 && Math.abs(side) < 1.9 && fwd < 4) {
          q.n++;
          A.sound.beep(780 + q.n * 90, 0.14, 0.07);
          A.buzz(20);
          if (q.n >= 3) this.done();
          else {
            A.radio.say(q.n === 1 ? 'Гол! Ещё два' : 'Гол! Ещё один', 2, 0, q.d.n);
            this.ball();
          }
        } else if (fwd > 0 || Math.hypot(b.x - q.x, b.z - q.z) > 22) {
          if (!b.up || Math.hypot(b.x - q.x, b.z - q.z) > 22) this.ball();
        }
        text = `${Lang.t(q.d.go)}: ${q.n} из 3`;
      } else if (q.k === 'car') near = 0;
    }
    if (q.step === 9) {
      A.work.e.hidden = true;
      if (A.work.g) A.work.g.visible = false;
      $('#hud').classList.remove('job');
      return;
    }
    /* та же стрелка и столб света, что на работе */
    const g = A.work.beam();
    g.visible = q.k !== 'goal' || !q.step;
    g.position.set(tx, 0, tz);
    g.children[0].material.opacity = 0.2 * clamp((near - 6) / 25, 0, 1);
    g.children[1].scale.setScalar(0.45);
    this.hud(q, text, near, Math.atan2(tx - w.x, -(tz - w.z)) + w.yaw);
  }
  hud(q, text, d, a) {
    const e = this.app.work.e;
    $('#hud').classList.add('job');
    e.hidden = false;
    e.querySelector('svg').style.transform = `rotate(${a}rad)`;
    const k = q.k + text + Math.round(d / 5);
    if (k === this.app.work.key) return;
    this.app.work.key = k;
    e.querySelector('b').textContent = q.d.n;
    e.querySelector('span').textContent = text;
    e.querySelector('em').textContent = d > 4 ? Math.round(d / 5) * 5 + ' м' : '';
  }
  /* идёт следом */
  follow(q, dt, keep) {
    const w = this.app.walk,
      X = w.x - q.X,
      Z = w.z - q.Z,
      d = Math.hypot(X, Z);
    q.go = d > keep;
    if (d > 45) {
      q.X = w.x - (X / d) * 8;
      q.Z = w.z - (Z / d) * 8;
    }
    if (q.go) {
      const v = clamp((d - keep) * 1.4, 0.8, 7) * dt;
      q.X += (X / d) * v;
      q.Z += (Z / d) * v;
    }
    q.r = Math.atan2(X, Z);
  }
  /* кот сидит, пока его не погладят, потом идёт за тобой к хозяйке */
  seek(dt, near, face) {
    const q = this.q,
      w = this.app.walk,
      Z = this.app.world.zoo;
    this.man('kid', q.x, q.z, face);
    if (q.step === 1) {
      Z.rest('catr', q.tx, q.tz, Math.sin(face), Math.cos(face), Z.T, 3, 0);
      if (near < 1.8) {
        q.step = 2;
        q.X = q.tx;
        q.Z = q.tz;
        q.tx = q.x;
        q.tz = q.z;
        this.app.radio.say('Мур. Кот идёт за тобой', 2.6, 0, 'Рыжик');
        this.app.buzz(15);
      }
      return;
    }
    q.d = Object.assign({}, CASES.cat, { go: 'Отведи кота к девочке' });
    this.follow(q, dt, 1.3);
    q.go ? Z.go('catr', q.X, q.Z, Math.sin(q.r), Math.cos(q.r), 1, Z.T, 3) : Z.rest('catr', q.X, q.Z, Math.sin(q.r), Math.cos(q.r), Z.T, 3, 0);
    if (near < 3) this.done();
  }
  wallet(on) {
    const m = this.thing('wallet', () => {
      const g = Forge.join([
          [Paint.soft(0.3, 0.06, 0.22, 0.02), '#6a3d22', 0, 0.04, 0],
          [Paint.soft(0.31, 0.03, 0.05, 0.01), '#d9b04a', 0, 0.06, 0.06]
        ]),
        o = new THREE.Mesh(g, Kit.mat());
      o.renderOrder = 10;
      return o;
    });
    m.visible = on;
    m.position.set(this.q.x, 0.02, this.q.z);
  }
  gate() {
    const q = this.q,
      m = this.thing('gate', () => {
        const E = [[Paint.soft(4, 0.1, 0.1, 0.02), '#f2f3f4', 0, 1.7, 0]];
        for (const s of [-1, 1]) E.push([Paint.soft(0.1, 1.75, 0.1, 0.02), '#f2f3f4', s * 1.95, 0.87, 0]);
        for (let i = -9; i < 10; i++) E.push([new THREE.BoxGeometry(0.015, 1.7, 0.015), '#d5d9dc', i * 0.2, 0.85, 0.5]);
        for (let i = 0; i < 8; i++) E.push([new THREE.BoxGeometry(3.9, 0.015, 0.015), '#d5d9dc', 0, i * 0.22 + 0.06, 0.5]);
        const o = new THREE.Mesh(Forge.join(E), Kit.mat());
        o.renderOrder = 10;
        return o;
      });
    m.position.set(q.tx, 0, q.tz);
    m.rotation.y = q.a;
  }
  /* заглохшая машина: идёшь на неё сзади, она катится, через двенадцать метров заводится */
  auto() {
    const q = this.q,
      m = this.thing('auto', () => {
        const o = new THREE.InstancedMesh(Forge.model('retro'), Forge.gloss(), 1);
        o.setMatrixAt(0, new THREE.Matrix4());
        o.setColorAt(0, new THREE.Color('#c9705a'));
        o.frustumCulled = false;
        o.renderOrder = 10;
        o.add(Paint.cast({ geometry: o.geometry }, true));
        return o;
      });
    m.position.set(q.cx, 0, q.cz);
    m.rotation.y = q.cr + Math.PI;
  }
  push(dt) {
    const q = this.q,
      A = this.app,
      w = A.walk;
    if (q.cx === undefined) {
      /* машина стоит вдоль тротуара, хозяин рядом */
      let r = 0,
        best = -1;
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * 6.283;
        let n = 0;
        while (n < 34 && Kit.at(q.x + Math.sin(a) * n, q.z + Math.cos(a) * n, 2.5) < 0.1) n += 2;
        if (n > best) {
          best = n;
          r = a;
        }
      }
      q.cr = r;
      q.cx = q.x + Math.cos(r) * 2.2;
      q.cz = q.z - Math.sin(r) * 2.2;
      q.v = 0;
      q.way = 0;
    }
    const s = Math.sin(q.cr),
      c = Math.cos(q.cr),
      X = w.x - q.cx,
      Z = w.z - q.cz,
      a = X * s + Z * c,
      b = X * c - Z * s;
    /* сквозь машину не пройти */
    if (Math.abs(a) < 2.25 && Math.abs(b) < 1.05) {
      if (a < -1.4 && q.step === 1 && w.moving) {
        q.v = Math.min(1.9, q.v + dt * 1.3);
        w.x = q.cx + s * -2.25 + c * b;
        w.z = q.cz + c * -2.25 - s * b;
        if (!(q.snd > w.t)) {
          q.snd = w.t + 0.5;
          A.sound.burst(500, 180, 0.4, 0.12);
        }
      } else if (Math.abs(b) / 1.05 > Math.abs(a) / 2.25) {
        const k = (Math.sign(b) || 1) * 1.05;
        w.x = q.cx + s * a + c * k;
        w.z = q.cz + c * a - s * k;
      } else {
        const k = (Math.sign(a) || 1) * 2.25;
        w.x = q.cx + s * k + c * b;
        w.z = q.cz + c * k - s * b;
      }
    }
    if (q.v > 0) {
      q.v = Math.max(0, q.v - dt * 0.55);
      q.cx += s * q.v * dt;
      q.cz += c * q.v * dt;
      q.way += q.v * dt;
    }
    this.auto();
    if (q.step === 1) {
      this.man('man', q.x, q.z, Math.atan2(w.x - q.x, w.z - q.z));
      if (q.way > 12) {
        A.sound.burst(900, 90, 0.7, 0.5);
        A.sound.burst(500, 160, 1.4, 0.35, 0.5);
        this.done();
      }
    }
  }
}
