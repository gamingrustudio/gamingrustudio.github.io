/* Board 121.5 — radio.js: Radio — диспетчер Марк. Смотрит на самолёт и говорит одно главное, коротко */
'use strict';

class Radio {
  constructor(el) {
    this.el = el;
    this.beep = () => {};
    this.clear();
  }
  clear() {
    this.hush && this.hush();
    this.said = {};
    this.hold = 0;
    this.last = '';
    this.quiet = 0;
    this.el.classList.remove('on');
  }
  say(t, s, loud, who) {
    this.el.children[0].textContent = who === undefined || who === '121.5' ? '121.5' : who;
    this.el.children[1].textContent = who === undefined || who === '121.5' ? 'Марк' : '';
    this.hold = s || 3;
    this.last = t;
    this.beep();
    if (this.voice) this.voice(this.raw || this.v || t, !!this.raw);
    this.v = '';
    this.raw = '';
    this.el.lastElementChild.textContent = t;
    this.el.classList.toggle('loud', !!loud);
    this.el.classList.add('on');
  }
  once(k, t, s, loud, who) {
    if (this.said[k]) return false;
    this.said[k] = 1;
    this.say(t, s, loud, who);
    return true;
  }
  step(dt, p) {
    this.hold -= dt;
    if (this.hold <= 0) this.el.classList.remove('on');
    if (p.end) return;
    if (p.air && (this.cliff = (this.cliff || 0) - dt) <= 0) {
      this.cliff = 0.4;
      const Z = p.z - 350,
        near = (s) => Alps.at(p.x + s * 230, Z) > p.y - 60,
        l = near(-1),
        r = near(1);
      if (Alps.at(p.x, Z - 250) > p.y - 40 && !l && !r) {
        this.say('Впереди гора! Вверх!', 2, 1);
        this.cliff = 3;
        return;
      }
      if (l !== r) {
        this.say(l ? 'Гора слева! Уходи вправо' : 'Гора справа! Уходи влево', 2, 1);
        this.cliff = 3;
        return;
      }
    }
    if (p.air && this.busy && p.y > 60 && !p.stall) return;
    const d = p.z - RUNWAY.mark,
      M = p.m;
    if (!p.air) {
      if (
        this.once(
          'down',
          M.auto ? 'Касание! Держи по центру полосы' : 'Касание! Тормоз и реверс, держи по центру',
          3
        )
      )
        return;
      if (this.hold > 0) return;
      if (p.v < 48 && this.once('lena', 'Сели! Мы сели! Слышите?!', 2.8, 0, 'Лена')) return;
      if (p.v < 30) this.once('cap', 'Где мы?.. На земле? Ну ты даёшь, уборщик', 3.4, 0, 'Капитан');
      return;
    }
    if (
      p.failed &&
      !p.dead &&
      p.w.engine &&
      this.once('eng', 'Правый двигатель отказал. Прибавь тягу. Самолёт тянет вправо, держи левее', 4.5, 1)
    )
      return;
    if (p.stall) {
      if (this.quiet <= 0) {
        this.say('Скорость! Опусти нос, прибавь тягу', 2, 1);
        this.quiet = 3;
      }
      this.quiet -= dt;
      return;
    }
    if (p.y < 60 && p.gear < 1 && this.once('nogear', 'Шасси не выпущено!', 3, 1)) return;
    if (p.y < 26 && this.once('low', 'Сейчас плавно подними нос', 2.6)) return;
    if (p.y < 8 && this.once('idle', M.auto ? 'Держи ровно…' : 'Малый газ!', 2)) return;
    if (this.hold > 0 || p.y < 30) return;
    if (d < 3900 && !p.gearOn && this.once('gear', 'Выпусти шасси: кнопка справа', 4)) return;
    if (d < 3700 && p.flap < 3 && this.once('flap', 'Закрылки до конца, до тройки', 4)) return;
    if (!this.said.go)
      return void this.once(
        'go',
        M.ring
          ? 'Веди самолётик в кружок, чтобы тот стал зелёным. Мягко'
          : 'Полоса впереди. Два белых огня и два красных: высота верная',
        4.5
      );
    if (
      p.wind &&
      this.once(
        'wind',
        `Ветер дует ${p.wind > 0 ? 'слева' : 'справа'}. Держи нос чуть ${p.wind > 0 ? 'левее' : 'правее'} полосы`,
        4
      )
    )
      return;
    if (!M.auto && this.once('speed', 'Держи около 260 км/ч. Тяга справа', 3.4)) return;
    this.quiet -= dt;
    if (this.quiet > 0) return;
    this.quiet = 4.2;
    const h = p.y - p.path;
    /* пока виден кружок, Марк говорит только про него */ if (
      M.ring &&
      p.y > M.ring &&
      this.off &&
      Math.abs(p.v - 73) < (M.auto ? 99 : 9)
    ) {
      const [x, y] = this.off,
        q = Math.hypot(x, y);
      if (q < 24) {
        if (d < 2600) this.once('good', 'Отлично идёшь. Так и держи', 2.6);
      } else if (q > 40)
        this.say(
          'Кружок ' +
            (Math.abs(x) > Math.abs(y) ? (x > 0 ? 'правее' : 'левее') : y > 0 ? 'ниже' : 'выше') +
            '. Веди туда',
          2.2
        );
      return;
    }
    const L = [
      [Math.abs(h) / Math.max(12, d * 0.012), h > 0 ? 'Высоко. Опусти нос немного' : 'Низко. Подними нос'],
      [Math.abs(p.x) / Math.max(12, d * 0.035), p.x > 0 ? 'Возьми левее' : 'Возьми правее'],
      [M.auto ? 0 : Math.abs(p.v - 73) / 6, p.v > 73 ? 'Быстро. Убери тягу' : 'Медленно. Добавь тягу']
    ].sort((a, b) => b[0] - a[0])[0];
    if (L[0] > 1) this.say(L[1], 2.4);
    else if (d < 2600) this.once('good', 'Отлично идёшь. Так и держи', 2.6);
  }
}
