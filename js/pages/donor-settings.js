/* ============================================================
   BloodBridge — Donor Settings (Page 13)
   ============================================================ */
import { renderSidebar, icons, showToast, showModal, hideModal } from '../components.js';
import DataStore from '../data-store.js';

const AVATAR_COLORS = ['#C0392B','#2980B9','#27AE60','#8E44AD','#D35400','#1A7A8A','#16A085','#2C3E50','#E74C3C','#F39C12'];

export function renderDonorSettings(app) {
    const donor = DataStore.getCurrentDonor();
    if (!donor) { window.location.hash = '#/donor'; return; }

    renderSidebar('donor', 'don-settings');

    const initials = donor.full_name.split(' ').map(w => w[0]).join('');
    const donorIdx = DataStore.getDonors().findIndex(d => d.id === donor.id);
    const avatarColor = AVATAR_COLORS[donorIdx % AVATAR_COLORS.length];

    const daysSinceDonation = donor.last_donation_date
        ? Math.floor((Date.now() - new Date(donor.last_donation_date).getTime()) / 86400000)
        : 999;
    const isEligible = daysSinceDonation >= 90;

    const settings = {
        donationAlerts: true,
        smsNotif: false,
        emailUpdates: true,
        locationSharing: true,
        available: donor.is_available !== false,
    };

    app.innerHTML = `
    <div class="tab-page" style="max-width:720px;">
        <div class="tab-page-header">
            <h1 class="tab-page-title">${icons.settings} Settings</h1>
        </div>

        <!-- Profile Card -->
        <div class="donor-profile-card anim-slide-up">
            <div class="donor-profile-avatar" style="background:${avatarColor};">${initials}</div>
            <div class="donor-profile-name">${donor.full_name}</div>
            <div class="donor-profile-email">${donor.email} · ${donor.phone}</div>
            <div class="donor-profile-badges">
                <span class="badge badge-specialty" style="font-size:11px;">${donor.blood_group}</span>
                <span class="badge ${isEligible ? 'badge-fulfilled' : 'badge-pending'}" style="font-size:11px;">
                    ${isEligible ? '✓ Eligible' : 'Cooldown'}
                </span>
                <span class="badge badge-verified" style="font-size:11px;"><span class="badge-dot"></span> ${donor.total_donations} Donations</span>
            </div>
        </div>

        <!-- Personal Information -->
        <div class="settings-section anim-slide-up" style="animation-delay:100ms;">
            <div class="settings-title">${icons.profile} Personal Information</div>

            <div class="settings-row">
                <div class="settings-row-info">
                    <div class="settings-row-label">Full Name</div>
                    <div class="settings-row-desc">${donor.full_name}</div>
                </div>
                <button class="btn-outline" style="padding:6px 16px;font-size:var(--text-xs);">Edit</button>
            </div>

            <div class="settings-row">
                <div class="settings-row-info">
                    <div class="settings-row-label">Blood Group</div>
                    <div class="settings-row-desc" style="color:var(--red-primary);font-weight:bold;">${donor.blood_group}</div>
                </div>
                <span class="badge badge-verified" style="font-size:10px;"><span class="badge-dot"></span> Verified</span>
            </div>

            <div class="settings-row">
                <div class="settings-row-info">
                    <div class="settings-row-label">Age / Weight / Height</div>
                    <div class="settings-row-desc">${donor.age} yrs · ${donor.weight} kg · ${donor.height} cm</div>
                </div>
                <button class="btn-outline" style="padding:6px 16px;font-size:var(--text-xs);">Edit</button>
            </div>

            <div class="settings-row">
                <div class="settings-row-info">
                    <div class="settings-row-label">Address</div>
                    <div class="settings-row-desc">${donor.address}, ${donor.city} ${donor.pincode}</div>
                </div>
                <button class="btn-outline" style="padding:6px 16px;font-size:var(--text-xs);">Edit</button>
            </div>

            <div class="settings-row">
                <div class="settings-row-info">
                    <div class="settings-row-label">Occupation</div>
                    <div class="settings-row-desc">${donor.occupation || 'Not specified'} at ${donor.organization || '-'}</div>
                </div>
                <button class="btn-outline" style="padding:6px 16px;font-size:var(--text-xs);">Edit</button>
            </div>
        </div>

        <!-- Notification Preferences -->
        <div class="settings-section anim-slide-up" style="animation-delay:200ms;">
            <div class="settings-title">${icons.bell} Notifications</div>

            <div class="settings-row">
                <div class="settings-row-info">
                    <div class="settings-row-label">Donation Alerts</div>
                    <div class="settings-row-desc">Receive alerts when hospitals need your blood type</div>
                </div>
                <div class="toggle ${settings.donationAlerts ? 'active' : ''}" data-setting="donationAlerts"></div>
            </div>

            <div class="settings-row">
                <div class="settings-row-info">
                    <div class="settings-row-label">SMS Notifications</div>
                    <div class="settings-row-desc">Urgent alerts sent to ${donor.phone}</div>
                </div>
                <div class="toggle ${settings.smsNotif ? 'active' : ''}" data-setting="smsNotif"></div>
            </div>

            <div class="settings-row">
                <div class="settings-row-info">
                    <div class="settings-row-label">Email Updates</div>
                    <div class="settings-row-desc">Weekly updates and donation reminders via email</div>
                </div>
                <div class="toggle ${settings.emailUpdates ? 'active' : ''}" data-setting="emailUpdates"></div>
            </div>
        </div>

        <!-- Privacy & Availability -->
        <div class="settings-section anim-slide-up" style="animation-delay:300ms;">
            <div class="settings-title">${icons.shield} Privacy & Availability</div>

            <div class="settings-row">
                <div class="settings-row-info">
                    <div class="settings-row-label">Available for Donation</div>
                    <div class="settings-row-desc">Mark yourself available to receive donation alerts</div>
                </div>
                <div class="toggle ${settings.available ? 'active' : ''}" data-setting="available" id="toggle-available"></div>
            </div>

            <div class="settings-row">
                <div class="settings-row-info">
                    <div class="settings-row-label">Location Sharing</div>
                    <div class="settings-row-desc">Share location with blood banks for proximity matching</div>
                </div>
                <div class="toggle ${settings.locationSharing ? 'active' : ''}" data-setting="locationSharing"></div>
            </div>
        </div>

        <!-- Appearance -->
        <div class="settings-section anim-slide-up" style="animation-delay:350ms;">
            <div class="settings-title">${icons.eye} Appearance</div>

            <div class="settings-row">
                <div class="settings-row-info">
                    <div class="settings-row-label">Dark Mode</div>
                    <div class="settings-row-desc">Switch to a dark theme for better visibility at night</div>
                </div>
                <div class="toggle" data-setting="darkMode" id="toggle-dark"></div>
            </div>
        </div>

        <!-- Medical Information -->
        <div class="settings-section anim-slide-up" style="animation-delay:400ms;">
            <div class="settings-title">${icons.heart} Medical Information</div>

            <div class="settings-row">
                <div class="settings-row-info">
                    <div class="settings-row-label">Hemoglobin Level</div>
                    <div class="settings-row-desc">${donor.hemoglobin} g/dL</div>
                </div>
                <span class="badge ${donor.hemoglobin >= 12.5 ? 'badge-fulfilled' : 'badge-urgent'}" style="font-size:10px;">
                    ${donor.hemoglobin >= 12.5 ? 'Normal' : 'Low'}
                </span>
            </div>

            <div class="settings-row">
                <div class="settings-row-info">
                    <div class="settings-row-label">Medical Conditions</div>
                    <div class="settings-row-desc">${donor.medical_conditions || 'None reported'}</div>
                </div>
                <button class="btn-outline" style="padding:6px 16px;font-size:var(--text-xs);">Update</button>
            </div>

            <div class="settings-row">
                <div class="settings-row-info">
                    <div class="settings-row-label">Last Donation</div>
                    <div class="settings-row-desc">${donor.last_donation_date || 'Never'} (${daysSinceDonation} days ago)</div>
                </div>
                <span class="badge ${isEligible ? 'badge-fulfilled' : 'badge-pending'}" style="font-size:10px;">
                    ${isEligible ? 'Eligible' : `${90 - daysSinceDonation}d left`}
                </span>
            </div>
        </div>

        <!-- Danger Zone -->
        <div class="danger-zone anim-slide-up" style="animation-delay:500ms;">
            <div class="settings-title">${icons.alert} Danger Zone</div>

            <div class="settings-row">
                <div class="settings-row-info">
                    <div class="settings-row-label">Clear Donation History</div>
                    <div class="settings-row-desc">Remove all past donation records. This cannot be undone.</div>
                </div>
                <button class="btn-danger" id="btn-clear-history">Clear History</button>
            </div>

            <div class="settings-row">
                <div class="settings-row-info">
                    <div class="settings-row-label">Delete Account</div>
                    <div class="settings-row-desc">Permanently delete your donor account and all data.</div>
                </div>
                <button class="btn-danger" id="btn-delete-donor">Delete Account</button>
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

            if (setting === 'available') {
                DataStore.updateDonor(donor.id, { is_available: isActive });
            }

            const names = {
                donationAlerts: 'Donation alerts',
                smsNotif: 'SMS notifications',
                emailUpdates: 'Email updates',
                locationSharing: 'Location sharing',
                available: 'Availability',
                darkMode: 'Dark mode',
            };
            showToast(`${names[setting] || setting} ${isActive ? 'enabled' : 'disabled'}`, isActive ? 'success' : 'info');
        });
    });

    // ── Danger Zone — Clear History ──
    document.getElementById('btn-clear-history').addEventListener('click', () => {
        showModal(`
            <div style="padding:var(--space-8);text-align:center;max-width:400px;">
                <div style="width:56px;height:56px;border-radius:50%;background:rgba(231,76,60,0.1);display:flex;align-items:center;justify-content:center;margin:0 auto var(--space-4);">
                    <span style="color:var(--red-badge);width:28px;height:28px;">${icons.alert}</span>
                </div>
                <h3 style="margin-bottom:var(--space-2);">Clear Donation History?</h3>
                <p style="color:var(--grey-600);font-size:var(--text-sm);margin-bottom:var(--space-6);">This will reset your donation count and remove all past records for <strong>${donor.full_name}</strong>. This cannot be undone.</p>
                <div style="display:flex;gap:var(--space-3);justify-content:center;">
                    <button class="btn-outline" onclick="document.getElementById('modal-overlay').classList.remove('visible')" style="padding:8px 24px;">Cancel</button>
                    <button class="btn-danger" id="confirm-clear" style="padding:8px 24px;background:var(--red-badge);color:white;border:none;">Clear</button>
                </div>
            </div>
        `);
        setTimeout(() => {
            document.getElementById('confirm-clear').addEventListener('click', () => {
                DataStore.updateDonor(donor.id, { total_donations: 0, last_donation_date: null });
                hideModal();
                showToast('Donation history cleared', 'warning');
                setTimeout(() => { window.location.hash = '#/donor/settings'; }, 500);
            });
        }, 100);
    });

    // ── Danger Zone — Delete Account ──
    document.getElementById('btn-delete-donor').addEventListener('click', () => {
        showModal(`
            <div style="padding:var(--space-8);text-align:center;max-width:400px;">
                <div style="width:56px;height:56px;border-radius:50%;background:rgba(231,76,60,0.1);display:flex;align-items:center;justify-content:center;margin:0 auto var(--space-4);">
                    <span style="color:var(--red-badge);width:28px;height:28px;">${icons.trash}</span>
                </div>
                <h3 style="margin-bottom:var(--space-2);">Delete Account?</h3>
                <p style="color:var(--grey-600);font-size:var(--text-sm);margin-bottom:var(--space-6);">This will permanently delete <strong>${donor.full_name}</strong>'s account and all associated data. You will be logged out.</p>
                <div style="display:flex;gap:var(--space-3);justify-content:center;">
                    <button class="btn-outline" onclick="document.getElementById('modal-overlay').classList.remove('visible')" style="padding:8px 24px;">Cancel</button>
                    <button class="btn-danger" id="confirm-delete-donor" style="padding:8px 24px;background:var(--red-badge);color:white;border:none;">Delete</button>
                </div>
            </div>
        `);
        setTimeout(() => {
            document.getElementById('confirm-delete-donor').addEventListener('click', () => {
                DataStore.setCurrentDonor(null);
                hideModal();
                showToast('Account deleted successfully', 'error');
                setTimeout(() => { window.location.hash = '#/donor'; }, 800);
            });
        }, 100);
    });
}
