/* ============================================================
   BloodBridge — Hospital Registration (Page 2)
   ============================================================ */
import { renderSidebar, icons, showToast } from '../components.js';
import DataStore from '../data-store.js';

export function renderHospitalRegister(app) {
    renderSidebar('hospital', 'hospital-reg');

    const hospitals = DataStore.getHospitals();
    let dropdownOpen = false;

    app.innerHTML = `
    <div class="hospital-main">
        <div class="hosp-header">
            <h1 class="hosp-header-title">Hospital Registration</h1>
            <button class="dropdown-trigger" id="dropdown-trigger">
                <span>Registered Hospitals</span>
                <span class="arrow-icon">${icons.chevronDown}</span>
            </button>
        </div>

        <!-- Dropdown Panel -->
        <div class="dropdown-panel" id="dropdown-panel">
            ${hospitals.map(h => `
                <a href="#/hospital/${h.id}" class="dropdown-item">
                    <div class="entity-row-icon">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M12 7v10M7 12h10"/></svg>
                    </div>
                    <div class="entity-row-info">
                        <div class="entity-row-name">${h.name}</div>
                        <div class="entity-row-address">${h.address}</div>
                    </div>
                    <div class="entity-row-badges">
                        <span class="badge badge-specialty">${h.specialization}</span>
                        <span class="badge badge-verified"><span class="badge-dot"></span> VERIFIED</span>
                    </div>
                </a>
            `).join('')}
        </div>

        <!-- Registration Form -->
        <div class="reg-form-card anim-page-enter">
            <div class="reg-form-header">
                <div class="reg-form-icon">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M12 7v10M7 12h10"/></svg>
                </div>
                <h2>Register Your Hospital</h2>
                <p>Fill in the details below to register with Blood Bridge</p>
            </div>

            <form class="reg-form" id="hospital-form" autocomplete="off">
                <div class="form-row">
                    <div class="form-group">
                        <label class="form-label">Hospital Name</label>
                        <input type="text" id="hosp-name" placeholder="e.g., City General Hospital" required>
                        <div class="form-error" id="err-name">Hospital name is required</div>
                    </div>
                    <div class="form-group">
                        <label class="form-label">Registration ID</label>
                        <input type="text" id="hosp-regid" placeholder="e.g., KA-BLR-H-2024-XXXX" required>
                        <div class="form-error" id="err-regid">Registration ID is required</div>
                    </div>
                </div>

                <div class="form-group">
                    <label class="form-label">Address</label>
                    <input type="text" id="hosp-address" placeholder="Full hospital address" required>
                    <div class="form-error" id="err-address">Address is required</div>
                </div>

                <div class="form-row">
                    <div class="form-group">
                        <label class="form-label">Contact Number</label>
                        <input type="tel" id="hosp-contact" placeholder="+91 XX XXXX XXXX">
                    </div>
                    <div class="form-group">
                        <label class="form-label">Email</label>
                        <input type="email" id="hosp-email" placeholder="hospital@example.com">
                    </div>
                </div>

                <div class="form-row">
                    <div class="form-group">
                        <label class="form-label">License Number</label>
                        <input type="text" id="hosp-license" placeholder="HOS/KA/XXXX/XXX">
                    </div>
                    <div class="form-group">
                        <label class="form-label">Specialization</label>
                        <select id="hosp-spec">
                            <option value="" disabled selected>Select Specialization</option>
                            <option value="Super Specialty">Super Specialty</option>
                            <option value="Multi Specialty">Multi Specialty</option>
                            <option value="General Hospital">General Hospital</option>
                            <option value="Trauma Center">Trauma Center</option>
                        </select>
                    </div>
                </div>

                <button type="submit" class="btn-verify" id="btn-verify">
                    <span class="spinner"></span>
                    <span class="btn-label">Verify & Register</span>
                    <svg class="check-icon" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="3"><polyline points="20 6 9 17 4 12" stroke-dasharray="30" stroke-dashoffset="0"><animate attributeName="stroke-dashoffset" from="30" to="0" dur="0.4s" fill="freeze"/></polyline></svg>
                </button>
            </form>
        </div>
    </div>
    `;

    // ── Dropdown Toggle ──
    const trigger = document.getElementById('dropdown-trigger');
    const panel = document.getElementById('dropdown-panel');

    trigger.addEventListener('click', () => {
        dropdownOpen = !dropdownOpen;
        trigger.classList.toggle('open', dropdownOpen);
        panel.classList.toggle('open', dropdownOpen);
    });

    // ── Form Validation & Submit ──
    const form = document.getElementById('hospital-form');
    const fields = ['hosp-name', 'hosp-regid', 'hosp-address'];

    // Focus/blur effects
    form.querySelectorAll('input, select').forEach(field => {
        field.addEventListener('focus', () => {
            field.classList.remove('error');
            const err = field.parentElement.querySelector('.form-error');
            if (err) err.classList.remove('visible');
        });

        field.addEventListener('blur', () => {
            if (field.required && !field.value.trim()) {
                field.classList.add('error');
                field.classList.add('anim-field-shake');
                const err = field.parentElement.querySelector('.form-error');
                if (err) err.classList.add('visible');
                field.addEventListener('animationend', () => {
                    field.classList.remove('anim-field-shake');
                }, { once: true });
            } else if (field.value.trim()) {
                field.classList.add('valid');
                // Brief green checkmark
                const check = document.createElement('span');
                check.innerHTML = '✓';
                check.style.cssText = 'color:var(--green);position:absolute;right:12px;top:50%;transform:translateY(-50%);font-weight:bold;opacity:1;transition:opacity 1s;';
                field.parentElement.style.position = 'relative';
                field.parentElement.appendChild(check);
                setTimeout(() => { check.style.opacity = '0'; }, 800);
                setTimeout(() => check.remove(), 1500);
            }
        });
    });

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        // Validate required fields
        let valid = true;
        fields.forEach(id => {
            const field = document.getElementById(id);
            if (!field.value.trim()) {
                field.classList.add('error', 'anim-field-shake');
                const err = field.parentElement.querySelector('.form-error');
                if (err) err.classList.add('visible');
                field.addEventListener('animationend', () => field.classList.remove('anim-field-shake'), { once: true });
                valid = false;
            }
        });

        if (!valid) return;

        const btn = document.getElementById('btn-verify');
        btn.classList.add('loading');

        // Simulate verify delay
        await new Promise(r => setTimeout(r, 1500));

        // Save to data store (await the async operation)
        const hospital = await DataStore.addHospital({
            name: document.getElementById('hosp-name').value,
            registration_id: document.getElementById('hosp-regid').value,
            address: document.getElementById('hosp-address').value,
            contact: document.getElementById('hosp-contact').value,
            email: document.getElementById('hosp-email').value,
            license_number: document.getElementById('hosp-license').value,
            specialization: document.getElementById('hosp-spec').value || 'General Hospital',
            lat: 12.95 + (Math.random() - 0.5) * 0.1,
            lng: 77.60 + (Math.random() - 0.5) * 0.1,
        });

        btn.classList.remove('loading');
        btn.classList.add('success');

        // Show success message in-place
        const formCard = document.querySelector('.reg-form-card');
        if (formCard) {
            formCard.innerHTML = `
                <div style="text-align:center;padding:var(--space-16) var(--space-8);">
                    <div style="width:64px;height:64px;border-radius:50%;background:rgba(39,174,96,0.1);display:flex;align-items:center;justify-content:center;margin:0 auto var(--space-4);">
                        <svg viewBox="0 0 24 24" fill="none" stroke="#27AE60" stroke-width="3" style="width:32px;height:32px;">
                            <polyline points="20 6 9 17 4 12" stroke-dasharray="30" stroke-dashoffset="30">
                                <animate attributeName="stroke-dashoffset" from="30" to="0" dur="0.5s" fill="freeze"/>
                            </polyline>
                        </svg>
                    </div>
                    <h2 style="margin-bottom:var(--space-2);color:var(--green);">Hospital Registered Successfully!</h2>
                    <p style="font-size:var(--text-sm);color:var(--grey-600);">Redirecting to your dashboard...</p>
                </div>
            `;
        }

        showToast('Hospital registered successfully!', 'success');

        // Navigate to dashboard after brief delay
        setTimeout(() => {
            window.location.hash = `#/hospital/${hospital.id}`;
        }, 1800);
    });
}
