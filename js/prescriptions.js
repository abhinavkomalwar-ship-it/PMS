// ============================================================
//  prescriptions.js — Prescription CRUD + History View
// ============================================================

let currentPatientId   = null;
let editingPrescId     = null;
let allPrescriptions   = [];

// ---- Load all patients into selector ----
async function loadPatientSelector() {
  const { data, error } = await supabaseClient
    .from('patients')
    .select('id, name')
    .order('name');

  if (error) { showToast('Failed to load patients', 'error'); return; }

  const select = document.getElementById('presc-patient-select');
  if (!select) return;

  select.innerHTML = `<option value="">— Select Patient —</option>` +
    (data || []).map(p => `<option value="${p.id}">${p.name}</option>`).join('');

  // Pre-select from URL ?pid=
  const pid = new URLSearchParams(window.location.search).get('pid');
  if (pid) {
    select.value = pid;
    await onPatientSelected(pid);
  }
}

async function onPatientSelected(pid) {
  currentPatientId = pid;
  if (!pid) { renderPrescriptions([]); return; }
  await loadPrescriptions(pid);
}

// ---- Load prescriptions for a patient ----
async function loadPrescriptions(patientId) {
  const { data, error } = await supabaseClient
    .from('prescriptions')
    .select('*')
    .eq('patient_id', patientId)
    .order('date', { ascending: false });

  if (error) { showToast('Failed to load prescriptions', 'error'); return; }
  allPrescriptions = data || [];
  renderPrescriptions(allPrescriptions);
}

function renderPrescriptions(list) {
  const container = document.getElementById('presc-list');
  if (!container) return;

  if (list.length === 0) {
    container.innerHTML = `<div class="empty-state">No prescriptions yet for this patient.</div>`;
    return;
  }

  container.innerHTML = list.map(rx => `
    <div class="presc-card">
      <div class="presc-card-header">
        <div>
          <h3 class="presc-medicine">${rx.medicine_name}</h3>
          <span class="presc-dosage">${rx.dosage || ''}</span>
        </div>
        <span class="presc-date">${rx.date ? new Date(rx.date).toLocaleDateString('en-IN') : '—'}</span>
      </div>
      ${rx.notes ? `<p class="presc-notes">${rx.notes}</p>` : ''}
      <div class="presc-actions">
        <button class="btn-icon btn-edit"   onclick="openEditPresc('${rx.id}')">✏️ Edit</button>
        <button class="btn-icon btn-delete" onclick="deletePresc('${rx.id}')">🗑️ Delete</button>
      </div>
    </div>
  `).join('');
}

// ---- Add Prescription ----
async function addPrescription(patientId, data) {
  const { error } = await supabaseClient.from('prescriptions').insert([{
    patient_id:    patientId,
    medicine_name: data.medicine_name,
    dosage:        data.dosage,
    date:          data.date || null,
    notes:         data.notes
  }]);
  if (error) throw error;
}

// ---- Edit Prescription ----
function openEditPresc(id) {
  const rx = allPrescriptions.find(r => r.id === id);
  if (!rx) return;
  editingPrescId = id;

  document.getElementById('presc-modal-title').textContent  = 'Edit Prescription';
  document.getElementById('rx-medicine').value              = rx.medicine_name || '';
  document.getElementById('rx-dosage').value                = rx.dosage || '';
  document.getElementById('rx-date').value                  = rx.date || '';
  document.getElementById('rx-notes').value                 = rx.notes || '';

  openModal('presc-modal');
}

async function updatePrescription(id, data) {
  const { error } = await supabaseClient.from('prescriptions').update({
    medicine_name: data.medicine_name,
    dosage:        data.dosage,
    date:          data.date || null,
    notes:         data.notes
  }).eq('id', id);
  if (error) throw error;
}

// ---- Delete Prescription ----
async function deletePresc(id) {
  if (!confirm('Delete this prescription?')) return;
  const { error } = await supabaseClient.from('prescriptions').delete().eq('id', id);
  if (error) { showToast('Delete failed: ' + error.message, 'error'); return; }
  showToast('Prescription deleted.');
  await loadPrescriptions(currentPatientId);
}

// ---- DOMContentLoaded ----
document.addEventListener('DOMContentLoaded', async () => {
  if (!document.getElementById('presc-patient-select')) return;

  await guardPage();
  await loadPatientSelector();

  document.getElementById('presc-patient-select')?.addEventListener('change', async (e) => {
    await onPatientSelected(e.target.value);
  });

  document.getElementById('add-presc-btn')?.addEventListener('click', () => {
    if (!currentPatientId) { showToast('Please select a patient first.', 'error'); return; }
    editingPrescId = null;
    document.getElementById('presc-modal-title').textContent = 'Add Prescription';
    document.getElementById('presc-form').reset();
    openModal('presc-modal');
  });

  document.getElementById('presc-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const submitBtn = document.getElementById('presc-submit-btn');
    submitBtn.disabled = true;

    const data = {
      medicine_name: document.getElementById('rx-medicine').value.trim(),
      dosage:        document.getElementById('rx-dosage').value.trim(),
      date:          document.getElementById('rx-date').value,
      notes:         document.getElementById('rx-notes').value.trim()
    };

    try {
      if (editingPrescId) {
        await updatePrescription(editingPrescId, data);
        showToast('Prescription updated!');
      } else {
        await addPrescription(currentPatientId, data);
        showToast('Prescription added!');
      }
      closeModal('presc-modal');
      await loadPrescriptions(currentPatientId);
    } catch (err) {
      showToast('Error: ' + err.message, 'error');
    } finally {
      submitBtn.disabled = false;
    }
  });

  document.querySelectorAll('[data-close-modal]').forEach(btn => {
    btn.addEventListener('click', () => closeModal(btn.dataset.closeModal));
  });
});
