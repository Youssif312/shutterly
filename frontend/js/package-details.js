// Member 1: logic for package-details.html. Reads ?id= and loads the package from the API.
(function () {
  const content = document.getElementById('content');
  const relatedSection = document.getElementById('related-section');
  const relatedBox = document.getElementById('related');

  const label = (c) => c.charAt(0).toUpperCase() + c.slice(1);
  const hoursText = (h) => `${h} ${h === 1 ? 'hour' : 'hours'}`;

  function renderDetails(p) {
    document.title = `${p.name} | Shutterly`;
    const image = p.image_url
      ? `<img class="detail-image" src="${escapeHtml(p.image_url)}" alt="${escapeHtml(p.name)}">`
      : '<div class="detail-image no-image">No photo</div>';
    const extraRate = money(p.price / p.hours);
    content.innerHTML = `
      <article class="details">
        ${image}
        <div class="details-info">
          <span class="badge">${escapeHtml(label(p.category))}</span>
          <h1>${escapeHtml(p.name)}</h1>
          <p class="price">${money(p.price)}</p>
          <p>${p.description ? escapeHtml(p.description) : 'No description provided.'}</p>
          <table class="facts">
            <tbody>
              <tr><th>Photographer</th><td>${escapeHtml(p.photographer_name)}</td></tr>
              <tr><th>Included time</th><td>${hoursText(p.hours)}</td></tr>
              <tr><th>Extra hours</th><td>${extraRate} per extra hour</td></tr>
              <tr><th>Category</th><td>${escapeHtml(label(p.category))}</td></tr>
            </tbody>
          </table>
          <a class="btn" href="/book.html?package_id=${p.id}">Book this package</a>
        </div>
      </article>`;
  }

  function renderRelated(list) {
    if (!list.length) return;
    relatedBox.innerHTML = list.map((p) => `
      <article class="card">
        <a href="/package-details.html?id=${p.id}">${p.image_url ? `<img src="${escapeHtml(p.image_url)}" alt="${escapeHtml(p.name)}" loading="lazy">` : '<div class="no-image">No photo</div>'}</a>
        <div class="body">
          <h3><a href="/package-details.html?id=${p.id}">${escapeHtml(p.name)}</a></h3>
          <p class="price">${money(p.price)}</p>
        </div>
      </article>`).join('');
    relatedSection.classList.remove('hidden');
  }

  async function load() {
    const id = qs('id');
    if (!id || !/^\d+$/.test(id)) {
      content.innerHTML = '';
      showMessage('No package selected. Choose one from the packages page.', 'error');
      return;
    }
    try {
      const pkg = await api.get(`/packages/${id}`);
      renderDetails(pkg);
      const same = await api.get(`/packages?category=${encodeURIComponent(pkg.category)}`);
      renderRelated(same.filter((p) => p.id !== pkg.id).slice(0, 3));
    } catch (e) {
      content.innerHTML = '';
      showMessage(e.status === 404 ? 'This package does not exist or was removed.' : e.message, 'error');
    }
  }

  load();
})();