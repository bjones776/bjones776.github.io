// ---------- Full-size photo viewer ----------
// Viewer.open([{ src, caption }], startIndex) shows photos full screen.
// Used by the Pictures tab and by photos in the feed.

window.Viewer = (function () {
  const el = document.createElement('div');
  el.className = 'viewer';
  el.hidden = true;
  el.innerHTML = `
    <button class="viewer-close" aria-label="Close">[ x ]</button>
    <button class="viewer-prev" aria-label="Previous photo">&lt;</button>
    <figure><img alt=""><figcaption class="viewer-caption"></figcaption></figure>
    <button class="viewer-next" aria-label="Next photo">&gt;</button>`;
  document.body.appendChild(el);

  const img = el.querySelector('img');
  const caption = el.querySelector('.viewer-caption');
  const prev = el.querySelector('.viewer-prev');
  const next = el.querySelector('.viewer-next');
  let list = [], current = 0;

  function show(i) {
    current = (i + list.length) % list.length;
    img.src = list[current].src;
    img.alt = list[current].caption || '';
    const count = list.length > 1 ? `  (${current + 1}/${list.length})` : '';
    caption.textContent = (list[current].caption || '') + count;
  }
  function open(items, i = 0) {
    list = items;
    prev.hidden = next.hidden = items.length < 2;
    show(i);
    el.hidden = false;
    document.body.style.overflow = 'hidden';
  }
  function close() { el.hidden = true; document.body.style.overflow = ''; }

  el.querySelector('.viewer-close').addEventListener('click', close);
  prev.addEventListener('click', e => { e.stopPropagation(); show(current - 1); });
  next.addEventListener('click', e => { e.stopPropagation(); show(current + 1); });
  el.addEventListener('click', e => { if (e.target === el) close(); });
  document.addEventListener('keydown', e => {
    if (el.hidden) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft' && list.length > 1) show(current - 1);
    if (e.key === 'ArrowRight' && list.length > 1) show(current + 1);
  });
  let startX = null;
  el.addEventListener('touchstart', e => { startX = e.touches[0].clientX; }, { passive: true });
  el.addEventListener('touchend', e => {
    if (startX === null || list.length < 2) return;
    const dx = e.changedTouches[0].clientX - startX;
    if (Math.abs(dx) > 50) show(current + (dx < 0 ? 1 : -1));
    startX = null;
  });

  return { open, close };
})();
