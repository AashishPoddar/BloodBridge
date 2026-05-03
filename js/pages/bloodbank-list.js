/* ============================================================
   BloodBridge — Registered Blood Banks List (Page 6)
   ============================================================ */
import { renderSidebar, icons } from '../components.js';
import { staggerIn } from '../animations.js';
import DataStore from '../data-store.js';

export function renderBloodBankList(app) {
    renderSidebar('bloodbank', 'bb-list');

    const banks = DataStore.getBloodBanks();

    app.innerHTML = `
    <div class="hospital-main">
        <div class="hosp-header">
            <h1 class="hosp-header-title">Blood Bank Registration</h1>
            <button class="dropdown-trigger" id="btn-register-new" onclick="window.location.hash='#/bloodbank/register'">
                <span>Register New</span>
                <span class="arrow-icon" style="transform:none;">${icons.plus}</span>
            </button>
        </div>

        <div class="entity-list">
            <h2 class="entity-list-title">🩸 Registered Blood Banks</h2>
            <div id="bb-rows">
                ${banks.map((b, i) => `
                    <a href="#/bloodbank/${b.id}" class="entity-row" data-idx="${i}" style="opacity:0;">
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
                        <span class="arrow-hover">${icons.arrowRight}</span>
                    </a>
                `).join('')}
            </div>
        </div>
    </div>
    `;

    const rows = document.querySelectorAll('.entity-row');
    staggerIn(rows, 60, 'anim-page-enter');

    rows.forEach(row => {
        row.addEventListener('click', (e) => {
            e.preventDefault();
            row.style.background = 'rgba(192,57,43,0.08)';
            setTimeout(() => {
                window.location.hash = row.getAttribute('href');
            }, 120);
        });
    });
}
