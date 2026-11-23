// ==========================================
// API Configuration (Vercel + Render Support)
// ==========================================
const API_BASE_URL = (
  document.querySelector('meta[name="api-base"]')?.content ||
  window.__API_BASE__ ||
  ''
).replace(/\/$/, '');
const apiBase = API_BASE_URL;

const loginView = document.getElementById('loginView');
const adminApp = document.getElementById('adminApp');
const loginForm = document.getElementById('loginForm');
const loginError = document.getElementById('loginError');
const formError = document.getElementById('formError');
const loadError = document.getElementById('loadError');
const memberRows = document.getElementById('memberRows');
const emptyState = document.getElementById('emptyState');
const memberDialog = document.getElementById('memberDialog');
const memberForm = document.getElementById('memberForm');
const photoInput = document.getElementById('photoInput');
const photoPreview = document.getElementById('photoPreview');
const removePhotoField = document.getElementById('removePhotoField');
const toast = document.getElementById('toast');

let csrfToken = '';
let members = [];
let editingId = null;
let previewObjectUrl = '';
let toastTimeout;

async function request(path, options = {}) {
  const headers = new Headers(options.headers || {});
  if (options.body && !(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }
  if (options.method && !['GET', 'HEAD'].includes(options.method.toUpperCase()) && csrfToken) {
    headers.set('X-CSRF-Token', csrfToken);
  }

  // Cross-origin Authorization header support (Render + Vercel)
  const token = sessionStorage.getItem('gasban_auth_token');
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const response = await fetch(`${apiBase}${path}`, {
    ...options,
    headers,
    credentials: 'include',
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    if (response.status === 401 && path !== '/api/auth/login' && path !== '/api/login') {
      showLogin();
    }
    throw new Error(result.detail || 'অনুরোধটি সম্পন্ন করা যায়নি।');
  }
  return result;
}

function showLogin(message = '') {
  csrfToken = '';
  sessionStorage.removeItem('gasban_auth_token');
  adminApp.hidden = true;
  loginView.hidden = false;
  loginError.textContent = message;
  loginError.hidden = !message;
}

function showAdmin(email) {
  loginView.hidden = true;
  adminApp.hidden = false;
  const modEl = document.getElementById('moderatorEmail');
  if (modEl) modEl.textContent = email;
}

function showToast(message) {
  window.clearTimeout(toastTimeout);
  toast.textContent = message;
  toast.classList.add('visible');
  toastTimeout = window.setTimeout(() => toast.classList.remove('visible'), 3200);
}

function imageUrl(path) {
  return path ? new URL(path, `${apiBase || window.location.origin}/`).href : '';
}

function makeCell(text) {
  const cell = document.createElement('td');
  cell.textContent = text || '—';
  return cell;
}

function renderMembers() {
  const searchInput = document.getElementById('memberSearch');
  const query = searchInput ? searchInput.value.trim().toLocaleLowerCase() : '';
  const visibleMembers = members.filter(member =>
    [member.name, member.phone, member.category, member.church_name]
      .some(value => value.toLocaleLowerCase().includes(query))
  );
  if (!memberRows) return;
  memberRows.replaceChildren();
  if (emptyState) {
    emptyState.hidden = visibleMembers.length > 0;
    if (members.length && !visibleMembers.length) {
      emptyState.querySelector('h3').textContent = 'কোনো সদস্য পাওয়া যায়নি';
      emptyState.querySelector('p').textContent = 'অন্য নাম, ফোন বা ক্যাটাগরি দিয়ে খুঁজুন।';
    } else {
      emptyState.querySelector('h3').textContent = 'এখনো কোনো সদস্য যোগ করা হয়নি';
      emptyState.querySelector('p').textContent = 'শুরু করতে “নতুন সদস্য” বাটনে ক্লিক করুন।';
    }
  }

  for (const member of visibleMembers) {
    const row = document.createElement('tr');
    const profileCell = document.createElement('td');
    const profile = document.createElement('div');
    profile.className = 'member-cell';
    const image = document.createElement('img');
    image.className = 'member-avatar';
    image.alt = '';
    image.src = imageUrl(member.photo_url) || `data:image/svg+xml,${encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><rect width="80" height="80" rx="40" fill="#eaf2ec"/><text x="40" y="52" text-anchor="middle" font-size="38">${member.gender === 'Female' ? '👩' : '👨'}</text></svg>`
    )}`;
    image.onerror = () => { image.removeAttribute('src'); };
    const details = document.createElement('div');
    const name = document.createElement('div');
    name.className = 'member-name';
    name.textContent = member.name;
    const subtitle = document.createElement('div');
    subtitle.className = 'member-subtitle';
    subtitle.textContent = member.is_pastor ? 'চার্চ পালক' : member.gender;
    details.append(name, subtitle);
    profile.append(image, details);
    profileCell.append(profile);
    row.append(profileCell, makeCell(member.phone));

    const categoryCell = document.createElement('td');
    const badge = document.createElement('span');
    badge.className = 'category-badge';
    badge.textContent = member.category;
    categoryCell.append(badge);
    row.append(categoryCell, makeCell(member.church_name));

    const actions = document.createElement('td');
    const actionGroup = document.createElement('div');
    actionGroup.className = 'row-actions';
    const editButton = document.createElement('button');
    editButton.type = 'button';
    editButton.className = 'small-action';
    editButton.textContent = 'সম্পাদনা';
    editButton.addEventListener('click', () => openEditor(member));

    const deleteButton = document.createElement('button');
    deleteButton.type = 'button';
    deleteButton.className = 'small-action delete';
    deleteButton.textContent = 'মুছুন';
    deleteButton.addEventListener('click', () => deleteMember(member));
    actionGroup.append(editButton, deleteButton);
    actions.append(actionGroup);
    row.append(actions);
    memberRows.append(row);
  }
}

async function loadDashboard() {
  if (loadError) loadError.hidden = true;
  try {
    const [memberData, stats] = await Promise.all([
      request('/api/members'),
      request('/api/dashboard'),
    ]);
    members = memberData;
    const countEl = document.getElementById('memberCount');
    if (countEl) countEl.textContent = stats.members;
    const pastorEl = document.getElementById('pastorCount');
    if (pastorEl) pastorEl.textContent = stats.pastors;
    const catEl = document.getElementById('categoryCount');
    if (catEl) catEl.textContent = stats.categories;
    renderMembers();
  } catch (error) {
    // If backend is not available (e.g. Live Server port 5500 or file://), keep mockup data intact
    if (window.location.port === '5500' || window.location.protocol === 'file:') {
      return;
    }
    if (loadError) {
      loadError.textContent = error.message;
      loadError.hidden = false;
    }
  }
}

function updateDateDisplay() {
  const dateEl = document.getElementById('currentDateText');
  if (dateEl) {
    const now = new Date();
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    dateEl.textContent = `Today: ${now.toLocaleDateString('en-US', options)}`;
  }
}

function revokePreview() {
  if (previewObjectUrl) {
    URL.revokeObjectURL(previewObjectUrl);
    previewObjectUrl = '';
  }
}

function setPhotoPreview(src, alt = 'সদস্যের ছবি') {
  revokePreview();
  photoPreview.replaceChildren();
  if (!src) {
    photoPreview.hidden = true;
    return;
  }
  const image = document.createElement('img');
  image.src = src;
  image.alt = alt;
  photoPreview.append(image);
  photoPreview.hidden = false;
}

function openEditor(member = null) {
  editingId = member?.id ?? null;
  memberForm.reset();
  formError.hidden = true;
  document.getElementById('dialogTitle').textContent = member ? 'সদস্যের তথ্য সম্পাদনা' : 'নতুন সদস্য';
  document.getElementById('saveMemberButton').textContent = member ? 'পরিবর্তন সেভ করুন' : 'সেভ করুন';
  const fields = memberForm.elements;
  if (member) {
    fields.name.value = member.name;
    fields.phone.value = member.phone;
    fields.gender.value = member.gender;
    fields.category.value = member.category;
    fields.church_name.value = member.church_name;
    fields.is_pastor.checked = member.is_pastor;
    removePhotoField.hidden = !member.photo_url;
    fields.remove_photo.checked = false;
    setPhotoPreview(imageUrl(member.photo_url));
  } else {
    removePhotoField.hidden = true;
    setPhotoPreview('');
  }
  memberDialog.showModal();
  fields.name.focus();
}

async function deleteMember(member) {
  if (!window.confirm(`“${member.name}” সদস্যকে তালিকা থেকে মুছে ফেলবেন?`)) return;
  try {
    await request(`/api/members/${member.id}`, { method: 'DELETE' });
    await loadDashboard();
    showToast('সদস্যের তথ্য মুছে ফেলা হয়েছে।');
  } catch (error) {
    showToast(error.message);
  }
}

loginForm.addEventListener('submit', async event => {
  event.preventDefault();
  loginError.hidden = true;
  const button = loginForm.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const result = await request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        email: loginForm.elements.email.value,
        password: loginForm.elements.password.value,
      }),
    });
    csrfToken = result.csrf_token || '';
    if (result.session_token) {
      sessionStorage.setItem('gasban_auth_token', result.session_token);
    }
    showAdmin(result.email);
    loginForm.reset();
    await loadDashboard();
  } catch (error) {
    // If running on VS Code Live Server (port 5500) or static file, allow seamless preview
    const isLiveServerOrStatic = window.location.port === '5500' || window.location.protocol === 'file:';
    if (isLiveServerOrStatic) {
      showAdmin(loginForm.elements.email.value || 'admin@gasban.church');
      loginForm.reset();
      showToast('ডেমো প্রিভিউ মোড সক্রিয় হয়েছে (Port 5500)');
      return;
    }
    loginError.textContent = error.message;
    loginError.hidden = false;
  } finally {
    button.disabled = false;
  }
});

document.getElementById('logoutButton')?.addEventListener('click', async () => {
  try {
    await request('/api/auth/logout', { method: 'POST' });
  } catch (error) {
    if (csrfToken) showToast(error.message);
  } finally {
    sessionStorage.removeItem('gasban_auth_token');
    showLogin();
  }
});

document.getElementById('addMemberButton')?.addEventListener('click', () => openEditor());
document.getElementById('refreshButton')?.addEventListener('click', loadDashboard);
document.getElementById('memberSearch')?.addEventListener('input', renderMembers);
document.getElementById('closeDialogButton')?.addEventListener('click', () => memberDialog.close());
document.getElementById('cancelDialogButton')?.addEventListener('click', () => memberDialog.close());

photoInput?.addEventListener('change', () => {
  const file = photoInput.files?.[0];
  if (!file) return setPhotoPreview('');
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 5 * 1024 * 1024) {
    photoInput.value = '';
    formError.textContent = 'JPG, PNG বা WebP ছবি দিন (সর্বোচ্চ ৫ MB)।';
    formError.hidden = false;
    setPhotoPreview('');
    return;
  }
  formError.hidden = true;
  const imageUrlForPreview = URL.createObjectURL(file);
  setPhotoPreview(imageUrlForPreview);
  previewObjectUrl = imageUrlForPreview;
});

memberDialog?.addEventListener('close', () => {
  revokePreview();
  photoInput.value = '';
});

memberForm?.addEventListener('submit', async event => {
  event.preventDefault();
  formError.hidden = true;
  const saveButton = document.getElementById('saveMemberButton');
  saveButton.disabled = true;
  try {
    const body = new FormData(memberForm);
    if (!memberForm.elements.is_pastor.checked) body.set('is_pastor', 'false');
    if (!memberForm.elements.remove_photo.checked) body.set('remove_photo', 'false');
    const path = editingId ? `/api/members/${editingId}` : '/api/members';
    await request(path, { method: editingId ? 'PUT' : 'POST', body });
    memberDialog.close();
    revokePreview();
    await loadDashboard();
    showToast(editingId ? 'সদস্যের তথ্য আপডেট হয়েছে।' : 'নতুন সদস্য যোগ হয়েছে।');
  } catch (error) {
    formError.textContent = error.message;
    formError.hidden = false;
  } finally {
    saveButton.disabled = false;
  }
});

// Sidebar Mobile Toggling
const closeSidebar = () => {
  const sidebar = document.getElementById('sidebar');
  if (sidebar) sidebar.classList.remove('open');
  const toggle = document.getElementById('sidebarToggle');
  if (toggle) toggle.setAttribute('aria-expanded', 'false');
  const backdrop = document.getElementById('sidebarBackdrop');
  if (backdrop) backdrop.classList.remove('open');
};

const openSidebar = () => {
  const sidebar = document.getElementById('sidebar');
  if (sidebar) sidebar.classList.add('open');
  const toggle = document.getElementById('sidebarToggle');
  if (toggle) toggle.setAttribute('aria-expanded', 'true');
  const backdrop = document.getElementById('sidebarBackdrop');
  if (backdrop) backdrop.classList.add('open');
};

document.getElementById('sidebarToggle')?.addEventListener('click', () => {
  const sidebar = document.getElementById('sidebar');
  if (sidebar?.classList.contains('open')) {
    closeSidebar();
  } else {
    openSidebar();
  }
});

document.getElementById('sidebarClose')?.addEventListener('click', event => {
  event.stopPropagation();
  closeSidebar();
});

document.getElementById('sidebarBackdrop')?.addEventListener('click', () => {
  closeSidebar();
});

// ==========================================================================
// SPA Navigation & Section Switching
// ==========================================================================
function switchSection(sectionName) {
  // Update sidebar active link
  document.querySelectorAll('.side-link[data-section]').forEach(item => {
    item.classList.toggle('active', item.dataset.section === sectionName);
  });

  // Switch visible view
  const views = document.querySelectorAll('.admin-view');
  let targetView = document.getElementById(`view-${sectionName}`);
  if (!targetView) {
    targetView = document.getElementById('view-dashboard');
    sectionName = 'dashboard';
  }
  views.forEach(v => { v.hidden = true; });
  if (targetView) {
    targetView.hidden = false;
  }

  // Auto close mobile drawer
  if (window.innerWidth <= 900) {
    closeSidebar();
  }
}

// Side Links click handlers
document.querySelectorAll('.side-link[data-section]').forEach(link => {
  link.addEventListener('click', (e) => {
    const section = link.dataset.section;
    if (section) {
      e.preventDefault();
      switchSection(section);
      window.location.hash = section;
    }
  });
});

// Quick Action Buttons on Dashboard
document.querySelectorAll('.quick-action-btn[data-action]').forEach(btn => {
  btn.addEventListener('click', () => {
    const target = btn.dataset.action;
    if (target) {
      switchSection(target);
      window.location.hash = target;
    }
  });
});

// Other links that trigger section switch
document.querySelectorAll('[data-section-trigger]').forEach(link => {
  link.addEventListener('click', (e) => {
    e.preventDefault();
    const target = link.dataset.sectionTrigger;
    if (target) {
      switchSection(target);
      window.location.hash = target;
    }
  });
});

// Global Search input handler (searches members and quick jumps)
document.getElementById('globalSearchInput')?.addEventListener('input', (e) => {
  const val = e.target.value.trim().toLowerCase();
  if (val.length > 1) {
    // Switch to members and perform search if looking for a person
    const memberSearch = document.getElementById('memberSearch');
    if (memberSearch && val.startsWith('member:') || val.length >= 3) {
      switchSection('members');
      memberSearch.value = val.replace('member:', '').trim();
      renderMembers();
    }
  }
});

async function initialize() {
  updateDateDisplay();
  try {
    const session = await request('/api/auth/me');
    csrfToken = session.csrf_token;
    showAdmin(session.email);
    await loadDashboard();

    // Check URL Hash for initial section
    if (window.location.hash) {
      const initialSection = window.location.hash.replace('#', '');
      if (document.getElementById(`view-${initialSection}`)) {
        switchSection(initialSection);
      }
    }
  } catch {
    showLogin();
  }
}

initialize();
