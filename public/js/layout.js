// Renders the shared navbar, admin bar and footer into every page.
// Pages need: <div id="navbar"></div> ... <div id="footer"></div>
// Admin pages also set <body data-admin="true">.
(function () {
  const publicLinks = [
    ['Home', '/home.html'], ['Packages', '/packages.html'], ['Photographers', '/photographers.html'],
    ['Portfolio', '/portfolio.html'], ['Book a session', '/book.html'], ['My bookings', '/my-bookings.html'],
    ['About & contact', '/about.html']
  ];
  const adminLinks = [
    ['Dashboard', '/admin/dashboard.html'], ['Packages', '/admin/packages.html'], ['Bookings', '/admin/bookings.html'],
    ['Photographers', '/admin/photographers.html'], ['Messages', '/admin/messages.html'], ['Portfolio', '/admin/portfolio.html']
  ];
  const here = location.pathname;
  const a = (arr, cls) => arr.map(([t, h]) => `<a class="${cls}${here === h ? ' active' : ''}" href="${h}">${t}</a>`).join('');

  const nav = document.getElementById('navbar');
  if (nav) {
    let html = `<nav class="navbar"><div class="inner"><a class="brand" href="/home.html">📷 Photo Studio</a>${a(publicLinks, 'link')}<a class="link" href="/admin/dashboard.html">Admin</a></div></nav>`;
    if (document.body.dataset.admin) html += `<div class="adminbar"><div class="inner">${a(adminLinks, '')}</div></div>`;
    nav.innerHTML = html;
  }
  const foot = document.getElementById('footer');
  if (foot) foot.innerHTML = `<div class="footer">© ${new Date().getFullYear()} Photo Studio. Project 25.</div>`;
})();
