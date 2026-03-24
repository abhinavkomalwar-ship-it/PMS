// ============================================================
//  patients.js — Patient CRUD + Photo Upload + Search/Filter
// ============================================================

let allPatients = [];

// ---- Load & Render ----
async function loadPatients() {
  const { data, error } = await supabaseClient
    .from('patients')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) { showToast('Failed to load patients: ' + error.message, 'error'); return; }
  allPatients = data || [];
  renderPatientTable(allPatients);
  updatePatientCount(allPatients.length);
}

function renderPatientTable(patients) {
  const tbody = document.getElementById('patient-tbody');
  if (!tbody) return;

  if (patients.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" class="empty-state">No patients found.</td></tr>`;
    return;
  }

  tbody.innerHTML = patients.map(p => `
    <tr>
      <td>
        <div class="patient-avatar-cell">
          ${p.photo_url
            ? `<img src="${p.photo_url}" alt="${p.name}" class="patient-thumb" />`
            : `<div class="patient-thumb-placeholder">${p.name.charAt(0).toUpperCase()}</div>`}
          <span>${p.name}</span>
        </div>
      </td>
      <td>${p.age ?? '—'}</td>
      <td><span class="badge badge-${(p.gender || 'other').toLowerCase()}">${p.gender || '—'}</span></td>
      <td>${p.contact || '—'}</td>
      <td class="history-cell" title="${p.medical_history || ''}">${truncate(p.medical_history, 40)}</td>
      <td>${formatDate(p.created_at)}</td>
      <td>
        <div class="action-btns">
          <button class="btn-icon btn-edit"   onclick="openEditPatient('${p.id}')" title="Edit">✏️</button>
          <button class="btn-icon btn-delete" onclick="confirmDeletePatient('${p.id}', '${escapeAttr(p.name)}')" title="Delete">🗑️</button>
          <button class="btn-icon btn-emergency" onclick="triggerEmergency('${escapeAttr(p.name)}', '${escapeAttr(p.contact || '')}')" title="Emergency">🚨</button>
          <a href="prescriptions.html?pid=${p.id}" class="btn-icon btn-prescription" title="Prescriptions">💊</a>
          <a href="billing.html?pid=${p.id}" class="btn-icon btn-bill" title="Billing">💰</a>
        </div>
      </td>
    </tr>
  `).join('');
}

function updatePatientCount(count) {
  const el = document.getElementById('patient-count-badge');
  if (el) el.textContent = count;
}

// ---- Add Patient ----
async function addPatient(formData) {
  const photoFile = formData.get('photo');
  let photoUrl = null;

  if (photoFile && photoFile.size > 0) {
    photoUrl = await uploadPhoto(photoFile);
  }

  const payload = {
    name:            formData.get('name'),
    age:             parseInt(formData.get('age')) || null,
    gender:          formData.get('gender'),
    contact:         formData.get('contact'),
    medical_history: formData.get('medical_history'),
    photo_url:       photoUrl
  };

  const { error } = await supabaseClient.from('patients').insert([payload]);
  if (error) throw error;
}

// ---- Edit Patient ----
let editingPatientId = null;

async function openEditPatient(id) {
  const patient = allPatients.find(p => p.id === id);
  if (!patient) return;
  editingPatientId = id;

  document.getElementById('modal-title').textContent       = 'Edit Patient';
  document.getElementById('p-name').value                  = patient.name || '';
  document.getElementById('p-age').value                   = patient.age  || '';
  document.getElementById('p-gender').value                = patient.gender || '';
  document.getElementById('p-contact').value               = patient.contact || '';
  document.getElementById('p-history').value               = patient.medical_history || '';

  const preview = document.getElementById('photo-preview');
  if (patient.photo_url) {
    preview.src   = patient.photo_url;
    preview.style.display = 'block';
  } else {
    preview.style.display = 'none';
  }

  openModal('patient-modal');
}

async function updatePatient(id, formData) {
  const photoFile = formData.get('photo');
  let photoUrl    = allPatients.find(p => p.id === id)?.photo_url || null;

  if (photoFile && photoFile.size > 0) {
    photoUrl = await uploadPhoto(photoFile);
  }

  const payload = {
    name:            formData.get('name'),
    age:             parseInt(formData.get('age')) || null,
    gender:          formData.get('gender'),
    contact:         formData.get('contact'),
    medical_history: formData.get('medical_history'),
    photo_url:       photoUrl
  };

  const { error } = await supabaseClient.from('patients').update(payload).eq('id', id);
  if (error) throw error;
}

// ---- Delete Patient ----
let pendingDeleteId = null;

function confirmDeletePatient(id, name) {
  pendingDeleteId = id;
  document.getElementById('delete-patient-name').textContent = name;
  openModal('delete-modal');
}

async function deletePatient(id) {
  const { error } = await supabaseClient.from('patients').delete().eq('id', id);
  if (error) throw error;
}

// ---- Photo Upload to Supabase Storage ----
async function uploadPhoto(file) {
  const ext      = file.name.split('.').pop();
  const filename = `${Date.now()}_${Math.random().toString(36).slice(2)}.${ext}`;

  const { error } = await supabaseClient.storage
    .from('patient-photos')
    .upload(filename, file, { upsert: true });

  if (error) throw error;

  const { data } = supabaseClient.storage.from('patient-photos').getPublicUrl(filename);
  return data.publicUrl;
}

// ---- Search / Filter ----
function filterPatients() {
  const query  = (document.getElementById('search-input')?.value || '').toLowerCase();
  const gender = document.getElementById('filter-gender')?.value || '';

  const filtered = allPatients.filter(p => {
    const matchName   = p.name.toLowerCase().includes(query) || (p.contact || '').includes(query);
    const matchGender = !gender || p.gender === gender;
    return matchName && matchGender;
  });

  renderPatientTable(filtered);
}

// ---- Helpers ----
function truncate(str, len) {
  if (!str) return '—';
  return str.length > len ? str.slice(0, len) + '…' : str;
}

function escapeAttr(str) {
  return (str || '').replace(/'/g, "\\'").replace(/"/g, '&quot;');
}

function formatDate(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-IN');
}

// ---- DOMContentLoaded ----
document.addEventListener('DOMContentLoaded', async () => {
  if (!document.getElementById('patient-tbody')) return;

  await guardPage();
  await loadPatients();

  // Search & filter
  document.getElementById('search-input')?.addEventListener('input', filterPatients);
  document.getElementById('filter-gender')?.addEventListener('change', filterPatients);

  // Add Patient button
  document.getElementById('add-patient-btn')?.addEventListener('click', () => {
    editingPatientId = null;
    document.getElementById('modal-title').textContent = 'Add Patient';
    document.getElementById('patient-form').reset();
    document.getElementById('photo-preview').style.display = 'none';
    openModal('patient-modal');
  });

  // Photo preview
  document.getElementById('p-photo')?.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = ev => {
        const preview = document.getElementById('photo-preview');
        preview.src   = ev.target.result;
        preview.style.display = 'block';
      };
      reader.readAsDataURL(file);
    }
  });

  // Patient Form Submit
  document.getElementById('patient-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const submitBtn = document.getElementById('patient-submit-btn');
    submitBtn.disabled = true;

    try {
      if (editingPatientId) {
        await updatePatient(editingPatientId, formData);
        showToast('Patient updated successfully!');
      } else {
        await addPatient(formData);
        showToast('Patient added successfully!');
      }
      closeModal('patient-modal');
      await loadPatients();
    } catch (err) {
      showToast('Error: ' + err.message, 'error');
    } finally {
      submitBtn.disabled = false;
    }
  });

  // Delete confirm
  document.getElementById('confirm-delete-btn')?.addEventListener('click', async () => {
    if (!pendingDeleteId) return;
    try {
      await deletePatient(pendingDeleteId);
      showToast('Patient deleted.');
      closeModal('delete-modal');
      await loadPatients();
    } catch (err) {
      showToast('Delete failed: ' + err.message, 'error');
    } finally {
      pendingDeleteId = null;
    }
  });

  // Modal close buttons
  document.querySelectorAll('[data-close-modal]').forEach(btn => {
    btn.addEventListener('click', () => closeModal(btn.dataset.closeModal));
  });
});
