// ============================================================
// Dashboard — Display, manage, and navigate to resumes
// ============================================================

document.addEventListener('DOMContentLoaded', () => {
  if (!requireAuth()) return;

  initDashboard();
});

/**
 * Initialize dashboard — load user info and resumes
 */
async function initDashboard() {
  const user = getCurrentUser();
  if (user) {
    // Set user name in navbar
    const userNameEl = document.getElementById('userName');
    if (userNameEl) {
      userNameEl.textContent = user.name;
    }
  }

  await loadResumes();
}

/**
 * Load and display all user resumes
 */
async function loadResumes() {
  const resumeGrid = document.getElementById('resumeGrid');
  const emptyState = document.getElementById('emptyState');

  showLoading();

  try {
    const resumes = await apiRequest('/resume/all');

    if (resumes.length === 0) {
      resumeGrid.innerHTML = '';
      emptyState.style.display = 'block';
    } else {
      emptyState.style.display = 'none';
      resumeGrid.innerHTML = resumes.map((resume) => createResumeCard(resume)).join('');
    }
  } catch (error) {
    showToast('Failed to load resumes', 'error');
    console.error(error);
  } finally {
    hideLoading();
  }
}

/**
 * Create resume card HTML
 * @param {object} resume
 * @returns {string} HTML string
 */
function createResumeCard(resume) {
  const name = resume.personalInfo?.name || resume.title || 'Untitled Resume';
  const template = resume.selectedTemplate || 'modern';
  const updatedAt = formatDate(resume.updatedAt);

  return `
    <div class="col-md-6 col-lg-4 mb-4">
      <div class="resume-card" id="card-${resume._id}">
        <div class="resume-card-header">
          <div class="resume-card-title">${escapeHtml(name)}</div>
          <span class="resume-card-template">${template}</span>
        </div>
        <div class="resume-card-date">
          <i class="fas fa-clock"></i> Updated ${updatedAt}
        </div>
        <div class="resume-card-actions">
          <button class="btn-edit" onclick="editResume('${resume._id}')" title="Edit Resume">
            <i class="fas fa-edit"></i> Edit
          </button>
          <button class="btn-delete" onclick="deleteResume('${resume._id}')" title="Delete Resume">
            <i class="fas fa-trash"></i> Delete
          </button>
        </div>
      </div>
    </div>
  `;
}

/**
 * Navigate to builder to create a new resume
 */
function createNewResume() {
  window.location.href = '/builder.html';
}

/**
 * Navigate to builder to edit an existing resume
 * @param {string} id - Resume ID
 */
function editResume(id) {
  window.location.href = `/builder.html?id=${id}`;
}

/**
 * Delete a resume with confirmation
 * @param {string} id - Resume ID
 */
async function deleteResume(id) {
  if (!confirm('Are you sure you want to delete this resume? This action cannot be undone.')) {
    return;
  }

  showLoading();

  try {
    await apiRequest(`/resume/delete/${id}`, { method: 'DELETE' });
    showToast('Resume deleted successfully', 'success');

    // Animate card removal
    const card = document.getElementById(`card-${id}`);
    if (card) {
      card.closest('.col-md-6').style.animation = 'fadeOut 0.3s ease forwards';
      setTimeout(() => loadResumes(), 300);
    } else {
      await loadResumes();
    }
  } catch (error) {
    showToast(error.message, 'error');
  } finally {
    hideLoading();
  }
}

/**
 * Escape HTML to prevent XSS
 * @param {string} text
 * @returns {string}
 */
function escapeHtml(text) {
  const div = document.createElement('div');
  div.appendChild(document.createTextNode(text));
  return div.innerHTML;
}
