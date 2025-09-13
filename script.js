document.addEventListener('DOMContentLoaded', () => {
  const skillsInput = document.getElementById('skillsInput');
  const skillsList = document.getElementById('skillsList');
  const cvFile = document.getElementById('cvFile');
  const cvPreview = document.getElementById('cvPreview');
  const saveLocalBtn = document.getElementById('saveLocal');
  const downloadJSONBtn = document.getElementById('downloadJSON');
  const printPreviewBtn = document.getElementById('printPreview');
  const mailtoBtn = document.getElementById('mailtoBtn');
  const applyForm = document.getElementById('applyForm');
  const formMessage = document.getElementById('formMessage');
  const yearSpan = document.getElementById('year');

  yearSpan.textContent = new Date().getFullYear();

  let skills = [];

  skillsInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const val = skillsInput.value.trim();
      if (val && !skills.includes(val)) {
        skills.push(val);
        renderSkills();
        skillsInput.value = '';
      }
    }
  });

  skillsList.addEventListener('click', (e) => {
    if (e.target.classList.contains('skill-tag-remove')) {
      const idx = parseInt(e.target.dataset.idx, 10);
      skills.splice(idx, 1);
      renderSkills();
    }
  });

  function renderSkills() {
    skillsList.innerHTML = '';
    skills.forEach((s, i) => {
      const el = document.createElement('span');
      el.className = 'badge bg-secondary d-inline-flex align-items-center';
      el.style.marginRight = '5px';
      el.textContent = s;
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.textContent = '×';
      remove.className = 'btn-close btn-close-white btn-sm skill-tag-remove ms-2';
      remove.setAttribute('data-idx', i);
      el.appendChild(remove);
      skillsList.appendChild(el);
    });
  }

  cvFile.addEventListener('change', (e) => {
    const file = cvFile.files[0];
    if (file) {
      cvPreview.textContent = `Selected file: ${file.name} (${Math.round(file.size / 1024)} KB)`;
    } else {
      cvPreview.textContent = '';
    }
  });

  saveLocalBtn.addEventListener('click', () => {
    if (!validate()) return;
    const data = collectData();
    localStorage.setItem('vh_application', JSON.stringify(data));
    formMessage.innerHTML = '<div class="alert alert-success">Saved locally in your browser.</div>';
  });

  downloadJSONBtn.addEventListener('click', () => {
    if (!validate()) return;
    const data = collectData();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(data.fullName || 'application').replace(/\s+/g, '_')}_visionaryhub.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    formMessage.innerHTML = '<div class="alert alert-info">Downloaded JSON file.</div>';
  });

  printPreviewBtn.addEventListener('click', () => {
    if (!validate()) return;
    const data = collectData();
    const printWindow = window.open('', '_blank');
    const html = `
      <html>
      <head><title>Application Preview</title>
      <style>
        body { font-family: 'Inter', sans-serif; padding: 20px; }
        h1 { color: #0056b3; }
      </style>
      </head>
      <body>
        <h1>${escapeHtml(data.fullName || '')}</h1>
        <p><strong>Email:</strong> ${escapeHtml(data.email)}</p>
        <p><strong>Phone:</strong> ${escapeHtml(data.phone)}</p>
        <p><strong>Skills:</strong> ${data.skills.join(', ')}</p>
        <p><strong>Cover Letter:</strong><br/>${escapeHtml(data.coverLetter)}</p>
      </body>
      </html>
    `;
    printWindow.document.write(html);
    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
  });

  mailtoBtn.addEventListener('click', () => {
    if (!validate()) return;
    const data = collectData();
    const subject = encodeURIComponent(`Application from ${data.fullName}`);
    const body = encodeURIComponent(`Name: ${data.fullName}\nEmail: ${data.email}\nPhone: ${data.phone}\nSkills: ${data.skills.join(', ')}\n\nCover Letter:\n${data.coverLetter}`);
    window.location.href = `mailto:eliansteven648@gmail.com?subject=${subject}&body=${body}`;
  });

  applyForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!validate()) return;
    const data = collectData();
    formMessage.innerHTML = '<div class="alert alert-success">Your application has been submitted (simulated).</div>';
    applyForm.reset();
    skills = [];
    renderSkills();
    cvPreview.textContent = '';
  });

  function validate() {
    const fullName = document.getElementById('fullName').value.trim();
    const email = document.getElementById('email').value.trim();
    if (!fullName) {
      formMessage.innerHTML = '<div class="alert alert-danger">Please enter your full name.</div>';
      return false;
    }
    const reEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !reEmail.test(email)) {
      formMessage.innerHTML = '<div class="alert alert-danger">Please enter a valid email.</div>';
      return false;
    }
    return true;
  }

  function collectData() {
    return {
      fullName: document.getElementById('fullName').value.trim(),
      email: document.getElementById('email').value.trim(),
      phone: document.getElementById('phone').value.trim(),
      skills: skills.slice(),
      coverLetter: document.getElementById('coverLetter').value.trim(),
      cvFileName: cvFile.files[0] ? cvFile.files[0].name : null,
      timestamp: new Date().toISOString()
    };
  }

  function escapeHtml(str) {
    if (!str) return '';
    return String(str).replace(/[&<>"'`=\/]/g, (s) => {
      return {
        '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;','\'':'&#39;','/':'&#x2F;','`':'&#x60','=':'&#x3D'
      }[s];
    });
  }

  // Load saved
  const saved = localStorage.getItem('vh_application');
  if (saved) {
    try {
      const obj = JSON.parse(saved);
      document.getElementById('fullName').value = obj.fullName || '';
      document.getElementById('email').value = obj.email || '';
      document.getElementById('phone').value = obj.phone || '';
      document.getElementById('coverLetter').value = obj.coverLetter || '';
      skills = obj.skills || [];
      renderSkills();
      if (obj.cvFileName) {
        cvPreview.textContent = `Selected file: ${obj.cvFileName}`;
      }
    } catch(e) {
      console.error('Error loading saved application', e);
    }
  }

});
