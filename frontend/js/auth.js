// ============================================================
// Auth — Login & Signup form handlers
// ============================================================

document.addEventListener('DOMContentLoaded', () => {
  // Redirect if already logged in
  redirectIfLoggedIn();

  // Login form handler
  const loginForm = document.getElementById('loginForm');
  if (loginForm) {
    loginForm.addEventListener('submit', handleLogin);
  }

  // Signup form handler
  const signupForm = document.getElementById('signupForm');
  if (signupForm) {
    signupForm.addEventListener('submit', handleSignup);
  }
});

/**
 * Handle login form submission
 */
async function handleLogin(e) {
  e.preventDefault();

  const email = document.getElementById('loginEmail').value.trim();
  const password = document.getElementById('loginPassword').value;

  // Client-side validation
  if (!email || !password) {
    showToast('Please fill in all fields', 'error');
    return;
  }

  if (!isValidEmail(email)) {
    showToast('Please enter a valid email address', 'error');
    return;
  }

  showLoading();

  try {
    const data = await apiRequest('/auth/login', {
      method: 'POST',
      body: { email, password },
    });

    saveUserData(data);
    showToast('Login successful! Redirecting...', 'success');

    setTimeout(() => {
      window.location.href = '/dashboard.html';
    }, 1000);
  } catch (error) {
    showToast(error.message, 'error');
  } finally {
    hideLoading();
  }
}

/**
 * Handle signup form submission
 */
async function handleSignup(e) {
  e.preventDefault();

  const name = document.getElementById('signupName').value.trim();
  const email = document.getElementById('signupEmail').value.trim();
  const password = document.getElementById('signupPassword').value;
  const confirmPassword = document.getElementById('signupConfirmPassword').value;

  // Client-side validation
  if (!name || !email || !password || !confirmPassword) {
    showToast('Please fill in all fields', 'error');
    return;
  }

  if (name.length < 2) {
    showToast('Name must be at least 2 characters', 'error');
    return;
  }

  if (!isValidEmail(email)) {
    showToast('Please enter a valid email address', 'error');
    return;
  }

  if (password.length < 6) {
    showToast('Password must be at least 6 characters', 'error');
    return;
  }

  if (password !== confirmPassword) {
    showToast('Passwords do not match', 'error');
    return;
  }

  showLoading();

  try {
    const data = await apiRequest('/auth/register', {
      method: 'POST',
      body: { name, email, password },
    });

    saveUserData(data);
    showToast('Account created successfully! Redirecting...', 'success');

    setTimeout(() => {
      window.location.href = '/dashboard.html';
    }, 1000);
  } catch (error) {
    showToast(error.message, 'error');
  } finally {
    hideLoading();
  }
}

/**
 * Validate email format
 * @param {string} email
 * @returns {boolean}
 */
function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}
