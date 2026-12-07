// Member 5: logic for portfolio.html. Use api.get/post/... from api.js. Validate forms and show errors on the page (no alerts).

let images = [];       // the photos currently shown (after the filter)
let currentIndex = 0;  // which photo is open in the full-screen view

// ---------- Category filter buttons (categories come from the API) ----------
async function loadFilters() {
  try {
    const { categories } = await api.get('/portfolio/form-options');
    const all = ['all', ...categories];
    document.getElementById('filters').innerHTML = all.map((c) =>
      `<button type="button" class="btn small secondary" data-category="${escapeHtml(c)}">${escapeHtml(c)}</button>`
    ).join('');
    setActiveFilter('all');
  } catch (e) {
    showMessage(e.message, 'error');
  }
}

// The active button gets the main colour, the others stay "secondary"
function setActiveFilter(category) {
  document.querySelectorAll('#filters button').forEach((btn) => {
    btn.classList.toggle('secondary', btn.dataset.category !== category);
  });
}

document.getElementById('filters').addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-category]');
  if (!btn) return;
  setActiveFilter(btn.dataset.category);
  loadGallery(btn.dataset.category);
});

// ---------- Gallery: GET /portfolio or GET /portfolio?category=... ----------
async function loadGallery(category = 'all') {
  const gallery = document.getElementById('gallery');
  try {
    const url = category === 'all' ? '/portfolio' : `/portfolio?category=${encodeURIComponent(category)}`;
    images = await api.get(url);

    if (images.length === 0) {
      gallery.innerHTML = '<p>No photos in this category yet.</p>';
      return;
    }
    gallery.innerHTML = images.map((img, i) => `
      <button type="button" class="gallery-item" data-index="${i}">
        <img src="${escapeHtml(img.image_url)}" alt="${escapeHtml(img.category)} photo by ${escapeHtml(img.photographer_name)}" loading="lazy">
        <span class="tag">${escapeHtml(img.photographer_name)}</span>
      </button>`).join('');
  } catch (e) {
    showMessage(e.message, 'error');
    gallery.innerHTML = '';
  }
}

document.getElementById('gallery').addEventListener('click', (e) => {
  const item = e.target.closest('.gallery-item');
  if (item) openLightbox(Number(item.dataset.index));
});

// ---------- Full-screen view (lightbox) ----------
const lightbox = document.getElementById('lightbox');
const lbImg = document.getElementById('lb-img');
const lbCaption = document.getElementById('lb-caption');

function showImage(index) {
  // % makes it wrap around: after the last photo comes the first one
  currentIndex = (index + images.length) % images.length;
  const img = images[currentIndex];
  lbImg.src = img.image_url;
  lbImg.alt = `${img.category} photo by ${img.photographer_name}`;
  lbCaption.textContent = `${img.photographer_name} · ${img.category} (${currentIndex + 1} / ${images.length})`;
}

function openLightbox(index) {
  showImage(index);
  lightbox.hidden = false;
  document.body.classList.add('no-scroll');
}

function closeLightbox() {
  lightbox.hidden = true;
  document.body.classList.remove('no-scroll');
}

document.getElementById('lb-close').addEventListener('click', closeLightbox);
document.getElementById('lb-prev').addEventListener('click', () => showImage(currentIndex - 1));
document.getElementById('lb-next').addEventListener('click', () => showImage(currentIndex + 1));

// Clicking the dark background (not the photo) closes it
lightbox.addEventListener('click', (e) => {
  if (e.target === lightbox) closeLightbox();
});

// Keyboard: Esc closes, arrows move
document.addEventListener('keydown', (e) => {
  if (lightbox.hidden) return;
  if (e.key === 'Escape') closeLightbox();
  if (e.key === 'ArrowLeft') showImage(currentIndex - 1);
  if (e.key === 'ArrowRight') showImage(currentIndex + 1);
});

loadFilters();
loadGallery();
