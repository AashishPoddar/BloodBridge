/* ============================================================
   BloodBridge — Blood Bank Requests (Page 9)
   ============================================================ */
import { renderSidebar, icons } from '../components.js';
import { staggerIn } from '../animations.js';
import DataStore from '../data-store.js';

export function renderBloodBankRequests(app, params) {
    const bank = DataStore.getBloodBank(params.id);
    if (!bank) { app.innerHTML = '<div style="padding:48px;text-align:center;"><h2>Blood Bank not found</h2></div>'; return; }

    renderSidebar('bloodbank-dashboard', 'bb-requests', { id: params.id });

    let currentFilter = 'all';
    let searchQuery = '';

    function render() {
        let requests = DataStore.getRequests({ blood_bank_id: bank.id });
        const counts = {
            all: requests.length,
            pending: requests.filter(r => r.status === 'pending' || r.status === 'in_queue').length,
            approved: requests.filter(r => r.status === 'approved').length,
            completed: requests.filter(r => r.status === 'completed').length,
            cancelled: requests.filter(r => r.status === 'cancelled').length,
        };

        if (currentFilter !== 'all') {
            if (currentFilter === 'pending') {
                requests = requests.filter(r => r.status === 'pending' || r.status === 'in_queue');
            } else {
                requests = requests.filter(r => r.status === currentFilter);
            }
        }

        if (searchQuery) {
            const q = searchQuery.toLowerCase();
            requests = requests.filter(r =>
                r.hospital_name.toLowerCase().includes(q) ||
                r.blood_group.toLowerCase().includes(q) ||
                r.request_code.toLowerCase().includes(q)
            );
        }

        app.innerHTML = `
        <div class="tab-page">
            <div class="tab-page-header">
                <h1 class="tab-page-title">${icons.request} Blood Requests</h1>
                <div style="display:flex;align-items:center;gap:var(--space-3);">
                    <div style="position:relative;">
                        <input type="text" id="search-input" placeholder="Search requests..." 
                               value="${searchQuery}"
                               style="padding-left:36px;width:220px;height:38px;">
                        <span style="position:absolute;left:10px;top:50%;transform:translateY(-50%);width:16px;height:16px;color:var(--grey-400);">
                            ${icons.eye}
                        </span>
                    </div>
                    <span style="font-size:var(--text-sm);color:var(--grey-600);">${requests.length} result${requests.length !== 1 ? 's' : ''}</span>
                </div>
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
                <button class="filter-pill ${currentFilter === 'completed' ? 'active' : ''}" data-filter="completed">
                    Fulfilled <span class="count">${counts.completed}</span>
                </button>
                <button class="filter-pill ${currentFilter === 'cancelled' ? 'active' : ''}" data-filter="cancelled">
                    Rejected <span class="count">${counts.cancelled}</span>
                </button>
            </div>

            ${requests.length > 0 ? `
            <div class="req-table">
                <div class="req-table-header">
                    <span>Blood</span>
                    <span>Hospital</span>
                    <span>Request Code</span>
                    <span>Units</span>
                    <span>Urgency</span>
                    <span>Status</span>
                    <span>Date</span>
                </div>
                <div id="req-rows">
                    ${requests.map((r, i) => renderReqRow(r, i)).join('')}
                </div>
            </div>
            ` : `
                <div class="empty-state anim-scale-in">
                    <div class="empty-state-icon">${icons.request}</div>
                    <h3>No Requests Found</h3>
                    <p>${searchQuery ? 'Try adjusting your search terms.' : `No ${currentFilter === 'all' ? '' : currentFilter} requests available.`}</p>
                </div>
            `}
        </div>
        `;

        // Stagger table rows
        const rows = document.querySelectorAll('.req-table-row');
        staggerIn(rows, 40, 'anim-page-enter');

        // Filter click
        document.getElementById('filter-bar').addEventListener('click', (e) => {
            const pill = e.target.closest('.filter-pill');
            if (!pill) return;
            currentFilter = pill.dataset.filter;
            render();
        });

        // Search
        const searchInput = document.getElementById('search-input');
        if (searchInput) {
            let debounce;
            searchInput.addEventListener('input', () => {
                clearTimeout(debounce);
                debounce = setTimeout(() => {
                    searchQuery = searchInput.value;
                    render();
                }, 300);
            });
            // Re-focus after render
            setTimeout(() => {
                searchInput.focus();
                searchInput.setSelectionRange(searchInput.value.length, searchInput.value.length);
            }, 50);
        }
    }

    render();
}

function renderReqRow(r, index) {
    const urgencyColors = {
        critical: 'var(--red-primary)', high: 'var(--red-badge)',
        medium: 'var(--amber)', low: 'var(--green)',
    };
    const statusMap = {
        pending: { badge: 'badge-pending', label: 'Pending' },
        in_queue: { badge: 'badge-pending', label: 'In Queue' },
        approved: { badge: 'badge-approved', label: 'Approved' },
        completed: { badge: 'badge-fulfilled', label: 'Fulfilled' },
        cancelled: { badge: 'badge-cancelled', label: 'Rejected → Donors' },
    };
    const s = statusMap[r.status] || statusMap.pending;
    const date = new Date(r.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });

    return `
    <div class="req-table-row" style="opacity:0;">
        <span class="req-bg">${r.blood_group}</span>
        <span class="req-hospital">${r.hospital_name}</span>
        <span class="req-date" style="font-family:monospace;">${r.request_code}</span>
        <span class="req-units">${r.units_required}</span>
        <span style="display:flex;align-items:center;gap:4px;">
            <span style="width:8px;height:8px;border-radius:50%;background:${urgencyColors[r.urgency] || urgencyColors.medium};"></span>
            <span style="font-size:var(--text-xs);text-transform:capitalize;">${r.urgency}</span>
        </span>
        <span class="badge ${s.badge}" style="font-size:10px;">${s.label}</span>
        <span class="req-date">${date}</span>
    </div>
    `;
}
