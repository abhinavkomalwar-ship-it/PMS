// ============================================================
//  Supabase Client Initialisation
//  ⚠️  Replace SUPABASE_URL and SUPABASE_ANON_KEY with your own
//      values from: Supabase Dashboard → Settings → API
// ============================================================

const SUPABASE_URL = 'https://qxfcvpeiglelamynzxik.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InF4ZmN2cGVpZ2xlbGFteW56eGlrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQzNjU3MzQsImV4cCI6MjA4OTk0MTczNH0.Cf-fbqHdRfQC1fKwWlPXeWmfK4Tb8BgCYPVHPGJB9GQ';

// Supabase JS v2 is loaded via CDN in each HTML file.
// The global `supabase` object is created here and reused everywhere.
const { createClient } = supabase;
const supabaseClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
