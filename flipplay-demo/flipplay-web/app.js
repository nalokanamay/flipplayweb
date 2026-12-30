const $ = (s) => document.querySelector(s);
const getRole = () => localStorage.getItem('token') && localStorage.getItem('role');
const canCreate = () => getRole() === 'creator';
// cegah XSS: semua data API di-escape sebelum masuk innerHTML
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

function toLogin(message) {
  localStorage.removeItem('token');
  localStorage.removeItem('role');
  if (message) sessionStorage.setItem('flash', message);
  location.href = 'login.html';
}

async function apiFetch(endpoint, options = {}) {
  const headers = { Accept: 'application/json', ...options.headers };
  const token = localStorage.getItem('token');
  if (token) headers.Authorization = `Bearer ${token}`;
  if (options.body && !(options.body instanceof FormData)) headers['Content-Type'] = 'application/json';

  let res;
  try {
    res = await fetch(API_BASE_URL + endpoint, { ...options, headers });
  } catch {
    throw new Error('Server tidak bisa dihubungi. Cek backend dan CORS.');
  }
  const body = await res.json().catch(() => null);
  if (res.ok) return body;

  if (res.status === 401 && endpoint !== '/auth/login') toLogin('Sesi berakhir, silakan login kembali.');
  throw Object.assign(new Error(body?.message || 'Terjadi kesalahan pada server'), { status: res.status, errors: body?.errors });
}

// Submit form: tombol nonaktif, loading, error per field (422) dan error umum
function handleForm(form, action) {
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const button = form.querySelector('[type=submit]');
    const label = button.textContent;
    const status = form.querySelector('.status');
    form.querySelectorAll('[data-error]').forEach((el) => (el.textContent = ''));
    status.textContent = '';
    button.disabled = true;
    button.textContent = 'Memproses...';
    try {
      await action(new FormData(form));
    } catch (err) {
      status.textContent = err.message;
      Object.entries(err.errors || {}).forEach(([field, msg]) => {
        const el = form.querySelector(`[data-error="${field}"]`);
        if (el) el.textContent = msg[0];
      });
    } finally {
      button.disabled = false;
      button.textContent = label;
    }
  });
}

function renderNav() {
  $('nav').innerHTML = `<a class="brand" href="index.html">FlipPlay</a>
    ${canCreate() ? '<a href="studio.html">Creator Studio</a>' : ''}
    ${getRole() ? '<button id="logout">Keluar</button>' : '<a href="login.html">Masuk</a> <a href="register.html">Daftar</a>'}`;
  $('#logout')?.addEventListener('click', async (e) => {
    e.target.disabled = true;
    e.target.textContent = 'Keluar...';
    try { await apiFetch('/auth/logout', { method: 'POST' }); } catch {}
    toLogin();
  });
}

const card = (m, actions = '') => `<article>
  ${m.cover_url ? `<img src="${esc(m.cover_url)}" alt="Cover ${esc(m.title)}">` : '<div class="nocover">Tanpa cover</div>'}
  <h3>${esc(m.title)}</h3><p>${esc(m.type)}, ${esc(m.genre)} ${esc(m.release_year)}</p>${actions}</article>`;

async function loadMedia(page = 1, actions, path = '/media') {
  const status = $('#list-status');
  status.textContent = 'Memuat konten...';
  try {
    const { data, meta } = await apiFetch(`${path}${path.includes('?') ? '&' : '?'}page=${page}`);
    status.textContent = data.length ? '' : 'Belum ada konten.';
    $('#list').innerHTML = data.map((m) => card(m, actions?.(m))).join('');
    $('#pages').innerHTML = [['Sebelumnya', page - 1], ['Berikutnya', page + 1]]
      .filter(([, p]) => p >= 1 && p <= meta.last_page)
      .map(([text, p]) => `<button data-page="${p}">${text}</button>`).join('');
    $('#pages').onclick = (e) => e.target.dataset.page && loadMedia(+e.target.dataset.page, actions, path);
    return data;
  } catch (err) {
    status.textContent = `Gagal memuat: ${err.message}`;
    return [];
  }
}
