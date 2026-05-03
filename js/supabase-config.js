/* ============================================================
   BloodBridge — Supabase Configuration
   ============================================================ */

// Toggle between Supabase (true) and localStorage (false)
export const USE_SUPABASE = true;

export const SUPABASE_URL = 'https://zivjzpgydmchijoppsog.supabase.co';
export const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inppdmp6cGd5ZG1jaGlqb3Bwc29nIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzc2OTEwODEsImV4cCI6MjA5MzI2NzA4MX0.keWfT84x2b0xhJqDGgpEGWmJEl-6Z3OTHM8Ro_Wj4iI';

// Google OAuth redirect — where Supabase sends user after login
// Must be plain origin (no hash) because Supabase appends auth tokens as hash fragments
export const OAUTH_REDIRECT_URL = window.location.origin + window.location.pathname;
