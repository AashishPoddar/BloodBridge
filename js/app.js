/* ============================================================
   BloodBridge — SPA Router & App Entry Point
   ============================================================ */

import DataStore from './data-store.js';
import { pageTransition, stopBellShake } from './animations.js';
import { renderSidebar } from './components.js';
import { startSimulation } from './realtime-sim.js';

// ── Route Registry ──
const routes = {};
let currentCleanup = null;

export function registerRoute(path, handler) {
    routes[path] = handler;
}

// ── Route Matching ──
function matchRoute(hash) {
    const path = hash.replace('#', '') || '/';

    // Try exact match first
    if (routes[path]) return { handler: routes[path], params: {} };

    // Try parameterized routes
    for (const pattern of Object.keys(routes)) {
        const paramNames = [];
        const regexStr = pattern.replace(/:(\w+)/g, (_, name) => {
            paramNames.push(name);
            return '([^/]+)';
        });
        const regex = new RegExp(`^${regexStr}$`);
        const match = path.match(regex);
        if (match) {
            const params = {};
            paramNames.forEach((name, i) => { params[name] = match[i + 1]; });
            return { handler: routes[pattern], params };
        }
    }

    return null;
}

// ── Navigate ──
export async function navigate(hash) {
    const app = document.getElementById('app');
    if (!app) return;

    // Cleanup previous page
    if (currentCleanup) {
        try { currentCleanup(); } catch(e) { console.error('Cleanup error:', e); }
        currentCleanup = null;
    }
    stopBellShake();
    DataStore.clearListeners();

    const matched = matchRoute(hash || window.location.hash);

    if (!matched) {
        // Fallback to homepage
        window.location.hash = '#/';
        return;
    }

    await pageTransition(app, async () => {
        const result = await matched.handler(app, matched.params);
        if (typeof result === 'function') {
            currentCleanup = result;
        }
    });
}

// ── Parse hash fragment into key-value pairs ──
function parseHashParams(hash) {
    const params = {};
    // Remove leading # and any / 
    const raw = hash.replace(/^#\/?/, '');
    raw.split('&').forEach(pair => {
        const [key, ...rest] = pair.split('=');
        if (key) params[decodeURIComponent(key)] = decodeURIComponent(rest.join('='));
    });
    return params;
}

// ── Initialize App ──
async function initApp() {
    // Apply persisted dark mode early (before any async work)
    if (localStorage.getItem('bloodbridge_darkmode') === 'true') {
        document.body.classList.add('dark-mode');
    }

    // ── Handle Supabase OAuth Callback FIRST (before DataStore.init) ──
    // Supabase OAuth can return tokens in TWO ways:
    //   1. Hash fragments (implicit): http://localhost:3000/#access_token=...&token_type=bearer
    //   2. Query params (PKCE):       http://localhost:3000/?code=xxx
    // We must detect BOTH before anything else.

    const rawHash = window.location.hash;
    const queryString = window.location.search;
    const isHashCallback = rawHash && rawHash.includes('access_token') && rawHash.includes('token_type');
    const isPKCECallback = queryString && queryString.includes('code=');

    if (isHashCallback || isPKCECallback) {
        console.log('[BloodBridge] OAuth callback detected —', isHashCallback ? 'implicit flow (hash tokens)' : 'PKCE flow (query code)');

        try {
            const { getSupabase } = await import('./supabase-client.js');
            const sb = getSupabase();

            if (sb) {
                let session = null;

                if (isHashCallback) {
                    // ── Implicit flow: parse tokens from hash and set session manually ──
                    const hashParams = parseHashParams(rawHash);
                    const accessToken = hashParams['access_token'];
                    const refreshToken = hashParams['refresh_token'];

                    if (accessToken && refreshToken) {
                        const { data, error } = await sb.auth.setSession({
                            access_token: accessToken,
                            refresh_token: refreshToken
                        });
                        if (error) {
                            console.error('[BloodBridge] setSession error:', error);
                        } else {
                            session = data.session;
                        }
                    }
                } else {
                    // ── PKCE flow: Supabase exchangeCodeForSession handles the ?code= param ──
                    const urlParams = new URLSearchParams(queryString);
                    const code = urlParams.get('code');
                    if (code) {
                        const { data, error } = await sb.auth.exchangeCodeForSession(code);
                        if (error) {
                            console.error('[BloodBridge] exchangeCode error:', error);
                        } else {
                            session = data.session;
                        }
                    }
                }

                if (session && session.user) {
                    const user = session.user;
                    console.log('[BloodBridge] Google user authenticated:', user.email);

                    // Clean up the URL completely (remove hash tokens AND query params)
                    history.replaceState(null, '', window.location.pathname);
                    
                    // Now init the DataStore
                    await DataStore.init();

                    // Create or find donor profile from Google user metadata
                    const result = await findDonorFromAuth(user);
                    if (result.needsSetup) {
                        console.log('[BloodBridge] New Google user, redirecting to setup');
                        // Do not set current donor yet, route to setup page
                        window.location.hash = '#/donor/setup';
                    } else if (result.donor) {
                        DataStore.setCurrentDonor(result.donor.id);
                        console.log('[BloodBridge] Donor set:', result.donor.full_name);
                        window.location.hash = '#/donor/dashboard';
                    }

                    // Register routes and navigate to dashboard
                    await registerAllRoutes();
                    window.addEventListener('hashchange', () => navigate(window.location.hash));
                    navigate(window.location.hash);
                    startSimulation(45000);
                    return; // Early return — skip normal init flow
                }
            }
        } catch (e) {
            console.error('[BloodBridge] OAuth callback handling failed:', e);
        }

        // If anything failed, clean URL and go to donor login
        history.replaceState(null, '', window.location.pathname);
        window.location.hash = '#/donor';
    }

    // ── Normal init flow (no OAuth callback) ──
    await DataStore.init();

    // Register all page modules dynamically
    await registerAllRoutes();

    // Listen for hash changes
    window.addEventListener('hashchange', () => {
        navigate(window.location.hash);
    });

    // Initial route
    if (!window.location.hash || window.location.hash === '#') {
        window.location.hash = '#/';
    } else {
        navigate(window.location.hash);
    }

    // Start realtime demo simulation (generates events every 45s)
    startSimulation(45000);
}

/**
 * Find an existing donor profile matching the Google user
 */
async function findDonorFromAuth(user) {
    const email = user.email;

    // First, check if a donor with this email already exists
    let donor = DataStore.getDonors().find(d => d.email === email);
    if (donor) return { donor };

    // Donor doesn't exist, needs setup
    return { needsSetup: true, authUser: user };
}

// ── Register All Routes ──
async function registerAllRoutes() {
    // Homepage
    const { renderHomepage } = await import('./pages/homepage.js');
    registerRoute('/', (app, params) => renderHomepage(app));

    // Hospital routes
    const { renderHospitalRegister } = await import('./pages/hospital-register.js');
    const { renderHospitalList } = await import('./pages/hospital-list.js');
    const { renderHospitalDashboard } = await import('./pages/hospital-dashboard.js');
    const { renderHospitalHistory } = await import('./pages/hospital-history.js');
    const { renderHospitalSettings } = await import('./pages/hospital-settings.js');
    registerRoute('/hospital/register', (app, params) => renderHospitalRegister(app));
    registerRoute('/hospital/registered', (app, params) => renderHospitalList(app));
    registerRoute('/hospital/:id/history', (app, params) => renderHospitalHistory(app, params));
    registerRoute('/hospital/:id/settings', (app, params) => renderHospitalSettings(app, params));
    registerRoute('/hospital/:id', (app, params) => renderHospitalDashboard(app, params));

    // Blood Bank routes
    const { renderBloodBankRegister } = await import('./pages/bloodbank-register.js');
    const { renderBloodBankList } = await import('./pages/bloodbank-list.js');
    const { renderBloodBankDashboard } = await import('./pages/bloodbank-dashboard.js');
    const { renderBloodBankApprovals } = await import('./pages/bloodbank-approvals.js');
    const { renderBloodBankRequests } = await import('./pages/bloodbank-requests.js');
    const { renderBloodBankSettings } = await import('./pages/bloodbank-settings.js');
    registerRoute('/bloodbank/register', (app, params) => renderBloodBankRegister(app));
    registerRoute('/bloodbank/registered', (app, params) => renderBloodBankList(app));
    registerRoute('/bloodbank/:id/approvals', (app, params) => renderBloodBankApprovals(app, params));
    registerRoute('/bloodbank/:id/requests', (app, params) => renderBloodBankRequests(app, params));
    registerRoute('/bloodbank/:id/settings', (app, params) => renderBloodBankSettings(app, params));
    registerRoute('/bloodbank/:id', (app, params) => renderBloodBankDashboard(app, params));

    // Donor routes
    const { renderDonorLogin } = await import('./pages/donor-login.js');
    const { renderDonorDashboard } = await import('./pages/donor-dashboard.js');
    const { renderDonorHistory } = await import('./pages/donor-history.js');
    const { renderDonorSettings } = await import('./pages/donor-settings.js');
    registerRoute('/donor', (app, params) => renderDonorLogin(app));
    registerRoute('/donor/setup', async (app) => {
        const { renderDonorSetup } = await import('./pages/donor-setup.js');
        renderDonorSetup(app);
    });
    registerRoute('/donor/dashboard', (app, params) => renderDonorDashboard(app));
    registerRoute('/donor/alerts', (app, params) => renderDonorDashboard(app, { isAlertsRoute: true }));
    registerRoute('/donor/history', (app, params) => renderDonorHistory(app));
    registerRoute('/donor/settings', (app, params) => renderDonorSettings(app));
}

// ── Start ──
document.addEventListener('DOMContentLoaded', initApp);
