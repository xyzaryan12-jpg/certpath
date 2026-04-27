// CertPath Auth UI Injection
document.addEventListener('DOMContentLoaded', () => {
  // Static-mode auth fallback: if no PHP session, use localStorage
  if (!document.body.dataset.username) {
    const storedUser = localStorage.getItem('certpath_user');
    if (storedUser) {
      document.body.dataset.username = storedUser;
    } else if (!location.pathname.includes('login.html') && !location.pathname.includes('signup.html')) {
      // Not logged in and not on auth page -> redirect to login
      location.href = 'login.html';
      return;
    }
  }
  injectAuthUI();
});

function injectAuthUI() {
  const navLinks = document.querySelector('.nav-links');
  if (!navLinks) return;

  // Prevent duplicate injection
  if (document.getElementById('auth-ui')) return;

  // Try to get username from the data attribute on <body> (set by PHP) or localStorage
  const username = document.body.dataset.username || localStorage.getItem('certpath_user') || 'User';
  const initials = username.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);

  const authWrap = document.createElement('div');
  authWrap.id = 'auth-ui';
  authWrap.className = 'auth-ui';
  authWrap.innerHTML = `
    <div class="auth-user" id="authUserBtn" onclick="toggleAuthMenu()">
      <div class="auth-avatar">${initials}</div>
      <span class="auth-name">${escapeHtml(username)}</span>
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>
    </div>
    <div class="auth-menu" id="authMenu">
      <div class="auth-menu-item" onclick="logout()">
        <span>🚪</span> Log out
      </div>
    </div>
  `;

  navLinks.appendChild(authWrap);

  // Close menu on outside click
  document.addEventListener('click', (e) => {
    const menu = document.getElementById('authMenu');
    const btn = document.getElementById('authUserBtn');
    if (menu && btn && !btn.contains(e.target) && !menu.contains(e.target)) {
      menu.classList.remove('open');
    }
  });
}

function toggleAuthMenu() {
  const menu = document.getElementById('authMenu');
  if (menu) menu.classList.toggle('open');
}

function logout() {
  localStorage.removeItem('certpath_user');
  location.href = 'login.html';
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

