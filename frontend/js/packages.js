// Member 1: logic for packages.html. Search and filter packages without reloading the page.
(function () {
  const form = document.getElementById('filter-form');
  const content = document.getElementById('content');
  const countBox = document.getElementById('result-count');
  const categorySelect = document.getElementById('category');
  const resetBtn = document.getElementById('reset-btn');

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
          <a class="btn small" href="/package-details.html?id=${p.id}">View details</a>
        </div>
      </article>`;
  }

  // Returns a list of problems with the filter inputs (empty list = valid)
  function validate(values) {
    const errors = [];
    const min = values.min_price === '' ? null : Number(values.min_price);
    const max = values.max_price === '' ? null : Number(values.max_price);
    if (min !== null && (isNaN(min) || min < 0)) errors.push('Min price must be a number of 0 or more.');
    if (max !== null && (isNaN(max) || max < 0)) errors.push('Max price must be a number of 0 or more.');
    if (min !== null && max !== null && !isNaN(min) && !isNaN(max) && min > max) {
      errors.push('Min price cannot be higher than max price.');
    }
    return errors;
  }

  function readValues() {
    return {
      search: form.elements.search.value.trim(),
      category: form.elements.category.value,
      min_price: form.elements.min_price.value.trim(),
      max_price: form.elements.max_price.value.trim()
    };
  }

  async function loadPackages() {
    const values = readValues();
    const errors = validate(values);
    if (errors.length) {
      showMessage(errors.join(' '), 'error');
      return;
    }
    const params = new URLSearchParams();
    Object.entries(values).forEach(([k, v]) => { if (v !== '') params.set(k, v); });
    const query = params.toString();

    document.getElementById('message').innerHTML = '';
    history.replaceState(null, '', query ? `?${query}` : location.pathname);

    try {
      const packages = await api.get('/packages' + (query ? `?${query}` : ''));
      countBox.textContent = `${packages.length} ${packages.length === 1 ? 'package' : 'packages'} found`;
      content.innerHTML = packages.length
        ? packages.map(packageCard).join('')
        : '<p class="muted">No packages match these filters. Try clearing some of them.</p>';
    } catch (e) {
      countBox.textContent = '';
      content.innerHTML = '';
      showMessage(e.message, 'error');
    }
  }

  async function init() {
    try {
      const options = await api.get('/packages/form-options');
      options.categories.forEach((c) => {
        const opt = document.createElement('option');
        opt.value = c;
        opt.textContent = label(c);
        categorySelect.appendChild(opt);
      });
    } catch (e) {
      showMessage(e.message, 'error');
    }
    // Pre-fill the form from the URL (e.g. ?category=weddings from the home page)
    ['search', 'category', 'min_price', 'max_price'].forEach((name) => {
      const v = qs(name);
      if (v !== null) form.elements[name].value = v;
    });
    loadPackages();
  }

  form.addEventListener('submit', (e) => { e.preventDefault(); loadPackages(); });
  resetBtn.addEventListener('click', () => { form.reset(); loadPackages(); });

  init();
})();