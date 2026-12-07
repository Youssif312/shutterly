// Member 1: logic for admin/packages.html. Full CRUD for packages, no alerts, no reloads.
(function () {
  const form = document.getElementById('package-form');
  const tbody = document.getElementById('content');
  const formTitle = document.getElementById('form-title');
  const saveBtn = document.getElementById('save-btn');
  const cancelBtn = document.getElementById('cancel-btn');

  let packages = [];
  let editingId = null;   // id being edited, or null when adding
  let deletingId = null;  // id waiting for the "Confirm delete" click

  const label = (c) => c.charAt(0).toUpperCase() + c.slice(1);
  const field = (name) => form.elements[name]; // form.elements avoids clashing with form.name

  /* ---------- form helpers ---------- */
  function clearErrors() {
    form.querySelectorAll('.field-error').forEach((el) => { el.textContent = ''; });
    form.querySelectorAll('.invalid').forEach((el) => el.classList.remove('invalid'));
  }

  function setError(name, text) {
    const small = form.querySelector(`[data-error-for="${name}"]`);
    if (small) small.textContent = text;
    field(name).classList.add('invalid');
  }

  // Returns { payload, ok }. Shows an error under every bad field.
  function validate() {
    clearErrors();
    const v = {
      photographer_id: field('photographer_id').value,
      name: field('name').value.trim(),
      description: field('description').value.trim(),
      category: field('category').value,
      price: field('price').value.trim(),
      hours: field('hours').value.trim(),
      image_url: field('image_url').value.trim()
    };
    let ok = true;
    const fail = (name, text) => { setError(name, text); ok = false; };

    if (!v.photographer_id) fail('photographer_id', 'Choose a photographer.');
    if (!v.category) fail('category', 'Choose a category.');
    if (!v.name) fail('name', 'Enter a package name.');
    else if (v.name.length > 150) fail('name', 'Name must be 150 characters or fewer.');
    if (v.price === '' || isNaN(Number(v.price)) || Number(v.price) <= 0) fail('price', 'Price must be greater than 0.');
    if (v.hours === '' || !/^\d+$/.test(v.hours) || Number(v.hours) < 1) fail('hours', 'Hours must be a whole number, 1 or more.');
    if (v.image_url && !/^https?:\/\/\S+$/i.test(v.image_url)) fail('image_url', 'Image link must start with http:// or https://');

    return {
      ok,
      payload: {
        photographer_id: Number(v.photographer_id),
        name: v.name,
        description: v.description,
        category: v.category,
        price: Number(v.price),
        hours: Number(v.hours),
        image_url: v.image_url
      }
    };
  }

  function resetForm() {
    editingId = null;
    form.reset();
    clearErrors();
    formTitle.textContent = 'Add a package';
    saveBtn.textContent = 'Add package';
    cancelBtn.classList.add('hidden');
  }

  function startEdit(id) {
    const p = packages.find((x) => x.id === id);
    if (!p) return;
    editingId = id;
    clearErrors();
    field('photographer_id').value = p.photographer_id;
    field('category').value = p.category;
    field('name').value = p.name;
    field('price').value = p.price;
    field('hours').value = p.hours;
    field('image_url').value = p.image_url || '';
    field('description').value = p.description || '';
    formTitle.textContent = `Edit package #${p.id}`;
    saveBtn.textContent = 'Save changes';
    cancelBtn.classList.remove('hidden');
    document.getElementById('message').innerHTML = '';
    form.scrollIntoView({ behavior: 'smooth', block: 'start' });
    field('name').focus();
  }

  /* ---------- table ---------- */
  function actionsCell(p) {
    if (deletingId === p.id) {
      return `<button class="btn small danger" data-action="confirm-delete" data-id="${p.id}">Confirm delete</button>
              <button class="btn small secondary" data-action="cancel-delete" data-id="${p.id}">Keep</button>`;
    }
    return `<button class="btn small secondary" data-action="edit" data-id="${p.id}">Edit</button>
            <button class="btn small danger" data-action="delete" data-id="${p.id}">Delete</button>`;
  }

  function renderTable() {
    if (!packages.length) {
      tbody.innerHTML = '<tr><td colspan="7">No packages yet. Add the first one above.</td></tr>';
      return;
    }
    tbody.innerHTML = packages.map((p) => `
      <tr>
        <td>${p.image_url ? `<img class="thumb" src="${escapeHtml(p.image_url)}" alt="">` : '<span class="thumb empty"></span>'}</td>
        <td>${escapeHtml(p.name)}</td>
        <td>${escapeHtml(p.photographer_name)}</td>
        <td><span class="badge">${escapeHtml(label(p.category))}</span></td>
        <td>${money(p.price)}</td>
        <td>${p.hours}</td>
        <td class="actions">${actionsCell(p)}</td>
      </tr>`).join('');
  }

  async function loadPackages() {
    try {
      packages = await api.get('/packages');
      renderTable();
    } catch (e) {
      tbody.innerHTML = '<tr><td colspan="7">Could not load packages.</td></tr>';
      showMessage(e.message, 'error');
    }
  }

  /* ---------- events ---------- */
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const { ok, payload } = validate();
    if (!ok) {
      showMessage('Please fix the highlighted fields.', 'error');
      return;
    }
    const wasEditing = editingId !== null;
    saveBtn.disabled = true;
    try {
      if (wasEditing) await api.put(`/packages/${editingId}`, payload);
      else await api.post('/packages', payload);
      resetForm();
      showMessage(wasEditing ? 'Package updated.' : 'Package added.', 'success');
      await loadPackages();
    } catch (err) {
      const extra = err.details && err.details.length ? ' ' + err.details.join(' ') : '';
      showMessage(err.message + extra, 'error');
    } finally {
      saveBtn.disabled = false;
    }
  });

  cancelBtn.addEventListener('click', () => {
    resetForm();
    showMessage('Editing cancelled.', 'success');
  });

  tbody.addEventListener('click', async (e) => {
    const btn = e.target.closest('button[data-action]');
    if (!btn) return;
    const id = Number(btn.dataset.id);
    const action = btn.dataset.action;

    if (action === 'edit') return startEdit(id);
    if (action === 'delete') { deletingId = id; return renderTable(); }
    if (action === 'cancel-delete') { deletingId = null; return renderTable(); }

    if (action === 'confirm-delete') {
      btn.disabled = true;
      try {
        await api.delete(`/packages/${id}`);
        deletingId = null;
        if (editingId === id) resetForm();
        showMessage('Package deleted. Its existing bookings were kept.', 'success');
        await loadPackages();
      } catch (err) {
        deletingId = null;
        renderTable();
        showMessage(err.message, 'error');
      }
    }
  });

  async function init() {
    try {
      const options = await api.get('/packages/form-options');
      options.photographers.forEach((ph) => {
        const opt = document.createElement('option');
        opt.value = ph.id;
        opt.textContent = ph.name;
        field('photographer_id').appendChild(opt);
      });
      options.categories.forEach((c) => {
        const opt = document.createElement('option');
        opt.value = c;
        opt.textContent = label(c);
        field('category').appendChild(opt);
      });
    } catch (e) {
      showMessage(e.message, 'error');
    }
    loadPackages();
  }

  init();
})();