/* Лечебный файл. Рекламы в игре нет.
   Старый Put Block на том же сайте перехватывал адрес /studio и подставлял свою страницу. Она просит файл ads.js,
   а такой файл сайту студии не нужен, поэтому он загружается только в этой беде: обновляет Put Block и открывает нужную страницу. */
(async () => {
  const show = () => { document.title = 'Gamingru Studio'; if (document.body) { document.body.innerHTML = '<div style="position:fixed;inset:0;z-index:99999;display:grid;place-content:center;text-align:center;background:#1b2427;color:#f1eee4;font:700 20px system-ui,sans-serif">Открываем Gamingru Studio…</div>'; } };
  show(); document.addEventListener('DOMContentLoaded', show);
  let n = 0; try { n = +(sessionStorage.getItem('studio.heal') || 0); sessionStorage.setItem('studio.heal', n + 1); } catch (e) { n = 1; }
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
