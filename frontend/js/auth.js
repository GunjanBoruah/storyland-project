// ============================================================
// frontend/js/auth.js
// Client-side auth helpers.
// User object is stored in localStorage after login/register.
// No JWT tokens — backend just returns the user object.
// ============================================================

// ── Session helpers ───────────────────────────────────────

/** Returns the logged-in user object, or null if not logged in */
function getUser() {
  try { return JSON.parse(localStorage.getItem('storyland_user')); }
  catch { return null; }
}

/** Returns true if a user is currently logged in */
function isLoggedIn() {
  return !!getUser();
}

/** Save user to localStorage after successful login / register */
function setUser(user) {
  localStorage.setItem('storyland_user', JSON.stringify(user));
}

/** Remove user from localStorage (logout) */
function clearUser() {
  localStorage.removeItem('storyland_user');
}

// ── UI helpers ────────────────────────────────────────────

/**
 * Call on every page load to show/hide the correct nav items
 * based on login state.
 */
function checkAuth() {
  const user        = getUser();
  const loginBtn    = document.getElementById('loginBtn');
  const registerBtn = document.getElementById('registerBtn');
  const userMenu    = document.getElementById('userMenu');
  const userName    = document.getElementById('userName');
  const userAvatar  = document.getElementById('userAvatar');

  if (user) {
    // Logged in → hide login/register, show user menu
    if (loginBtn)    loginBtn.classList.add('hidden');
    if (registerBtn) registerBtn.classList.add('hidden');
    if (userMenu)    userMenu.classList.remove('hidden');
    if (userName)    userName.textContent  = user.name.split(' ')[0];
    if (userAvatar)  userAvatar.textContent = user.child?.avatar || '👤';
  } else {
    // Not logged in → show login/register, hide user menu
    if (loginBtn)    loginBtn.classList.remove('hidden');
    if (registerBtn) registerBtn.classList.remove('hidden');
    if (userMenu)    userMenu?.classList.add('hidden');
  }
}

/**
 * Redirect to login page if the user is not logged in.
 * Preserves the current URL so we can redirect back after login.
 */
function requireAuth() {
  if (!isLoggedIn()) {
    window.location.href = 'login.html?redirect=' + encodeURIComponent(window.location.href);
    return false;
  }
  return true;
}

/** Log out and redirect to home */
function logout() {
  clearUser();
  showToast('Logged out! See you soon 👋', 'info');
  setTimeout(() => window.location.href = 'index.html', 800);
}

// ── Toast notifications ───────────────────────────────────

function showToast(message, type = 'success') {
  let container = document.getElementById('toastContainer');
  if (!container) {
    container = document.createElement('div');
    container.id        = 'toastContainer';
    container.className = 'toast-container';
    document.body.appendChild(container);
  }

  const icons = { success: '✅', error: '❌', info: 'ℹ️' };
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `<span class="toast-icon">${icons[type] || 'ℹ️'}</span><span>${message}</span>`;
  container.appendChild(toast);

  // Auto-dismiss after 3.5 s
  setTimeout(() => {
    toast.style.animation = 'fadeOut 0.3s ease forwards';
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}

// ── Sparkle click effect ──────────────────────────────────

document.addEventListener('click', (e) => {
  if (e.target.classList.contains('btn-primary') ||
      e.target.classList.contains('btn-hero-primary')) {
    createSparkle(e.clientX, e.clientY);
  }
});

function createSparkle(x, y) {
  const emojis = ['✨', '⭐', '💫', '🌟'];
  for (let i = 0; i < 4; i++) {
    const s = document.createElement('div');
    s.className   = 'sparkle';
    s.textContent = emojis[Math.floor(Math.random() * emojis.length)];
    s.style.left  = (x + (Math.random() - 0.5) * 80) + 'px';
    s.style.top   = (y + (Math.random() - 0.5) * 80) + 'px';
    s.style.animationDelay = (i * 0.1) + 's';
    document.body.appendChild(s);
    setTimeout(() => s.remove(), 1200);
  }
}

// ── Scroll-reveal observer ────────────────────────────────

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
}, { threshold: 0.1 });

document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

// ── Auth Modal ─────────────────────────────────────────────
/**
 * showAuthModal({ onSuccess })
 * Renders a full-screen login/register modal overlay.
 * Blurs the rest of the page. Removes itself and calls onSuccess()
 * when the user successfully authenticates.
 */
function showAuthModal({ onSuccess } = {}) {
  // Don't stack modals
  if (document.getElementById('authModalOverlay')) return;

  // Blur existing page body content
  const blurTarget = document.querySelector('body > *:not(#authModalOverlay)');
  document.querySelectorAll('body > *').forEach(el => el.classList.add('auth-blur'));

  const overlay = document.createElement('div');
  overlay.id = 'authModalOverlay';
  overlay.className = 'auth-modal-overlay';
  overlay.innerHTML = `
    <div class="auth-modal-box" role="dialog" aria-modal="true" aria-labelledby="authModalTitle">
      <div class="auth-modal-logo">📖</div>
      <h2 class="auth-modal-title" id="authModalTitle">Welcome to StoryLand!</h2>
      <p class="auth-modal-sub">Sign in or create a free account to explore the library ✨</p>
      <div class="auth-modal-lock-badge">🔒 Library Access Required</div>

      <div class="auth-modal-tabs">
        <button class="auth-modal-tab active" id="tabLogin" onclick="authModalSwitchTab('login')">Sign In</button>
        <button class="auth-modal-tab" id="tabRegister" onclick="authModalSwitchTab('register')">Create Account</button>
      </div>

      <!-- Alert box -->
      <div class="auth-modal-alert" id="authModalAlert"></div>

      <!-- LOGIN FORM -->
      <div id="authFormLogin">
        <div class="auth-modal-field">
          <label>Email Address</label>
          <input type="email" id="authModalEmail" placeholder="parent@example.com" />
        </div>
        <div class="auth-modal-field">
          <label>Password</label>
          <input type="password" id="authModalPassword" placeholder="Your password" />
        </div>
        <button class="auth-modal-btn" id="authModalLoginBtn" onclick="authModalHandleLogin()">Sign In 🚀</button>
        <div class="auth-modal-footer">
          No account yet? <a href="#" onclick="authModalSwitchTab('register'); return false;">Create one free ✨</a>
        </div>
      </div>

      <!-- REGISTER FORM -->
      <div id="authFormRegister" style="display:none">
        <div class="auth-modal-field">
          <label>Your Name</label>
          <input type="text" id="authModalRegName" placeholder="Parent or Guardian name" />
        </div>
        <div class="auth-modal-field">
          <label>Email Address</label>
          <input type="email" id="authModalRegEmail" placeholder="parent@example.com" />
        </div>
        <div class="auth-modal-field">
          <label>Password</label>
          <input type="password" id="authModalRegPassword" placeholder="Choose a password (min 6 chars)" />
        </div>
        <button class="auth-modal-btn" id="authModalRegBtn" onclick="authModalHandleRegister()">Create Account ✨</button>
        <div class="auth-modal-footer">
          Already have an account? <a href="#" onclick="authModalSwitchTab('login'); return false;">Sign in →</a>
        </div>
      </div>
    </div>
  `;
  document.body.appendChild(overlay);

  // Focus first input
  setTimeout(() => {
    const inp = document.getElementById('authModalEmail');
    if (inp) inp.focus();
  }, 100);

  // Enter key support
  overlay.addEventListener('keypress', e => {
    if (e.key === 'Enter') {
      const tab = document.getElementById('tabLogin').classList.contains('active');
      if (tab) authModalHandleLogin(); else authModalHandleRegister();
    }
  });

  // ── internal helpers ──
  window.authModalSwitchTab = function(tab) {
    const isLogin = tab === 'login';
    document.getElementById('tabLogin').classList.toggle('active', isLogin);
    document.getElementById('tabRegister').classList.toggle('active', !isLogin);
    document.getElementById('authFormLogin').style.display    = isLogin ? '' : 'none';
    document.getElementById('authFormRegister').style.display = isLogin ? 'none' : '';
    document.getElementById('authModalAlert').style.display   = 'none';
  };

  window._authModalShowAlert = function(msg, type) {
    const a = document.getElementById('authModalAlert');
    a.className = `auth-modal-alert ${type}`;
    a.textContent = msg;
    a.style.display = 'block';
  };

  window._authModalClose = function(user) {
    // Remove blur
    document.querySelectorAll('.auth-blur').forEach(el => el.classList.remove('auth-blur'));
    overlay.remove();
    delete window.authModalSwitchTab;
    delete window._authModalShowAlert;
    delete window._authModalClose;
    delete window.authModalHandleLogin;
    delete window.authModalHandleRegister;
    if (onSuccess) onSuccess(user);
  };

  window.authModalHandleLogin = async function() {
    const email    = document.getElementById('authModalEmail').value.trim();
    const password = document.getElementById('authModalPassword').value;
    if (!email || !password) { window._authModalShowAlert('Please fill in all fields.', 'error'); return; }
    const btn = document.getElementById('authModalLoginBtn');
    btn.textContent = 'Signing in...'; btn.disabled = true;
    try {
      const res = await API.post('/auth/login', { email, password });
      setUser(res.user);
      showToast(res.message || 'Welcome back! 🎉', 'success');
      window._authModalClose(res.user);
    } catch (err) {
      window._authModalShowAlert(err.message || 'Login failed. Please try again.', 'error');
      btn.textContent = 'Sign In 🚀'; btn.disabled = false;
    }
  };

  window.authModalHandleRegister = async function() {
    const name     = document.getElementById('authModalRegName').value.trim();
    const email    = document.getElementById('authModalRegEmail').value.trim();
    const password = document.getElementById('authModalRegPassword').value;
    if (!name || !email || !password) { window._authModalShowAlert('Please fill in all fields.', 'error'); return; }
    if (password.length < 6) { window._authModalShowAlert('Password must be at least 6 characters.', 'error'); return; }
    const btn = document.getElementById('authModalRegBtn');
    btn.textContent = 'Creating account...'; btn.disabled = true;
    try {
      const res = await API.post('/auth/register', { name, email, password });
      setUser(res.user);
      showToast('Account created! Welcome to StoryLand 🎉', 'success');
      window._authModalClose(res.user);
    } catch (err) {
      window._authModalShowAlert(err.message || 'Registration failed. Please try again.', 'error');
      btn.textContent = 'Create Account ✨'; btn.disabled = false;
    }
  };
}

/**
 * requireAuthModal({ onSuccess })
 * If already logged in, calls onSuccess() immediately.
 * Otherwise shows the auth modal first.
 */
function requireAuthModal({ onSuccess } = {}) {
  if (isLoggedIn()) {
    if (onSuccess) onSuccess(getUser());
    return true;
  }
  showAuthModal({ onSuccess });
  return false;
}
