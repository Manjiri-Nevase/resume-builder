// ============================================================
// Resume Builder — Dynamic form, real-time preview, templates
// ============================================================

let currentResumeId = null;
let autoSaveTimer = null;
let selectedTemplate = 'modern';

document.addEventListener('DOMContentLoaded', () => {
  if (!requireAuth()) return;

  initBuilder();
});

/**
 * Initialize the builder page
 */
async function initBuilder() {
  const user = getCurrentUser();
  if (user) {
    const userNameEl = document.getElementById('userName');
    if (userNameEl) userNameEl.textContent = user.name;
  }

  // Check if editing an existing resume
  const urlParams = new URLSearchParams(window.location.search);
  currentResumeId = urlParams.get('id');

  // Set up event listeners for real-time preview
  setupFormListeners();

  // Set up template selector
  setupTemplateSelector();

  // Set up skills input
  setupSkillsInput();

  if (currentResumeId) {
    await loadResume(currentResumeId);
  } else {
    updatePreview();
  }

  // Start auto-save
  startAutoSave();
}

/**
 * Load an existing resume into the form
 */
async function loadResume(id) {
  showLoading();
  try {
    const resume = await apiRequest(`/resume/${id}`);
    populateForm(resume);
    selectedTemplate = resume.selectedTemplate || 'modern';
    highlightTemplate(selectedTemplate);
    updatePreview();
    showToast('Resume loaded', 'info');
  } catch (error) {
    showToast('Failed to load resume', 'error');
    console.error(error);
  } finally {
    hideLoading();
  }
}

/**
 * Populate the form with resume data
 */
function populateForm(resume) {
  // Title
  const titleEl = document.getElementById('resumeTitle');
  if (titleEl) titleEl.value = resume.title || '';

  // Personal Info
  const pi = resume.personalInfo || {};
  setVal('personalName', pi.name);
  setVal('personalEmail', pi.email);
  setVal('personalPhone', pi.phone);
  setVal('personalAddress', pi.address);
  setVal('personalLinkedin', pi.linkedin);
  setVal('personalGithub', pi.github);
  setVal('personalWebsite', pi.website);

  // Summary
  setVal('summary', resume.summary);

  // Education
  const eduContainer = document.getElementById('educationEntries');
  eduContainer.innerHTML = '';
  if (resume.education && resume.education.length > 0) {
    resume.education.forEach((edu) => addEducationEntry(edu));
  }

  // Experience
  const expContainer = document.getElementById('experienceEntries');
  expContainer.innerHTML = '';
  if (resume.experience && resume.experience.length > 0) {
    resume.experience.forEach((exp) => addExperienceEntry(exp));
  }

  // Projects
  const projContainer = document.getElementById('projectEntries');
  projContainer.innerHTML = '';
  if (resume.projects && resume.projects.length > 0) {
    resume.projects.forEach((proj) => addProjectEntry(proj));
  }

  // Certifications
  const certContainer = document.getElementById('certificationEntries');
  certContainer.innerHTML = '';
  if (resume.certifications && resume.certifications.length > 0) {
    resume.certifications.forEach((cert) => addCertificationEntry(cert));
  }

  // Skills
  const skillsContainer = document.getElementById('skillTags');
  skillsContainer.innerHTML = '';
  if (resume.skills && resume.skills.length > 0) {
    resume.skills.forEach((skill) => addSkillTag(skill));
  }
}

/**
 * Helper: Set input value
 */
function setVal(id, value) {
  const el = document.getElementById(id);
  if (el) el.value = value || '';
}

// ==============================
// Dynamic Section Management
// ==============================

/**
 * Add an education entry
 */
function addEducationEntry(data = {}) {
  const container = document.getElementById('educationEntries');
  const entry = document.createElement('div');
  entry.className = 'entry-card';
  entry.innerHTML = `
    <button type="button" class="btn-remove-entry" onclick="removeEntry(this)" title="Remove">
      <i class="fas fa-times"></i>
    </button>
    <div class="row g-2">
      <div class="col-md-6 mb-form">
        <label class="form-label-custom">Institution</label>
        <input type="text" class="form-control-custom edu-institution" value="${escHtml(data.institution)}" placeholder="University name" oninput="updatePreview()">
      </div>
      <div class="col-md-6 mb-form">
        <label class="form-label-custom">Degree</label>
        <input type="text" class="form-control-custom edu-degree" value="${escHtml(data.degree)}" placeholder="B.Tech, M.Sc, etc." oninput="updatePreview()">
      </div>
      <div class="col-md-6 mb-form">
        <label class="form-label-custom">Field of Study</label>
        <input type="text" class="form-control-custom edu-field" value="${escHtml(data.field)}" placeholder="Computer Science" oninput="updatePreview()">
      </div>
      <div class="col-md-3 mb-form">
        <label class="form-label-custom">Start Date</label>
        <input type="month" class="form-control-custom edu-start" value="${data.startDate || ''}" oninput="updatePreview()">
      </div>
      <div class="col-md-3 mb-form">
        <label class="form-label-custom">End Date</label>
        <input type="month" class="form-control-custom edu-end" value="${data.endDate || ''}" oninput="updatePreview()">
      </div>
      <div class="col-md-3 mb-form">
        <label class="form-label-custom">GPA</label>
        <input type="text" class="form-control-custom edu-gpa" value="${escHtml(data.gpa)}" placeholder="3.8/4.0" oninput="updatePreview()">
      </div>
    </div>
  `;
  container.appendChild(entry);
  updatePreview();
}

/**
 * Add a work experience entry
 */
function addExperienceEntry(data = {}) {
  const container = document.getElementById('experienceEntries');
  const entry = document.createElement('div');
  entry.className = 'entry-card';
  entry.innerHTML = `
    <button type="button" class="btn-remove-entry" onclick="removeEntry(this)" title="Remove">
      <i class="fas fa-times"></i>
    </button>
    <div class="row g-2">
      <div class="col-md-6 mb-form">
        <label class="form-label-custom">Company</label>
        <input type="text" class="form-control-custom exp-company" value="${escHtml(data.company)}" placeholder="Company name" oninput="updatePreview()">
      </div>
      <div class="col-md-6 mb-form">
        <label class="form-label-custom">Position</label>
        <input type="text" class="form-control-custom exp-position" value="${escHtml(data.position)}" placeholder="Software Engineer" oninput="updatePreview()">
      </div>
      <div class="col-md-3 mb-form">
        <label class="form-label-custom">Start Date</label>
        <input type="month" class="form-control-custom exp-start" value="${data.startDate || ''}" oninput="updatePreview()">
      </div>
      <div class="col-md-3 mb-form">
        <label class="form-label-custom">End Date</label>
        <input type="month" class="form-control-custom exp-end" value="${data.endDate || ''}" placeholder="Present" oninput="updatePreview()">
      </div>
      <div class="col-12 mb-form">
        <label class="form-label-custom">Description</label>
        <textarea class="form-control-custom exp-description" rows="3" placeholder="Describe your responsibilities and achievements..." oninput="updatePreview()">${escHtml(data.description)}</textarea>
      </div>
    </div>
  `;
  container.appendChild(entry);
  updatePreview();
}

/**
 * Add a project entry
 */
function addProjectEntry(data = {}) {
  const container = document.getElementById('projectEntries');
  const entry = document.createElement('div');
  entry.className = 'entry-card';
  entry.innerHTML = `
    <button type="button" class="btn-remove-entry" onclick="removeEntry(this)" title="Remove">
      <i class="fas fa-times"></i>
    </button>
    <div class="row g-2">
      <div class="col-md-6 mb-form">
        <label class="form-label-custom">Project Title</label>
        <input type="text" class="form-control-custom proj-title" value="${escHtml(data.title)}" placeholder="Project name" oninput="updatePreview()">
      </div>
      <div class="col-md-6 mb-form">
        <label class="form-label-custom">Technologies</label>
        <input type="text" class="form-control-custom proj-tech" value="${escHtml(data.technologies)}" placeholder="React, Node.js, MongoDB" oninput="updatePreview()">
      </div>
      <div class="col-md-12 mb-form">
        <label class="form-label-custom">Link</label>
        <input type="url" class="form-control-custom proj-link" value="${escHtml(data.link)}" placeholder="https://github.com/..." oninput="updatePreview()">
      </div>
      <div class="col-12 mb-form">
        <label class="form-label-custom">Description</label>
        <textarea class="form-control-custom proj-description" rows="2" placeholder="Brief project description..." oninput="updatePreview()">${escHtml(data.description)}</textarea>
      </div>
    </div>
  `;
  container.appendChild(entry);
  updatePreview();
}

/**
 * Add a certification entry
 */
function addCertificationEntry(data = {}) {
  const container = document.getElementById('certificationEntries');
  const entry = document.createElement('div');
  entry.className = 'entry-card';
  entry.innerHTML = `
    <button type="button" class="btn-remove-entry" onclick="removeEntry(this)" title="Remove">
      <i class="fas fa-times"></i>
    </button>
    <div class="row g-2">
      <div class="col-md-6 mb-form">
        <label class="form-label-custom">Certification Name</label>
        <input type="text" class="form-control-custom cert-name" value="${escHtml(data.name)}" placeholder="AWS Solutions Architect" oninput="updatePreview()">
      </div>
      <div class="col-md-6 mb-form">
        <label class="form-label-custom">Issuer</label>
        <input type="text" class="form-control-custom cert-issuer" value="${escHtml(data.issuer)}" placeholder="Amazon Web Services" oninput="updatePreview()">
      </div>
      <div class="col-md-6 mb-form">
        <label class="form-label-custom">Date</label>
        <input type="month" class="form-control-custom cert-date" value="${data.date || ''}" oninput="updatePreview()">
      </div>
      <div class="col-md-6 mb-form">
        <label class="form-label-custom">Link</label>
        <input type="url" class="form-control-custom cert-link" value="${escHtml(data.link)}" placeholder="Certificate URL" oninput="updatePreview()">
      </div>
    </div>
  `;
  container.appendChild(entry);
  updatePreview();
}

/**
 * Remove a dynamic entry with animation
 */
function removeEntry(btn) {
  const entry = btn.closest('.entry-card');
  entry.style.animation = 'fadeOut 0.3s ease forwards';
  setTimeout(() => {
    entry.remove();
    updatePreview();
  }, 300);
}

// ==============================
// Skills Management
// ==============================

function setupSkillsInput() {
  const skillInput = document.getElementById('skillInput');
  if (!skillInput) return;

  skillInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const skill = skillInput.value.trim();
      if (skill) {
        addSkillTag(skill);
        skillInput.value = '';
        updatePreview();
      }
    }
  });
}

function addSkillTag(skill) {
  const container = document.getElementById('skillTags');
  const tag = document.createElement('span');
  tag.className = 'skill-tag';
  tag.innerHTML = `${escHtml(skill)} <span class="remove-skill" onclick="removeSkill(this)"><i class="fas fa-times"></i></span>`;
  container.appendChild(tag);
}

function removeSkill(btn) {
  const tag = btn.closest('.skill-tag');
  tag.style.animation = 'fadeOut 0.2s ease forwards';
  setTimeout(() => {
    tag.remove();
    updatePreview();
  }, 200);
}

function addSkillFromInput() {
  const skillInput = document.getElementById('skillInput');
  const skill = skillInput.value.trim();
  if (skill) {
    addSkillTag(skill);
    skillInput.value = '';
    updatePreview();
  }
}

// ==============================
// Template Selector
// ==============================

function setupTemplateSelector() {
  document.querySelectorAll('.template-option').forEach((option) => {
    option.addEventListener('click', () => {
      selectedTemplate = option.dataset.template;
      highlightTemplate(selectedTemplate);
      updatePreview();
    });
  });
}

function highlightTemplate(template) {
  document.querySelectorAll('.template-option').forEach((opt) => {
    opt.classList.toggle('active', opt.dataset.template === template);
  });
}

// ==============================
// Real-Time Preview
// ==============================

function setupFormListeners() {
  // Debounced preview update on any input change
  document.querySelectorAll('.builder-form-panel').forEach((panel) => {
    panel.addEventListener('input', debounce(updatePreview, 150));
  });
}

/**
 * Collect all form data into a structured object
 */
function collectFormData() {
  const data = {
    title: document.getElementById('resumeTitle')?.value || 'Untitled Resume',
    personalInfo: {
      name: document.getElementById('personalName')?.value || '',
      email: document.getElementById('personalEmail')?.value || '',
      phone: document.getElementById('personalPhone')?.value || '',
      address: document.getElementById('personalAddress')?.value || '',
      linkedin: document.getElementById('personalLinkedin')?.value || '',
      github: document.getElementById('personalGithub')?.value || '',
      website: document.getElementById('personalWebsite')?.value || '',
    },
    summary: document.getElementById('summary')?.value || '',
    education: [],
    skills: [],
    experience: [],
    projects: [],
    certifications: [],
    selectedTemplate: selectedTemplate,
  };

  // Collect education entries
  document.querySelectorAll('#educationEntries .entry-card').forEach((card) => {
    data.education.push({
      institution: card.querySelector('.edu-institution')?.value || '',
      degree: card.querySelector('.edu-degree')?.value || '',
      field: card.querySelector('.edu-field')?.value || '',
      startDate: card.querySelector('.edu-start')?.value || '',
      endDate: card.querySelector('.edu-end')?.value || '',
      gpa: card.querySelector('.edu-gpa')?.value || '',
    });
  });

  // Collect experience entries
  document.querySelectorAll('#experienceEntries .entry-card').forEach((card) => {
    data.experience.push({
      company: card.querySelector('.exp-company')?.value || '',
      position: card.querySelector('.exp-position')?.value || '',
      startDate: card.querySelector('.exp-start')?.value || '',
      endDate: card.querySelector('.exp-end')?.value || '',
      description: card.querySelector('.exp-description')?.value || '',
    });
  });

  // Collect project entries
  document.querySelectorAll('#projectEntries .entry-card').forEach((card) => {
    data.projects.push({
      title: card.querySelector('.proj-title')?.value || '',
      description: card.querySelector('.proj-description')?.value || '',
      technologies: card.querySelector('.proj-tech')?.value || '',
      link: card.querySelector('.proj-link')?.value || '',
    });
  });

  // Collect certification entries
  document.querySelectorAll('#certificationEntries .entry-card').forEach((card) => {
    data.certifications.push({
      name: card.querySelector('.cert-name')?.value || '',
      issuer: card.querySelector('.cert-issuer')?.value || '',
      date: card.querySelector('.cert-date')?.value || '',
      link: card.querySelector('.cert-link')?.value || '',
    });
  });

  // Collect skills
  document.querySelectorAll('#skillTags .skill-tag').forEach((tag) => {
    const text = tag.childNodes[0].textContent.trim();
    if (text) data.skills.push(text);
  });

  return data;
}

/**
 * Update the live preview based on form data and selected template
 */
function updatePreview() {
  const data = collectFormData();
  const preview = document.getElementById('resumePreview');
  if (!preview) return;

  switch (selectedTemplate) {
    case 'modern':
      preview.innerHTML = renderModernTemplate(data);
      break;
    case 'professional':
      preview.innerHTML = renderProfessionalTemplate(data);
      break;
    case 'creative':
      preview.innerHTML = renderCreativeTemplate(data);
      break;
    default:
      preview.innerHTML = renderModernTemplate(data);
  }
}

// ==============================
// Template Renderers
// ==============================

function renderModernTemplate(d) {
  const pi = d.personalInfo;
  return `
    <div class="template-modern">
      <div class="resume-sidebar">
        <h1>${escHtml(pi.name) || 'Your Name'}</h1>
        <div class="subtitle">${escHtml(pi.email) || ''}</div>

        <div class="section-title">Contact</div>
        ${pi.phone ? `<div class="contact-item"><i class="fas fa-phone"></i> ${escHtml(pi.phone)}</div>` : ''}
        ${pi.email ? `<div class="contact-item"><i class="fas fa-envelope"></i> ${escHtml(pi.email)}</div>` : ''}
        ${pi.address ? `<div class="contact-item"><i class="fas fa-map-marker-alt"></i> ${escHtml(pi.address)}</div>` : ''}
        ${pi.linkedin ? `<div class="contact-item"><i class="fab fa-linkedin"></i> ${escHtml(pi.linkedin)}</div>` : ''}
        ${pi.github ? `<div class="contact-item"><i class="fab fa-github"></i> ${escHtml(pi.github)}</div>` : ''}
        ${pi.website ? `<div class="contact-item"><i class="fas fa-globe"></i> ${escHtml(pi.website)}</div>` : ''}

        ${d.skills.length > 0 ? `
          <div class="section-title">Skills</div>
          <ul class="skill-list">
            ${d.skills.map((s) => `<li>${escHtml(s)}</li>`).join('')}
          </ul>
        ` : ''}

        ${d.certifications.length > 0 ? `
          <div class="section-title">Certifications</div>
          ${d.certifications.map((c) => `
            <div class="contact-item" style="flex-direction: column; gap: 2px;">
              <strong>${escHtml(c.name)}</strong>
              <span style="font-size: 0.75rem;">${escHtml(c.issuer)} ${c.date ? `• ${formatMonthYear(c.date)}` : ''}</span>
            </div>
          `).join('')}
        ` : ''}
      </div>

      <div class="resume-main">
        ${d.summary ? `
          <div class="section-title">Summary</div>
          <p class="summary-text">${escHtml(d.summary)}</p>
        ` : ''}

        ${d.experience.length > 0 ? `
          <div class="section-title">Experience</div>
          ${d.experience.map((e) => `
            <div class="entry">
              <div class="entry-header">
                <span class="entry-title">${escHtml(e.position)}</span>
                <span class="entry-date">${formatDateRange(e.startDate, e.endDate)}</span>
              </div>
              <div class="entry-subtitle">${escHtml(e.company)}</div>
              ${e.description ? `<p class="entry-description">${escHtml(e.description)}</p>` : ''}
            </div>
          `).join('')}
        ` : ''}

        ${d.education.length > 0 ? `
          <div class="section-title">Education</div>
          ${d.education.map((e) => `
            <div class="entry">
              <div class="entry-header">
                <span class="entry-title">${escHtml(e.institution)}</span>
                <span class="entry-date">${formatDateRange(e.startDate, e.endDate)}</span>
              </div>
              <div class="entry-subtitle">${escHtml(e.degree)}${e.field ? ` in ${escHtml(e.field)}` : ''}${e.gpa ? ` — GPA: ${escHtml(e.gpa)}` : ''}</div>
            </div>
          `).join('')}
        ` : ''}

        ${d.projects.length > 0 ? `
          <div class="section-title">Projects</div>
          ${d.projects.map((p) => `
            <div class="entry">
              <div class="entry-header">
                <span class="entry-title">${escHtml(p.title)}</span>
                <span class="entry-date">${escHtml(p.technologies)}</span>
              </div>
              ${p.description ? `<p class="entry-description">${escHtml(p.description)}</p>` : ''}
              ${p.link ? `<a href="${escHtml(p.link)}" style="font-size: 0.8rem; color: #6366f1;" target="_blank">${escHtml(p.link)}</a>` : ''}
            </div>
          `).join('')}
        ` : ''}
      </div>
    </div>
  `;
}

function renderProfessionalTemplate(d) {
  const pi = d.personalInfo;
  const contactItems = [pi.email, pi.phone, pi.address, pi.linkedin].filter(Boolean);

  return `
    <div class="template-professional">
      <div class="resume-header-pro">
        <h1>${escHtml(pi.name) || 'Your Name'}</h1>
        <div class="contact-line">
          ${contactItems.map((item) => `<span>${escHtml(item)}</span>`).join('')}
        </div>
      </div>

      ${d.summary ? `
        <div class="section-title-pro">Professional Summary</div>
        <p class="summary-text">${escHtml(d.summary)}</p>
      ` : ''}

      ${d.experience.length > 0 ? `
        <div class="section-title-pro">Professional Experience</div>
        ${d.experience.map((e) => `
          <div class="entry">
            <div class="entry-header">
              <span class="entry-title">${escHtml(e.position)} — ${escHtml(e.company)}</span>
              <span class="entry-date">${formatDateRange(e.startDate, e.endDate)}</span>
            </div>
            ${e.description ? `<p class="entry-description">${escHtml(e.description)}</p>` : ''}
          </div>
        `).join('')}
      ` : ''}

      ${d.education.length > 0 ? `
        <div class="section-title-pro">Education</div>
        ${d.education.map((e) => `
          <div class="entry">
            <div class="entry-header">
              <span class="entry-title">${escHtml(e.degree)}${e.field ? ` in ${escHtml(e.field)}` : ''}</span>
              <span class="entry-date">${formatDateRange(e.startDate, e.endDate)}</span>
            </div>
            <div class="entry-subtitle">${escHtml(e.institution)}${e.gpa ? ` — GPA: ${escHtml(e.gpa)}` : ''}</div>
          </div>
        `).join('')}
      ` : ''}

      ${d.skills.length > 0 ? `
        <div class="section-title-pro">Skills</div>
        <div class="skills-inline">
          ${d.skills.map((s) => `<span>${escHtml(s)}</span>`).join('')}
        </div>
      ` : ''}

      ${d.projects.length > 0 ? `
        <div class="section-title-pro">Projects</div>
        ${d.projects.map((p) => `
          <div class="entry">
            <div class="entry-header">
              <span class="entry-title">${escHtml(p.title)}</span>
              <span class="entry-date">${escHtml(p.technologies)}</span>
            </div>
            ${p.description ? `<p class="entry-description">${escHtml(p.description)}</p>` : ''}
          </div>
        `).join('')}
      ` : ''}

      ${d.certifications.length > 0 ? `
        <div class="section-title-pro">Certifications</div>
        ${d.certifications.map((c) => `
          <div class="entry">
            <div class="entry-header">
              <span class="entry-title">${escHtml(c.name)}</span>
              <span class="entry-date">${formatMonthYear(c.date)}</span>
            </div>
            <div class="entry-subtitle">${escHtml(c.issuer)}</div>
          </div>
        `).join('')}
      ` : ''}
    </div>
  `;
}

function renderCreativeTemplate(d) {
  const pi = d.personalInfo;

  return `
    <div class="template-creative">
      <div class="creative-header">
        <h1>${escHtml(pi.name) || 'Your Name'}</h1>
        <div class="tagline">${escHtml(d.summary ? d.summary.substring(0, 100) : '')}</div>
        <div class="contact-row">
          ${pi.email ? `<span><i class="fas fa-envelope"></i> ${escHtml(pi.email)}</span>` : ''}
          ${pi.phone ? `<span><i class="fas fa-phone"></i> ${escHtml(pi.phone)}</span>` : ''}
          ${pi.address ? `<span><i class="fas fa-map-marker-alt"></i> ${escHtml(pi.address)}</span>` : ''}
          ${pi.linkedin ? `<span><i class="fab fa-linkedin"></i> ${escHtml(pi.linkedin)}</span>` : ''}
          ${pi.github ? `<span><i class="fab fa-github"></i> ${escHtml(pi.github)}</span>` : ''}
        </div>
      </div>

      <div class="creative-body">
        ${d.summary ? `
          <div class="creative-section creative-full-width">
            <div class="creative-section-title"><i class="fas fa-user"></i> About Me</div>
            <p class="summary-text">${escHtml(d.summary)}</p>
          </div>
        ` : ''}

        ${d.experience.length > 0 ? `
          <div class="creative-section">
            <div class="creative-section-title"><i class="fas fa-briefcase"></i> Experience</div>
            ${d.experience.map((e) => `
              <div class="entry">
                <div class="entry-title">${escHtml(e.position)}</div>
                <div class="entry-subtitle">${escHtml(e.company)}</div>
                <div class="entry-date">${formatDateRange(e.startDate, e.endDate)}</div>
                ${e.description ? `<p class="entry-description">${escHtml(e.description)}</p>` : ''}
              </div>
            `).join('')}
          </div>
        ` : ''}

        ${d.education.length > 0 ? `
          <div class="creative-section">
            <div class="creative-section-title"><i class="fas fa-graduation-cap"></i> Education</div>
            ${d.education.map((e) => `
              <div class="entry">
                <div class="entry-title">${escHtml(e.institution)}</div>
                <div class="entry-subtitle">${escHtml(e.degree)}${e.field ? ` in ${escHtml(e.field)}` : ''}</div>
                <div class="entry-date">${formatDateRange(e.startDate, e.endDate)}${e.gpa ? ` • GPA: ${escHtml(e.gpa)}` : ''}</div>
              </div>
            `).join('')}
          </div>
        ` : ''}

        ${d.skills.length > 0 ? `
          <div class="creative-section">
            <div class="creative-section-title"><i class="fas fa-code"></i> Skills</div>
            <div class="skill-badges">
              ${d.skills.map((s) => `<span>${escHtml(s)}</span>`).join('')}
            </div>
          </div>
        ` : ''}

        ${d.projects.length > 0 ? `
          <div class="creative-section">
            <div class="creative-section-title"><i class="fas fa-rocket"></i> Projects</div>
            ${d.projects.map((p) => `
              <div class="entry">
                <div class="entry-title">${escHtml(p.title)}</div>
                <div class="entry-date">${escHtml(p.technologies)}</div>
                ${p.description ? `<p class="entry-description">${escHtml(p.description)}</p>` : ''}
              </div>
            `).join('')}
          </div>
        ` : ''}

        ${d.certifications.length > 0 ? `
          <div class="creative-section">
            <div class="creative-section-title"><i class="fas fa-award"></i> Certifications</div>
            ${d.certifications.map((c) => `
              <div class="entry">
                <div class="entry-title">${escHtml(c.name)}</div>
                <div class="entry-subtitle">${escHtml(c.issuer)}</div>
                <div class="entry-date">${formatMonthYear(c.date)}</div>
              </div>
            `).join('')}
          </div>
        ` : ''}
      </div>
    </div>
  `;
}

// ==============================
// Save & Auto-Save
// ==============================

async function saveResume() {
  const data = collectFormData();
  showLoading();

  try {
    if (currentResumeId) {
      await apiRequest(`/resume/update/${currentResumeId}`, {
        method: 'PUT',
        body: data,
      });
      showToast('Resume updated successfully!', 'success');
    } else {
      const result = await apiRequest('/resume/create', {
        method: 'POST',
        body: data,
      });
      currentResumeId = result._id;
      // Update URL without reload
      history.replaceState(null, '', `/builder.html?id=${currentResumeId}`);
      showToast('Resume created successfully!', 'success');
    }
  } catch (error) {
    showToast(error.message, 'error');
  } finally {
    hideLoading();
  }
}

function startAutoSave() {
  autoSaveTimer = setInterval(async () => {
    // Only auto-save if there's data and user has started filling
    const name = document.getElementById('personalName')?.value;
    if (!name) return;

    const indicator = document.getElementById('autosaveIndicator');
    if (indicator) {
      indicator.className = 'autosave-indicator visible saving';
      indicator.innerHTML = '<i class="fas fa-sync-alt fa-spin"></i> Saving...';
    }

    try {
      const data = collectFormData();
      if (currentResumeId) {
        await apiRequest(`/resume/update/${currentResumeId}`, {
          method: 'PUT',
          body: data,
        });
      } else {
        const result = await apiRequest('/resume/create', {
          method: 'POST',
          body: data,
        });
        currentResumeId = result._id;
        history.replaceState(null, '', `/builder.html?id=${currentResumeId}`);
      }

      if (indicator) {
        indicator.className = 'autosave-indicator visible saved';
        indicator.innerHTML = '<i class="fas fa-check"></i> Saved';
        setTimeout(() => { indicator.className = 'autosave-indicator'; }, 2000);
      }
    } catch (error) {
      console.error('Auto-save failed:', error);
      if (indicator) {
        indicator.className = 'autosave-indicator visible';
        indicator.innerHTML = '<i class="fas fa-exclamation-triangle"></i> Save failed';
        setTimeout(() => { indicator.className = 'autosave-indicator'; }, 2000);
      }
    }
  }, 30000); // Auto-save every 30 seconds
}

// ==============================
// Utilities
// ==============================

function escHtml(text) {
  if (!text) return '';
  const div = document.createElement('div');
  div.appendChild(document.createTextNode(text));
  return div.innerHTML;
}

function formatMonthYear(dateStr) {
  if (!dateStr) return '';
  const [year, month] = dateStr.split('-');
  if (!year) return '';
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return month ? `${months[parseInt(month) - 1]} ${year}` : year;
}

function formatDateRange(start, end) {
  const s = formatMonthYear(start);
  const e = end ? formatMonthYear(end) : 'Present';
  if (s && e) return `${s} — ${e}`;
  if (s) return s;
  if (e && e !== 'Present') return e;
  return '';
}

function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    clearTimeout(timeout);
    timeout = setTimeout(() => func.apply(this, args), wait);
  };
}

function goToDashboard() {
  window.location.href = '/dashboard.html';
}
