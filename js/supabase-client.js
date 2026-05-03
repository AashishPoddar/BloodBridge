/* ============================================================
   BloodBridge — Supabase Client (CDN-based)
   ============================================================ */
import { SUPABASE_URL, SUPABASE_ANON_KEY, OAUTH_REDIRECT_URL } from './supabase-config.js';

let _client = null;

export function getSupabase() {
    if (_client) return _client;

    // supabase-js v2 loaded via CDN exposes window.supabase
    if (typeof window.supabase === 'undefined' || !window.supabase.createClient) {
        console.warn('[BloodBridge] Supabase JS not loaded. Falling back to offline mode.');
        return null;
    }

    _client = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
        auth: {
            detectSessionInUrl: false,  // We handle OAuth callback manually in app.js
            autoRefreshToken: true,
            persistSession: true,
        }
    });
    console.log('[BloodBridge] Supabase client initialized');
    return _client;
}

/**
 * Sign in with Google via Supabase OAuth
 * Redirects the browser to Google's consent screen.
 */
export async function signInWithGoogle() {
    const sb = getSupabase();
    if (!sb) throw new Error('Supabase not available');

    const { data, error } = await sb.auth.signInWithOAuth({
        provider: 'google',
        options: {
            redirectTo: OAUTH_REDIRECT_URL
        }
    });

    if (error) throw error;
    return data;
}

/**
 * Sign up with email/phone and password
 */
export async function signUpWithEmail(email, password, metadata = {}) {
    const sb = getSupabase();
    if (!sb) throw new Error('Supabase not available');

    const { data, error } = await sb.auth.signUp({
        email,
        password,
        options: { data: metadata }
    });

    if (error) throw error;
    return data;
}

/**
 * Sign in with email/phone and password
 */
export async function signInWithPassword(email, password) {
    const sb = getSupabase();
    if (!sb) throw new Error('Supabase not available');

    const { data, error } = await sb.auth.signInWithPassword({ email, password });
    if (error) throw error;
    return data;
}

/**
 * Get current session
 */
export async function getSession() {
    const sb = getSupabase();
    if (!sb) return null;

    const { data: { session } } = await sb.auth.getSession();
    return session;
}

/**
 * Sign out
 */
export async function signOut() {
    const sb = getSupabase();
    if (!sb) return;
    await sb.auth.signOut();
}

export default getSupabase;
