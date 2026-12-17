// Member 3: logic for admin/photographers.html.

const content = document.getElementById('content');
const form = document.getElementById('photographer-form');
const formError = document.getElementById('form-error');
const saveButton = document.getElementById('save-button');
const cancelButton = document.getElementById('cancel-button');

let photographers = [];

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
    photographers = await api.get('/photographers');

    if (photographers.length === 0) {
      content.innerHTML = '<p>No photographers available.</p>';
      return;
    }

    content.innerHTML = `
      <div class="table-wrapper">
        <table class="photographers-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Photo</th>
              <th>Name</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            ${photographers.map(p => `
              <tr>
                <td>${Number(p.id)}</td>

                <td>
                  <img class="admin-photographer-photo"
                       src="${safePhoto(p.photo_url)}"
                       alt="${escapeHtml(p.name)}">
                </td>

                <td>${escapeHtml(p.name)}</td>
                <td>${escapeHtml(p.email || '-')}</td>
                <td>${escapeHtml(p.phone || '-')}</td>

                <td>
                  <div class="table-actions">
                    <button class="edit-button"
                            data-id="${Number(p.id)}">
                      Edit
                    </button>

                    <button class="delete-button"
                            data-id="${Number(p.id)}">
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;

    document.querySelectorAll('.admin-photographer-photo').forEach(img => {
      img.addEventListener('error', function () {
        this.src = '/images/favicon.svg';
      }, { once: true });
    });

    document.querySelectorAll('.edit-button').forEach(button => {
      button.addEventListener('click', function () {
        editPhotographer(Number(this.dataset.id));
      });
    });

    document.querySelectorAll('.delete-button').forEach(button => {
      button.addEventListener('click', function () {
        confirmDelete(Number(this.dataset.id), this);
      });
    });

  } catch (e) {
    content.innerHTML = '';
    showMessage(e.message, 'error');
  }
}

function validatePhotographer(data) {
  if (!data.name) {
    return 'Name is required.';
  }

  if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    return 'Please enter a valid email.';
  }

  if (data.phone && !/^01[0-9]{9}$/.test(data.phone)) {
    return 'Phone must contain 11 digits and start with 01.';
  }

  if (data.photo_url) {
    try {
      const url = new URL(data.photo_url);

      if (url.protocol !== 'http:' && url.protocol !== 'https:') {
        return 'Please enter a valid photo URL.';
      }

    } catch (e) {
      return 'Please enter a valid photo URL.';
    }
  }

  return '';
}

form.addEventListener('submit', async function (e) {
  e.preventDefault();

  formError.textContent = '';
  document.getElementById('message').innerHTML = '';

  const id = document.getElementById('photographer-id').value;

  const data = {
    name: document.getElementById('name').value.trim(),
    email: document.getElementById('email').value.trim(),
    phone: document.getElementById('phone').value.trim(),
    photo_url: document.getElementById('photo-url').value.trim(),
    bio: document.getElementById('bio').value.trim()
  };

  const error = validatePhotographer(data);

  if (error) {
    formError.textContent = error;
    return;
  }

  saveButton.disabled = true;
  cancelButton.disabled = true;
  saveButton.textContent = 'Saving...';

  try {
    if (id) {
      await api.put('/photographers/' + id, data);
      showMessage('Photographer updated successfully.');
    } else {
      await api.post('/photographers', data);
      showMessage('Photographer added successfully.');
    }

    resetForm();
    await loadPhotographers();

  } catch (e) {
    formError.textContent = e.message;

  } finally {
    saveButton.disabled = false;
    cancelButton.disabled = false;

    saveButton.textContent =
      document.getElementById('photographer-id').value
        ? 'Update Photographer'
        : 'Add Photographer';
  }
});

function editPhotographer(id) {
  if (saveButton.disabled) {
    return;
  }

  const p = photographers.find(item => Number(item.id) === id);

  if (!p) {
    showMessage('Photographer not found.', 'error');
    return;
  }

  document.getElementById('photographer-id').value = p.id;
  document.getElementById('name').value = p.name || '';
  document.getElementById('email').value = p.email || '';
  document.getElementById('phone').value = p.phone || '';
  document.getElementById('photo-url').value = p.photo_url || '';
  document.getElementById('bio').value = p.bio || '';

  document.getElementById('form-title').textContent = 'Edit Photographer';

  saveButton.textContent = 'Update Photographer';
  cancelButton.hidden = false;
  formError.textContent = '';

  document.querySelector('.photographer-form-section')
    .scrollIntoView({ behavior: 'smooth' });
}

function resetForm() {
  form.reset();

  document.getElementById('photographer-id').value = '';
  document.getElementById('form-title').textContent = 'Add Photographer';

  saveButton.textContent = 'Add Photographer';
  cancelButton.hidden = true;
  formError.textContent = '';
}

cancelButton.addEventListener('click', resetForm);

function confirmDelete(id, button) {
  if (button.dataset.confirm === 'true') {
    deletePhotographer(id, button);
    return;
  }

  button.dataset.confirm = 'true';
  button.textContent = 'Confirm Delete';

  setTimeout(function () {
    if (!button.disabled) {
      button.dataset.confirm = 'false';
      button.textContent = 'Delete';
    }
  }, 5000);
}

async function deletePhotographer(id, button) {
  button.disabled = true;
  button.textContent = 'Deleting...';

  try {
    await api.delete('/photographers/' + id);

    showMessage('Photographer deleted successfully.');

    if (document.getElementById('photographer-id').value === String(id)) {
      resetForm();
    }

    await loadPhotographers();

  } catch (e) {
    showMessage(e.message, 'error');

    button.disabled = false;
    button.dataset.confirm = 'false';
    button.textContent = 'Delete';
  }
}

loadPhotographers();