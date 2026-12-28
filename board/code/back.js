/* Board 121.5 — back.js: одна стрелка «Назад» для всех окон. Её же нажимает системная кнопка «Назад» на телефоне */
'use strict';

const Back = {
  /* какая кнопка закрывает окно. Первая найденная и есть дорога назад */
  doors: ['back', 'cab:shut', 'map-close', 'shut', 'resume', 'cab:tip.0'],
  start(app) {
    this.app = app;
    this.el = $('#goback');
    this.el.addEventListener('click', (e) => {
      e.stopPropagation();
      app.sound.click();
      this.go();
    });
    const end = $('#end');
    new MutationObserver(() => this.look()).observe(end, {
      childList: true,
      attributes: true,
      attributeFilter: ['hidden', 'class']
    });
    /* лишняя запись в истории ловит системную кнопку. Во встроенном окне может не работать, тогда хватит стрелки */
    try {
      history.pushState({ board: 1 }, '');
      addEventListener('popstate', () => {
        if (this.go()) history.pushState({ board: 1 }, '');
        else history.back();
      });
    } catch (e) {
      /* история закрыта */
    }
    this.look();
  },
  door() {
    const e = $('#end');
    if (e.hidden) return null;
    for (const d of this.doors) {
      const b = e.querySelector(`[data-do="${d}"]`);
      if (b) return b;
    }
    return null;
  },
  /* у паузы и у меню стрелка не нужна: там есть большая кнопка */
  look() {
    const b = this.door();
    this.el.hidden = !b || b.dataset.do === 'resume' || b.dataset.do === 'cab:tip.0';
  },
  /* шаг назад. false — отступать некуда, можно выходить из игры */
  go() {
    const A = this.app,
      P = A.phone;
    if (P.cam) {
      A.act('ph:lens-off');
      A.act('ph:open');
      return true;
    }
    if (P.on) {
      P.up();
      return true;
    }
    if (!$('#deck').hidden) {
      A.menu();
      return true;
    }
    const b = this.door();
    if (b) {
      const cab = b.dataset.do === 'cab:shut' && this.from === 'phone';
      b.click();
      this.from = '';
      if (cab) A.act('ph:open');
      return true;
    }
    if (!$('#later').hidden || !$('#skip').hidden) return true;
    if (A.state === 'fly') {
      A.pause(true);
      return true;
    }
    if (A.state === 'pause') {
      A.act('home');
      return true;
    }
    return A.state !== 'menu';
  }
};
