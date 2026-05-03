/* ============================================================
   BloodBridge — Hospital Request History
   Shows all past blood demand requests from this hospital
   with status, blood bank info, and timeline.
   ============================================================ */
import { renderSidebar, icons, showToast } from '../components.js';
import { staggerIn } from '../animations.js';
import DataStore from '../data-store.js';

export function renderHospitalHistory(app, params) {
    const hospital = DataStore.getHospital(params.id);
    if (!hospital) { app.innerHTML = '<div style="padding:48px;text-align:center;"><h2>Hospital not found</h2></div>'; return; }

    renderSidebar('hospital-dashboard', 'req-history', { id: params.id });

    let currentFilter = 'all';

    function render() {
        let requests = DataStore.getRequests({ hospital_id: hospital.id });
        // Sort newest first
        requests.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

        const counts = {
            all: requests.length,
            pending: requests.filter(r => r.status === 'pending' || r.status === 'in_queue').length,
            approved: requests.filter(r => r.status === 'approved').length,
            cancelled: requests.filter(r => r.status === 'cancelled').length,
        };

        if (currentFilter !== 'all') {
            if (currentFilter === 'pending') {
                requests = requests.filter(r => r.status === 'pending' || r.status === 'in_queue');
            } else {
                requests = requests.filter(r => r.status === currentFilter);
            }
        }

        app.innerHTML = `
        <div class="tab-page">
            <div class="tab-page-header">
                <h1 class="tab-page-title">${icons.history} Requests History</h1>
                <span style="font-size:var(--text-sm);color:var(--grey-600);">${hospital.name}</span>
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
                <button class="filter-pill ${currentFilter === 'cancelled' ? 'active' : ''}" data-filter="cancelled">
                    Rejected <span class="count">${counts.cancelled}</span>
                </button>
            </div>

            <div id="history-list">
                ${requests.length > 0 ? requests.map((r, i) => renderHistoryCard(r, i)).join('') : `
                    <div class="empty-state anim-scale-in">
                        <div class="empty-state-icon">${icons.history}</div>
                        <h3>No Requests Yet</h3>
                        <p>Your blood demand requests will appear here once you submit them from the dashboard.</p>
                        <a href="#/hospital/${params.id}" style="margin-top:var(--space-4);display:inline-block;">← Back to Dashboard</a>
                    </div>
                `}
            </div>
        </div>
        `;

        // Stagger cards
        const cards = document.querySelectorAll('.history-card');
        staggerIn(cards, 60, 'anim-slide-up');

        // Filter clicks
        document.getElementById('filter-bar').addEventListener('click', (e) => {
            const pill = e.target.closest('.filter-pill');
            if (!pill) return;
            currentFilter = pill.dataset.filter;
            render();
        });
    }

    render();

    // ── Realtime listener — auto-refresh when request status changes ──
    const unsub = DataStore.on('requests', (payload) => {
        if (payload.record && payload.record.hospital_id === hospital.id) {
            render();
        }
    });

    return () => { unsub(); };
}

function renderHistoryCard(r, index) {
    const statusMap = {
        pending: { badge: 'badge-pending', label: 'Pending', color: 'var(--amber)' },
        in_queue: { badge: 'badge-pending', label: 'In Queue', color: 'var(--amber)' },
        approved: { badge: 'badge-approved', label: 'Approved', color: 'var(--green)' },
        completed: { badge: 'badge-fulfilled', label: 'Fulfilled', color: 'var(--teal-primary)' },
        cancelled: { badge: 'badge-cancelled', label: 'Rejected', color: 'var(--red-badge)' },
    };
    const s = statusMap[r.status] || statusMap.pending;
    const date = new Date(r.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
    const time = new Date(r.created_at).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });

    const urgencyMap = {
        critical: { label: 'CRITICAL', badge: 'badge-urgent' },
        high: { label: 'HIGH', badge: 'badge-urgent' },
        medium: { label: 'MEDIUM', badge: 'badge-pending' },
        low: { label: 'LOW', badge: 'badge-fulfilled' },
    };
    const u = urgencyMap[r.urgency] || urgencyMap.medium;

    return `
    <div class="history-card" style="opacity:0;">
        <div class="history-card-left" style="background:${s.color};"></div>
        <div class="history-card-bg">${r.blood_group}</div>
        <div class="history-card-body">
            <div class="history-card-top">
                <span class="history-card-code">${r.request_code}</span>
                <span class="badge ${u.badge}" style="font-size:9px;">${u.label}</span>
            </div>
            <div class="history-card-meta">
                <span>${r.units_required} Unit${r.units_required > 1 ? 's' : ''}</span>
                <span style="color:var(--grey-500);">•</span>
                <span>${r.blood_bank_name || 'Blood Bank'}</span>
                <span style="color:var(--grey-500);">•</span>
                <span>${date}, ${time}</span>
            </div>
        </div>
        <div class="history-card-status">
            <span class="badge ${s.badge}" style="font-size:11px;">${s.label}</span>
        </div>
    </div>`;
}

