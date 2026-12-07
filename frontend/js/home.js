// Member 1: logic for index.html. Loads categories and featured packages from the API.
(function () {
  const content = document.getElementById('content');
  const categoriesBox = document.getElementById('categories');
  const gallery = document.getElementById('hero-gallery');

  const label = (c) => c.charAt(0).toUpperCase() + c.slice(1);

  function packageCard(p) {
    const image = p.image_url
      ? `<img src="${escapeHtml(p.image_url)}" alt="${escapeHtml(p.name)}" loading="lazy">`
      : '<div class="no-image">No photo</div>';
    return `
      <article class="card package-card">
        <a href="/package-details.html?id=${p.id}">${image}</a>
        <div class="body">
          <span class="badge">${escapeHtml(label(p.category))}</span>
          <h3><a href="/package-details.html?id=${p.id}">${escapeHtml(p.name)}</a></h3>
          <p class="muted">By ${escapeHtml(p.photographer_name)} &middot; ${p.hours} ${p.hours === 1 ? 'hour' : 'hours'}</p>
          <p class="price">${money(p.price)}</p>
        </div>
      </article>`;
  }

  function renderCategories(categories, packages) {
    categoriesBox.innerHTML = categories.map((c) => {
      const count = packages.filter((p) => p.category === c).length;
      return `<a class="category-tile" href="/packages.html?category=${encodeURIComponent(c)}">
        <strong>${escapeHtml(label(c))}</strong>
        <span>${count} ${count === 1 ? 'package' : 'packages'}</span>
      </a>`;
    }).join('');
  }

  function renderGallery(packages) {
    gallery.innerHTML = packages
      .filter((p) => p.image_url)
      .slice(0, 3)
      .map((p) => `<img src="${escapeHtml(p.image_url)}" alt="">`)
      .join('');
  }

  async function load() {
    try {
      const [options, packages] = await Promise.all([
        api.get('/packages/form-options'),
        api.get('/packages')
      ]);
      renderCategories(options.categories, packages);
      renderGallery(packages);
      if (packages.length === 0) {
        content.innerHTML = '<p class="muted">No packages yet. Check back soon.</p>';
        return;
      }
      content.innerHTML = packages.slice(0, 3).map(packageCard).join('');
    } catch (e) {
      content.innerHTML = '';
      showMessage(e.message, 'error');
    }
  }

  load();
})();