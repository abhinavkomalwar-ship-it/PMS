// ============================================================
//  auth.js — Login / Logout / Session Guard
// ============================================================

/**
 * Guard any protected page.
 * Call at the top of every page except index.html.
 */
async function guardPage() {
  const { data: { session } } = await supabaseClient.auth.getSession();
  if (!session) {
    window.location.href = 'index.html';
  }
}

/**
 * Login with email + password via Supabase Auth.
 */
async function login(email, password) {
  const { data, error } = await supabaseClient.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return data;
}

/**
 * Logout the current user.
 */
async function logout() {
  await supabaseClient.auth.signOut();
  localStorage.removeItem('pms_dark_mode');
  window.location.href = 'index.html';
}

// ---- Login Form Handler (only runs on index.html) ----
document.addEventListener('DOMContentLoaded', async () => {
  // If already logged in, skip to dashboard
  if (document.getElementById('login-form')) {
    const { data: { session } } = await supabaseClient.auth.getSession();
    if (session) window.location.href = 'dashboard.html';

    document.getElementById('login-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const email    = document.getElementById('email').value.trim();
      const password = document.getElementById('password').value;
      const btn      = document.getElementById('login-btn');
      const errDiv   = document.getElementById('login-error');

      btn.disabled = true;
      btn.textContent = 'Signing in…';
      errDiv.textContent = '';

      try {
        await login(email, password);
        window.location.href = 'dashboard.html';
      } catch (err) {
        errDiv.textContent = err.message || 'Login failed. Please check credentials.';
        btn.disabled = false;
        btn.textContent = 'Sign In';
      }
    });
  }

  // Logout button (present on all protected pages)
  const logoutBtn = document.getElementById('logout-btn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', logout);
  }
});
