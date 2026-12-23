/* Лечебный файл. Рекламы в игре нет.
   Старый Put Block на том же сайте перехватывал адрес /era и подставлял свою страницу. Она просит файл ads.js,
   а такого файла у Era of Provinces нет, поэтому он загружается только в этой беде: обновляет Put Block и открывает нужную страницу. */
(async () => {
  const show = () => { document.title = 'Era of Provinces'; if (document.body) { document.body.innerHTML = '<div style="position:fixed;inset:0;z-index:99999;display:grid;place-content:center;text-align:center;background:#1b2427;color:#f1eee4;font:700 20px system-ui,sans-serif">Открываем Era of Provinces…</div>'; } };
  show(); document.addEventListener('DOMContentLoaded', show);
  let n = 0; try { n = +(sessionStorage.getItem('era.heal') || 0); sessionStorage.setItem('era.heal', n + 1); } catch (e) { n = 1; }
  if (n > 3) return;
  try {
    const root = (await navigator.serviceWorker.getRegistrations()).find((r) => new URL(r.scope).pathname === '/');
    if (root && n < 1) {
      await root.update(); const w = root.installing || root.waiting;
      if (w) await Promise.race([new Promise((ok) => { const see = () => { if (w.state === 'activated' || w.state === 'redundant') ok(); }; w.addEventListener('statechange', see); see(); }), new Promise((ok) => setTimeout(ok, 12000))]);
    } else if (root) await root.unregister(); /* Put Block поставит его снова сам, когда его откроют */
  } catch (e) { /* пробуем просто открыть заново */ }
  location.reload();
})();
