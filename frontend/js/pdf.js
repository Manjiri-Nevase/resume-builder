// ============================================================
// PDF Generator — Convert resume preview to downloadable PDF
// ============================================================

/**
 * Download the resume preview as a PDF file
 */
async function downloadPDF() {
  const preview = document.getElementById('resumePreview');
  if (!preview) {
    showToast('No resume preview found', 'error');
    return;
  }

  showToast('Generating PDF...', 'info');

  const opt = {
    margin: 0,
    filename: getResumeFileName(),
    image: { type: 'jpeg', quality: 0.98 },
    html2canvas: {
      scale: 2,
      useCORS: true,
      letterRendering: true,
    },
    jsPDF: {
      unit: 'mm',
      format: 'a4',
      orientation: 'portrait',
    },
  };

  try {
    await html2pdf().set(opt).from(preview).save();
    showToast('PDF downloaded successfully!', 'success');
  } catch (error) {
    console.error('PDF generation error:', error);
    showToast('Failed to generate PDF', 'error');
  }
}

/**
 * Generate a filename for the PDF
 * @returns {string}
 */
function getResumeFileName() {
  const nameInput = document.getElementById('personalName');
  const name = nameInput ? nameInput.value.trim() : '';
  if (name) {
    return `${name.replace(/\s+/g, '_')}_Resume.pdf`;
  }
  return 'Resume.pdf';
}

/**
 * Print preview of the resume
 */
function printResume() {
  const preview = document.getElementById('resumePreview');
  if (!preview) {
    showToast('No resume preview found', 'error');
    return;
  }

  const printWindow = window.open('', '_blank');
  printWindow.document.write(`
    <html>
      <head>
        <title>Resume Print Preview</title>
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&display=swap" rel="stylesheet">
        <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css">
        <link rel="stylesheet" href="/css/templates.css">
        <style>
          body { margin: 0; padding: 0; }
          .resume-preview { box-shadow: none; border-radius: 0; }
        </style>
      </head>
      <body>
        ${preview.outerHTML}
        <script>
          setTimeout(() => { window.print(); window.close(); }, 500);
        <\/script>
      </body>
    </html>
  `);
  printWindow.document.close();
}

/**
 * Export resume data as JSON
 */
function exportJSON() {
  const resumeData = collectFormData();
  const blob = new Blob([JSON.stringify(resumeData, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = getResumeFileName().replace('.pdf', '.json');
  a.click();
  URL.revokeObjectURL(url);
  showToast('Resume data exported as JSON', 'success');
}
