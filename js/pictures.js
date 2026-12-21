// ---------- Pictures tab ----------
// ✏️ To add a photo:
//   1. Upload it to the images/ folder (shrink it to ~1600px wide first)
//   2. Add a line below: { file: 'name-of-file.jpg', caption: 'What it is' },
// Photos show in the order listed here.

const PHOTOS = [
  // { file: 'example.jpg', caption: 'My first photo' },
];

(function () {
  const grid = document.getElementById('gallery');
  const viewer = document.getElementById('viewer');
  const viewerImg = viewer.querySelector('img');
  const viewerCaption = viewer.querySelector('.viewer-caption');
  let current = 0;

  const figLabel = i => 'FIG. ' + String(i + 1).padStart(2, '0');

  if (!PHOTOS.length) {
    grid.innerHTML = '<div class="placeholder"><p>[ NO PHOTOS YET ]</p><p>Check back soon.</p></div>';
    return;
  }

  PHOTOS.forEach((photo, i) => {
    const fig = document.createElement('figure');
    fig.className = 'photo';
    fig.tabIndex = 0;
    const img = document.createElement('img');
    img.src = 'images/' + photo.file;
    img.alt = photo.caption || '';
    img.loading = 'lazy';
    const cap = document.createElement('figcaption');
    cap.innerHTML = `<span class="fig-label">${figLabel(i)}</span> `;
    cap.append(photo.caption || '');
    fig.append(img, cap);
    fig.addEventListener('click', () => open(i));
    fig.addEventListener('keydown', e => { if (e.key === 'Enter') open(i); });
    grid.appendChild(fig);
  });

  function show(i) {
    current = (i + PHOTOS.length) % PHOTOS.length;
    const photo = PHOTOS[current];
    viewerImg.src = 'images/' + photo.file;
    viewerImg.alt = photo.caption || '';
    viewerCaption.textContent = `${figLabel(current)}  ${photo.caption || ''}  (${current + 1}/${PHOTOS.length})`;
  }
  function open(i) { show(i); viewer.hidden = false; document.body.style.overflow = 'hidden'; }
  function close() { viewer.hidden = true; document.body.style.overflow = ''; }

  viewer.querySelector('.viewer-close').addEventListener('click', close);
  viewer.querySelector('.viewer-prev').addEventListener('click', e => { e.stopPropagation(); show(current - 1); });
  viewer.querySelector('.viewer-next').addEventListener('click', e => { e.stopPropagation(); show(current + 1); });
  viewer.addEventListener('click', e => { if (e.target === viewer) close(); });   // click the dark area to close

  document.addEventListener('keydown', e => {
    if (viewer.hidden) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') show(current - 1);
    if (e.key === 'ArrowRight') show(current + 1);
  });

  // swipe left / right on phones
  let startX = null;
  viewer.addEventListener('touchstart', e => { startX = e.touches[0].clientX; }, { passive: true });
  viewer.addEventListener('touchend', e => {
    if (startX === null) return;
    const dx = e.changedTouches[0].clientX - startX;
    if (Math.abs(dx) > 50) show(current + (dx < 0 ? 1 : -1));
    startX = null;
  });
})();
