// ---------- Home feed ----------
// Loads posts from Supabase and draws them. New posts are made on post.html.

(function () {
  const feed = document.getElementById('feed');
  const PAGE_SIZE = 10;
  const db = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
  let shown = 0;
  let loggedIn = false;

  const escapeHTML = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // Paragraphs, line breaks and clickable links, with everything else shown as plain text
  function formatText(text) {
    return String(text).trim().split(/\n\s*\n/).map(para => {
      const html = escapeHTML(para)
        .replace(/(https?:\/\/[^\s<]+[^\s<.,;:!?)\]'"])/g, '<a href="$1" target="_blank" rel="noopener">$1</a>')
        .replace(/\n/g, '<br>');
      return `<p>${html}</p>`;
    }).join('');
  }

  function formatDate(iso) {
    const d = new Date(iso);
    const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
    return `${months[d.getMonth()]} ${String(d.getDate()).padStart(2, '0')}, ${d.getFullYear()}`;
  }

  // Database row -> the shape renderPost() draws
  const fromRow = r => ({
    id: r.id,
    date: r.created_at,
    title: r.title,
    text: r.body,
    images: r.images || [],
    video: r.video,
    link: r.link_url ? { url: r.link_url, title: r.link_title, note: r.link_note } : null,
  });

  // Turns a YouTube / Vimeo link into an embedded player, or a file into a <video>
  function videoHTML(src) {
    const yt = src.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{11})/);
    if (yt) return `<div class="post-video"><iframe src="https://www.youtube-nocookie.com/embed/${yt[1]}" title="YouTube video" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowfullscreen loading="lazy"></iframe></div>`;
    const vimeo = src.match(/vimeo\.com\/(?:video\/)?(\d+)/);
    if (vimeo) return `<div class="post-video"><iframe src="https://player.vimeo.com/video/${vimeo[1]}" title="Vimeo video" allow="fullscreen; picture-in-picture" allowfullscreen loading="lazy"></iframe></div>`;
    return `<video class="post-video-file" src="${escapeHTML(src)}" controls preload="metadata" playsinline></video>`;
  }

  function linkHTML(link) {
    if (typeof link === 'string') link = { url: link };
    let domain = '';
    try { domain = new URL(link.url).hostname.replace(/^www\./, ''); } catch { domain = link.url; }
    return `<a class="post-link" href="${escapeHTML(link.url)}" target="_blank" rel="noopener">
      <span class="post-link-domain">&#8599; ${escapeHTML(domain)}</span>
      <span class="post-link-title">${escapeHTML(link.title || link.url)}</span>
      ${link.note ? `<span class="post-link-note">${escapeHTML(link.note)}</span>` : ''}
    </a>`;
  }

  function renderPost(post) {
    const el = document.createElement('article');
    el.className = 'post';
    const images = [].concat(post.images || post.image || []);
    const links = post.link ? [post.link] : [];
    const videos = [].concat(post.videos || post.video || []);

    el.innerHTML = `
      <header class="post-head"><span class="post-date">&gt; ${formatDate(post.date)}</span>${loggedIn ? '<button class="post-delete">[ delete ]</button>' : ''}</header>
      ${post.title ? `<h2 class="post-title">${escapeHTML(post.title)}</h2>` : ''}
      ${post.text ? `<div class="post-text">${formatText(post.text)}</div>` : ''}
      ${images.length ? `<div class="post-images count-${Math.min(images.length, 4)}"></div>` : ''}
      ${videos.map(videoHTML).join('')}
      ${links.map(linkHTML).join('')}`;

    if (images.length) {
      const box = el.querySelector('.post-images');
      const items = images.map(src => ({ src, caption: post.title || '' }));
      images.forEach((src, i) => {
        const img = document.createElement('img');
        img.src = src;
        img.alt = post.title || 'photo';
        img.loading = 'lazy';
        img.addEventListener('click', () => Viewer.open(items, i));
        box.appendChild(img);
      });
    }
    if (loggedIn) el.querySelector('.post-delete').addEventListener('click', () => deletePost(post, el));
    return el;
  }

  // Only works when you're logged in as the site owner (the database checks)
  async function deletePost(post, el) {
    if (!confirm('Delete this post? This cannot be undone.')) return;
    const { error } = await db.from('posts').delete().eq('id', post.id);
    if (error) return alert('Could not delete: ' + error.message);
    // also remove its uploaded files from storage
    const marker = `/${MEDIA_BUCKET}/`;
    const paths = [].concat(post.images, post.video || [])
      .filter(u => u && u.includes(marker))
      .map(u => decodeURIComponent(u.split(marker)[1]));
    if (paths.length) await db.storage.from(MEDIA_BUCKET).remove(paths);
    el.remove();
  }

  const more = document.createElement('button');
  more.className = 'feed-more';
  more.textContent = '[ load older posts ]';
  more.addEventListener('click', showMore);

  async function showMore() {
    more.disabled = true;
    const { data, error } = await db.from('posts').select('*')
      .order('created_at', { ascending: false })
      .range(shown, shown + PAGE_SIZE);          // asks for one extra to know if there's more
    more.disabled = false;
    if (error) {
      feed.innerHTML = `<div class="placeholder"><p>[ FEED OFFLINE ]</p><p>${escapeHTML(error.message)}</p></div>`;
      return;
    }
    if (!shown && !data.length) {
      feed.innerHTML = '<div class="placeholder"><p>[ NO POSTS YET ]</p></div>';
      return;
    }
    data.slice(0, PAGE_SIZE).forEach(r => feed.insertBefore(renderPost(fromRow(r)), more));
    shown += PAGE_SIZE;
    more.hidden = data.length <= PAGE_SIZE;
  }

  (async () => {
    const { data } = await db.auth.getSession();
    loggedIn = Boolean(data.session);
    if (loggedIn) {
      const bar = document.createElement('a');
      bar.className = 'feed-new';
      bar.href = 'post.html';
      bar.textContent = '[ + new post ]';
      feed.before(bar);
    }
    feed.appendChild(more);
    more.hidden = true;
    showMore();
  })();
})();
