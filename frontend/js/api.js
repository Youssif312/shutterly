// Shared fetch helper. Every page uses this instead of raw fetch().
// Throws Error(message) when the server returns { error: "..." } so you can do:
//   try { const pkgs = await api.get('/packages'); } catch (e) { showMessage(e.message, 'error'); }
const api = (() => {
  async function request(method, url, body) {
    const options = { method, headers: {} };
    if (body !== undefined) {
      options.headers['Content-Type'] = 'application/json';
      options.body = JSON.stringify(body);
    }
    let res;
    try {
      res = await fetch(url, options);
    } catch (e) {
      throw new Error('Cannot reach the server. Is it running?');
    }
    let data = null;
    try { data = await res.json(); } catch (e) { /* empty body */ }
    if (!res.ok) {
      const err = new Error((data && data.error) || 'Something went wrong');
      err.status = res.status;
      err.details = (data && data.details) || [];
      throw err;
    }
    return data;
  }
  return {
    get: (url) => request('GET', url),
    post: (url, body) => request('POST', url, body),
    put: (url, body) => request('PUT', url, body),
    patch: (url, body) => request('PATCH', url, body),
    delete: (url) => request('DELETE', url)
  };
})();

// Small shared helpers
function qs(name) { return new URLSearchParams(location.search).get(name); }
function money(n) { return Number(n).toLocaleString('en-EG', { maximumFractionDigits: 2 }) + ' EGP'; }
function escapeHtml(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
// Shows a message inside <div id="message"></div>
function showMessage(text, type = 'success') {
  const box = document.getElementById('message');
  if (!box) return console.error(text);
  box.innerHTML = `<div class="alert ${type}">${escapeHtml(text)}</div>`;
}
