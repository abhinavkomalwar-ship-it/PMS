// ============================================================
//  ui.js — Dark Mode, Sidebar, Shared UI Helpers
// ============================================================

// ---- Dark Mode ----
function applyDarkMode(enabled) {
  document.documentElement.classList.toggle('dark', enabled);
  const icon = document.getElementById('dark-icon');
  if (icon) icon.textContent = enabled ? '☀️' : '🌙';
}

function initDarkMode() {
  const saved = localStorage.getItem('pms_dark_mode') === 'true';
  applyDarkMode(saved);
  const toggle = document.getElementById('dark-toggle');
  if (toggle) {
    toggle.addEventListener('click', () => {
      const current = document.documentElement.classList.contains('dark');
      localStorage.setItem('pms_dark_mode', !current);
      applyDarkMode(!current);
    });
  }
}

// ---- Sidebar active link ----
function setActiveSidebarLink() {
  const links = document.querySelectorAll('.sidebar-nav a');
  links.forEach(link => {
    link.classList.toggle('active', link.getAttribute('href') === window.location.pathname.split('/').pop() || (window.location.pathname.endsWith('/') && link.getAttribute('href') === 'dashboard.html'));
  });
}

// ---- Modal Helpers ----
function openModal(id) {
  const modal = document.getElementById(id);
  if (modal) {
    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
  }
}

function closeModal(id) {
  const modal = document.getElementById(id);
  if (modal) {
    modal.classList.remove('open');
    document.body.style.overflow = '';
  }
}

// Close modal when clicking backdrop
document.addEventListener('click', (e) => {
  if (e.target.classList.contains('modal-overlay')) {
    e.target.classList.remove('open');
    document.body.style.overflow = '';
  }
});

// ---- Toast Notifications ----
function showToast(message, type = 'success') {
  const container = document.getElementById('toast-container');
  if (!container) return;
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `<span>${type === 'success' ? '✅' : '❌'}</span> ${message}`;
  container.appendChild(toast);
  setTimeout(() => toast.classList.add('show'), 10);
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}

// ---- Sidebar mobile toggle ----
function initSidebarToggle() {
  const toggle = document.getElementById('sidebar-toggle');
  const sidebar = document.querySelector('.sidebar');
  if (toggle && sidebar) {
    toggle.addEventListener('click', () => sidebar.classList.toggle('open'));
  }
}

// ---- On DOM Ready ----
document.addEventListener('DOMContentLoaded', () => {
  initDarkMode();
  setActiveSidebarLink();
  initSidebarToggle();
});
