// ---------- Links directory ----------
// Links live in Supabase. When you're logged in (same login as posting),
// an "add a link" form and delete buttons appear on this page.

// ✏️ Categories (shown in alphabetical order on the page)
const LINK_CATEGORIES = [
  'games',
  'tech',
  'misc',
  'small internet',
  'articles and blogs',
  'tools',
  'online privacy',
];

LINK_CATEGORIES.sort((a, b) => a.localeCompare(b));

(function () {
  const db = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
  const list = document.getElementById('link-list');
  const jump = document.getElementById('link-jump');
  const form = document.getElementById('link-form');
  const status = document.getElementById('link-status');
  let loggedIn = false;

  const slug = c => 'cat-' + c.replace(/\W+/g, '-');

  // category dropdown + jump menu
  LINK_CATEGORIES.forEach(c => {
    form.category.add(new Option(c, c));
    const a = document.createElement('a');
    a.href = '#' + slug(c);
    a.textContent = c;
    jump.appendChild(a);
  });

  async function load() {
    const { data, error } = await db.from('links').select('*').order('name');
    if (error) {
      list.innerHTML = '';
      list.append(Object.assign(document.createElement('div'), { className: 'placeholder', textContent: '[ LINKS OFFLINE ] ' + error.message }));
      return;
    }
    list.innerHTML = '';
    // every category, A to Z (including any old ones no longer in the list)
    const cats = [...new Set(LINK_CATEGORIES.concat(data.map(l => l.category)))].sort((a, b) => a.localeCompare(b));
    cats.forEach(cat => {
      const section = document.createElement('section');
      section.className = 'link-section';
      section.id = slug(cat);
      const h = document.createElement('h2');
      h.textContent = '## ' + cat;
      section.appendChild(h);

      const items = data.filter(l => l.category === cat);
      if (!items.length) {
        section.append(Object.assign(document.createElement('p'), { className: 'dim', textContent: '// nothing here yet' }));
      }
      const ul = document.createElement('ul');
      items.forEach(link => {
        const li = document.createElement('li');
        const a = document.createElement('a');
        a.href = link.url;
        a.target = '_blank';
        a.rel = 'noopener';
        a.textContent = link.name;
        li.appendChild(a);
        if (link.description) {
          li.append(Object.assign(document.createElement('span'), { className: 'link-desc', textContent: link.description }));
        }
        if (loggedIn) {
          const del = Object.assign(document.createElement('button'), { className: 'post-delete', textContent: '[ delete ]' });
          del.addEventListener('click', async () => {
            if (!confirm(`Delete "${link.name}"?`)) return;
            const { error } = await db.from('links').delete().eq('id', link.id);
            if (error) alert('Could not delete: ' + error.message); else load();
          });
          li.appendChild(del);
        }
        ul.appendChild(li);
      });
      section.appendChild(ul);
      list.appendChild(section);
    });
  }

  form.addEventListener('submit', async e => {
    e.preventDefault();
    let url = form.url.value.trim();
    if (!/^https?:\/\//i.test(url)) url = 'https://' + url;   // allow typing just "example.com"
    status.textContent = 'saving...';
    const { error } = await db.from('links').insert({
      category: form.category.value,
      name: form.name.value.trim(),
      url,
      description: form.description.value.trim() || null,
    });
    if (error) { status.textContent = 'error: ' + error.message; return; }
    status.textContent = 'added!';
    const keep = form.category.value;
    form.reset();
    form.category.value = keep;          // stay on the same category for the next one
    load();
  });

  (async () => {
    const { data } = await db.auth.getSession();
    loggedIn = Boolean(data.session);
    form.hidden = !loggedIn;
    load();
  })();
})();
