/* ============================================================
   BloodBridge — Registered Hospitals List (Page 3)
   ============================================================ */
import { renderSidebar, icons } from '../components.js';
import { staggerIn } from '../animations.js';
import DataStore from '../data-store.js';

export function renderHospitalList(app) {
    renderSidebar('hospital', 'hospital-list');

    const hospitals = DataStore.getHospitals();

    app.innerHTML = `
    <div class="hospital-main">
        <div class="hosp-header">
            <h1 class="hosp-header-title">Hospital Registration</h1>
            <button class="dropdown-trigger" id="dropdown-trigger" onclick="window.location.hash='#/hospital/register'">
                <span>Register New</span>
                <span class="arrow-icon" style="transform:none;">${icons.plus}</span>
            </button>
        </div>

        <div class="entity-list">
            <h2 class="entity-list-title">⭐ Top Registered Hospitals</h2>
            <div id="hospital-rows">
                ${hospitals.map((h, i) => `
                    <a href="#/hospital/${h.id}" class="entity-row" data-idx="${i}" style="opacity:0;">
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
                        <span class="arrow-hover">${icons.arrowRight}</span>
                    </a>
                `).join('')}
            </div>
        </div>
    </div>
    `;

    // Stagger in rows
    const rows = document.querySelectorAll('.entity-row');
    staggerIn(rows, 60, 'anim-page-enter');

    // Click flash effect
    rows.forEach(row => {
        row.addEventListener('click', (e) => {
            e.preventDefault();
            row.style.background = 'rgba(26,122,138,0.1)';
            setTimeout(() => {
                window.location.hash = row.getAttribute('href');
            }, 120);
        });
    });
}
