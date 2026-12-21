// ---------- Shared layout: banner + left sidebar ----------
// Every page (except the terminal) loads this file, so the sidebar and
// banner only need to be edited here.

// ✏️ Change the banner message here:
const BANNER_MESSAGE = 'hello, world!';

// ✏️ Sidebar tabs: [label, page file]
const TABS = [
  ['Home', 'home.html'],
  ['About Me', 'about.html'],
  ['Projects', 'projects.html'],
  ['Interests', 'interests.html'],
  ['Links', 'links.html'],
  ['Pictures', 'pictures.html'],
];

(function () {
  const current = location.pathname.split('/').pop() || 'home.html';

  // Banner
  const banner = document.createElement('div');
  banner.className = 'banner';
  banner.innerHTML = '<span class="banner-text"></span>';
  banner.querySelector('.banner-text').textContent = BANNER_MESSAGE;

  // Sidebar
  const nav = document.createElement('nav');
  nav.className = 'sidebar';
  nav.innerHTML = `
    <a class="site-name" href="home.html">BOBBY<span class="blink">_</span></a>
    <button class="menu-toggle" aria-label="Toggle menu">[ menu ]</button>
    <ul></ul>
    <a class="back-to-terminal" href="index.html">&lt; logout</a>`;
  const list = nav.querySelector('ul');
  TABS.forEach(([label, href]) => {
    const li = document.createElement('li');
    const a = document.createElement('a');
    a.href = href;
    a.textContent = label;
    if (href === current) a.classList.add('active');
    li.appendChild(a);
    list.appendChild(li);
  });
  nav.querySelector('.menu-toggle').addEventListener('click', () => nav.classList.toggle('open'));

  document.body.prepend(nav);
  document.body.prepend(banner);
})();
