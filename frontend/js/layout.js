// Renders the navbar and footer into every page.
// Pages need: <div id="navbar"></div> ... <div id="footer"></div>
// Admin pages set <body data-admin="true"> and get their OWN navbar.
// The user navbar has no link to the admin side (open /admin/dashboard.html directly).
(function () {
  const userLinks = [
    ['Home', '/index.html'], ['Packages', '/packages.html'], ['Photographers', '/photographers.html'],
    ['Portfolio', '/portfolio.html'], ['Book a session', '/book.html'], ['My bookings', '/my-bookings.html'],
    ['About & contact', '/about.html']
  ];
  const adminLinks = [
    ['Dashboard', '/admin/dashboard.html'], ['Packages', '/admin/packages.html'], ['Bookings', '/admin/bookings.html'],
    ['Photographers', '/admin/photographers.html'], ['Messages', '/admin/messages.html'], ['Portfolio', '/admin/portfolio.html']
  ];
  const here = location.pathname;
  const isAdmin = !!document.body.dataset.admin;
  const links = (arr) => arr.map(([t, h]) => `<a class="link${here === h ? ' active' : ''}" href="${h}">${t}</a>`).join('');

  const nav = document.getElementById('navbar');
  if (nav) {
    nav.innerHTML = isAdmin
      ? `<nav class="navbar admin"><div class="inner"><a class="brand" href="/admin/dashboard.html">⚙️ Shutterly Admin</a>${links(adminLinks)}<a class="link" href="/index.html">View website</a></div></nav>`
      : `<nav class="navbar"><div class="inner"><a class="brand" href="/index.html">📷 Shutterly</a>${links(userLinks)}</div></nav>`;
  }
  const foot = document.getElementById('footer');
  if (foot) foot.innerHTML = `<div class="footer">© ${new Date().getFullYear()} Shutterly. Project 25.</div>`;

  // Easter egg: hold A + N together for 5 seconds, then enter the password to open the admin dashboard
  const EGG_PASSWORD = '1234';
  const held = new Set();
  let eggTimer = null;
  let eggOpen = false;

  function stopEgg() {
    clearTimeout(eggTimer);
    eggTimer = null;
  }

  function showEggPrompt() {
    if (eggOpen) return;
    eggOpen = true;

    const css = document.createElement('link');
    css.rel = 'stylesheet';
    css.href = '/css/egg.css';
    document.head.appendChild(css);

    const overlay = document.createElement('div');
    overlay.className = 'egg-overlay';
    overlay.innerHTML = `
      <div class="egg-box">
        <h2>Enter password</h2>
        <input type="password" class="egg-input" autocomplete="off">
        <div class="egg-error"></div>
        <div class="egg-actions">
          <button type="button" class="btn secondary small egg-cancel">Cancel</button>
          <button type="button" class="btn small egg-ok">Open</button>
        </div>
      </div>`;
    document.body.appendChild(overlay);

    const input = overlay.querySelector('.egg-input');
    const error = overlay.querySelector('.egg-error');

    function close() {
      overlay.remove();
      css.remove();
      eggOpen = false;
    }
    function submit() {
      if (input.value === EGG_PASSWORD) {
        location.href = '/admin/dashboard.html';
      } else {
        error.textContent = 'Wrong password';
        input.value = '';
        input.focus();
      }
    }

    // Ignore auto-repeat so the still-held A/N keys don't type into the box
    input.addEventListener('keydown', (e) => {
      if (e.repeat) e.preventDefault();
      if (e.key === 'Enter') submit();
      if (e.key === 'Escape') close();
    });
    overlay.querySelector('.egg-ok').addEventListener('click', submit);
    overlay.querySelector('.egg-cancel').addEventListener('click', close);
    overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });
    input.focus();
  }

  document.addEventListener('keydown', (e) => {
    if (eggOpen) return;
    // Don't trigger while the user is typing in a form
    const tag = (e.target.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select' || e.target.isContentEditable) return;

    if (e.code !== 'KeyA' && e.code !== 'KeyN') return;
    held.add(e.code);

    if (held.has('KeyA') && held.has('KeyN') && !eggTimer) {
      eggTimer = setTimeout(() => {
        eggTimer = null;
        held.clear();
        showEggPrompt();
      }, 5000);
    }
  });

  document.addEventListener('keyup', (e) => {
    held.delete(e.code);
    if (!(held.has('KeyA') && held.has('KeyN'))) stopEgg();
  });

  window.addEventListener('blur', () => { held.clear(); stopEgg(); });
})();