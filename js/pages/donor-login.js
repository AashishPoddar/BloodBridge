/* ============================================================
   BloodBridge — Donor Login / Sign Up (Page 11)
   Split-panel layout with Login/SignUp tabs + Demo accounts
   ============================================================ */
import { renderSidebar, icons, bloodDropIllustration, showToast } from '../components.js';
import DataStore from '../data-store.js';
import { signInWithGoogle, signInWithPassword, signUpWithEmail } from '../supabase-client.js';

const AVATAR_COLORS = ['#C0392B','#2980B9','#27AE60','#8E44AD','#D35400','#1A7A8A','#16A085','#2C3E50','#E74C3C','#F39C12'];

export async function renderDonorLogin(app) {
    renderSidebar('none');

    // ── Check for existing Supabase session ──
    // If the user already signed in with Google previously, auto-redirect to dashboard
    try {
        const { getSession } = await import('../supabase-client.js');
        const session = await getSession();
        if (session && session.user) {
            const email = session.user.email;
            const donor = DataStore.getDonors().find(d => d.email === email);
            if (donor) {
                DataStore.setCurrentDonor(donor.id);
                window.location.hash = '#/donor/dashboard';
                return;
            }
            // If session exists but no donor profile, fall through to show login page normally.
            // New Google users are redirected to setup from app.js OAuth callback, not here.
        }
    } catch (e) {
        // Supabase not available or session check failed — continue with normal login
    }

    const donors = DataStore.getDonors();
    let activeTab = 'login';
    let selectedId = null;
    let showPassword = false;

    function render() {
        app.innerHTML = `
        <div class="donor-login-page">
            <!-- Left Hero Panel -->
            <div class="donor-login-hero">
                ${generateFloatingCells(12)}
                <div class="donor-hero-content anim-slide-left">
                    <div class="donor-hero-logo">
                        <div class="donor-hero-logo-icon">${icons.bloodDrop}</div>
                        <span class="donor-hero-logo-text">BloodBridge</span>
                    </div>
                    <h1 class="donor-hero-title">Be a reason<br>someone lives</h1>
                    <p class="donor-hero-subtitle">Donate Blood. Save Lives.</p>
                    <div class="donor-hero-illustration">
                        ${bloodDropIllustration(140)}
                    </div>
                </div>
            </div>

            <!-- Right Form Panel -->
            <div class="donor-login-form-panel">
                <div class="donor-login-form-wrapper anim-slide-right">
                    <!-- Tabs -->
                    <div class="donor-auth-tabs">
                        <button class="donor-auth-tab ${activeTab === 'login' ? 'active' : ''}" data-tab="login">Login</button>
                        <button class="donor-auth-tab ${activeTab === 'signup' ? 'active' : ''}" data-tab="signup">Sign Up</button>
                    </div>

                    <!-- Tab Content -->
                    <div class="donor-auth-content">
                        ${activeTab === 'login' ? renderLoginTab() : renderSignUpTab()}
                    </div>

                    <!-- Divider -->
                    <div class="donor-auth-divider"><span>or</span></div>

                    <!-- Google Sign In -->
                    <button class="btn-google-signin" id="btn-google">
                        <svg viewBox="0 0 24 24" width="20" height="20">
                            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/>
                            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18A10.96 10.96 0 001 12c0 1.77.42 3.44 1.18 4.93l3.66-2.84z" fill="#FBBC05"/>
                            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                        </svg>
                        Continue with Google
                    </button>

                    <!-- Toggle -->
                    <p class="donor-auth-toggle">
                        ${activeTab === 'login'
                            ? 'New to BloodBridge? <a href="javascript:void(0)" id="switch-to-signup">Sign Up</a>'
                            : 'Already have an account? <a href="javascript:void(0)" id="switch-to-login">Login</a>'}
                    </p>

                    <!-- Demo Section -->
                    <div class="donor-demo-section">
                        <div class="donor-demo-header" id="demo-toggle">
                            <span class="donor-demo-label">🧪 Demo Accounts</span>
                            <span class="donor-demo-arrow">${icons.chevronDown}</span>
                        </div>
                        <div class="donor-demo-panel" id="demo-panel">
                            <div class="donor-select-grid" id="donor-grid">
                                ${donors.slice(0, 10).map((d, i) => `
                                    <div class="donor-select-card" data-donor-id="${d.id}" data-idx="${i}">
                                        <div class="donor-card-avatar" style="background:${AVATAR_COLORS[i % AVATAR_COLORS.length]};">
                                            ${d.full_name.split(' ').map(w => w[0]).join('')}
                                        </div>
                                        <div class="donor-card-name">${d.full_name}</div>
                                        <div class="donor-card-bg">${d.blood_group}</div>
                                    </div>
                                `).join('')}
                            </div>
                            <button class="btn-donor-login" id="btn-demo-login" disabled>
                                <span class="spinner"></span>
                                <span class="btn-label">Continue to Dashboard</span>
                            </button>
                            <p style="text-align:center;margin-top:8px;font-size:11px;color:var(--grey-600);">
                                Demo mode — select any donor profile to explore
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
        `;

        bindEvents();
    }

    function renderLoginTab() {
        return `
        <div class="donor-auth-form">
            <h2 class="donor-auth-heading">Welcome Back!</h2>
            <p class="donor-auth-subtext">Login to continue your journey of saving lives.</p>

            <div class="auth-form-group">
                <label class="auth-label">Mobile Number</label>
                <div class="auth-input-wrap">
                    <svg class="auth-input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <rect x="5" y="2" width="14" height="20" rx="2"/>
                        <line x1="12" y1="18" x2="12.01" y2="18"/>
                    </svg>
                    <input type="tel" id="login-phone" class="auth-input" placeholder="Enter your mobile number">
                </div>
            </div>

            <div class="auth-form-group">
                <label class="auth-label">Password</label>
                <div class="auth-input-wrap">
                    <svg class="auth-input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <rect x="3" y="11" width="18" height="11" rx="2"/>
                        <path d="M7 11V7a5 5 0 0110 0v4"/>
                    </svg>
                    <input type="${showPassword ? 'text' : 'password'}" id="login-password" class="auth-input" placeholder="Enter your password">
                    <button type="button" class="auth-eye-btn" id="toggle-password">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18">
                            ${showPassword
                                ? '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>'
                                : '<path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/>'}
                        </svg>
                    </button>
                </div>
                <a href="javascript:void(0)" class="auth-forgot">Forgot Password?</a>
            </div>

            <button class="btn-auth-submit" id="btn-login">Login</button>
        </div>`;
    }

    function renderSignUpTab() {
        return `
        <div class="donor-auth-form">
            <h2 class="donor-auth-heading">Create Account</h2>
            <p class="donor-auth-subtext">Join BloodBridge and start saving lives today.</p>

            <div class="auth-form-group">
                <label class="auth-label">Full Name</label>
                <div class="auth-input-wrap">
                    <svg class="auth-input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/>
                        <circle cx="12" cy="7" r="4"/>
                    </svg>
                    <input type="text" id="signup-name" class="auth-input" placeholder="Enter your full name">
                </div>
            </div>

            <div class="auth-form-group">
                <label class="auth-label">Mobile Number</label>
                <div class="auth-input-wrap">
                    <svg class="auth-input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <rect x="5" y="2" width="14" height="20" rx="2"/>
                        <line x1="12" y1="18" x2="12.01" y2="18"/>
                    </svg>
                    <input type="tel" id="signup-phone" class="auth-input" placeholder="Enter your mobile number">
                </div>
            </div>

            <div class="auth-form-row">
                <div class="auth-form-group">
                    <label class="auth-label">Blood Group</label>
                    <div class="auth-input-wrap">
                        <svg class="auth-input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M12 2C12 2 5 10 5 15a7 7 0 0014 0c0-5-7-13-7-13z"/>
                        </svg>
                        <select id="signup-blood" class="auth-input auth-select">
                            <option value="" disabled selected>Select</option>
                            <option>A+</option><option>A-</option>
                            <option>B+</option><option>B-</option>
                            <option>AB+</option><option>AB-</option>
                            <option>O+</option><option>O-</option>
                        </select>
                    </div>
                </div>
                <div class="auth-form-group">
                    <label class="auth-label">City</label>
                    <div class="auth-input-wrap">
                        <svg class="auth-input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/>
                            <circle cx="12" cy="10" r="3"/>
                        </svg>
                        <input type="text" id="signup-city" class="auth-input" placeholder="e.g., Bengaluru">
                    </div>
                </div>
            </div>

            <div class="auth-form-group">
                <label class="auth-label">Password</label>
                <div class="auth-input-wrap">
                    <svg class="auth-input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <rect x="3" y="11" width="18" height="11" rx="2"/>
                        <path d="M7 11V7a5 5 0 0110 0v4"/>
                    </svg>
                    <input type="password" id="signup-password" class="auth-input" placeholder="Create a password">
                </div>
            </div>

            <button class="btn-auth-submit" id="btn-signup">Sign Up</button>
        </div>`;
    }

    function bindEvents() {
        // Tab switching
        document.querySelectorAll('.donor-auth-tab').forEach(tab => {
            tab.addEventListener('click', () => {
                activeTab = tab.dataset.tab;
                render();
            });
        });

        // Toggle links
        const switchSignup = document.getElementById('switch-to-signup');
        const switchLogin = document.getElementById('switch-to-login');
        if (switchSignup) switchSignup.addEventListener('click', () => { activeTab = 'signup'; render(); });
        if (switchLogin) switchLogin.addEventListener('click', () => { activeTab = 'login'; render(); });

        // Password visibility toggle
        const togglePw = document.getElementById('toggle-password');
        if (togglePw) {
            togglePw.addEventListener('click', () => {
                showPassword = !showPassword;
                render();
            });
        }

        // Login button
        const loginBtn = document.getElementById('btn-login');
        if (loginBtn) {
            loginBtn.addEventListener('click', async () => {
                const phone = document.getElementById('login-phone').value.trim();
                const pw = document.getElementById('login-password').value.trim();
                if (!phone || !pw) { showToast('Please fill in all fields.', 'error'); return; }

                loginBtn.disabled = true;
                loginBtn.textContent = 'Signing in...';
                try {
                    await signInWithPassword(phone, pw);
                    showToast('Login successful!', 'success');
                    window.location.hash = '#/donor/dashboard';
                } catch (err) {
                    showToast(err.message || 'Login failed. Check your credentials.', 'error');
                } finally {
                    loginBtn.disabled = false;
                    loginBtn.textContent = 'Login';
                }
            });
        }

        // Sign Up button
        const signupBtn = document.getElementById('btn-signup');
        if (signupBtn) {
            signupBtn.addEventListener('click', async () => {
                const name = document.getElementById('signup-name').value.trim();
                const phone = document.getElementById('signup-phone').value.trim();
                const blood = document.getElementById('signup-blood').value;
                const city = document.getElementById('signup-city')?.value.trim() || '';
                const pw = document.getElementById('signup-password').value.trim();
                if (!name || !phone || !blood || !pw) { showToast('Please fill in all fields.', 'error'); return; }

                signupBtn.disabled = true;
                signupBtn.textContent = 'Creating account...';
                try {
                    await signUpWithEmail(phone, pw, { full_name: name, blood_group: blood, city });

                    // Sign out any auto-provisioned session so user must log in manually
                    try {
                        const { signOut } = await import('../supabase-client.js');
                        await signOut();
                    } catch(e) { /* Supabase may not be available */ }

                    showToast('Account created successfully! Please log in with your credentials.', 'success');
                    activeTab = 'login';
                    render();
                } catch (err) {
                    showToast(err.message || 'Sign up failed. Try again.', 'error');
                } finally {
                    signupBtn.disabled = false;
                    signupBtn.textContent = 'Sign Up';
                }
            });
        }

        // Google Sign In
        const googleBtn = document.getElementById('btn-google');
        if (googleBtn) {
            googleBtn.addEventListener('click', async () => {
                googleBtn.disabled = true;
                googleBtn.innerHTML = '<span style="opacity:0.6">Redirecting to Google...</span>';
                try {
                    await signInWithGoogle();
                    // Browser will redirect to Google — no code runs after this
                } catch (err) {
                    showToast(err.message || 'Google sign-in not available. Use Demo accounts.', 'info');
                    googleBtn.disabled = false;
                    googleBtn.innerHTML = `<svg viewBox="0 0 24 24" width="20" height="20"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18A10.96 10.96 0 001 12c0 1.77.42 3.44 1.18 4.93l3.66-2.84z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg> Continue with Google`;
                }
            });
        }

        // Demo toggle
        const demoToggle = document.getElementById('demo-toggle');
        const demoPanel = document.getElementById('demo-panel');
        if (demoToggle && demoPanel) {
            demoToggle.addEventListener('click', () => {
                demoPanel.classList.toggle('open');
                demoToggle.classList.toggle('open');
            });
        }

        // Demo donor selection
        const grid = document.getElementById('donor-grid');
        const demoLoginBtn = document.getElementById('btn-demo-login');
        if (grid && demoLoginBtn) {
            grid.addEventListener('click', (e) => {
                const card = e.target.closest('.donor-select-card');
                if (!card) return;
                grid.querySelectorAll('.donor-select-card').forEach(c => c.classList.remove('selected'));
                card.classList.add('selected');
                selectedId = card.dataset.donorId;
                demoLoginBtn.disabled = false;
                card.style.transform = 'scale(0.95)';
                setTimeout(() => { card.style.transform = ''; }, 100);
            });

            demoLoginBtn.addEventListener('click', async () => {
                if (!selectedId) return;
                demoLoginBtn.classList.add('loading');
                DataStore.setCurrentDonor(selectedId);
                await new Promise(r => setTimeout(r, 800));
                demoLoginBtn.classList.remove('loading');
                window.location.hash = '#/donor/dashboard';
            });
        }

        // Stat counters
        import('../animations.js').then(({ countUp }) => {
            document.querySelectorAll('.hero-stat-value[data-count]').forEach(el => {
                countUp(el, parseInt(el.dataset.count), 1200);
            });
        });
    }

    render();
}

function generateFloatingCells(count) {
    let cells = '';
    for (let i = 0; i < count; i++) {
        const size = 6 + Math.random() * 14;
        const left = Math.random() * 100;
        const dur = 8 + Math.random() * 12;
        const delay = Math.random() * 8;
        const opacity = 0.1 + Math.random() * 0.3;
        cells += `<div class="floating-cell" style="width:${size}px;height:${size}px;left:${left}%;animation-duration:${dur}s;animation-delay:${delay}s;background:rgba(192,57,43,${opacity});"></div>`;
    }
    return cells;
}
