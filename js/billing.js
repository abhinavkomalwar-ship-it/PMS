// ============================================================
//  billing.js — Bill Create / Edit (One bill per patient)
// ============================================================

let billingPatientId = null;
let existingBillId   = null;

// ---- Load Patient Selector ----
async function loadBillingPatientSelector() {
  const { data, error } = await supabaseClient
    .from('patients')
    .select('id, name')
    .order('name');

  if (error) { showToast('Failed to load patients', 'error'); return; }

  const select = document.getElementById('bill-patient-select');
  if (!select) return;

  select.innerHTML = `<option value="">— Select Patient —</option>` +
    (data || []).map(p => `<option value="${p.id}">${p.name}</option>`).join('');

  const pid = new URLSearchParams(window.location.search).get('pid');
  if (pid) {
    select.value = pid;
    await onBillingPatientSelected(pid);
  }
}

async function onBillingPatientSelected(pid) {
  billingPatientId = pid;
  existingBillId   = null;

  const section     = document.getElementById('bill-section');
  const placeholder = document.getElementById('bill-placeholder');

  if (!pid) {
    if (section)     section.style.display     = 'none';
    if (placeholder) placeholder.style.display = 'block';
    return;
  }
  if (section)     section.style.display     = 'block';
  if (placeholder) placeholder.style.display = 'none';

  await loadBill(pid);
}

// ---- Load Bill ----
async function loadBill(patientId) {
  const { data, error } = await supabaseClient
    .from('bills')
    .select('*')
    .eq('patient_id', patientId)
    .maybeSingle();

  if (error) { showToast('Failed to load bill: ' + error.message, 'error'); return; }

  if (data) {
    existingBillId = data.id;
    populateBillForm(data);
    document.getElementById('bill-status-badge').textContent = 'Existing Bill';
    document.getElementById('bill-status-badge').className   = 'badge badge-existing';
  } else {
    existingBillId = null;
    resetBillForm();
    document.getElementById('bill-status-badge').textContent = 'New Bill';
    document.getElementById('bill-status-badge').className   = 'badge badge-new';
  }
}

function populateBillForm(bill) {
  document.getElementById('bill-consultation').value = bill.consultation_fee ?? 0;
  document.getElementById('bill-medicines').value    = bill.medicines_cost   ?? 0;
  document.getElementById('bill-total').value        = bill.total_amount     ?? 0;
  document.getElementById('bill-date').textContent   = bill.updated_at
    ? new Date(bill.updated_at).toLocaleDateString('en-IN', { dateStyle: 'long' }) : '—';
}

function resetBillForm() {
  document.getElementById('bill-consultation').value = '';
  document.getElementById('bill-medicines').value    = '';
  document.getElementById('bill-total').value        = '0.00';
  document.getElementById('bill-date').textContent   = '—';
}

// ---- Auto-compute Total ----
function computeTotal() {
  const consult   = parseFloat(document.getElementById('bill-consultation')?.value) || 0;
  const medicines = parseFloat(document.getElementById('bill-medicines')?.value)    || 0;
  const total     = consult + medicines;
  const el        = document.getElementById('bill-total');
  if (el) el.value = total.toFixed(2);
}

// ---- Save Bill (upsert) ----
async function saveBill() {
  if (!billingPatientId) { showToast('No patient selected.', 'error'); return; }

  const consultation_fee = parseFloat(document.getElementById('bill-consultation').value) || 0;
  const medicines_cost   = parseFloat(document.getElementById('bill-medicines').value)    || 0;
  const total_amount     = consultation_fee + medicines_cost;

  const payload = {
    patient_id:       billingPatientId,
    consultation_fee,
    medicines_cost,
    total_amount,
    updated_at: new Date().toISOString()
  };

  let error;
  if (existingBillId) {
    ({ error } = await supabaseClient.from('bills').update(payload).eq('id', existingBillId));
  } else {
    ({ error } = await supabaseClient.from('bills').insert([payload]));
  }

  if (error) throw error;
}

// ---- Print / Export Bill ----
function printBill() {
  window.print();
}

// ---- DOMContentLoaded ----
document.addEventListener('DOMContentLoaded', async () => {
  if (!document.getElementById('bill-patient-select')) return;

  await guardPage();
  await loadBillingPatientSelector();

  document.getElementById('bill-patient-select')?.addEventListener('change', async (e) => {
    await onBillingPatientSelected(e.target.value);
  });

  ['bill-consultation', 'bill-medicines'].forEach(id => {
    document.getElementById(id)?.addEventListener('input', computeTotal);
  });

  document.getElementById('save-bill-btn')?.addEventListener('click', async () => {
    const btn = document.getElementById('save-bill-btn');
    btn.disabled = true;
    try {
      await saveBill();
      showToast('Bill saved successfully!');
      await loadBill(billingPatientId);
    } catch (err) {
      showToast('Error saving bill: ' + err.message, 'error');
    } finally {
      btn.disabled = false;
    }
  });

  document.getElementById('print-bill-btn')?.addEventListener('click', printBill);
});
