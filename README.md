# 🏥 HealthMonitor Pro

A modern, responsive full-stack Patient Health Monitoring System web application. HealthMonitor Pro enables comprehensive patient management, medical prescriptions, billing, and visualizes patient data through a dashboard with real-time statistics and charts.

## ✨ Features

- **🔐 Admin Authentication:** Secure login via Supabase Auth.
- **👥 Patient Management:** Complete CRUD operations with patient photo uploads.
- **💊 Prescription Management:** Manage and track prescription history per patient.
- **💰 Billing System:** Auto-compute totals for consultations and medicines, with support for printing bills.
- **📊 Real-Time Dashboard:** Visualize data with statistic cards, gender distribution bar charts (Chart.js), and billing doughnut charts.
- **🌙 Dark Mode:** Persistent dark mode toggle for better user experience.
- **🚨 Emergency Alerts:** Built-in emergency alert modal.
- **📱 Responsive Design:** Works seamlessly across mobile and desktop.

## 🛠️ Tech Stack

- **Frontend:** HTML5, CSS3, JavaScript (Vanilla)
- **Backend/Database:** Supabase (PostgreSQL)
- **Authentication:** Supabase Auth
- **Storage:** Supabase Storage (for patient photos)
- **Charts:** Chart.js

## 📁 Project Structure

```
PMS/
├── index.html              # Login page
├── dashboard.html          # Dashboard with charts & clock
├── patients.html           # Patient management
├── prescriptions.html      # Prescription management
├── billing.html            # Billing management
├── styles/
│   ├── main.css            # Global design system + dark mode
│   ├── auth.css            # Login page styles
│   └── forms.css           # Modal & form styles
├── js/
│   ├── supabase-client.js  # Supabase credentials configuration
│   ├── auth.js             # Login / logout / session guard
│   ├── patients.js         # Patient CRUD + photo upload
│   ├── prescriptions.js    # Prescription CRUD + history
│   ├── billing.js          # Bill create / edit
│   ├── dashboard.js        # Charts, stats, real-time clock
│   ├── emergency.js        # Emergency alert modal
│   └── ui.js               # Dark mode, sidebar, toasts, helpers
└── SETUP.md                # Detailed Setup Guide
```

## 🚀 Getting Started

Follow the detailed instructions in [SETUP.md](./SETUP.md) to configure your Supabase project, database tables, and storage buckets.

### Quick Start (After Database Setup)

1. Clone the repository to your local machine.
2. Ensure you have added your Supabase credentials in `js/supabase-client.js`.
3. Start a local development server to avoid CORS blockages from Supabase. You can use any of the following methods:

**Option A: VS Code Live Server (Recommended)**
- Install the **Live Server** extension in VS Code.
- Right-click `index.html` → **Open with Live Server**.

**Option B: Python HTTP Server**
```bash
python -m http.server 8080
# Open: http://localhost:8080
```

**Option C: Node.js `serve`**
```bash
npx serve .
# Open the URL printed in the terminal
```

> ⚠️ **Do NOT open HTML files directly via `file://`** — Supabase requests will be blocked by CORS. Always use a local server.
