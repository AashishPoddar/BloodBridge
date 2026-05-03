/* ============================================================
   BloodBridge — Blood Bank Dashboard (Page 7)
   Two-column layout:
     Left: Profile Banner + Blood Inventory
     Right: Quick Stats (realtime) + Compact Notifications
   ============================================================ */
import { renderSidebar, icons, showToast } from '../components.js';
import { countUp } from '../animations.js';
import DataStore from '../data-store.js';

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

export function renderBloodBankDashboard(app, params) {
    const bank = DataStore.getBloodBank(params.id);
    if (!bank) {
        app.innerHTML = `<div style="padding:48px;text-align:center;"><h2>Blood Bank not found</h2><p><a href="#/bloodbank/registered">← Back to list</a></p></div>`;
        return;
    }

    renderSidebar('bloodbank-dashboard', 'dashboard', { id: params.id });

    const inventory = DataStore.getInventory(bank.id);
    const requests = DataStore.getRequests({ blood_bank_id: bank.id });
    const pendingReqs = requests.filter(r => r.status === 'pending' || r.status === 'in_queue');
    const today = new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

    // Stats
    const totalUnits = inventory.reduce((s, i) => s + i.units, 0);
    const criticalCount = inventory.filter(i => i.units < 5).length;
    const fulfilledCount = requests.filter(r => r.status === 'completed').length;
    const approvedCount = requests.filter(r => r.status === 'approved').length;

    app.innerHTML = `
    <!-- Top Bar -->
    <div class="dash-topbar">
        <h1 class="dash-topbar-title">Dashboard</h1>
        <div class="dash-topbar-right">
            <div class="date-display">${icons.calendar} <span>${today}</span></div>
            <div class="dash-user-chip">
                <div class="dash-user-avatar" style="background:rgba(192,57,43,0.1);">
                    <svg viewBox="0 0 24 24" fill="none" stroke="var(--red-primary)" stroke-width="2"><path d="M12 2C12 2 5 10 5 15a7 7 0 0014 0C19 10 12 2 12 2z"/></svg>
                </div>
                <div>
                    <div class="dash-user-name">${bank.name}</div>
                    <div class="dash-user-type">${bank.type || 'Blood Bank'}</div>
                </div>
            </div>
        </div>
    </div>

    <!-- Dashboard Two-Column Grid -->
    <div class="bb-dashboard">
        <div class="bb-dash-main">
            <!-- Profile Banner -->
            <div class="profile-banner anim-slide-up" style="background:linear-gradient(135deg,var(--red-dark) 0%,var(--navy) 100%);">
                <div class="profile-banner-icon" style="background:rgba(255,255,255,0.12);">
                    <svg viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2"><path d="M12 2C12 2 5 10 5 15a7 7 0 0014 0C19 10 12 2 12 2z"/><path d="M12 12v4M10 14h4"/></svg>
                </div>
                <div class="profile-banner-info">
                    <div class="profile-banner-name">
                        ${bank.name}
                        <span class="badge badge-verified" style="font-size:11px;"><span class="badge-dot"></span> LICENSED</span>
                    </div>
                    <div class="profile-banner-id">${bank.license_number}</div>
                    <div class="profile-banner-details">
                        <span class="detail-item">${icons.location} ${bank.address}</span>
                        <span class="detail-item">${icons.phone} ${bank.contact}</span>
                        <span class="detail-item">${icons.email} ${bank.email}</span>
                    </div>
                </div>
            </div>

            <!-- Inventory Grid -->
            <div class="inventory-section anim-slide-up" style="animation-delay:100ms;">
                <div class="inventory-header">
                    <div>
                        <div class="inventory-title">${icons.bloodDrop} Blood Inventory</div>
                        <div class="inventory-subtitle">Click any card to edit units</div>
                    </div>
                    <div style="display:flex;gap:var(--space-3);align-items:center;">
                        <span style="font-size:var(--text-xs);color:var(--grey-600);">Total: <strong style="color:var(--grey-900);">${totalUnits}</strong> units</span>
                    </div>
                </div>

                <div class="inventory-grid" id="inventory-grid">
                    ${BLOOD_GROUPS.map((bg, i) => {
                        const inv = inventory.find(ii => ii.blood_group === bg) || { units: 0 };
                        const units = inv.units;
                        const status = units >= 15 ? 'sufficient' : units >= 5 ? 'low-stock' : 'critical';
                        const statusLabel = units >= 15 ? 'Sufficient' : units >= 5 ? 'Low Stock' : 'Critical';
                        return `
                        <div class="inv-card ${status} anim-scale-in inv-stagger-${i + 1}" data-bg="${bg}" data-units="${units}">
                            <div class="inv-card-group">${bg}</div>
                            <div class="inv-card-units" data-count="${units}">0</div>
                            <div class="inv-card-label">units available</div>
                            <div class="inv-card-status">${statusLabel}</div>
                        </div>`;
                    }).join('')}
                </div>
            </div>
        </div>

        <!-- Right Sidebar -->
        <div class="bb-dash-sidebar">
            <!-- Quick Stats (realtime) -->
            <div class="quick-stats anim-slide-right" style="animation-delay:100ms;" id="quick-stats-panel">
                <h4 class="quick-stats-title">Quick Stats</h4>
                <div class="quick-stats-grid">
                    <div class="stat-card">
                        <div class="stat-card-icon red">${icons.bloodDrop}</div>
                        <div>
                            <div class="stat-card-value" id="stat-total-units" data-count="${totalUnits}">0</div>
                            <div class="stat-card-label">Total Units</div>
                        </div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-card-icon amber">${icons.alert}</div>
                        <div>
                            <div class="stat-card-value" id="stat-critical" data-count="${criticalCount}">0</div>
                            <div class="stat-card-label">Critical</div>
                        </div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-card-icon green">${icons.check}</div>
                        <div>
                            <div class="stat-card-value" id="stat-fulfilled" data-count="${fulfilledCount}">0</div>
                            <div class="stat-card-label">Fulfilled</div>
                        </div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-card-icon blue">${icons.request}</div>
                        <div>
                            <div class="stat-card-value" id="stat-pending" data-count="${pendingReqs.length}">0</div>
                            <div class="stat-card-label">Pending</div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Compact Notifications -->
            <div class="notifications-panel anim-slide-right" style="animation-delay:200ms;max-height:360px;overflow-y:auto;" id="notif-panel">
                <div class="notif-header">
                    <h4>Notifications</h4>
                    <span class="badge badge-pending" style="font-size:10px;" id="notif-count">${pendingReqs.length} new</span>
                </div>
                <div id="notif-list">
                    ${renderNotifications(pendingReqs, inventory)}
                </div>
            </div>
        </div>
    </div>

    <!-- Footer -->
    <div class="bb-footer">
        <span>© 2024 BloodBridge. All rights reserved.</span>
        <div>
            <a href="#/">Privacy Policy</a>
            <a href="#/">Terms of Service</a>
            <a href="#/">Contact Us</a>
        </div>
    </div>
    `;

    // ── Animations ──
    initBBDashboardAnimations();
    setupInventoryEditing(bank.id);

    // ── Realtime listeners for live Quick Stats & Notifications ──
    const unsubReqs = DataStore.on('requests', (payload) => {
        if (payload.record && payload.record.blood_bank_id === bank.id) {
            updateQuickStats(bank.id);
            updateNotifications(bank.id);
            if (payload.type === 'INSERT') {
                showToast(`New request from ${payload.record.hospital_name}`, 'info');
            }
        }
    });

    const unsubInv = DataStore.on('inventory', (payload) => {
        if (payload.blood_bank_id === bank.id) {
            updateQuickStats(bank.id);
        }
    });

    return () => { unsubReqs(); unsubInv(); };
}

// ── Realtime Quick Stats Update ──
function updateQuickStats(bankId) {
    const inventory = DataStore.getInventory(bankId);
    const requests = DataStore.getRequests({ blood_bank_id: bankId });

    const totalUnits = inventory.reduce((s, i) => s + i.units, 0);
    const criticalCount = inventory.filter(i => i.units < 5).length;
    const fulfilledCount = requests.filter(r => r.status === 'completed').length;
    const pendingCount = requests.filter(r => r.status === 'pending' || r.status === 'in_queue').length;

    const els = {
        'stat-total-units': totalUnits,
        'stat-critical': criticalCount,
        'stat-fulfilled': fulfilledCount,
        'stat-pending': pendingCount,
    };

    for (const [id, val] of Object.entries(els)) {
        const el = document.getElementById(id);
        if (el) {
            el.textContent = val;
            // Flash effect on change
            el.style.transition = 'color 300ms, transform 300ms';
            el.style.color = 'var(--teal-primary)';
            el.style.transform = 'scale(1.15)';
            setTimeout(() => {
                el.style.color = '';
                el.style.transform = '';
            }, 500);
        }
    }
}

// ── Realtime Notifications Update ──
function updateNotifications(bankId) {
    const requests = DataStore.getRequests({ blood_bank_id: bankId });
    const pendingReqs = requests.filter(r => r.status === 'pending' || r.status === 'in_queue');
    const inventory = DataStore.getInventory(bankId);

    const listEl = document.getElementById('notif-list');
    const countEl = document.getElementById('notif-count');
    if (listEl) listEl.innerHTML = renderNotifications(pendingReqs, inventory);
    if (countEl) countEl.textContent = `${pendingReqs.length} new`;
}

function renderNotifications(pendingReqs, inventory) {
    const notifs = [];

    // Show up to 5 pending hospital requests
    pendingReqs.slice(0, 5).forEach(r => {
        notifs.push(`
            <div class="notif-item unread">
                <div class="notif-icon alert">${icons.alert}</div>
                <div class="notif-content">
                    <div class="notif-title">Blood Request</div>
                    <div class="notif-desc">${r.hospital_name} needs ${r.units_required} units of ${r.blood_group}</div>
                </div>
                <span class="notif-meta">${timeAgo(r.created_at)}</span>
            </div>
        `);
    });

    // Critical stock notifications (up to 3)
    inventory.filter(i => i.units < 5).slice(0, 3).forEach(i => {
        notifs.push(`
            <div class="notif-item">
                <div class="notif-icon warning">${icons.alert}</div>
                <div class="notif-content">
                    <div class="notif-title">Low Stock: ${i.blood_group}</div>
                    <div class="notif-desc">Only ${i.units} units — restock urgently</div>
                </div>
                <span class="notif-meta">Now</span>
            </div>
        `);
    });

    if (notifs.length === 0) {
        notifs.push('<div style="text-align:center;padding:16px;color:var(--grey-600);font-size:var(--text-sm);">No new notifications</div>');
    }

    return notifs.join('');
}

function timeAgo(dateStr) {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    return `${Math.floor(hrs / 24)}d ago`;
}

function initBBDashboardAnimations() {
    // Count up all stat values
    document.querySelectorAll('.stat-card-value[data-count]').forEach(el => {
        const target = parseInt(el.dataset.count) || 0;
        countUp(el, target, 1000);
    });
    // Count up inventory cards
    document.querySelectorAll('.inv-card-units[data-count]').forEach(el => {
        const target = parseInt(el.dataset.count) || 0;
        countUp(el, target, 800);
    });
}

function setupInventoryEditing(bankId) {
    document.querySelectorAll('.inv-card').forEach(card => {
        card.addEventListener('click', () => {
            if (card.classList.contains('editing')) return;

            const bg = card.dataset.bg;
            const currentUnits = parseInt(card.dataset.units) || 0;

            card.classList.add('editing');
            const unitsEl = card.querySelector('.inv-card-units');
            const statusEl = card.querySelector('.inv-card-status');
            const oldUnitsHTML = unitsEl.textContent;
            const oldStatusHTML = statusEl.textContent;

            unitsEl.innerHTML = `<input class="inv-card-edit-input" type="number" value="${currentUnits}" min="0" autofocus>`;
            statusEl.innerHTML = `
                <div class="inv-card-edit-actions">
                    <span class="inv-edit-save" title="Save">${icons.check}</span>
                    <span class="inv-edit-cancel" title="Cancel">${icons.x}</span>
                </div>
            `;

            const input = card.querySelector('.inv-card-edit-input');
            input.focus();
            input.select();

            // Save
            card.querySelector('.inv-edit-save').addEventListener('click', (e) => {
                e.stopPropagation();
                const newVal = parseInt(input.value) || 0;
                DataStore.updateInventory(bankId, bg, newVal);

                card.classList.remove('editing');
                card.dataset.units = newVal;

                const status = newVal >= 15 ? 'sufficient' : newVal >= 5 ? 'low-stock' : 'critical';
                const statusLabel = newVal >= 15 ? 'Sufficient' : newVal >= 5 ? 'Low Stock' : 'Critical';
                card.className = `inv-card ${status}`;

                unitsEl.textContent = newVal;
                statusEl.textContent = statusLabel;

                showToast(`${bg} updated to ${newVal} units`, 'success');

                card.style.background = 'rgba(39,174,96,0.08)';
                setTimeout(() => { card.style.background = ''; }, 500);
            });

            // Cancel
            card.querySelector('.inv-edit-cancel').addEventListener('click', (e) => {
                e.stopPropagation();
                card.classList.remove('editing');
                unitsEl.textContent = oldUnitsHTML;
                statusEl.textContent = oldStatusHTML;
            });

            // Enter to save, Escape to cancel
            input.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') card.querySelector('.inv-edit-save').click();
                if (e.key === 'Escape') card.querySelector('.inv-edit-cancel').click();
            });
        });
    });
}
