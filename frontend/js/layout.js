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
})();
