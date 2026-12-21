// ---------- Guestbook ----------
// Visitors sign with a name + message (saved in Supabase).
// When you're logged in, each entry gets a delete button.

(function () {
  const db = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
  const form = document.getElementById('sign-form');
  const status = document.getElementById('sign-status');
  const list = document.getElementById('entries');
  const PAGE_SIZE = 20;
  let shown = 0, loggedIn = false;

  const more = Object.assign(document.createElement('button'), { className: 'feed-more', textContent: '[ older entries ]', hidden: true });
  more.addEventListener('click', load);

  function formatDate(iso) {
    const d = new Date(iso);
    const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
    return `${months[d.getMonth()]} ${String(d.getDate()).padStart(2, '0')}, ${d.getFullYear()}`;
  }

  function entryEl(e) {
    const el = document.createElement('article');
    el.className = 'entry';
    const head = document.createElement('div');
    head.className = 'entry-head';
    head.append(
      Object.assign(document.createElement('span'), { className: 'entry-name', textContent: '> ' + e.name }),
      Object.assign(document.createElement('span'), { className: 'dim', textContent: formatDate(e.created_at) }),
    );
    if (loggedIn) {
      const del = Object.assign(document.createElement('button'), { className: 'post-delete', textContent: '[ delete ]' });
      del.addEventListener('click', async () => {
        if (!confirm(`Delete the entry from "${e.name}"?`)) return;
        const { error } = await db.from('guestbook').delete().eq('id', e.id);
        if (error) alert('Could not delete: ' + error.message); else el.remove();
      });
      head.appendChild(del);
    }
    const msg = Object.assign(document.createElement('p'), { className: 'entry-msg', textContent: e.message });
    el.append(head, msg);
    return el;
  }

  async function load() {
    const { data, error } = await db.from('guestbook').select('*')
      .order('created_at', { ascending: false }).range(shown, shown + PAGE_SIZE);
    if (error) {
      list.innerHTML = '';
      list.append(Object.assign(document.createElement('div'), { className: 'placeholder', textContent: '[ GUESTBOOK OFFLINE ] ' + error.message }));
      return;
    }
    if (!shown && !data.length) {
      list.append(Object.assign(document.createElement('p'), { className: 'dim empty', textContent: '// no one has signed yet. be the first!' }));
    }
    data.slice(0, PAGE_SIZE).forEach(e => list.insertBefore(entryEl(e), more));
    shown += PAGE_SIZE;
    more.hidden = data.length <= PAGE_SIZE;
  }

  form.addEventListener('submit', async ev => {
    ev.preventDefault();
    if (form.website.value) return;              // a bot filled the hidden field
    const name = form.name.value.trim(), message = form.message.value.trim();
    if (!name || !message) return;
    const button = form.querySelector('button');
    button.disabled = true;
    status.textContent = 'signing...';
    const { error } = await db.from('guestbook').insert({ name, message });
    button.disabled = false;
    if (error) { status.textContent = 'error: ' + error.message; return; }
    status.textContent = 'thanks for signing!';
    form.reset();
    list.querySelector('.empty')?.remove();
    // show it right away at the top
    list.prepend(entryEl({ name, message, created_at: new Date().toISOString() }));
  });

  (async () => {
    const { data } = await db.auth.getSession();
    loggedIn = Boolean(data.session);
    list.appendChild(more);
    load();
  })();
})();
