/* ============================================================
   BloodBridge — Blood Bank Settings (Page 10)
   ============================================================ */
import { renderSidebar, icons, showToast, showModal, hideModal } from '../components.js';
import DataStore from '../data-store.js';

export function renderBloodBankSettings(app, params) {
    const bank = DataStore.getBloodBank(params.id);
    if (!bank) { app.innerHTML = '<div style="padding:48px;text-align:center;"><h2>Blood Bank not found</h2></div>'; return; }

    renderSidebar('bloodbank-dashboard', 'bb-settings', { id: params.id });

    const settings = {
        emailNotif: true,
        smsNotif: false,
        autoApprove: false,
        lowStockAlert: true,
        darkMode: false,
        publicProfile: true,
    };

    app.innerHTML = `
    <div class="tab-page">
        <div class="tab-page-header">
            <h1 class="tab-page-title">${icons.settings} Settings</h1>
            <span style="font-size:var(--text-sm);color:var(--grey-600);">${bank.name}</span>
        </div>

        <!-- Notifications Settings -->
        <div class="settings-section anim-slide-up">
            <div class="settings-title">${icons.bell} Notifications</div>

            <div class="settings-row">
                <div class="settings-row-info">
                    <div class="settings-row-label">Email Notifications</div>
                    <div class="settings-row-desc">Receive request alerts and updates via email</div>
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
                    <div class="settings-row-label">Low Stock Alerts</div>
                    <div class="settings-row-desc">Notify when any blood group falls below 5 units</div>
                </div>
                <div class="toggle ${settings.lowStockAlert ? 'active' : ''}" data-setting="lowStockAlert" id="toggle-lowstock"></div>
            </div>
        </div>

        <!-- Request Management -->
        <div class="settings-section anim-slide-up" style="animation-delay:100ms;">
            <div class="settings-title">${icons.approve} Request Management</div>

            <div class="settings-row">
                <div class="settings-row-info">
                    <div class="settings-row-label">Auto-Approve Requests</div>
                    <div class="settings-row-desc">Automatically approve requests when stock is sufficient</div>
                </div>
                <div class="toggle ${settings.autoApprove ? 'active' : ''}" data-setting="autoApprove" id="toggle-autoapprove"></div>
            </div>

            <div class="settings-row">
                <div class="settings-row-info">
                    <div class="settings-row-label">Public Profile</div>
                    <div class="settings-row-desc">Show your blood bank in the public directory</div>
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

        <!-- Profile Info -->
        <div class="settings-section anim-slide-up" style="animation-delay:300ms;">
            <div class="settings-title">${icons.profile} Profile Information</div>

            <div class="settings-row">
                <div class="settings-row-info">
                    <div class="settings-row-label">Blood Bank Name</div>
                    <div class="settings-row-desc">${bank.name}</div>
                </div>
                <button class="btn-outline" style="padding:6px 16px;font-size:var(--text-xs);flex-shrink:0;">Edit</button>
            </div>

            <div class="settings-row">
                <div class="settings-row-info">
                    <div class="settings-row-label">License Number</div>
                    <div class="settings-row-desc" style="font-family:monospace;">${bank.license_number}</div>
                </div>
                <span class="badge badge-verified" style="font-size:10px;"><span class="badge-dot"></span> Verified</span>
            </div>

            <div class="settings-row">
                <div class="settings-row-info">
                    <div class="settings-row-label">Operating Hours</div>
                    <div class="settings-row-desc">${bank.operating_hours || '24/7 Service'}</div>
                </div>
                <button class="btn-outline" style="padding:6px 16px;font-size:var(--text-xs);flex-shrink:0;">Edit</button>
            </div>

            <div class="settings-row">
                <div class="settings-row-info">
                    <div class="settings-row-label">Contact</div>
                    <div class="settings-row-desc">${bank.contact} · ${bank.email}</div>
                </div>
                <button class="btn-outline" style="padding:6px 16px;font-size:var(--text-xs);flex-shrink:0;">Edit</button>
            </div>
        </div>

        <!-- Danger Zone -->
        <div class="danger-zone anim-slide-up" style="animation-delay:400ms;">
            <div class="settings-title">${icons.alert} Danger Zone</div>

            <div class="settings-row">
                <div class="settings-row-info">
                    <div class="settings-row-label">Reset All Inventory</div>
                    <div class="settings-row-desc">Set all blood group units to 0. This cannot be undone.</div>
                </div>
                <button class="btn-danger" id="btn-reset-inv">Reset Inventory</button>
            </div>

            <div class="settings-row">
                <div class="settings-row-info">
                    <div class="settings-row-label">Delete Blood Bank</div>
                    <div class="settings-row-desc">Permanently remove this blood bank and all associated data.</div>
                </div>
                <button class="btn-danger" id="btn-delete-bb">Delete Account</button>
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
        settings.darkMode = true;
    }

    // ── Toggle Handlers ──
    document.querySelectorAll('.toggle').forEach(toggle => {
        toggle.addEventListener('click', () => {
            toggle.classList.toggle('active');
            const setting = toggle.dataset.setting;
            const isActive = toggle.classList.contains('active');

            // Dark mode — actually toggle the class on body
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

    // ── Danger Zone ──
    document.getElementById('btn-reset-inv').addEventListener('click', () => {
        showModal(`
            <div style="padding:var(--space-8);text-align:center;max-width:400px;">
                <div style="width:56px;height:56px;border-radius:50%;background:rgba(231,76,60,0.1);display:flex;align-items:center;justify-content:center;margin:0 auto var(--space-4);">
                    <span style="color:var(--red-badge);width:28px;height:28px;">${icons.alert}</span>
                </div>
                <h3 style="margin-bottom:var(--space-2);">Reset Inventory?</h3>
                <p style="color:var(--grey-600);font-size:var(--text-sm);margin-bottom:var(--space-6);">This will set all blood group units to 0. This action cannot be undone.</p>
                <div style="display:flex;gap:var(--space-3);justify-content:center;">
                    <button class="btn-outline" onclick="document.getElementById('modal-overlay').classList.remove('visible')" style="padding:8px 24px;">Cancel</button>
                    <button class="btn-danger" id="confirm-reset" style="padding:8px 24px;background:var(--red-badge);color:white;border:none;">Reset</button>
                </div>
            </div>
        `);

        setTimeout(() => {
            document.getElementById('confirm-reset').addEventListener('click', () => {
                ['A+','A-','B+','B-','AB+','AB-','O+','O-'].forEach(bg => {
                    DataStore.updateInventory(bank.id, bg, 0);
                });
                hideModal();
                showToast('Inventory has been reset to 0', 'warning');
            });
        }, 100);
    });

    document.getElementById('btn-delete-bb').addEventListener('click', () => {
        showModal(`
            <div style="padding:var(--space-8);text-align:center;max-width:400px;">
                <div style="width:56px;height:56px;border-radius:50%;background:rgba(231,76,60,0.1);display:flex;align-items:center;justify-content:center;margin:0 auto var(--space-4);">
                    <span style="color:var(--red-badge);width:28px;height:28px;">${icons.trash}</span>
                </div>
                <h3 style="margin-bottom:var(--space-2);">Delete Blood Bank?</h3>
                <p style="color:var(--grey-600);font-size:var(--text-sm);margin-bottom:var(--space-6);">This will permanently delete <strong>${bank.name}</strong> and all associated data.</p>
                <div style="display:flex;gap:var(--space-3);justify-content:center;">
                    <button class="btn-outline" onclick="document.getElementById('modal-overlay').classList.remove('visible')" style="padding:8px 24px;">Cancel</button>
                    <button class="btn-danger" id="confirm-delete" style="padding:8px 24px;background:var(--red-badge);color:white;border:none;">Delete</button>
                </div>
            </div>
        `);

        setTimeout(() => {
            document.getElementById('confirm-delete').addEventListener('click', () => {
                hideModal();
                showToast('Blood bank deleted', 'error');
                setTimeout(() => { window.location.hash = '#/bloodbank/registered'; }, 800);
            });
        }, 100);
    });
}

function formatSettingName(key) {
    const map = {
        emailNotif: 'Email notifications',
        smsNotif: 'SMS notifications',
        autoApprove: 'Auto-approve',
        lowStockAlert: 'Low stock alerts',
        darkMode: 'Dark mode',
        publicProfile: 'Public profile',
    };
    return map[key] || key;
}
