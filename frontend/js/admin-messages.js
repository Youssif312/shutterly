// Member 4: logic for admin/messages.html. List, read/unread indicator, mark as read, delete. No alerts, no reloads.
(function () {
  const list = document.getElementById('content');
  const searchInput = document.getElementById('search');
  const tabs = document.querySelectorAll('.tab');
  const refreshBtn = document.getElementById('refresh-btn');

  let messages = [];      // every message from GET /messages
  let filter = 'all';     // 'all', 'unread' or 'read'
  let deletingId = null;  // id waiting for the "Confirm delete" click

  /* ---------- small helpers ---------- */
  // "Sara Ali" -> "SA"
  function initials(name) {
    return String(name).trim().split(/\s+/).filter(Boolean).slice(0, 2).map((w) => [...w][0] || '').join('').toUpperCase() || '?';
  }

  // "2026-12-12 00:48:16" -> "12 Dec 2026, 00:48"
  function formatDate(value) {
    const d = new Date(String(value).replace(' ', 'T'));
    if (isNaN(d)) return value;
    const date = d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
    const time = d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
    return `${date}, ${time}`;
  }

  /* ---------- statistics and tab counters ---------- */
  function updateCounts() {
    const unread = messages.filter((m) => !m.is_read).length;
    const read = messages.length - unread;
    document.getElementById('stat-total').textContent = messages.length;
    document.getElementById('stat-unread').textContent = unread;
    document.getElementById('stat-read').textContent = read;
    document.getElementById('count-all').textContent = messages.length;
    document.getElementById('count-unread').textContent = unread;
    document.getElementById('count-read').textContent = read;
  }

  /* ---------- list ---------- */
  // Messages that match the chosen tab and the search box
  function visibleMessages() {
    const term = searchInput.value.trim().toLowerCase();
    return messages.filter((m) => {
      if (filter === 'unread' && m.is_read) return false;
      if (filter === 'read' && !m.is_read) return false;
      if (!term) return true;
      return `${m.name} ${m.email} ${m.message}`.toLowerCase().includes(term);
    });
  }

  function actionsHtml(m) {
    if (deletingId === m.id) {
      return `<span class="confirm-text">Delete this message?</span>
              <button class="btn small danger" data-action="confirm-delete" data-id="${m.id}">Yes, delete</button>
              <button class="btn small secondary" data-action="cancel-delete" data-id="${m.id}">Keep</button>`;
    }
    const readBtn = m.is_read
      ? ''
      : `<button class="btn small" data-action="read" data-id="${m.id}">Mark as read</button>`;
    return `${readBtn}
            <a class="btn small secondary" href="mailto:${escapeHtml(m.email)}">Reply</a>
            <button class="btn small ghost-danger" data-action="delete" data-id="${m.id}">Delete</button>`;
  }

  function renderList() {
    const items = visibleMessages();
    if (!items.length) {
      list.innerHTML = '<p class="empty">No messages here.</p>';
      return;
    }
    list.innerHTML = items.map((m) => `
      <article class="message-card ${m.is_read ? 'is-read' : 'is-unread'}">
        <div class="avatar" aria-hidden="true">${escapeHtml(initials(m.name))}</div>
        <div class="message-body">
          <div class="message-head">
            <div>
              <h3>${escapeHtml(m.name)} ${m.is_read ? '' : '<span class="new-pill">New</span>'}</h3>
              <a class="email" href="mailto:${escapeHtml(m.email)}">${escapeHtml(m.email)}</a>
            </div>
            <time>${escapeHtml(formatDate(m.created_at))}</time>
          </div>
          <p class="message-text">${escapeHtml(m.message)}</p>
          <div class="message-actions">${actionsHtml(m)}</div>
        </div>
      </article>`).join('');
  }

  async function loadMessages() {
    try {
      messages = await api.get('/messages');
      updateCounts();
      renderList();
      return true;
    } catch (e) {
      list.innerHTML = '<p class="empty">Could not load messages.</p>';
      showMessage(e.message, 'error');
      return false;
    }
  }

  /* ---------- events ---------- */
  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      filter = tab.dataset.filter;
      tabs.forEach((t) => t.classList.toggle('active', t === tab));
      deletingId = null;
      renderList();
    });
  });

  searchInput.addEventListener('input', renderList);

  refreshBtn.addEventListener('click', async () => {
    deletingId = null;
    const ok = await loadMessages();
    if (ok) showMessage('Inbox refreshed.', 'success');
  });

  list.addEventListener('click', async (e) => {
    const btn = e.target.closest('button[data-action]');
    if (!btn) return;
    const id = Number(btn.dataset.id);
    const action = btn.dataset.action;

    if (action === 'delete') { deletingId = id; return renderList(); }
    if (action === 'cancel-delete') { deletingId = null; return renderList(); }

    if (action === 'read') {
      btn.disabled = true;
      try {
        await api.patch(`/messages/${id}`);
        showMessage('Message marked as read.', 'success');
        await loadMessages();
      } catch (err) {
        btn.disabled = false;
        showMessage(err.message, 'error');
      }
    }

    if (action === 'confirm-delete') {
      btn.disabled = true;
      try {
        await api.delete(`/messages/${id}`);
        deletingId = null;
        showMessage('Message deleted.', 'success');
        await loadMessages();
      } catch (err) {
        deletingId = null;
        renderList();
        showMessage(err.message, 'error');
      }
    }
  });

  loadMessages();
})();
