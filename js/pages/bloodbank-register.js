/* ============================================================
   BloodBridge — Blood Bank Registration (Page 5)
   ============================================================ */
import { renderSidebar, icons, showToast } from '../components.js';
import DataStore from '../data-store.js';

export function renderBloodBankRegister(app) {
    renderSidebar('bloodbank', 'bb-reg');

    const banks = DataStore.getBloodBanks();
    let dropdownOpen = false;

    app.innerHTML = `
    <div class="hospital-main">
        <div class="hosp-header">
            <h1 class="hosp-header-title">Blood Bank Registration</h1>
            <button class="dropdown-trigger" id="dropdown-trigger">
                <span>Registered Blood Banks</span>
                <span class="arrow-icon">${icons.chevronDown}</span>
            </button>
        </div>

        <!-- Dropdown Panel -->
        <div class="dropdown-panel" id="dropdown-panel">
            ${banks.map(b => `
                <a href="#/bloodbank/${b.id}" class="dropdown-item">
                    <div class="entity-row-icon" style="background:rgba(192,57,43,0.08);">
                        <svg viewBox="0 0 24 24" fill="none" stroke="var(--red-primary)" stroke-width="2"><path d="M12 2C12 2 5 10 5 15a7 7 0 0014 0C19 10 12 2 12 2z"/><path d="M12 12v4M10 14h4"/></svg>
                    </div>
                    <div class="entity-row-info">
                        <div class="entity-row-name">${b.name}</div>
                        <div class="entity-row-address">${b.address}</div>
                    </div>
                    <div class="entity-row-badges">
                        <span class="badge badge-specialty">${b.type || 'Government'}</span>
                        <span class="badge badge-verified"><span class="badge-dot"></span> LICENSED</span>
                    </div>
                </a>
            `).join('')}
        </div>

        <!-- Registration Form -->
        <div class="reg-form-card anim-page-enter">
            <div class="reg-form-header">
                <div class="reg-form-icon" style="background:rgba(192,57,43,0.08);">
                    <svg viewBox="0 0 24 24" fill="none" stroke="var(--red-primary)" stroke-width="2"><path d="M12 2C12 2 5 10 5 15a7 7 0 0014 0C19 10 12 2 12 2z"/><path d="M12 12v4M10 14h4"/></svg>
                </div>
                <h2>Register Your Blood Bank</h2>
                <p>Fill in the details to join the BloodBridge network</p>
            </div>

            <form class="reg-form" id="bb-form" autocomplete="off">
                <div class="form-row">
                    <div class="form-group">
                        <label class="form-label">Blood Bank Name</label>
                        <input type="text" id="bb-name" placeholder="e.g., Central Blood Bank" required>
                        <div class="form-error" id="err-bb-name">Name is required</div>
                    </div>
                    <div class="form-group">
                        <label class="form-label">License Number</label>
                        <input type="text" id="bb-license" placeholder="e.g., BB/KA/2024/XXXX" required>
                        <div class="form-error" id="err-bb-license">License is required</div>
                    </div>
                </div>

                <div class="form-group">
                    <label class="form-label">Address</label>
                    <input type="text" id="bb-address" placeholder="Full blood bank address" required>
                    <div class="form-error" id="err-bb-address">Address is required</div>
                </div>

                <div class="form-row">
                    <div class="form-group">
                        <label class="form-label">Contact Number</label>
                        <input type="tel" id="bb-contact" placeholder="+91 XX XXXX XXXX">
                    </div>
                    <div class="form-group">
                        <label class="form-label">Email</label>
                        <input type="email" id="bb-email" placeholder="bloodbank@example.com">
                    </div>
                </div>

                <div class="form-row">
                    <div class="form-group">
                        <label class="form-label">Type</label>
                        <select id="bb-type">
                            <option value="" disabled selected>Select Type</option>
                            <option value="Government">Government</option>
                            <option value="Private">Private</option>
                            <option value="Charitable">Charitable Trust</option>
                            <option value="Hospital-Based">Hospital Based</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label class="form-label">Operating Hours</label>
                        <select id="bb-hours">
                            <option value="" disabled selected>Select Hours</option>
                            <option value="24/7">24/7</option>
                            <option value="9 AM - 6 PM">9 AM - 6 PM</option>
                            <option value="8 AM - 8 PM">8 AM - 8 PM</option>
                        </select>
                    </div>
                </div>

                <button type="submit" class="btn-verify" id="btn-verify" style="background:var(--red-primary);">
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

    // ── Form Validation ──
    const form = document.getElementById('bb-form');
    const requiredFields = ['bb-name', 'bb-license', 'bb-address'];

    form.querySelectorAll('input, select').forEach(field => {
        field.addEventListener('focus', () => {
            field.classList.remove('error');
            const err = field.parentElement.querySelector('.form-error');
            if (err) err.classList.remove('visible');
        });
        field.addEventListener('blur', () => {
            if (field.required && !field.value.trim()) {
                field.classList.add('error', 'anim-field-shake');
                const err = field.parentElement.querySelector('.form-error');
                if (err) err.classList.add('visible');
                field.addEventListener('animationend', () => field.classList.remove('anim-field-shake'), { once: true });
            }
        });
    });

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        let valid = true;
        requiredFields.forEach(id => {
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
        await new Promise(r => setTimeout(r, 1500));

        const bb = DataStore.addBloodBank({
            name: document.getElementById('bb-name').value,
            license_number: document.getElementById('bb-license').value,
            address: document.getElementById('bb-address').value,
            contact: document.getElementById('bb-contact').value,
            email: document.getElementById('bb-email').value,
            type: document.getElementById('bb-type').value || 'Government',
            operating_hours: document.getElementById('bb-hours').value || '24/7',
            lat: 12.95 + (Math.random() - 0.5) * 0.1,
            lng: 77.60 + (Math.random() - 0.5) * 0.1,
        });

        btn.classList.remove('loading');
        btn.classList.add('success');
        showToast('Blood bank registered successfully!', 'success');

        setTimeout(() => {
            window.location.hash = `#/bloodbank/${bb.id}`;
        }, 1200);
    });
}
