// Member 3: logic for photographers.html.

const content = document.getElementById('content');

function safePhoto(url) {
  try {
    const photo = new URL(url);

    if (photo.protocol === 'http:' || photo.protocol === 'https:') {
      return escapeHtml(photo.href);
    }
  } catch (e) {
    return '/images/favicon.svg';
  }

  return '/images/favicon.svg';
}

async function loadPhotographers() {
  content.innerHTML = '<p>Loading photographers...</p>';

  try {
    const photographers = await api.get('/photographers');

    if (photographers.length === 0) {
      content.innerHTML = '<p>No photographers available.</p>';
      return;
    }

    content.innerHTML = `
      <div class="photographers-grid">
        ${photographers.map(p => `
          <article class="photographer-card">

            <img class="photographer-photo"
                 src="${safePhoto(p.photo_url)}"
                 alt="${escapeHtml(p.name)}">

            <div class="photographer-info">

              <h2>${escapeHtml(p.name)}</h2>

              <p>${escapeHtml(p.bio || 'No biography available.')}</p>

              <p><strong>Email:</strong>
                ${escapeHtml(p.email || 'Not available')}
              </p>

              <p><strong>Phone:</strong>
                ${escapeHtml(p.phone || 'Not available')}
              </p>

              <button class="view-packages"
                      data-id="${Number(p.id)}">
                View Packages
              </button>

              <div class="packages-list"
                   id="packages-${Number(p.id)}"
                   hidden>
              </div>

            </div>
          </article>
        `).join('')}
      </div>
    `;

    document.querySelectorAll('.photographer-photo').forEach(img => {
      img.addEventListener('error', function () {
        this.src = '/images/favicon.svg';
      }, { once: true });
    });

    document.querySelectorAll('.view-packages').forEach(button => {
      button.addEventListener('click', function () {
        loadPackages(this.dataset.id, this);
      });
    });

  } catch (e) {
    content.innerHTML = '';
    showMessage(e.message, 'error');
  }
}

async function loadPackages(id, button) {
  const box = document.getElementById('packages-' + id);

  if (!box.hidden) {
    box.hidden = true;
    button.textContent = 'View Packages';
    return;
  }

  box.hidden = false;
  button.textContent = 'Hide Packages';
  button.disabled = true;
  box.innerHTML = '<p>Loading packages...</p>';

  try {
    const packages = await api.get('/photographers/' + id + '/packages');

    if (packages.length === 0) {
      box.innerHTML = '<p>No packages available.</p>';
      return;
    }

    box.innerHTML = packages.map(p => `
      <div class="photographer-package">

        <h3>${escapeHtml(p.name)}</h3>

        <p>${escapeHtml(p.description || '')}</p>

        <p>Category: ${escapeHtml(p.category || '')}</p>

        <p>Duration: ${escapeHtml(p.hours)} hours</p>

        <p class="package-price">${money(p.price)}</p>

      </div>
    `).join('');

  } catch (e) {
    box.innerHTML = `<p>${escapeHtml(e.message)}</p>`;
  } finally {
    button.disabled = false;
  }
}

loadPhotographers();