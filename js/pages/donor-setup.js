/* ============================================================
   BloodBridge — Donor Profile Setup (OAuth Onboarding)
   ============================================================ */
import { renderSidebar, icons, showToast } from '../components.js';
import DataStore from '../data-store.js';
import { getSession } from '../supabase-client.js';

export async function renderDonorSetup(app) {
    renderSidebar('none');

    // 1. We must verify there is an active session
    let session;
    try {
        session = await getSession();
    } catch(e) {
        console.error(e);
    }

    if (!session || !session.user) {
        showToast('Session expired. Please log in again.', 'error');
        window.location.hash = '#/donor';
        return;
    }

    const user = session.user;
    const meta = user.user_metadata || {};
    const defaultName = meta.full_name || meta.name || user.email.split('@')[0];

    // If somehow the donor already exists, skip setup
    const existing = DataStore.getDonors().find(d => d.email === user.email);
    if (existing) {
        DataStore.setCurrentDonor(existing.id);
        window.location.hash = '#/donor/dashboard';
        return;
    }

    app.innerHTML = `
    <div class="donor-login-container anim-page-enter">
        <div class="donor-login-form-panel" style="max-width:500px; margin:40px auto; padding:40px; border-radius:var(--radius-xl); box-shadow:var(--shadow-xl); background:var(--white);">
            <div class="donor-auth-form">
                <h2 class="donor-auth-heading" style="margin-bottom:8px;">Complete Your Profile</h2>
                <p class="donor-auth-subtext" style="margin-bottom:24px;">Please provide a few details to finish setting up your BloodBridge donor account.</p>

                <div class="auth-form-group">
                    <label class="auth-label">Full Name</label>
                    <div class="auth-input-wrap">
                        <svg class="auth-input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/>
                            <circle cx="12" cy="7" r="4"/>
                        </svg>
                        <input type="text" id="setup-name" class="auth-input" value="${defaultName}">
                    </div>
                </div>

                <div class="auth-form-row">
                    <div class="auth-form-group">
                        <label class="auth-label">Mobile Number</label>
                        <div class="auth-input-wrap">
                            <svg class="auth-input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <rect x="5" y="2" width="14" height="20" rx="2"/>
                                <line x1="12" y1="18" x2="12.01" y2="18"/>
                            </svg>
                            <input type="tel" id="setup-phone" class="auth-input" placeholder="+91">
                        </div>
                    </div>
                    
                    <div class="auth-form-group">
                        <label class="auth-label">Blood Group</label>
                        <div class="auth-input-wrap">
                            <svg class="auth-input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <path d="M12 2C12 2 5 10 5 15a7 7 0 0014 0c0-5-7-13-7-13z"/>
                            </svg>
                            <select id="setup-blood" class="auth-input">
                                <option value="">Select</option>
                                <option value="A+">A+</option><option value="A-">A-</option>
                                <option value="B+">B+</option><option value="B-">B-</option>
                                <option value="AB+">AB+</option><option value="AB-">AB-</option>
                                <option value="O+">O+</option><option value="O-">O-</option>
                            </select>
                        </div>
                    </div>
                </div>

                <div class="auth-form-row">
                    <div class="auth-form-group">
                        <label class="auth-label">Age</label>
                        <input type="number" id="setup-age" class="auth-input" placeholder="Years">
                    </div>
                    <div class="auth-form-group">
                        <label class="auth-label">Weight</label>
                        <input type="number" id="setup-weight" class="auth-input" placeholder="kg">
                    </div>
                </div>

                <div class="auth-form-group">
                    <label class="auth-label">City</label>
                    <div class="auth-input-wrap">
                        <svg class="auth-input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/>
                            <circle cx="12" cy="10" r="3"/>
                        </svg>
                        <input type="text" id="setup-city" class="auth-input" placeholder="e.g. Bengaluru">
                    </div>
                </div>

                <button class="btn-auth-submit" id="btn-complete-setup" style="margin-top:24px;">Complete Setup</button>
            </div>
        </div>
    </div>
    `;

    document.getElementById('btn-complete-setup').addEventListener('click', async () => {
        const name = document.getElementById('setup-name').value.trim();
        const phone = document.getElementById('setup-phone').value.trim();
        const blood = document.getElementById('setup-blood').value;
        const age = parseInt(document.getElementById('setup-age').value) || 25;
        const weight = parseInt(document.getElementById('setup-weight').value) || 65;
        const city = document.getElementById('setup-city').value.trim() || 'Bengaluru';

        if (!name || !phone || !blood) {
            showToast('Name, Phone, and Blood Group are required.', 'error');
            return;
        }

        const btn = document.getElementById('btn-complete-setup');
        btn.disabled = true;
        btn.textContent = 'Saving Profile...';

        try {
            // Create a new donor profile using the Google auth UID
            const newDonor = {
                id: user.id, 
                full_name: name,
                email: user.email,
                phone: phone,
                blood_group: blood,
                age: age,
                weight: weight,
                height: 170, // default
                hemoglobin: 14.0, // default
                address: '',
                city: city,
                state: 'Karnataka',
                pincode: '560001',
                lat: 12.9716,
                lng: 77.5946,
                last_donation_date: null,
                medical_conditions: 'None',
                aadhaar_number: '',
                occupation: '',
                organization: '',
                marital_status: 'Single',
                is_available: true,
                total_donations: 0,
                created_at: new Date().toISOString(),
                avatar_url: meta.avatar_url || meta.picture || '',
            };

            // Save to DataStore
            DataStore._data.donors.push(newDonor);
            DataStore._save();

            // Persist to Supabase if connected
            if (DataStore._useSupabase && DataStore._sb) {
                await DataStore._sb.from('donors').upsert(newDonor, { onConflict: 'id' });
            }

            // Log them into the app
            DataStore.setCurrentDonor(newDonor.id);
            showToast('Profile completed successfully!', 'success');
            window.location.hash = '#/donor/dashboard';

        } catch (err) {
            console.error('[BloodBridge] Setup error:', err);
            showToast('Failed to save profile. Try again.', 'error');
            btn.disabled = false;
            btn.textContent = 'Complete Setup';
        }
    });
}
