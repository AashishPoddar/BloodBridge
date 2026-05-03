/* ============================================================
   BloodBridge — Blood Bank Approvals (Page 8)
   - Checks inventory before approving (prevents accepting without stock)
   - On rejection, creates donor alerts so donors see the request
   ============================================================ */
import { renderSidebar, icons, showToast } from '../components.js';
import { staggerIn } from '../animations.js';
import DataStore from '../data-store.js';

export function renderBloodBankApprovals(app, params) {
    const bank = DataStore.getBloodBank(params.id);
    if (!bank) { app.innerHTML = '<div style="padding:48px;text-align:center;"><h2>Blood Bank not found</h2></div>'; return; }

    renderSidebar('bloodbank-dashboard', 'approvals', { id: params.id });

    let currentFilter = 'all';

    function render() {
        let requests = DataStore.getRequests({ blood_bank_id: bank.id });
        const counts = {
            all: requests.length,
            pending: requests.filter(r => r.status === 'pending').length,
            approved: requests.filter(r => r.status === 'approved').length,
            completed: requests.filter(r => r.status === 'completed').length,
        };

        if (currentFilter !== 'all') {
            requests = requests.filter(r => r.status === currentFilter);
        }

        // Get current inventory for stock checks
        const inventory = DataStore.getInventory(bank.id);

        app.innerHTML = `
        <div class="tab-page">
            <div class="tab-page-header">
                <h1 class="tab-page-title">${icons.approve} Approvals</h1>
                <span style="font-size:var(--text-sm);color:var(--grey-600);">${bank.name}</span>
            </div>

            <div class="filter-bar" id="filter-bar">
                <button class="filter-pill ${currentFilter === 'all' ? 'active' : ''}" data-filter="all">
                    All <span class="count">${counts.all}</span>
                </button>
                <button class="filter-pill ${currentFilter === 'pending' ? 'active' : ''}" data-filter="pending">
                    Pending <span class="count">${counts.pending}</span>
                </button>
                <button class="filter-pill ${currentFilter === 'approved' ? 'active' : ''}" data-filter="approved">
                    Approved <span class="count">${counts.approved}</span>
                </button>
            </div>

            <div id="approval-list">
                ${requests.length > 0 ? requests.map((r, i) => renderApprovalCard(r, i, inventory)).join('') : `
                    <div class="empty-state anim-scale-in">
                        <div class="empty-state-icon">${icons.check}</div>
                        <h3>All Caught Up!</h3>
                        <p>No ${currentFilter === 'all' ? '' : currentFilter} requests to review.</p>
                    </div>
                `}
            </div>
        </div>
        `;

        // Stagger cards
        const cards = document.querySelectorAll('.approval-card');
        staggerIn(cards, 80, 'anim-slide-up');

        // Filter click
        document.getElementById('filter-bar').addEventListener('click', (e) => {
            const pill = e.target.closest('.filter-pill');
            if (!pill) return;
            currentFilter = pill.dataset.filter;
            render();
        });

        // Approve/Reject buttons
        document.querySelectorAll('.btn-approve').forEach(btn => {
            btn.addEventListener('click', () => handleAction(btn, 'approved', params.id, render));
        });
        document.querySelectorAll('.btn-reject').forEach(btn => {
            btn.addEventListener('click', () => handleAction(btn, 'cancelled', params.id, render));
        });
    }

    render();

    // ── Realtime listener — auto-refresh when requests change ──
    const unsub = DataStore.on('requests', (payload) => {
        if (payload.record && payload.record.blood_bank_id === bank.id) {
            render();
        }
    });

    return () => { unsub(); };
}

async function handleAction(btn, newStatus, bankId, renderCallback) {
    const card = btn.closest('.approval-card');
    const reqId = card.dataset.reqId;
    const req = DataStore.getRequest(reqId);
    if (!req) return;

    // Animate the button
    btn.style.pointerEvents = 'none';

    if (newStatus === 'approved') {
        // ─── CHECK INVENTORY BEFORE APPROVING ───
        const inventory = DataStore.getInventory(bankId);
        const invItem = inventory.find(i => i.blood_group === req.blood_group);
        const availableUnits = invItem ? invItem.units : 0;

        if (availableUnits < req.units_required) {
            // Insufficient stock — block the approval
            btn.style.pointerEvents = '';
            const actions = card.querySelector('.approval-actions');
            actions.innerHTML = `
                <div style="display:flex;flex-direction:column;gap:var(--space-2);width:100%;">
                    <div style="display:flex;align-items:center;gap:var(--space-2);color:var(--red-badge);font-weight:600;font-size:var(--text-sm);">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:18px;height:18px;flex-shrink:0;">
                            <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
                        </svg>
                        Insufficient Stock! Only ${availableUnits} unit${availableUnits !== 1 ? 's' : ''} of ${req.blood_group} available, but ${req.units_required} unit${req.units_required !== 1 ? 's' : ''} requested.
                    </div>
                    <div style="display:flex;gap:var(--space-2);">
                        <button class="btn-reject" style="flex:1;">
                            ${icons.x} Reject & Forward to Donors
                        </button>
                        <button class="btn-dismiss-warning" style="flex:0 0 auto;background:var(--grey-200);color:var(--grey-700);border:none;padding:6px 14px;border-radius:8px;cursor:pointer;font-size:var(--text-xs);">
                            Dismiss
                        </button>
                    </div>
                </div>
            `;

            // Flash card red
            card.style.background = 'rgba(192,57,43,0.06)';
            card.style.borderLeft = '3px solid var(--red-badge)';
            setTimeout(() => {
                card.style.background = '';
                card.style.borderLeft = '';
            }, 3000);

            showToast(`Cannot approve: Only ${availableUnits} units of ${req.blood_group} in stock (${req.units_required} needed)`, 'error');

            // Re-bind reject button
            const rejectBtn = actions.querySelector('.btn-reject');
            if (rejectBtn) {
                rejectBtn.addEventListener('click', () => handleAction(rejectBtn, 'cancelled', bankId, renderCallback));
            }
            // Dismiss button — restore original actions
            const dismissBtn = actions.querySelector('.btn-dismiss-warning');
            if (dismissBtn) {
                dismissBtn.addEventListener('click', () => {
                    renderCallback();
                });
            }
            return;
        }

        // ─── SUFFICIENT STOCK — APPROVE & DEDUCT INVENTORY ───
        DataStore.updateRequest(reqId, { status: 'approved' });

        // Deduct units from inventory
        const newUnits = Math.max(0, availableUnits - req.units_required);
        DataStore.updateInventory(bankId, req.blood_group, newUnits);

        card.classList.add('approved-anim');

        // Show checkmark animation
        const actions = card.querySelector('.approval-actions');
        actions.innerHTML = `
            <div style="display:flex;align-items:center;gap:var(--space-2);color:var(--green);font-weight:600;">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" style="width:20px;height:20px;">
                    <polyline points="20 6 9 17 4 12" stroke-dasharray="30" stroke-dashoffset="30">
                        <animate attributeName="stroke-dashoffset" from="30" to="0" dur="0.4s" fill="freeze"/>
                    </polyline>
                </svg>
                Approved (${req.units_required} units deducted)
            </div>
        `;

        showToast(`Request approved! ${req.units_required} units of ${req.blood_group} deducted from inventory.`, 'success');
    } else {
        // ─── REJECTED — FORWARD REQUEST TO MATCHING DONORS ───
        DataStore.updateRequest(reqId, { status: 'cancelled', reject_reason: 'Rejected by blood bank' });

        // Find compatible donors and create alerts for them
        const donors = DataStore.getDonors().filter(d => {
            if (!d.is_available) return false;
            // Match by blood group compatibility
            return d.blood_group === req.blood_group;
        });

        let alertsSent = 0;
        for (const donor of donors) {
            await DataStore.addAlert({
                request_id: req.id,
                blood_bank_id: req.blood_bank_id,
                donor_id: donor.id,
                blood_group: req.blood_group,
                hospital_name: req.hospital_name,
                blood_bank_name: req.blood_bank_name,
                units_required: req.units_required,
                urgency: req.urgency || 'medium',
                request_code: req.request_code,
            });
            alertsSent++;
        }

        // If no exact match donors found, alert all available donors
        if (alertsSent === 0) {
            const allDonors = DataStore.getDonors().filter(d => d.is_available !== false);
            for (const donor of allDonors.slice(0, 5)) { // Limit to 5
                await DataStore.addAlert({
                    request_id: req.id,
                    blood_bank_id: req.blood_bank_id,
                    donor_id: donor.id,
                    blood_group: req.blood_group,
                    hospital_name: req.hospital_name,
                    blood_bank_name: req.blood_bank_name,
                    units_required: req.units_required,
                    urgency: req.urgency || 'high',
                    request_code: req.request_code,
                });
                alertsSent++;
            }
        }

        card.classList.add('rejected-anim');

        const actions = card.querySelector('.approval-actions');
        actions.innerHTML = `
            <div style="display:flex;align-items:center;gap:var(--space-2);color:var(--red-badge);font-weight:600;">
                ${icons.x} Rejected
            </div>
            <div style="font-size:var(--text-xs);color:var(--grey-600);margin-top:4px;">
                📢 ${alertsSent} donor${alertsSent !== 1 ? 's' : ''} notified
            </div>
        `;

        showToast(`Request rejected — ${alertsSent} donor${alertsSent !== 1 ? 's' : ''} notified for ${req.blood_group}`, 'warning');
    }

    // Slide out after delay
    setTimeout(() => {
        card.classList.add('slide-out');
    }, 1500);
}

function renderApprovalCard(r, index, inventory) {
    const urgencyMap = {
        critical: { class: 'urgency-critical', label: 'CRITICAL', badge: 'badge-urgent' },
        high: { class: 'urgency-high', label: 'HIGH', badge: 'badge-urgent' },
        medium: { class: 'urgency-medium', label: 'MEDIUM', badge: 'badge-pending' },
        low: { class: 'urgency-low', label: 'LOW', badge: 'badge-fulfilled' },
    };
    const u = urgencyMap[r.urgency] || urgencyMap.medium;
    const date = new Date(r.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
    const time = new Date(r.created_at).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });

    const isPending = r.status === 'pending';
    const statusMap = {
        pending: { badge: 'badge-pending', label: 'Pending' },
        approved: { badge: 'badge-approved', label: 'Approved' },
        completed: { badge: 'badge-fulfilled', label: 'Fulfilled' },
        cancelled: { badge: 'badge-cancelled', label: 'Rejected' },
    };
    const s = statusMap[r.status] || statusMap.pending;

    // Check stock availability for pending requests
    let stockWarning = '';
    if (isPending && inventory) {
        const invItem = inventory.find(i => i.blood_group === r.blood_group);
        const available = invItem ? invItem.units : 0;
        if (available < r.units_required) {
            stockWarning = `
                <div style="display:flex;align-items:center;gap:4px;margin-top:4px;font-size:var(--text-xs);color:var(--red-badge);font-weight:500;">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:12px;height:12px;">
                        <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
                    </svg>
                    Low stock: ${available} unit${available !== 1 ? 's' : ''} available
                </div>
            `;
        } else {
            stockWarning = `
                <div style="display:flex;align-items:center;gap:4px;margin-top:4px;font-size:var(--text-xs);color:var(--green);font-weight:500;">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:12px;height:12px;">
                        <polyline points="20 6 9 17 4 12"/>
                    </svg>
                    In stock: ${available} unit${available !== 1 ? 's' : ''}
                </div>
            `;
        }
    }

    return `
    <div class="approval-card ${u.class}" data-req-id="${r.id}" style="opacity:0;">
        <div class="approval-top">
            <div class="approval-info">
                <div class="approval-code">${r.request_code}</div>
                <div class="approval-hospital">${r.hospital_name}</div>
                <div class="approval-meta">
                    <span class="meta-item">${icons.bloodDrop} ${r.units_required} Unit${r.units_required > 1 ? 's' : ''}</span>
                    <span class="meta-item">${icons.calendar} ${date}</span>
                    <span class="meta-item">${icons.history} ${time}</span>
                    <span class="badge ${u.badge}" style="font-size:10px;">${u.label}</span>
                </div>
                ${stockWarning}
            </div>
            <div class="approval-badges">
                <div class="approval-blood-group">${r.blood_group}</div>
            </div>
        </div>

        <div class="approval-actions">
            ${isPending ? `
                <button class="btn-approve">${icons.check} Approve</button>
                <button class="btn-reject">${icons.x} Reject</button>
                <span class="approval-status-label" style="color:var(--amber);">Awaiting Review</span>
            ` : `
                <span class="badge ${s.badge}" style="font-size:12px;">${s.label}</span>
                <span class="approval-status-label" style="color:var(--grey-600);margin-left:auto;">Reviewed</span>
            `}
        </div>
    </div>
    `;
}
