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
  const figLabel = i => 'FIG. ' + String(i + 1).padStart(2, '0');
  const items = PHOTOS.map((p, i) => ({ src: 'images/' + p.file, caption: `${figLabel(i)}  ${p.caption || ''}` }));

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
    fig.addEventListener('click', () => Viewer.open(items, i));
    fig.addEventListener('keydown', e => { if (e.key === 'Enter') Viewer.open(items, i); });
    grid.appendChild(fig);
  });
})();
