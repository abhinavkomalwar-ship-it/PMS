# 🏥 HealthMonitor Pro — Setup Guide

Complete setup instructions for the Patient Health Monitoring System.

---

## 📁 Folder Structure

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
│   ├── supabase-client.js  # ⚠️ Add your Supabase credentials here
│   ├── auth.js             # Login / logout / session guard
│   ├── patients.js         # Patient CRUD + photo upload
│   ├── prescriptions.js    # Prescription CRUD + history
│   ├── billing.js          # Bill create / edit (one per patient)
│   ├── dashboard.js        # Charts, stats, real-time clock
│   ├── emergency.js        # Emergency alert modal
│   └── ui.js               # Dark mode, sidebar, toasts, helpers
└── SETUP.md                # This file
```

---

## 🛠️ Step 1 — Create a Supabase Project

1. Go to [https://supabase.com](https://supabase.com) and sign up / log in.
2. Click **"New Project"** and fill in:
   - Organization, Project name (e.g. `healthmonitor`)
   - Database password (save it securely)
   - Region (pick one near you)
3. Wait ~2 minutes for the project to provision.

---

## 🔑 Step 2 — Get Your API Keys

1. In your Supabase project → **Settings → API**.
2. Copy:
   - **Project URL** (e.g. `https://xxxx.supabase.co`)
   - **anon / public** key (starts with `eyJ…`)
3. Open `js/supabase-client.js` and replace the placeholder values:

```js
const SUPABASE_URL      = 'https://YOUR_PROJECT_ID.supabase.co';
const SUPABASE_ANON_KEY = 'YOUR_ANON_KEY_HERE';
```

---

## 🗄️ Step 3 — Create Database Tables

1. In your Supabase project → **SQL Editor → New Query**.
2. Paste and run the following SQL:

```sql
-- ============================================================
-- 1. PATIENTS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS public.patients (
  id              UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  name            TEXT        NOT NULL,
  age             INTEGER,
  gender          TEXT        CHECK (gender IN ('Male', 'Female', 'Other')),
  contact         TEXT,
  photo_url       TEXT,
  medical_history TEXT,
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 2. PRESCRIPTIONS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS public.prescriptions (
  id            UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id    UUID        REFERENCES public.patients(id) ON DELETE CASCADE,
  medicine_name TEXT        NOT NULL,
  dosage        TEXT,
  date          DATE,
  notes         TEXT,
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 3. BILLS TABLE (one bill per patient, enforced by UNIQUE)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.bills (
  id               UUID    PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id       UUID    UNIQUE REFERENCES public.patients(id) ON DELETE CASCADE,
  consultation_fee NUMERIC DEFAULT 0,
  medicines_cost   NUMERIC DEFAULT 0,
  total_amount     NUMERIC DEFAULT 0,
  created_at       TIMESTAMPTZ DEFAULT NOW(),
  updated_at       TIMESTAMPTZ DEFAULT NOW()
);
```

---

## 🔐 Step 4 — Enable Row Level Security (RLS)

Run this in the SQL Editor to allow authenticated admins to read/write:

```sql
-- Enable RLS on all tables
ALTER TABLE public.patients      ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.prescriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bills         ENABLE ROW LEVEL SECURITY;

-- Policies: allow all operations for authenticated users (admin only)
CREATE POLICY "Allow authenticated read/write on patients"
  ON public.patients FOR ALL TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "Allow authenticated read/write on prescriptions"
  ON public.prescriptions FOR ALL TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "Allow authenticated read/write on bills"
  ON public.bills FOR ALL TO authenticated USING (true) WITH CHECK (true);
```

---

## 🖼️ Step 5 — Create Storage Bucket for Patient Photos

1. In Supabase → **Storage → New Bucket**.
2. Name: `patient-photos`
3. Set to **Public** (so photos load without auth tokens).
4. Go to **Storage → Policies** → add a policy for the `patient-photos` bucket:
   - **Operation**: INSERT, SELECT, UPDATE, DELETE
   - **Role**: `authenticated`
   - **Using expression**: `true`

---

## 👤 Step 6 — Create Admin User

1. In Supabase → **Authentication → Users → Invite User** (or **Add User**).
2. Enter your admin email and set a password.
3. Use these credentials to log in to the app at `index.html`.

---

## 🚀 Step 7 — Run the App

### Option A: VS Code Live Server (Recommended)
1. Install the **Live Server** extension in VS Code.
2. Open the `PMS/` folder in VS Code.
3. Right-click `index.html` → **Open with Live Server**.

### Option B: Python HTTP Server
```bash
cd PMS
python -m http.server 8080
# Open: http://localhost:8080
```

### Option C: Node.js `serve`
```bash
npx serve .
# Open the URL printed in the terminal
```

> ⚠️ **Do NOT open HTML files directly via `file://`** — Supabase requests will be blocked by CORS. Always use a local server.

---

## ✅ Feature Checklist

| Feature | Status |
|---------|--------|
| 🔐 Admin login (Supabase Auth) | ✅ |
| 👥 Add / Edit / Delete patients | ✅ |
| 🖼️ Patient photo upload | ✅ |
| 🔍 Search & filter patients | ✅ |
| 💊 Prescription history per patient | ✅ |
| 💰 One bill per patient (upsert) | ✅ |
| 💰 Auto-compute total | ✅ |
| 🖨️ Print bill | ✅ |
| 📊 Dashboard stat cards | ✅ |
| 📊 Gender bar chart (Chart.js) | ✅ |
| 📊 Billing doughnut chart | ✅ |
| ⏰ Real-time clock | ✅ |
| 🚨 Emergency alert modal | ✅ |
| 🌙 Dark mode toggle (persisted) | ✅ |
| 📱 Responsive (mobile + desktop) | ✅ |
| 🔒 Page auth guard (redirect to login) | ✅ |
| 📢 Toast notifications | ✅ |

---

## 🐛 Troubleshooting

| Problem | Solution |
|---------|----------|
| Login fails with "Invalid credentials" | Check email/password match your Supabase Auth user |
| Tables not found error | Run the SQL in Step 3 |
| Photos not loading | Ensure `patient-photos` bucket is Public |
| CORS errors | Use a local server (Step 7), not `file://` |
| RLS permission denied | Run the RLS policies SQL in Step 4 |
