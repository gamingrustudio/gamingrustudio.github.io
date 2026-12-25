/* Запуск. Если страница обновилась посреди партии, возвращаемся в неё. */
{
  const app = new App(); Nice.start(app); const hot = window.claude && window.claude.hot;
  if (hot && hot.snapshot) hot.snapshot(() => ({ on: !!app.g }));
  const boot = (d) => { app.home(); if (d && d.on && app.saves.info('auto')) app.load('auto'); };
  if (hot && hot.ready) hot.ready(boot); else boot(hot && hot.data);
  if (!document.documentElement.classList.contains('first')) Nice.quick(app);
  if (document.fonts) document.fonts.ready.then(() => app.view.draw());
  /* заставка нужна при запуске, а не после обновления страницы посреди партии */
  app.splash = document.documentElement.classList.contains('first') ? { end() {} } : new Splash(app); if (app.g) app.splash.end(true);
  window.epoha = app;
  app.glide = new Glide(document.getElementById('app'), [['.seg', 'button', '[aria-pressed=true]'], ['#bar', '[data-open]:not(.shut)', '']]); app.glide.tick = () => app.buzz(6);
  /* кнопка «Назад» на телефоне: сначала закрывает окно, потом спрашивает о выходе */
  const step = () => {
    if (app.dialog.isOpen) { if (!app.dialog.must) { if (app.dialog.back) app.dialog.back(); else app.dialog.cancel(); } return true; }
    if (app.coach.lesson && app.coach.L) { app.coach.out(); return true; }
    if (app.g) { if (app.sel) app.select(null); else app.windows.leave(); return true; }
    if (!$('setup').hidden) { if (app.editor.on) app.editor.close(); else { app.home(); app.menu.page('lands'); } return true; }
    if ($('pg-main').hidden) { app.menu.page('main'); return true; }
    return false;
  };
  const hold = () => { try { history.pushState({ epoha: 1 }, ''); } catch (e) { /* страница внутри рамки */ } };
  addEventListener('popstate', () => { if (step()) hold(); });
  addEventListener('pointerup', () => { if (!history.state || !history.state.epoha) hold(); }, { capture: true });
}

/* другой язык: это соседняя страница, сохранения у них общие */
$('b-lang').addEventListener('click', (e) => {
  const L = e.currentTarget.dataset.lang; try { localStorage.setItem('epoha.lang', L); } catch (x) { /* память закрыта: просто откроем страницу */ }
  location.href = L === 'en' ? 'en.html' : 'index.html';
});
