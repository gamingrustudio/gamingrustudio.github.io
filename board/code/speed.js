/* Board 121.5 — speed.js: Speed — проверка скорости на самом телефоне. По очереди убирает из картинки тени, траву, деревья,
   людей, машины, дома и смотрит, насколько быстрее пошла игра. Итог — таблица, которую можно сфотографировать */
'use strict';

const Speed = {
  /* по краске узнаём, что это за вещь */
  key(o) {
    const m = [].concat(o.material)[0];
    if (!m) return '';
    if (m === Paint.sm) return 'shade';
    const f = m.customProgramCacheKey,
      k = f && m.hasOwnProperty('customProgramCacheKey') ? f() : '';
    if (/^crew/.test(k)) return 'people';
    if (/^beast/.test(k)) return 'beasts';
    if (/^p(tree|yolka|flora|stone)|^wild/.test(k)) return 'trees';
    if (/^p(wall|tile|bld)/.test(k)) return 'houses';
    if (/^p(field|flat|way|rock|water)/.test(k)) return 'ground';
    if (/^pjet/.test(k)) return 'planes';
    if (o.parent === app.world.scene && Object.values(app.world.cars.pools).includes(o)) return 'cars';
    if (/^pgloss/.test(k)) return 'cars';
    if (/^pkit/.test(k)) return 'things';
    return 'other';
  },
  rows: [
    ['', 'Сейчас'],
    ['shade', 'Без теней'],
    ['trees', 'Без деревьев'],
    ['cars', 'Без машин'],
    ['houses', 'Без домов'],
    ['things', 'Без мелочей'],
    ['ground', 'Без земли и гор'],
    ['sunny', 'Без солнечных теней'],
    ['shine', 'Без сияния и лучей'],
    ['p.way', 'Без дорог'],
    ['p.field', 'Без полей'],
    ['p.flat', 'Без площадок'],
    ['p.rock', 'Без гор'],
    ['half', 'Картинка вдвое мельче'],
    ['none', 'Совсем без картинки']
  ],
  /* убрать одну группу, нарисовать, вернуть обратно */
  hide(k) {
    const L = [];
    app.world.scene.traverse((o) => {
      if (!o.isMesh && !o.isPoints && !o.isLine) return;
      /* p. — одна часть земли по имени её краски */
      if (k[1] === '.') {
        const m = [].concat(o.material)[0],
          f = m && m.hasOwnProperty('customProgramCacheKey') && m.customProgramCacheKey();
        if (f && f.startsWith(k.replace('.', ''))) {
          L.push([o, o.layers.mask]);
          o.layers.mask = 0;
        }
        return;
      }
      const g = o === app.world.grass.m || o === app.world.grass.f ? 'grass' : this.key(o);
      if (g !== k) return;
      const was = o.layers.mask;
      o.layers.mask = 0;
      L.push([o, was]);
    });
    return () => L.forEach(([o, m]) => (o.layers.mask = m));
  },
  async run() {
    const V = app.view,
      R = V.r,
      draw = R.render,
      set = V.set,
      eco = Kit.eco,
      q = V.q,
      out = [];
    if (this.on) return;
    this.on = true;
    /* мерим живую картинку, а не меню */
    if (app.phone && app.phone.on) app.phone.close();
    if (app.state === 'pause') app.act('resume');
    $('#stage').classList.add('testing');
    V.set = 'test';
    const E = this.box();
    const wait = (ms) => new Promise((r) => setTimeout(r, ms)),
      measure = (ms) =>
        new Promise((ok) => {
          let n = 0,
            t0 = 0,
            cpu = 0,
            s0 = 0;
          const step = app.step;
          app.step = function (dt) {
            s0 = performance.now();
            step.call(app, dt);
            cpu += performance.now() - s0;
          };
          const go = (t) => {
            if (!t0) t0 = t;
            else n++;
            if (t - t0 < ms) requestAnimationFrame(go);
            else {
              delete app.step;
              ok([n / ((t - t0) / 1000), cpu / Math.max(1, n)]);
            }
          };
          requestAnimationFrame(go);
        });
    /* разгон: первые секунды после меню телефон всегда медленнее */
    E.querySelector('span').textContent = 'Разгоняемся';
    await measure(this.ms ? 100 : 2500);
    for (const [k, name] of this.rows) {
      E.querySelector('span').textContent = name;
      let back = null;
      if (k === 'half') {
        V.q = q / 2;
        V.size();
      } else if (k === 'none') R.render = () => {};
      else if (k === 'shine') {
        V.set = 'low';
        back = () => (V.set = 'test');
      } else if (k === 'sunny') {
        const m = R.shadowMap,
          a = m.autoUpdate;
        m.autoUpdate = false;
        back = () => (m.autoUpdate = a);
      } else if (k) back = this.hide(k);
      await wait(350);
      const info = { c: 0, t: 0 };
      if (k !== 'none') {
        R.info.autoReset = false;
        R.info.reset();
        const S0 = app.step;
        let n = 0;
        app.step = function (dt) {
          n++;
          S0.call(app, dt);
        };
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
        delete app.step;
        n = Math.max(1, n);
        info.c = Math.round(R.info.render.calls / n);
        info.t = R.info.render.triangles / n;
        R.info.autoReset = true;
      }
      const [fps, cpu] = await measure(this.ms || 1500);
      out.push([name, fps, cpu, info.c, info.t, k]);
      if (back) back();
      if (k === 'none') R.render = draw;
      if (k === 'half') {
        V.q = q;
        V.size();
      }
    }
    /* ещё раз «Сейчас» в конце: берём середину двух замеров */
    await wait(400);
    const [f2, c2] = await measure(this.ms || 1500);
    out[0][1] = (out[0][1] + f2) / 2;
    out[0][2] = (out[0][2] + c2) / 2;
    V.set = set;
    Kit.eco = eco;
    this.on = false;
    $('#stage').classList.remove('testing');
    this.show(E, out);
    return out;
  },
  box() {
    let e = $('#speedy');
    if (!e) {
      e = document.createElement('div');
      e.id = 'speedy';
      $('#stage').appendChild(e);
    }
    e.className = '';
    e.innerHTML = '<b>Проверяю скорость</b><span></span>';
    e.hidden = false;
    return e;
  },
  show(E, L) {
    const gl = app.view.r.getContext(),
      x = gl.getExtension('WEBGL_debug_renderer_info'),
      gpu = x ? gl.getParameter(x.UNMASKED_RENDERER_WEBGL) : '',
      c = app.view.r.domElement,
      base = L[0][1];
    E.className = 'done';
    E.innerHTML = `<b>Скорость игры</b><span>${Lang.t('Сфотографируй экран и пришли')}</span><table><tr><td></td><td>FPS</td><td></td><td></td></tr>${L.map(
      ([n, f, cpu, k, t], i) =>
        `<tr class="${i && f > base * 1.12 ? 'hot' : ''}"><td>${Lang.t(n)}</td><td>${f.toFixed(0)}</td><td>${i ? (f - base >= 0 ? '+' : '') + (f - base).toFixed(0) : ''}</td><td>${cpu.toFixed(1)} мс</td></tr>`
    ).join('')}</table><p>${VERSION} · ${c.width}×${c.height} · ${L[0][3]} · ${Math.round(L[0][4] / 1000)}k · ${Kit.eco.toFixed(1)}${Ready.easy ? ' · ' + Lang.t('налегке') : ''} · ${gpu}</p><button data-do="speed:close">Закрыть</button>`;
  },
  act(v) {
    if (v === 'close') $('#speedy').hidden = true;
    else this.run();
  }
};
