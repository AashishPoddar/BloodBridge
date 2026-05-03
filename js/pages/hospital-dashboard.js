/* ============================================================
   BloodBridge — Hospital Dashboard (Page 4)
   - No bell/notification badge in topbar
   - Improved Recent Requests UI with real-time updates
   ============================================================ */
import { renderSidebar, icons, showToast } from '../components.js';
import { countUp } from '../animations.js';
import DataStore from '../data-store.js';

export function renderHospitalDashboard(app, params) {
    const hospital = DataStore.getHospital(params.id);
    if (!hospital) {
        app.innerHTML = `<div style="padding:48px;text-align:center;"><h2>Hospital not found</h2><p><a href="#/hospital/registered">← Back to hospitals</a></p></div>`;
        return;
    }

    renderSidebar('hospital-dashboard', 'dashboard', { id: params.id });

    const stats = DataStore.getHospitalStats(hospital.id);
    const recentReqs = DataStore.getRequests({ hospital_id: hospital.id }).sort((a, b) => new Date(b.created_at) - new Date(a.created_at)).slice(0, 5);
    let demandRows = [{ blood_group: '', units: '' }];

    app.innerHTML = `
    <!-- Top Bar (no bell) -->
    <div class="dash-topbar">
        <h1 class="dash-topbar-title">Dashboard</h1>
        <div class="dash-topbar-right">
            <div class="dash-user-chip">
                <div class="dash-user-avatar">${icons.hospital}</div>
                <div>
                    <div class="dash-user-name">${hospital.name}</div>
                    <div class="dash-user-type">${hospital.specialization}</div>
                </div>
            </div>
        </div>
    </div>

    <!-- Dashboard Content -->
    <div class="hosp-dashboard">
        <div class="hosp-dash-main">
            <!-- Profile Banner -->
            <div class="profile-banner anim-slide-up">
                <div class="profile-banner-icon">${icons.hospital}</div>
                <div class="profile-banner-info">
                    <div class="profile-banner-name">
                        ${hospital.name}
                        <span class="badge badge-verified" style="font-size:11px;"><span class="badge-dot"></span> VERIFIED</span>
                    </div>
                    <div class="profile-banner-id">${hospital.registration_id}</div>
                    <div class="profile-banner-details">
                        <span class="detail-item">${icons.location} ${hospital.address}</span>
                        <span class="detail-item">${icons.phone} ${hospital.contact}</span>
                        <span class="detail-item">${icons.email} ${hospital.email}</span>
                        <span class="detail-item"><span class="badge badge-specialty" style="font-size:10px;">${hospital.specialization}</span></span>
                    </div>
                </div>
            </div>

            <!-- Blood Demand Request -->
            <div class="demand-card anim-slide-up" style="animation-delay:150ms;">
                <div class="demand-card-title">🩸 Blood Demand Request</div>
                <div class="demand-card-subtitle">Add blood group requirements and send request to the nearest blood bank</div>

                <div id="demand-rows">
                    <div class="demand-row" data-row="0">
                        <select class="demand-bg">
                            <option value="" disabled selected>Blood Group...</option>
                            <option>A+</option><option>A-</option>
                            <option>B+</option><option>B-</option>
                            <option>AB+</option><option>AB-</option>
                            <option>O+</option><option>O-</option>
                        </select>
                        <input type="number" class="demand-units" placeholder="Units required" min="1">
                        <button class="btn-delete-row" title="Remove row">${icons.trash}</button>
                    </div>
                </div>

                <div class="demand-actions">
                    <button class="btn-add-row" id="btn-add-row">
                        ${icons.plus} <span>Add Another</span>
                    </button>
                    <button class="btn-request-blood" id="btn-request-blood">
                        <span class="spinner"></span>
                        <span class="btn-label">${icons.send} Request Blood</span>
                    </button>
                </div>
            </div>
        </div>

        <!-- Right Sidebar -->
        <div class="hosp-dash-sidebar">
            <!-- Quick Stats -->
            <div class="quick-stats anim-slide-right" style="animation-delay:100ms;">
                <h4 class="quick-stats-title">Quick Stats</h4>
                <div class="quick-stats-grid">
                    <div class="stat-card">
                        <div class="stat-card-icon red">${icons.request}</div>
                        <div>
                            <div class="stat-card-value" id="stat-total" data-count="${stats.totalRequests}">0</div>
                            <div class="stat-card-label">Requests</div>
                        </div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-card-icon red">${icons.bloodDrop}</div>
                        <div>
                            <div class="stat-card-value" id="stat-units" data-count="${stats.unitsRequested}">0</div>
                            <div class="stat-card-label">Units</div>
                        </div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-card-icon green">${icons.check}</div>
                        <div>
                            <div class="stat-card-value" id="stat-fulfilled" data-count="${stats.fulfilled}">0</div>
                            <div class="stat-card-label">Fulfilled</div>
                        </div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-card-icon amber">${icons.history}</div>
                        <div>
                            <div class="stat-card-value" id="stat-pending" data-count="${stats.pending}">0</div>
                            <div class="stat-card-label">Pending</div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Recent Requests (improved UI, real-time) -->
            <div class="recent-requests anim-slide-right" style="animation-delay:200ms;">
                <div class="recent-requests-header">
                    <h4>Recent Requests</h4>
                    <a href="#/hospital/${params.id}/history">View All</a>
                </div>
                <div id="recent-req-list">
                    ${recentReqs.length ? recentReqs.map(r => renderRecentReq(r)).join('') : '<p style="color:var(--grey-600);font-size:var(--text-sm);text-align:center;padding:16px 0;">No requests yet</p>'}
                </div>
            </div>
        </div>
    </div>
    `;

    // ── Init Animations ──
    initDashboardAnimations();

    // ── Add Row ──
    let rowCount = 1;
    document.getElementById('btn-add-row').addEventListener('click', () => {
        const container = document.getElementById('demand-rows');
        const row = document.createElement('div');
        row.className = 'demand-row';
        row.dataset.row = rowCount++;
        row.style.maxHeight = '0';
        row.style.overflow = 'hidden';
        row.innerHTML = `
            <select class="demand-bg">
                <option value="" disabled selected>Blood Group...</option>
                <option>A+</option><option>A-</option>
                <option>B+</option><option>B-</option>
                <option>AB+</option><option>AB-</option>
                <option>O+</option><option>O-</option>
            </select>
            <input type="number" class="demand-units" placeholder="Units required" min="1">
            <button class="btn-delete-row" title="Remove row">${icons.trash}</button>
        `;
        container.appendChild(row);

        requestAnimationFrame(() => {
            row.style.transition = 'max-height 250ms var(--ease-spring), background 200ms';
            row.style.maxHeight = '56px';
            row.style.overflow = '';
            row.style.background = 'rgba(39,174,96,0.06)';
            setTimeout(() => { row.style.background = ''; }, 400);
        });

        row.querySelector('.btn-delete-row').addEventListener('click', () => {
            row.style.maxHeight = '0';
            row.style.overflow = 'hidden';
            row.style.marginBottom = '0';
            row.style.padding = '0';
            setTimeout(() => row.remove(), 200);
        });
    });

    // Delete handler for first row
    document.querySelector('.demand-row .btn-delete-row').addEventListener('click', function() {
        const row = this.closest('.demand-row');
        if (document.querySelectorAll('.demand-row').length > 1) {
            row.style.maxHeight = '0';
            row.style.overflow = 'hidden';
            setTimeout(() => row.remove(), 200);
        }
    });

    // ── Request Blood ──
    document.getElementById('btn-request-blood').addEventListener('click', async () => {
        const rows = document.querySelectorAll('.demand-row');
        const requests = [];

        rows.forEach(row => {
            const bg = row.querySelector('.demand-bg').value;
            const units = parseInt(row.querySelector('.demand-units').value);
            if (bg && units > 0) {
                requests.push({ blood_group: bg, units_required: units });
            }
        });

        if (requests.length === 0) {
            showToast('Please add at least one blood group and units', 'warning');
            return;
        }

        const btn = document.getElementById('btn-request-blood');
        btn.classList.add('loading');

        await new Promise(r => setTimeout(r, 1200));

        // Dynamically find nearest blood bank
        const hLat = hospital.lat || 12.95;
        const hLng = hospital.lng || 77.60;
        const nearestBBId = DataStore.findNearestBloodBank(hLat, hLng);
        const nearestBB = DataStore.getBloodBank(nearestBBId) || DataStore.getBloodBank(hospital.nearest_blood_bank_id) || DataStore.getBloodBanks()[0];

        if (nearestBB && nearestBB.id !== hospital.nearest_blood_bank_id) {
            hospital.nearest_blood_bank_id = nearestBB.id;
        }

        for (const req of requests) {
            await DataStore.addRequest({
                hospital_id: hospital.id,
                hospital_name: hospital.name,
                blood_bank_id: nearestBB.id,
                blood_bank_name: nearestBB.name,
                blood_group: req.blood_group,
                units_required: req.units_required,
                urgency: 'medium',
            });
        }

        btn.classList.remove('loading');
        showToast(`Blood request sent to ${nearestBB.name}!`, 'success');

        // Refresh the recent requests and stats immediately
        updateRecentRequests(hospital.id, params.id);
        updateQuickStats(hospital.id);
    });

    // ── Realtime listener for request status updates ──
    const unsub = DataStore.on('requests', (payload) => {
        if (payload.record && payload.record.hospital_id === hospital.id) {
            updateRecentRequests(hospital.id, params.id);
            updateQuickStats(hospital.id);
        }
    });

    return () => { unsub(); };
}

// ── Real-time Recent Requests Update ──
function updateRecentRequests(hospitalId, paramId) {
    const recentReqs = DataStore.getRequests({ hospital_id: hospitalId })
        .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
        .slice(0, 5);
    const listEl = document.getElementById('recent-req-list');
    if (listEl) {
        listEl.innerHTML = recentReqs.length
            ? recentReqs.map(r => renderRecentReq(r)).join('')
            : '<p style="color:var(--grey-600);font-size:var(--text-sm);text-align:center;padding:16px 0;">No requests yet</p>';
    }
}

// ── Real-time Quick Stats Update ──
function updateQuickStats(hospitalId) {
    const stats = DataStore.getHospitalStats(hospitalId);
    const els = {
        'stat-total': stats.totalRequests,
        'stat-units': stats.unitsRequested,
        'stat-fulfilled': stats.fulfilled,
        'stat-pending': stats.pending,
    };
    for (const [id, val] of Object.entries(els)) {
        const el = document.getElementById(id);
        if (el) {
            el.textContent = val;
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

function renderRecentReq(r) {
    const statusMap = {
        pending: { badge: 'badge-pending', label: 'Pending', dot: 'var(--amber)' },
        approved: { badge: 'badge-approved', label: 'Approved', dot: 'var(--green)' },
        completed: { badge: 'badge-fulfilled', label: 'Fulfilled', dot: 'var(--teal-primary)' },
        cancelled: { badge: 'badge-cancelled', label: 'Rejected', dot: 'var(--red-badge)' },
        in_queue: { badge: 'badge-pending', label: 'In Queue', dot: 'var(--amber)' },
    };
    const s = statusMap[r.status] || statusMap.pending;
    const date = new Date(r.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
    const time = new Date(r.created_at).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });

    return `
    <div class="recent-req-item" data-status="${r.status}" style="display:flex;align-items:center;gap:var(--space-3);padding:var(--space-3) 0;border-bottom:1px solid var(--grey-300);">
        <!-- Blood Group -->
        <div style="width:38px;height:38px;border-radius:var(--radius-md);display:flex;align-items:center;justify-content:center;font-weight:var(--font-bold);font-size:var(--text-sm);background:rgba(192,57,43,0.08);color:var(--red-primary);flex-shrink:0;">
            ${r.blood_group}
        </div>
        <!-- Details -->
        <div style="flex:1;min-width:0;">
            <div style="font-weight:var(--font-medium);font-size:var(--text-sm);color:var(--grey-900);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
                ${r.units_required} Unit${r.units_required > 1 ? 's' : ''} → ${r.blood_bank_name || 'Blood Bank'}
            </div>
            <div style="font-size:var(--text-xs);color:var(--grey-600);">${date} · ${time}</div>
        </div>
        <!-- Status -->
        <div style="flex-shrink:0;">
            <span class="badge ${s.badge}" style="font-size:10px;">${s.label}</span>
        </div>
    </div>`;
}

function initDashboardAnimations() {
    document.querySelectorAll('.stat-card-value[data-count]').forEach(el => {
        const target = parseInt(el.dataset.count) || 0;
        countUp(el, target, 1000);
    });
}
