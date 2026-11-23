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
  const drawerModEl = document.getElementById('drawerModeratorEmail');
  if (drawerModEl) drawerModEl.textContent = email;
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
    await loadGallery();
  } catch (error) {
    await loadGallery();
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

// Profile Drawer Toggling (Slide-over popup view from Right on small devices)
const closeProfileDrawer = () => {
  const drawer = document.getElementById('profileDrawer');
  if (drawer) {
    drawer.classList.remove('open');
    drawer.setAttribute('aria-hidden', 'true');
  }
  const trigger = document.getElementById('userProfileBtn');
  if (trigger) trigger.setAttribute('aria-expanded', 'false');
  const backdrop = document.getElementById('profileDrawerBackdrop');
  if (backdrop) backdrop.classList.remove('open');
  document.body.style.overflow = '';
};

const openProfileDrawer = () => {
  const drawer = document.getElementById('profileDrawer');
  if (drawer) {
    drawer.classList.add('open');
    drawer.setAttribute('aria-hidden', 'false');
  }
  const trigger = document.getElementById('userProfileBtn');
  if (trigger) trigger.setAttribute('aria-expanded', 'true');
  const backdrop = document.getElementById('profileDrawerBackdrop');
  if (backdrop) backdrop.classList.add('open');
  document.body.style.overflow = 'hidden';
};

document.getElementById('sidebarToggle')?.addEventListener('click', () => {
  const sidebar = document.getElementById('sidebar');
  if (sidebar?.classList.contains('open')) {
    closeSidebar();
  } else {
    closeProfileDrawer();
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

// User Profile Button (Opens right slide-over popup drawer)
document.getElementById('userProfileBtn')?.addEventListener('click', (e) => {
  e.stopPropagation();
  const drawer = document.getElementById('profileDrawer');
  if (drawer?.classList.contains('open')) {
    closeProfileDrawer();
  } else {
    closeSidebar();
    openProfileDrawer();
  }
});

// Profile Drawer Close button & backdrop
document.getElementById('profileDrawerClose')?.addEventListener('click', (e) => {
  e.stopPropagation();
  closeProfileDrawer();
});

document.getElementById('profileDrawerBackdrop')?.addEventListener('click', () => {
  closeProfileDrawer();
});

// ESC key closes both drawers
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeSidebar();
    closeProfileDrawer();
  }
});

// ==========================================================================
// SPA Navigation & Section Switching
// ==========================================================================
function switchSection(sectionName) {
  // Update sidebar active link
  document.querySelectorAll('.side-link[data-section]').forEach(item => {
    item.classList.toggle('active', item.dataset.section === sectionName);
  });
  // Update drawer active link
  document.querySelectorAll('.drawer-link[data-section]').forEach(item => {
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

  // Auto close mobile drawers
  if (window.innerWidth <= 900) {
    closeSidebar();
    closeProfileDrawer();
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

// Drawer Navigation Links (Mobile / Small Screen Drawer)
document.querySelectorAll('.drawer-link[data-section]').forEach(link => {
  link.addEventListener('click', (e) => {
    const section = link.dataset.section;
    if (section) {
      e.preventDefault();
      switchSection(section);
      window.location.hash = section;
      closeProfileDrawer();
    }
  });
});

// Drawer Search input handler
document.getElementById('drawerSearchInput')?.addEventListener('input', (e) => {
  const val = e.target.value.trim().toLowerCase();
  const globalInput = document.getElementById('globalSearchInput');
  if (globalInput) {
    globalInput.value = val;
  }
  if (val.length > 1) {
    const memberSearch = document.getElementById('memberSearch');
    if (memberSearch && (val.startsWith('member:') || val.length >= 3)) {
      switchSection('members');
      memberSearch.value = val.replace('member:', '').trim();
      renderMembers();
    }
  }
});

// Drawer Logout Button
document.getElementById('drawerLogoutBtn')?.addEventListener('click', async () => {
  closeProfileDrawer();
  const logoutBtn = document.getElementById('logoutButton');
  if (logoutBtn) {
    logoutBtn.click();
  } else {
    try {
      await request('/api/auth/logout', { method: 'POST' });
    } catch (error) {
      if (csrfToken) showToast(error.message);
    } finally {
      sessionStorage.removeItem('gasban_auth_token');
      showLogin();
    }
  }
});

// ==========================================
// Media & Gallery Management
// ==========================================
const DEFAULT_GALLERY = [
  { id: 'def-1', title: 'গাছবান এসডিএ চার্চ ভবন', description: 'প্রাকৃতিক স্নিগ্ধ পাহাড়ি পরিবেশ', category: 'worship', image_url: '../assets/images/hero-church.jpg' },
  { id: 'def-2', title: 'সাবাথ সকালের যৌথ আরাধনা', description: 'শাস্ত্র পাঠ ও প্রার্থনাময় মুহূর্ত', category: 'worship', image_url: '../assets/images/sabbath-worship.jpg' },
  { id: 'def-3', title: 'পাহাড়ি নদীতে পবিত্র বাপ্তিস্ম', description: 'খ্রিস্টে নবজন্ম ও বিশ্বাসের অঙ্গীকার', category: 'baptism', image_url: '../assets/images/baptism-river.jpg' },
  { id: 'def-4', title: 'যুব সংঘের উন্মুক্ত প্রাঙ্গণে স্তুতিগান', description: 'আনন্দ ও ঐক্যের বন্ধন', category: 'youth', image_url: '../assets/images/youth-ministry.jpg' },
  { id: 'def-5', title: 'শিশুদের সাবাথ স্কুল ও গল্প বলা', description: 'বাইবেল শিক্ষা ও রঙিন ছবি আঁকা', category: 'children', image_url: '../assets/images/children-ministry.jpg' },
  { id: 'def-6', title: 'পালকীয় শুভেচ্ছা ও বাইবেল আলোচনা', description: 'মমতাপূর্ণ খ্রিস্টীয় নেতৃত্ব', category: 'worship', image_url: '../assets/images/pastor.png' }
];

let galleryItems = [];

const CATEGORY_NAMES = {
  worship: 'উপাসনা',
  baptism: 'বাপ্তিস্ম',
  youth: 'যুব সংঘ',
  children: 'শিশু'
};

async function loadGallery() {
  try {
    const data = await request('/api/gallery');
    galleryItems = data && data.length ? data : getLocalGallery();
  } catch {
    galleryItems = getLocalGallery();
  }
  renderMediaGrid();
  updateGalleryCount();
}

function getLocalGallery() {
  try {
    const saved = localStorage.getItem('gasban_gallery_items');
    if (saved) return JSON.parse(saved);
  } catch {}
  return [...DEFAULT_GALLERY];
}

function saveLocalGallery(items) {
  try {
    localStorage.setItem('gasban_gallery_items', JSON.stringify(items));
  } catch {}
}

function updateGalleryCount() {
  const gCountEl = document.getElementById('galleryCount');
  if (gCountEl) {
    gCountEl.textContent = galleryItems.length;
  }
}

function renderMediaGrid() {
  const grid = document.getElementById('mediaGrid');
  if (!grid) return;
  grid.replaceChildren();

  if (!galleryItems.length) {
    const empty = document.createElement('div');
    empty.style.gridColumn = '1 / -1';
    empty.style.textAlign = 'center';
    empty.style.padding = '36px';
    empty.style.color = 'var(--text-muted)';
    empty.textContent = 'কোনো ছবি পাওয়া যায়নি। নতুন ছবি আপলোড করতে উপরের বাটনে ক্লিক করুন।';
    grid.append(empty);
    return;
  }

  galleryItems.forEach(item => {
    const card = document.createElement('div');
    card.className = 'media-card';

    const imgWrap = document.createElement('div');
    imgWrap.className = 'media-card-img-wrap';

    const img = document.createElement('img');
    img.className = 'media-card-img';
    img.alt = item.title;
    img.src = imageUrl(item.image_url);
    img.onerror = () => {
      img.src = item.image_url;
      img.onerror = null;
    };

    const badge = document.createElement('span');
    badge.className = 'media-badge';
    badge.textContent = CATEGORY_NAMES[item.category] || item.category;

    const delBtn = document.createElement('button');
    delBtn.className = 'media-delete-btn';
    delBtn.type = 'button';
    delBtn.title = 'মুছে ফেলুন';
    delBtn.innerHTML = '<i class="fa-solid fa-trash"></i>';
    delBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      deleteGalleryItem(item.id);
    });

    imgWrap.append(img, badge, delBtn);

    const body = document.createElement('div');
    body.className = 'media-card-body';

    const title = document.createElement('h4');
    title.className = 'media-card-title';
    title.textContent = item.title;

    const desc = document.createElement('p');
    desc.className = 'media-card-desc';
    desc.textContent = item.description || '—';

    body.append(title, desc);
    card.append(imgWrap, body);
    grid.append(card);
  });
}

async function deleteGalleryItem(id) {
  if (!confirm('আপনি কি নিশ্চিতভাবে এই ছবিটি মুছে ফেলতে চান?')) return;
  try {
    if (typeof id === 'number') {
      await request(`/api/gallery/${id}`, { method: 'DELETE' });
    }
  } catch {}
  galleryItems = galleryItems.filter(item => item.id !== id);
  saveLocalGallery(galleryItems);
  renderMediaGrid();
  updateGalleryCount();
  showToast('ছবি মুছে ফেলা হয়েছে।');
}

// Media Dialog & Form Bindings
const mediaUploadDialog = document.getElementById('mediaUploadDialog');
const mediaUploadForm = document.getElementById('mediaUploadForm');
const openMediaDialogBtn = document.getElementById('openMediaDialogBtn');
const closeMediaDialogBtn = document.getElementById('closeMediaDialogBtn');
const cancelMediaDialogBtn = document.getElementById('cancelMediaDialogBtn');
const mediaFileInput = document.getElementById('mediaFileInput');
const mediaPhotoPreview = document.getElementById('mediaPhotoPreview');
const mediaFormError = document.getElementById('mediaFormError');
let mediaPreviewUrl = '';

function openMediaUploadModal() {
  mediaUploadForm?.reset();
  if (mediaPhotoPreview) {
    mediaPhotoPreview.replaceChildren();
    mediaPhotoPreview.hidden = true;
  }
  if (mediaFormError) mediaFormError.hidden = true;
  mediaUploadDialog?.showModal();
}

openMediaDialogBtn?.addEventListener('click', openMediaUploadModal);
document.querySelector('[data-action="media"]')?.addEventListener('click', () => {
  switchSection('media');
  openMediaUploadModal();
});

closeMediaDialogBtn?.addEventListener('click', () => mediaUploadDialog?.close());
cancelMediaDialogBtn?.addEventListener('click', () => mediaUploadDialog?.close());

mediaFileInput?.addEventListener('change', () => {
  const file = mediaFileInput.files?.[0];
  if (!file) {
    if (mediaPhotoPreview) {
      mediaPhotoPreview.replaceChildren();
      mediaPhotoPreview.hidden = true;
    }
    return;
  }
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 5 * 1024 * 1024) {
    mediaFileInput.value = '';
    if (mediaFormError) {
      mediaFormError.textContent = 'JPG, PNG বা WebP ছবি দিন (সর্বোচ্চ ৫ MB)।';
      mediaFormError.hidden = false;
    }
    if (mediaPhotoPreview) {
      mediaPhotoPreview.replaceChildren();
      mediaPhotoPreview.hidden = true;
    }
    return;
  }
  if (mediaFormError) mediaFormError.hidden = true;
  if (mediaPreviewUrl) URL.revokeObjectURL(mediaPreviewUrl);
  mediaPreviewUrl = URL.createObjectURL(file);
  const previewImg = document.createElement('img');
  previewImg.src = mediaPreviewUrl;
  previewImg.style.width = '120px';
  previewImg.style.height = '80px';
  previewImg.style.objectFit = 'cover';
  previewImg.style.borderRadius = '8px';
  previewImg.style.border = '1px solid var(--line)';
  if (mediaPhotoPreview) {
    mediaPhotoPreview.replaceChildren(previewImg);
    mediaPhotoPreview.hidden = false;
  }
});

mediaUploadForm?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const file = mediaFileInput.files?.[0];
  if (!file) return;

  const saveBtn = document.getElementById('saveMediaButton');
  if (saveBtn) saveBtn.disabled = true;

  const title = document.getElementById('mediaTitleInput')?.value.trim() || file.name;
  const category = document.getElementById('mediaCategorySelect')?.value || 'worship';
  const description = document.getElementById('mediaDescInput')?.value.trim() || '';

  try {
    let newItem = null;
    try {
      const formData = new FormData();
      formData.append('title', title);
      formData.append('category', category);
      formData.append('description', description);
      formData.append('file', file);
      newItem = await request('/api/gallery', {
        method: 'POST',
        body: formData,
      });
    } catch {
      // Offline / Live Server fallback: Convert file to Base64 data URL
      const dataUrl = await new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.readAsDataURL(file);
      });
      newItem = {
        id: Date.now(),
        title,
        category,
        description,
        image_url: dataUrl
      };
    }

    if (newItem) {
      galleryItems.unshift(newItem);
      saveLocalGallery(galleryItems);
      renderMediaGrid();
      updateGalleryCount();
      mediaUploadDialog?.close();
      showToast('ছবি সফলভাবে আপলোড ও গ্যালারিতে যুক্ত হয়েছে!');
    }
  } catch (err) {
    if (mediaFormError) {
      mediaFormError.textContent = err.message || 'ছবি আপলোড সম্পন্ন করা যায়নি।';
      mediaFormError.hidden = false;
    }
  } finally {
    if (saveBtn) saveBtn.disabled = false;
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
