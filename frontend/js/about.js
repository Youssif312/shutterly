// Member 4: logic for about.html. Contact form: validate, then POST /messages. No alerts, no reloads.
(function () {
  const form = document.getElementById('contact-form');
  const sendBtn = document.getElementById('send-btn');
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

  // Letters (English or Arabic), spaces, hyphens and apostrophes; must start with a letter
  const NAME_REGEX = /^\p{L}[\p{L}\p{M}\s'-]*$/u;
  const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@([a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}$/;
  const MAX_MESSAGE_LENGTH = 1000;

  function isStrictEmail(email) {
    if (!EMAIL_REGEX.test(email)) return false;
    if (email.includes('..') || email.startsWith('.') || email.includes('.@')) return false;
    return true;
  }

  // Returns { ok, payload }. Shows an error under every bad field.
  function validate() {
    clearErrors();
    const payload = {
      name: field('name').value.trim(),
      email: field('email').value.trim(),
      message: field('message').value.trim()
    };
    let ok = true;
    const fail = (name, text) => { setError(name, text); ok = false; };

    if (!payload.name) fail('name', 'Enter your name.');
    else if (payload.name.length < 2) fail('name', 'Name must be at least 2 characters.');
    else if (payload.name.length > 100) fail('name', 'Name must be 100 characters or fewer.');
    else if (!NAME_REGEX.test(payload.name)) fail('name', 'Name must contain letters only (no numbers or symbols).');

    if (!payload.email) fail('email', 'Enter your email.');
    else if (payload.email.length > 150) fail('email', 'Email must be 150 characters or fewer.');
    else if (!isStrictEmail(payload.email)) fail('email', 'Enter a valid email, like name@example.com');

    if (!payload.message) fail('message', 'Write your message.');
    else if (payload.message.length > MAX_MESSAGE_LENGTH) fail('message', `Message must be ${MAX_MESSAGE_LENGTH} characters or fewer.`);

    return { ok, payload };
  }

  /* ---------- events ---------- */
  form.addEventListener('submit', async (e) => {
    e.preventDefault(); // stop the browser from reloading the page
    const { ok, payload } = validate();
    if (!ok) {
      showMessage('Please fix the highlighted fields.', 'error');
      return;
    }

    sendBtn.disabled = true;
    try {
      const result = await api.post('/messages', payload);
      form.reset();
      showMessage(`Thank you! Your message was sent (number ${result.id}). We will reply by email.`, 'success');
    } catch (err) {
      const extra = err.details && err.details.length ? ' ' + err.details.join('. ') : '';
      showMessage(err.message + extra, 'error');
    } finally {
      sendBtn.disabled = false;
    }
  });

  // Live character counter under the message box
  const charCount = document.getElementById('char-count');
  function updateCount() {
    const length = field('message').value.length;
    charCount.textContent = `${length} / 1000`;
    charCount.classList.toggle('near-limit', length > 900);
  }

  // Remove a field's error as soon as the user starts fixing it
  form.addEventListener('input', (e) => {
    const name = e.target.name;
    if (!name) return;
    e.target.classList.remove('invalid');
    const small = form.querySelector(`[data-error-for="${name}"]`);
    if (small) small.textContent = '';
    if (name === 'message') updateCount();
  });

  // form.reset() does not fire 'input', so reset the counter too
  form.addEventListener('reset', () => setTimeout(updateCount));
})();
