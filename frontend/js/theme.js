// ============================================================
// Theme Manager — Light/Dark mode toggle with persistence
// ============================================================

/**
 * Initialize theme based on saved preference
 */
function initTheme() {
  const user = getCurrentUser();
  const savedTheme = user?.themePreference || localStorage.getItem('theme') || 'light';
  applyTheme(savedTheme);
}

/**
 * Apply theme to the document
 * @param {string} theme - 'light' or 'dark'
 */
function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem('theme', theme);

  // Update toggle button icon/text
  const toggleBtns = document.querySelectorAll('.theme-toggle');
  toggleBtns.forEach((btn) => {
    if (theme === 'dark') {
      btn.innerHTML = '<i class="fas fa-sun"></i> Light';
    } else {
      btn.innerHTML = '<i class="fas fa-moon"></i> Dark';
    }
  });
}

/**
 * Toggle between light and dark themes
 */
async function toggleTheme() {
  const currentTheme = document.documentElement.getAttribute('data-theme') || 'light';
  const newTheme = currentTheme === 'light' ? 'dark' : 'light';

  applyTheme(newTheme);

  // Save to backend if logged in
  if (isLoggedIn()) {
    try {
      await apiRequest('/auth/theme', {
        method: 'PUT',
        body: { themePreference: newTheme },
      });
      // Update local user data
      const user = getCurrentUser();
      if (user) {
        user.themePreference = newTheme;
        localStorage.setItem('user', JSON.stringify(user));
      }
    } catch (error) {
      console.error('Failed to save theme preference:', error);
    }
  }
}

// Initialize theme on every page load
document.addEventListener('DOMContentLoaded', initTheme);
