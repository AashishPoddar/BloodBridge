/* ============================================================
   BloodBridge — Hospital Settings
   Mirrors blood bank settings but with hospital-specific details.
   ============================================================ */
import { renderSidebar, icons, showToast, showModal, hideModal } from '../components.js';
import DataStore from '../data-store.js';

export function renderHospitalSettings(app, params) {
    const hospital = DataStore.getHospital(params.id);
    if (!hospital) { app.innerHTML = '<div style="padding:48px;text-align:center;"><h2>Hospital not found</h2></div>'; return; }

    renderSidebar('hospital-dashboard', 'hosp-settings', { id: params.id });

    const settings = {
        emailNotif: true,
        smsNotif: false,
        autoRequest: false,
        lowStockAlert: true,
        darkMode: false,
        publicProfile: true,
    };

    app.innerHTML = `
    <div class="tab-page">
        <div class="tab-page-header">
            <h1 class="tab-page-title">${icons.settings} Settings</h1>
            <span class="tab-page-subtitle">${hospital.name}</span>
        </div>

        <!-- Notifications Settings -->
        <div class="settings-section anim-slide-up">
            <div class="settings-title">${icons.bell} Notifications</div>

            <div class="settings-row">
                <div class="settings-row-info">
                    <div class="settings-row-label">Email Notifications</div>
                    <div class="settings-row-desc">Receive blood request status updates via email</div>
                </div>
                <div class="toggle ${settings.emailNotif ? 'active' : ''}" data-setting="emailNotif" id="toggle-email"></div>
            </div>

            <div class="settings-row">
                <div class="settings-row-info">
                    <div class="settings-row-label">SMS Notifications</div>
                    <div class="settings-row-desc">Get critical alerts via SMS to your registered number</div>
                </div>
                <div class="toggle ${settings.smsNotif ? 'active' : ''}" data-setting="smsNotif" id="toggle-sms"></div>
            </div>

            <div class="settings-row">
                <div class="settings-row-info">
                    <div class="settings-row-label">Request Status Alerts</div>
                    <div class="settings-row-desc">Notify when blood bank approves or rejects your requests</div>
                </div>
                <div class="toggle ${settings.lowStockAlert ? 'active' : ''}" data-setting="lowStockAlert" id="toggle-status-alert"></div>
            </div>
        </div>

        <!-- Request Preferences -->
        <div class="settings-section anim-slide-up" style="animation-delay:100ms;">
            <div class="settings-title">${icons.approve} Request Preferences</div>

            <div class="settings-row">
                <div class="settings-row-info">
                    <div class="settings-row-label">Auto-Route to Nearest Bank</div>
                    <div class="settings-row-desc">Automatically send requests to the nearest blood bank based on location</div>
                </div>
                <div class="toggle active" data-setting="autoRoute" id="toggle-autoroute"></div>
            </div>

            <div class="settings-row">
                <div class="settings-row-info">
                    <div class="settings-row-label">Public Profile</div>
                    <div class="settings-row-desc">Show your hospital in the BloodBridge directory</div>
                </div>
                <div class="toggle ${settings.publicProfile ? 'active' : ''}" data-setting="publicProfile" id="toggle-public"></div>
            </div>
        </div>

        <!-- Appearance -->
        <div class="settings-section anim-slide-up" style="animation-delay:200ms;">
            <div class="settings-title">${icons.eye} Appearance</div>

            <div class="settings-row">
                <div class="settings-row-info">
                    <div class="settings-row-label">Dark Mode</div>
                    <div class="settings-row-desc">Switch to dark theme for better visibility at night</div>
                </div>
                <div class="toggle ${settings.darkMode ? 'active' : ''}" data-setting="darkMode" id="toggle-dark"></div>
            </div>
        </div>

        <!-- Hospital Profile Info -->
        <div class="settings-section anim-slide-up" style="animation-delay:300ms;">
            <div class="settings-title">${icons.hospital} Hospital Information</div>

            <div class="settings-row">
                <div class="settings-row-info">
                    <div class="settings-row-label">Hospital Name</div>
                    <div class="settings-row-desc">${hospital.name}</div>
                </div>
                <button class="btn-outline" style="padding:6px 16px;font-size:var(--text-xs);flex-shrink:0;">Edit</button>
            </div>

            <div class="settings-row">
                <div class="settings-row-info">
                    <div class="settings-row-label">Registration ID</div>
                    <div class="settings-row-desc" style="font-family:monospace;">${hospital.registration_id}</div>
                </div>
                <span class="badge badge-verified" style="font-size:10px;"><span class="badge-dot"></span> Verified</span>
            </div>

            <div class="settings-row">
                <div class="settings-row-info">
                    <div class="settings-row-label">Specialization</div>
                    <div class="settings-row-desc">${hospital.specialization || 'General Hospital'}</div>
                </div>
                <button class="btn-outline" style="padding:6px 16px;font-size:var(--text-xs);flex-shrink:0;">Edit</button>
            </div>

            <div class="settings-row">
                <div class="settings-row-info">
                    <div class="settings-row-label">Address</div>
                    <div class="settings-row-desc">${hospital.address}</div>
                </div>
                <button class="btn-outline" style="padding:6px 16px;font-size:var(--text-xs);flex-shrink:0;">Edit</button>
            </div>

            <div class="settings-row">
                <div class="settings-row-info">
                    <div class="settings-row-label">Contact</div>
                    <div class="settings-row-desc">${hospital.contact || 'Not set'} · ${hospital.email || 'Not set'}</div>
                </div>
                <button class="btn-outline" style="padding:6px 16px;font-size:var(--text-xs);flex-shrink:0;">Edit</button>
            </div>
        </div>

        <!-- Danger Zone -->
        <div class="danger-zone anim-slide-up" style="animation-delay:400ms;">
            <div class="settings-title">${icons.alert} Danger Zone</div>

            <div class="settings-row">
                <div class="settings-row-info">
                    <div class="settings-row-label">Clear Request History</div>
                    <div class="settings-row-desc">Remove all past blood demand requests. This cannot be undone.</div>
                </div>
                <button class="btn-danger" id="btn-clear-history">Clear History</button>
            </div>

            <div class="settings-row">
                <div class="settings-row-info">
                    <div class="settings-row-label">Delete Hospital</div>
                    <div class="settings-row-desc">Permanently remove this hospital and all associated data.</div>
                </div>
                <button class="btn-danger" id="btn-delete-hosp">Delete Account</button>
            </div>
        </div>
    </div>
    `;

    // ── Init dark mode state from localStorage ──
    const savedDarkMode = localStorage.getItem('bloodbridge_darkmode') === 'true';
    if (savedDarkMode) {
        document.body.classList.add('dark-mode');
        const darkToggle = document.getElementById('toggle-dark');
        if (darkToggle) darkToggle.classList.add('active');
    }

    // ── Toggle Handlers ──
    document.querySelectorAll('.toggle').forEach(toggle => {
        toggle.addEventListener('click', () => {
            toggle.classList.toggle('active');
            const setting = toggle.dataset.setting;
            const isActive = toggle.classList.contains('active');

            if (setting === 'darkMode') {
                if (isActive) {
                    document.body.classList.add('dark-mode');
                    localStorage.setItem('bloodbridge_darkmode', 'true');
                } else {
                    document.body.classList.remove('dark-mode');
                    localStorage.setItem('bloodbridge_darkmode', 'false');
                }
            }

            showToast(`${formatSettingName(setting)} ${isActive ? 'enabled' : 'disabled'}`, isActive ? 'success' : 'info');
        });
    });

    // ── Danger Zone — Clear History ──
    document.getElementById('btn-clear-history').addEventListener('click', () => {
        showModal(`
            <div style="padding:var(--space-8);text-align:center;max-width:400px;">
                <div style="width:56px;height:56px;border-radius:50%;background:rgba(231,76,60,0.1);display:flex;align-items:center;justify-content:center;margin:0 auto var(--space-4);">
                    <span style="color:var(--red-badge);width:28px;height:28px;">${icons.alert}</span>
                </div>
                <h3 style="margin-bottom:var(--space-2);">Clear Request History?</h3>
                <p style="color:var(--grey-600);font-size:var(--text-sm);margin-bottom:var(--space-6);">This will remove all past blood demand requests for <strong>${hospital.name}</strong>. This cannot be undone.</p>
                <div style="display:flex;gap:var(--space-3);justify-content:center;">
                    <button class="btn-outline" onclick="document.getElementById('modal-overlay').classList.remove('visible')" style="padding:8px 24px;">Cancel</button>
                    <button class="btn-danger" id="confirm-clear" style="padding:8px 24px;background:var(--red-badge);color:white;border:none;">Clear</button>
                </div>
            </div>
        `);

        setTimeout(() => {
            document.getElementById('confirm-clear').addEventListener('click', () => {
                DataStore.clearHospitalRequests(hospital.id);
                hideModal();
                showToast('Request history cleared', 'warning');
            });
        }, 100);
    });

    // ── Danger Zone — Delete Hospital ──
    document.getElementById('btn-delete-hosp').addEventListener('click', () => {
        showModal(`
            <div style="padding:var(--space-8);text-align:center;max-width:400px;">
                <div style="width:56px;height:56px;border-radius:50%;background:rgba(231,76,60,0.1);display:flex;align-items:center;justify-content:center;margin:0 auto var(--space-4);">
                    <span style="color:var(--red-badge);width:28px;height:28px;">${icons.trash}</span>
                </div>
                <h3 style="margin-bottom:var(--space-2);">Delete Hospital?</h3>
                <p style="color:var(--grey-600);font-size:var(--text-sm);margin-bottom:var(--space-6);">This will permanently delete <strong>${hospital.name}</strong> and all associated data. This cannot be undone.</p>
                <div style="display:flex;gap:var(--space-3);justify-content:center;">
                    <button class="btn-outline" onclick="document.getElementById('modal-overlay').classList.remove('visible')" style="padding:8px 24px;">Cancel</button>
                    <button class="btn-danger" id="confirm-delete" style="padding:8px 24px;background:var(--red-badge);color:white;border:none;">Delete</button>
                </div>
            </div>
        `);

        setTimeout(() => {
            document.getElementById('confirm-delete').addEventListener('click', () => {
                DataStore.removeHospital(hospital.id);
                hideModal();
                showToast('Hospital deleted successfully', 'error');
                setTimeout(() => { window.location.hash = '#/hospital/registered'; }, 800);
            });
        }, 100);
    });
}

function formatSettingName(key) {
    const map = {
        emailNotif: 'Email notifications',
        smsNotif: 'SMS notifications',
        autoRoute: 'Auto-route to nearest bank',
        lowStockAlert: 'Status alerts',
        darkMode: 'Dark mode',
        publicProfile: 'Public profile',
    };
    return map[key] || key;
}
