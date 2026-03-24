// ============================================================
//  dashboard.js — Real-time Clock, Chart.js Stats, Counters
// ============================================================

// ---- Real-time Clock ----
function startClock() {
  const el = document.getElementById('realtime-clock');
  if (!el) return;
  function tick() {
    const now = new Date();
    el.textContent = now.toLocaleString('en-IN', {
      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
      hour: '2-digit', minute: '2-digit', second: '2-digit'
    });
  }
  tick();
  setInterval(tick, 1000);
}

// ---- Load & Display Stat Cards ----
async function loadStats() {
  const [patientsRes, prescRes, billsRes] = await Promise.all([
    supabaseClient.from('patients').select('id, gender', { count: 'exact' }),
    supabaseClient.from('prescriptions').select('id', { count: 'exact' }),
    supabaseClient.from('bills').select('id, total_amount', { count: 'exact' })
  ]);

  const patients = patientsRes.data || [];
  const presc    = prescRes.data    || [];
  const bills    = billsRes.data    || [];

  // Stat cards
  setCard('stat-patients',     patients.length);
  setCard('stat-prescriptions', presc.length);
  setCard('stat-bills',         bills.length);

  const totalRevenue = bills.reduce((s, b) => s + (b.total_amount || 0), 0);
  setCard('stat-revenue', '₹' + totalRevenue.toLocaleString('en-IN', { maximumFractionDigits: 0 }));

  // Charts
  renderGenderChart(patients);
  renderRevenueChart(bills, patients);
  renderRecentPatients(patientsRes);
}

function setCard(id, value) {
  const el = document.getElementById(id);
  if (el) el.textContent = value;
}

// ---- Gender Distribution Bar Chart ----
function renderGenderChart(patients) {
  const ctx = document.getElementById('gender-chart')?.getContext('2d');
  if (!ctx) return;

  const counts = { Male: 0, Female: 0, Other: 0 };
  patients.forEach(p => {
    const g = p.gender || 'Other';
    if (counts[g] !== undefined) counts[g]++; else counts['Other']++;
  });

  new Chart(ctx, {
    type: 'bar',
    data: {
      labels: Object.keys(counts),
      datasets: [{
        label: 'Patients by Gender',
        data: Object.values(counts),
        backgroundColor: ['rgba(99,179,237,0.8)', 'rgba(246,135,179,0.8)', 'rgba(144,205,144,0.8)'],
        borderRadius: 8,
        borderSkipped: false
      }]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        y: { beginAtZero: true, ticks: { stepSize: 1 }, grid: { color: 'rgba(255,255,255,0.05)' } },
        x: { grid: { display: false } }
      }
    }
  });
}

// ---- Revenue Pie Chart ----
function renderRevenueChart(bills, patients) {
  const ctx = document.getElementById('revenue-chart')?.getContext('2d');
  if (!ctx) return;

  // Show top 5 patients by bill amount
  const sorted = [...bills].sort((a, b) => b.total_amount - a.total_amount).slice(0, 5);
  if (sorted.length === 0) return;

  new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: sorted.map(b => `Bill #${b.id.slice(0,6)}`),
      datasets: [{
        data: sorted.map(b => b.total_amount || 0),
        backgroundColor: [
          'rgba(99,179,237,0.85)', 'rgba(246,135,179,0.85)',
          'rgba(144,205,144,0.85)', 'rgba(250,200,90,0.85)', 'rgba(180,130,250,0.85)'
        ],
        borderWidth: 2,
        borderColor: 'transparent'
      }]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      cutout: '65%',
      plugins: {
        legend: { position: 'bottom', labels: { padding: 16, boxWidth: 12 } }
      }
    }
  });
}

// ---- Recent Patients Table ----
async function renderRecentPatients(patientsRes) {
  const tbody = document.getElementById('recent-patients-tbody');
  if (!tbody) return;

  const patients = (patientsRes.data || []).slice(0, 5);
  if (patients.length === 0) {
    tbody.innerHTML = `<tr><td colspan="4" class="empty-state">No patients yet.</td></tr>`;
    return;
  }

  tbody.innerHTML = patients.map(p => `
    <tr>
      <td>${p.name || '—'}</td>
      <td>${p.age  || '—'}</td>
      <td><span class="badge badge-${(p.gender || 'other').toLowerCase()}">${p.gender || '—'}</span></td>
      <td><a href="patients.html" class="link-subtle">View →</a></td>
    </tr>
  `).join('');
}

// ---- DOMContentLoaded ----
document.addEventListener('DOMContentLoaded', async () => {
  if (!document.getElementById('realtime-clock')) return;

  await guardPage();
  startClock();
  await loadStats();
});
