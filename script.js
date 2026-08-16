const AUTH_USER = 'ConayCoto';
const AUTH_PASSWORD = 'HolaUnGusto';
const STORAGE_KEY = 'conaCotoBlogState';
const SHARED_DATA_URL = './data/site-data.json';

const defaultState = {
  heroTitle: 'Cona y Coto',
  heroLead:
    'Un rincón para guardar los momentos más bonitos: escuchar música, jugar videojuegos, dormir abrazados, hablar sin prisa, merendar, leer y seguir creando recuerdos juntos.',
  storyTitle: '“Todo se siente mejor a tu lado.”',
  storyText:
    'Desde las conversaciones más simples hasta los momentos más especiales, cada detalle nos ha unido más. Aquí guardamos las risas, los abrazos, las pequeñas rutinas y el amor que crece en cada instante.',
  activities: ['Escuchar música', 'Jugar videojuegos', 'Dormir', 'Hablar', 'Merendar', 'Leer'],
  blog: [],
  gallery: []
};

let state = loadState();

function normalizeState(raw = {}) {
  return {
    ...defaultState,
    ...raw,
    activities: Array.isArray(raw.activities) && raw.activities.length ? raw.activities : [...defaultState.activities],
    blog: Array.isArray(raw.blog) ? raw.blog : [...defaultState.blog],
    gallery: Array.isArray(raw.gallery) ? raw.gallery : [...defaultState.gallery]
  };
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function loadState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) {
      return normalizeState(defaultState);
    }

    return normalizeState(JSON.parse(saved));
  } catch (error) {
    return normalizeState(defaultState);
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

async function hydrateSharedState() {
  try {
    const response = await fetch(SHARED_DATA_URL, { cache: 'no-store' });
    if (!response.ok) return;

    const remoteData = await response.json();
    state = normalizeState({ ...state, ...remoteData });
    saveState();
    renderPage();

    if (document.getElementById('adminPanel') && !document.getElementById('adminPanel').classList.contains('hidden')) {
      populateAdminForm();
    }
  } catch (error) {
    console.warn('No se pudo cargar el contenido compartido:', error);
  }
}

function renderPage() {
  const heroTitle = document.getElementById('heroTitle');
  const heroLead = document.getElementById('heroLead');
  const storyTitle = document.getElementById('storyTitle');
  const storyText = document.getElementById('storyText');
  const blogGrid = document.getElementById('blogGrid');
  const activityList = document.getElementById('activityList');
  const galleryGrid = document.getElementById('galleryGrid');

  heroTitle.textContent = state.heroTitle;
  heroLead.textContent = state.heroLead;
  storyTitle.textContent = state.storyTitle;
  storyText.textContent = state.storyText;

  if (state.blog.length) {
    blogGrid.innerHTML = state.blog
      .map((item, index) => {
        const tag = escapeHtml(item.tag || 'Recuerdo');
        const title = escapeHtml(item.title || 'Nuevo recuerdo');
        const text = escapeHtml(item.text || '');
        const image = item.image ? `<img class="post-image" src="${item.image}" alt="${title}" />` : '';
        const featuredClass = index === 1 ? 'featured-card' : '';
        return `
          <article class="post-card ${featuredClass}">
            <div class="post-tag">${tag}</div>
            ${image}
            <h3>${title}</h3>
            <p>${text}</p>
            <div class="post-meta">
              <span>Cona y Coto</span>
            </div>
          </article>
        `;
      })
      .join('');
  } else {
    blogGrid.innerHTML = '<p class="empty-state">No hay entradas todavía.</p>';
  }

  activityList.innerHTML = state.activities
    .map((item) => `<span>${escapeHtml(item)}</span>`)
    .join('');

  if (state.gallery.length) {
    galleryGrid.innerHTML = state.gallery
      .map(
        (image) => `
          <div class="gallery-item">
            <img src="${image}" alt="Recuerdo de Cona y Coto" />
          </div>
        `
      )
      .join('');
  } else {
    galleryGrid.innerHTML = '<div class="empty-gallery">Aún no hay imágenes guardadas.</div>';
  }
}

function populateAdminForm() {
  const adminForm = document.getElementById('adminForm');
  if (!adminForm) return;

  adminForm.elements.heroTitle.value = state.heroTitle;
  adminForm.elements.heroLead.value = state.heroLead;
  adminForm.elements.storyTitle.value = state.storyTitle;
  adminForm.elements.storyText.value = state.storyText;

  renderActivityEditor();
  renderBlogEditor();
  renderGalleryEditor();
}

function openLoginModal() {
  const modal = document.getElementById('loginModal');
  modal.classList.remove('hidden');
  modal.setAttribute('aria-hidden', 'false');
}

function closeLoginModal() {
  const modal = document.getElementById('loginModal');
  modal.classList.add('hidden');
  modal.setAttribute('aria-hidden', 'true');
  document.getElementById('loginForm').reset();
  document.getElementById('loginError').textContent = '';
}

function showAdminPanel() {
  const panel = document.getElementById('adminPanel');
  panel.classList.remove('hidden');
  populateAdminForm();
}

function hideAdminPanel() {
  const panel = document.getElementById('adminPanel');
  panel.classList.add('hidden');
}

function handleLogin(event) {
  event.preventDefault();

  const formData = new FormData(event.currentTarget);
  const username = String(formData.get('username') || '').trim();
  const password = String(formData.get('password') || '').trim();
  const errorLabel = document.getElementById('loginError');

  if (username === AUTH_USER && password === AUTH_PASSWORD) {
    closeLoginModal();
    showAdminPanel();
    return;
  }

  errorLabel.textContent = 'Usuario o contraseña incorrectos.';
}

function logout() {
  hideAdminPanel();
  document.getElementById('loginForm').reset();
}

function renderActivityEditor() {
  const container = document.getElementById('activityEditor');
  container.innerHTML = state.activities
    .map(
      (item, index) => `
        <div class="editor-card">
          <label>
            Actividad ${index + 1}
            <input type="text" data-activity-index="${index}" value="${escapeHtml(item)}" />
          </label>
          <button type="button" class="secondary-btn small-btn" data-remove-activity="${index}">Eliminar</button>
        </div>
      `
    )
    .join('');
}

function renderBlogEditor() {
  const container = document.getElementById('blogEditor');
  container.innerHTML = state.blog
    .map(
      (item, index) => `
        <div class="editor-card">
          <label>
            Etiqueta
            <input type="text" data-blog-tag="${index}" value="${escapeHtml(item.tag)}" />
          </label>
          <label>
            Título
            <input type="text" data-blog-title="${index}" value="${escapeHtml(item.title)}" />
          </label>
          <label>
            Texto
            <textarea data-blog-text="${index}" rows="4">${escapeHtml(item.text)}</textarea>
          </label>
          <label>
            Imagen (opcional)
            <input type="url" data-blog-image="${index}" value="${escapeHtml(item.image || '')}" placeholder="https://ejemplo.com/imagen.jpg" />
          </label>
          <button type="button" class="secondary-btn small-btn" data-remove-blog="${index}">Eliminar entrada</button>
        </div>
      `
    )
    .join('');
}

function renderGalleryEditor() {
  const container = document.getElementById('galleryEditor');
  container.innerHTML = state.gallery
    .map(
      (image, index) => `
        <div class="gallery-editor-item">
          <img src="${image}" alt="Imagen del blog de pareja" />
          <span>Imagen ${index + 1}</span>
          <button type="button" class="secondary-btn small-btn" data-remove-image="${index}">Eliminar</button>
        </div>
      `
    )
    .join('');
}

function addActivity() {
  state.activities.push('Nueva actividad');
  saveState();
  renderPage();
  renderActivityEditor();
}

function addBlogEntry() {
  state.blog.push({
    tag: 'Recuerdo',
    title: 'Nuevo momento',
    text: 'Escribe aquí todo lo bonito que te gustaría recordar.',
    image: ''
  });
  saveState();
  renderPage();
  renderBlogEditor();
}

function removeActivity(index) {
  state.activities.splice(index, 1);
  saveState();
  renderPage();
  renderActivityEditor();
}

function removeBlog(index) {
  state.blog.splice(index, 1);
  saveState();
  renderPage();
  renderBlogEditor();
}

function removeImage(index) {
  state.gallery.splice(index, 1);
  saveState();
  renderPage();
  renderGalleryEditor();
}

function handleAdminSubmit(event) {
  event.preventDefault();

  const form = event.currentTarget;
  state.heroTitle = form.elements.heroTitle.value.trim() || defaultState.heroTitle;
  state.heroLead = form.elements.heroLead.value.trim() || defaultState.heroLead;
  state.storyTitle = form.elements.storyTitle.value.trim() || defaultState.storyTitle;
  state.storyText = form.elements.storyText.value.trim() || defaultState.storyText;

  state.activities = Array.from(document.querySelectorAll('[data-activity-index]'))
    .map((input) => input.value.trim())
    .filter(Boolean);

  state.blog = Array.from(document.querySelectorAll('[data-blog-title]')).map((input, index) => ({
    tag: document.querySelector(`[data-blog-tag="${index}"]`)?.value.trim() || 'Recuerdo',
    title: input.value.trim() || 'Nuevo recuerdo',
    text: document.querySelector(`[data-blog-text="${index}"]`)?.value.trim() || '',
    image: document.querySelector(`[data-blog-image="${index}"]`)?.value.trim() || ''
  }));

  if (!state.activities.length) {
    state.activities = [...defaultState.activities];
  }

  if (!state.blog.length) {
    state.blog = [...defaultState.blog];
  }

  saveState();
  renderPage();
  populateAdminForm();
}

function handleGalleryFiles(event) {
  const files = Array.from(event.target.files || []);

  if (!files.length) return;

  const readers = files.map(
    (file) =>
      new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.readAsDataURL(file);
      })
  );

  Promise.all(readers).then((images) => {
    state.gallery = [...state.gallery, ...images];
    saveState();
    renderPage();
    renderGalleryEditor();
    event.target.value = '';
  });
}

function bindEvents() {
  document.getElementById('openLoginBtn').addEventListener('click', openLoginModal);
  document.getElementById('closeLoginBtn').addEventListener('click', closeLoginModal);
  document.getElementById('loginForm').addEventListener('submit', handleLogin);
  document.getElementById('logoutBtn').addEventListener('click', logout);
  document.getElementById('adminForm').addEventListener('submit', handleAdminSubmit);
  document.getElementById('addActivityBtn').addEventListener('click', addActivity);
  document.getElementById('addBlogBtn').addEventListener('click', addBlogEntry);
  document.getElementById('galleryInput').addEventListener('change', handleGalleryFiles);

  document.addEventListener('click', (event) => {
    const target = event.target;
    const removeActivityIndex = target.getAttribute('data-remove-activity');
    const removeBlogIndex = target.getAttribute('data-remove-blog');
    const removeImageIndex = target.getAttribute('data-remove-image');

    if (removeActivityIndex !== null) {
      removeActivity(Number(removeActivityIndex));
    }

    if (removeBlogIndex !== null) {
      removeBlog(Number(removeBlogIndex));
    }

    if (removeImageIndex !== null) {
      removeImage(Number(removeImageIndex));
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      closeLoginModal();
    }
  });
}

function init() {
  renderPage();
  bindEvents();

  const adminPanel = document.getElementById('adminPanel');
  if (adminPanel) {
    adminPanel.classList.add('hidden');
  }

  hydrateSharedState();
}

init();
