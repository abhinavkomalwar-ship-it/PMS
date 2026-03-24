// ============================================================
//  emergency.js — Emergency Alert System
// ============================================================

/**
 * Trigger emergency alert modal for a given patient.
 * @param {string} patientName
 * @param {string} patientContact
 */
function triggerEmergency(patientName, patientContact) {
  const overlay = document.getElementById('emergency-overlay');
  if (!overlay) return;

  const now = new Date();
  document.getElementById('emergency-patient-name').textContent   = patientName;
  document.getElementById('emergency-patient-contact').textContent = patientContact || 'N/A';
  document.getElementById('emergency-time').textContent = now.toLocaleString('en-IN', {
    dateStyle: 'medium', timeStyle: 'medium'
  });

  overlay.classList.add('open');
  document.body.style.overflow = 'hidden';

  // Play alert animation & sound cue (visual pulse)
  overlay.querySelector('.emergency-card').classList.remove('pulse');
  void overlay.querySelector('.emergency-card').offsetWidth; // reflow
  overlay.querySelector('.emergency-card').classList.add('pulse');
}

function dismissEmergency() {
  const overlay = document.getElementById('emergency-overlay');
  if (overlay) {
    overlay.classList.remove('open');
    document.body.style.overflow = '';
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const dismissBtn = document.getElementById('emergency-dismiss');
  if (dismissBtn) dismissBtn.addEventListener('click', dismissEmergency);
});
