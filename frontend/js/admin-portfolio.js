// Member 5: logic for admin/portfolio.html. Use api.get/post/... from api.js. Validate forms and show errors on the page (no alerts).

const form = document.getElementById('add-form');
const photographerSelect = document.getElementById('photographer_id');
const categorySelect = document.getElementById('category');
const urlInput = document.getElementById('image_url');
const preview = document.getElementById('preview');
const filterSelect = document.getElementById('filter-photographer');
const tableBody = document.getElementById('images-table');

const URL_PATTERN = /^https?:\/\/\S+$/i;
let allImages = [];

// ---------- Fill the dropdowns: GET /portfolio/form-options ----------
async function loadFormOptions() {
  try {
    const { photographers, categories } = await api.get('/portfolio/form-options');
    const photographerOptions = photographers
      .map((p) => `<option value="${p.id}">${escapeHtml(p.name)}</option>`).join('');

    photographerSelect.innerHTML = '<option value="">Choose a photographer</option>' + photographerOptions;
    filterSelect.innerHTML = '<option value="">All photographers</option>' + photographerOptions;
    categorySelect.innerHTML = '<option value="">Choose a category</option>' +
      categories.map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join('');
  } catch (e) {
    showMessage(e.message, 'error');
  }
}

// ---------- Table: GET /portfolio ----------
async function loadImages() {
  try {
    allImages = await api.get('/portfolio');
    renderTable();
  } catch (e) {
    showMessage(e.message, 'error');
  }
}

function renderTable() {
  const id = filterSelect.value;
  const list = id ? allImages.filter((img) => String(img.photographer_id) === id) : allImages;

  if (list.length === 0) {
    tableBody.innerHTML = '<tr><td colspan="4">No images yet.</td></tr>';
    return;
  }
  tableBody.innerHTML = list.map((img) => `
    <tr>
      <td><a href="${escapeHtml(img.image_url)}" target="_blank" rel="noopener">
        <img class="thumb" src="${escapeHtml(img.image_url)}" alt="Portfolio image ${img.id}"></a></td>
      <td>${escapeHtml(img.photographer_name)}</td>
      <td class="capitalize">${escapeHtml(img.category)}</td>
      <td><button type="button" class="btn danger small" data-delete="${img.id}">Delete</button></td>
    </tr>`).join('');
}

filterSelect.addEventListener('change', renderTable);

// ---------- Live preview of the image link ----------
urlInput.addEventListener('input', () => {
  const url = urlInput.value.trim();
  if (URL_PATTERN.test(url)) {
    preview.src = url;
    preview.hidden = false;
  } else {
    preview.hidden = true;
  }
});
preview.addEventListener('error', () => { preview.hidden = true; });

// ---------- Validation: errors shown under each field ----------
function setFieldError(field, text) {
  document.getElementById(`err-${field}`).textContent = text;
}

function validate(body) {
  const errors = {
    photographer_id: body.photographer_id ? '' : 'Choose a photographer',
    category: body.category ? '' : 'Choose a category',
    image_url: !body.image_url ? 'Enter an image link'
      : URL_PATTERN.test(body.image_url) ? '' : 'The link must start with http:// or https://'
  };
  Object.entries(errors).forEach(([field, text]) => setFieldError(field, text));
  return Object.values(errors).every((text) => text === '');
}

// ---------- Add: POST /portfolio ----------
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const body = {
    photographer_id: photographerSelect.value,
    category: categorySelect.value,
    image_url: urlInput.value.trim()
  };

  if (!validate(body)) {
    showMessage('Please fix the errors in the form.', 'error');
    return;
  }

  try {
    const img = await api.post('/portfolio', body);
    showMessage(`Image added to ${img.photographer_name}'s portfolio.`);
    form.reset();
    preview.hidden = true;
    loadImages();
  } catch (err) {
    showMessage([err.message, ...err.details].join(' · '), 'error');
  }
});

// ---------- Delete: DELETE /portfolio/:id ----------
// No confirm() popup: the first click asks "Sure?", the second click deletes.
tableBody.addEventListener('click', async (e) => {
  const btn = e.target.closest('button[data-delete]');
  if (!btn) return;

  if (btn.dataset.confirming !== 'yes') {
    btn.dataset.confirming = 'yes';
    btn.textContent = 'Sure? Click again';
    // If the admin doesn't click again within 3 seconds, cancel
    setTimeout(() => {
      btn.dataset.confirming = '';
      btn.textContent = 'Delete';
    }, 3000);
    return;
  }

  try {
    const res = await api.delete(`/portfolio/${btn.dataset.delete}`);
    showMessage(res.message);
    loadImages();
  } catch (err) {
    showMessage(err.message, 'error');
  }
});

loadFormOptions();
loadImages();
