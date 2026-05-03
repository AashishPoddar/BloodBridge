/* ============================================================
   BloodBridge — Donor Dashboard (Page 12)
   ============================================================ */
import { renderSidebar, icons, showToast } from '../components.js';
import { staggerIn } from '../animations.js';
import DataStore from '../data-store.js';
import { openDonorScreening } from './donor-screening.js';
import { computeDonorEligibility } from '../eligibility.js';
import DonorMap from '../map-donor.js';
import RouteMap from '../map-route.js';

const AVATAR_COLORS = ['#C0392B','#2980B9','#27AE60','#8E44AD','#D35400','#1A7A8A','#16A085','#2C3E50','#E74C3C','#F39C12'];
let activeMap = null;

export function renderDonorDashboard(app, params = {}) {
    const donor = DataStore.getCurrentDonor();
    if (!donor) { window.location.hash = '#/donor'; return; }

    const alerts = DataStore.getAlerts({ donor_id: donor.id });
    const pendingAlerts = alerts.filter(a => a.status === 'pending');

    const activeTab = params.isAlertsRoute ? 'alerts' : 'dashboard';
    renderSidebar('donor', activeTab, { alertCount: pendingAlerts.length });

    // ── Eligibility (single source of truth) ──
    const eligibility = computeDonorEligibility(donor);

    // Progress ring values (for 90-day cooldown visualisation)
    const daysSinceDonation = donor.last_donation_date
        ? Math.floor((Date.now() - new Date(donor.last_donation_date).getTime()) / 86400000)
        : 999;
    const ringProgress = eligibility.category === 'cooldown'
        ? Math.min(daysSinceDonation / 90, 1)
        : (eligibility.isEligible ? 1 : 0);
    const circumference = 2 * Math.PI * 28;
    const strokeDash = ringProgress * circumference;

    // Badge rendering
    const renderEligibilityBadge = () => {
        if (eligibility.isEligible) {
            return `
                <div class="eligibility-badge eligible">
                    <svg viewBox="0 0 64 64" class="eligibility-ring" width="42" height="42">
                        <circle cx="32" cy="32" r="28" stroke="rgba(255,255,255,0.15)" stroke-width="4" fill="none"/>
                        <circle cx="32" cy="32" r="28" stroke="#27AE60" stroke-width="4" fill="none"
                            stroke-dasharray="${circumference}" stroke-dashoffset="0"
                            stroke-linecap="round" transform="rotate(-90 32 32)"/>
                    </svg>
                    <div class="eligibility-badge-text">
                        <span class="eligibility-badge-icon">✓</span> Eligible to Donate
                    </div>
                </div>`;
        }
        if (eligibility.category === 'cooldown') {
            return `
                <div class="eligibility-badge cooldown">
                    <svg viewBox="0 0 64 64" class="eligibility-ring" width="42" height="42">
                        <circle cx="32" cy="32" r="28" stroke="rgba(255,255,255,0.15)" stroke-width="4" fill="none"/>
                        <circle cx="32" cy="32" r="28" stroke="#F39C12" stroke-width="4" fill="none"
                            stroke-dasharray="${circumference}" stroke-dashoffset="${circumference - strokeDash}"
                            stroke-linecap="round" transform="rotate(-90 32 32)"/>
                    </svg>
                    <div class="eligibility-badge-text">
                        <span class="eligibility-badge-icon">⏳</span> Eligible in ${eligibility.daysRemaining} days
                    </div>
                </div>`;
        }
        return `
            <div class="eligibility-badge ineligible">
                <svg viewBox="0 0 64 64" class="eligibility-ring" width="42" height="42">
                    <circle cx="32" cy="32" r="28" stroke="rgba(255,255,255,0.15)" stroke-width="4" fill="none"/>
                    <circle cx="32" cy="32" r="28" stroke="#E74C3C" stroke-width="4" fill="none"
                        stroke-dasharray="${circumference}" stroke-dashoffset="${circumference}"
                        stroke-linecap="round" transform="rotate(-90 32 32)"/>
                </svg>
                <div class="eligibility-badge-text">
                    <span class="eligibility-badge-icon">🛡️</span> Not Eligible
                </div>
            </div>`;
    };

    // Donor initials and color
    const initials = donor.full_name.split(' ').map(w => w[0]).join('');
    const donorIdx = DataStore.getDonors().findIndex(d => d.id === donor.id);
    const avatarColor = AVATAR_COLORS[donorIdx % AVATAR_COLORS.length];

    // Nearest blood banks
    const banks = DataStore.getBloodBanks().map(bb => ({
        ...bb,
        distance: DataStore.haversine(donor.lat, donor.lng, bb.lat, bb.lng).toFixed(1)
    })).sort((a, b) => a.distance - b.distance).slice(0, 4);

    app.innerHTML = `
    <!-- Top Bar -->
    <div class="dash-topbar">
        <h1 class="dash-topbar-title">Donor Dashboard</h1>
        <div class="dash-topbar-right">
            <div class="dash-user-chip">
                <div class="dash-user-avatar" style="background:${avatarColor};color:white;font-weight:bold;font-size:12px;">
                    ${initials}
                </div>
                <div>
                    <div class="dash-user-name">${donor.full_name}</div>
                    <div class="dash-user-type">${donor.blood_group} · Donor</div>
                </div>
            </div>
        </div>
    </div>

    <!-- Dashboard Grid -->
    <div class="donor-dashboard">
        <div class="donor-dash-main">
            <!-- Welcome Banner -->
            <div class="donor-welcome anim-slide-up">
                <div class="donor-avatar-lg" style="background:${avatarColor};">${initials}</div>
                <div class="donor-welcome-info">
                    <div class="donor-welcome-name">Hello, ${donor.full_name}! 👋</div>
                    <div class="donor-welcome-sub">Your generosity can bring hope to someone in need.</div>
                    <div class="donor-welcome-meta">
                        <span class="donor-meta-item" style="background:transparent;padding:0;">
                            <span class="badge badge-fulfilled" style="font-family:var(--font-display);font-size:14px;background:rgba(192,57,43,0.15);color:#ffccd5;">${icons.bloodDrop} ${donor.blood_group}</span>
                        </span>
                        <span class="donor-meta-item">${icons.location} ${donor.city || 'Bengaluru'}</span>
                        <span class="donor-meta-item">${icons.heart} ${donor.total_donations || 0} donations</span>
                        <span class="donor-meta-item">${icons.calendar} Last: ${donor.last_donation_date ? new Date(donor.last_donation_date).toLocaleDateString() : 'N/A'}</span>
                    </div>
                </div>
                ${renderEligibilityBadge()}
            </div>

            <!-- Recent Alerts Panel -->
            <div class="alerts-section anim-slide-up" style="animation-delay:100ms;" id="recent-alerts-panel">
                <div class="alerts-header" style="margin-bottom:var(--space-5);">
                    <div style="display:flex;align-items:center;gap:var(--space-3);">
                        <h3 style="font-family:var(--font-display);font-size:var(--text-xl);">Recent Alerts</h3>
                        ${pendingAlerts.length > 0 ? `<span class="badge badge-urgent">${pendingAlerts.length} new</span>` : ''}
                    </div>
                    <a href="#/donor/alerts" style="font-size:var(--text-sm);font-weight:600;color:var(--teal-primary);">View All →</a>
                </div>
                <div id="alerts-list">
                    ${pendingAlerts.length > 0 ? pendingAlerts.map(a => renderAlertCard(a, eligibility)).join('') : `
                        <div class="empty-state">
                            <div class="empty-state-icon">${icons.heart}</div>
                            <h3>No nearby requests right now</h3>
                            <p>We will notify you when someone needs your blood group.</p>
                        </div>
                    `}
                </div>
            </div>

            <!-- Map Section -->
            <div class="map-container anim-slide-up" style="animation-delay:200ms;">
                <div id="donor-map" style="width:100%;height:380px;"></div>
            </div>
            <div class="map-legend">
                <div class="map-legend-item"><span class="map-legend-dot bloodbank"></span> Blood Banks</div>
                <div class="map-legend-item"><span class="map-legend-dot hospital"></span> Hospitals</div>
                <div class="map-legend-item"><span class="map-legend-dot donor"></span> Your Location</div>
            </div>
            <button class="btn-arrived" id="btn-arrived">✓ Mark as Arrived</button>
        </div>

        <!-- Right Sidebar -->
        <div class="donor-dash-sidebar">
            <!-- Nearby Blood Banks -->
            <div class="nearby-section anim-slide-right" style="animation-delay:100ms;">
                <div class="nearby-title">${icons.location} Nearby Blood Banks</div>
                ${banks.map(bb => `
                    <a href="javascript:void(0)" class="nearby-item fly-to-bb" data-lat="${bb.lat}" data-lng="${bb.lng}">
                        <div class="nearby-icon">${icons.bloodBank}</div>
                        <div style="flex:1;min-width:0;">
                            <div class="nearby-name">${bb.name}</div>
                            <div class="nearby-dist">${bb.distance} km · ${bb.operating_hours || '24/7'}</div>
                        </div>
                    </a>
                `).join('')}
            </div>
        </div>
    </div>
    `;

    // ── Init Map ──
    if (activeMap) { activeMap.destroy(); activeMap = null; }
    activeMap = new DonorMap('donor-map');
    activeMap.init();

    // Sidebar fly-to-blood-bank links
    document.querySelectorAll('.fly-to-bb').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const lat = parseFloat(link.dataset.lat);
            const lng = parseFloat(link.dataset.lng);
            if (activeMap && activeMap.flyToBloodBank) activeMap.flyToBloodBank(lat, lng);
        });
    });

    // ── Alert Actions ──
    function switchToRouteMap(bloodBank) {
        if (activeMap) { activeMap.destroy(); activeMap = null; }
        activeMap = new RouteMap('donor-map', bloodBank);
        activeMap.init();
        const arrivedBtn = document.getElementById('btn-arrived');
        if (arrivedBtn) arrivedBtn.classList.add('visible');
    }

    function handleAcceptAlert(card, alertId, alert) {
        DataStore.updateAlert(alertId, { status: 'accepted' });

        card.style.borderLeftColor = 'var(--green)';
        card.style.background = 'rgba(39,174,96,0.04)';
        const actionsEl = card.querySelector('.alert-card-actions');
        actionsEl.innerHTML = `<span style="color:var(--green);font-weight:600;font-size:var(--text-xs);">✓ Accepted</span>`;
        showToast('Alert accepted! Route displayed below.', 'success');

        // Find the blood bank from the alert
        const bb = DataStore.getBloodBanks().find(b => b.id === alert.blood_bank_id) || banks[0];
        if (bb) {
            switchToRouteMap(bb);
            setTimeout(() => {
                const mapEl = document.querySelector('.map-container');
                if (mapEl) mapEl.scrollIntoView({ behavior: 'smooth' });
            }, 300);
        }

        setTimeout(() => {
            card.style.maxHeight = '0';
            card.style.overflow = 'hidden';
            card.style.padding = '0';
            card.style.margin = '0';
            card.style.border = '0';
            card.style.opacity = '0';
        }, 3000);
    }

    // Only bind accept handlers for eligible donors
    document.querySelectorAll('.btn-accept-alert:not([disabled])').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const card = btn.closest('.alert-card');
            const alertId = card.dataset.alertId;
            const alert = pendingAlerts.find(a => a.id === alertId);

            // Fresh eligibility check (profile may have changed while page was open)
            const freshCheck = computeDonorEligibility(DataStore.getCurrentDonor());
            if (!freshCheck.isEligible) {
                showToast(freshCheck.reason, 'error');
                // Update button to reflect new state
                btn.disabled = true;
                btn.textContent = 'Not Eligible';
                btn.classList.add('btn-accept-disabled');
                return;
            }

            // Open screening questionnaire
            openDonorScreening(donor, (passed) => {
                if (passed) {
                    handleAcceptAlert(card, alertId, alert);
                }
                // If screening fails, donor stays on dashboard — they remain profile-eligible
                // and can attempt screening again for the next request
            });
        });
    });

    document.querySelectorAll('.btn-decline-alert').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const card = btn.closest('.alert-card');
            const alertId = card.dataset.alertId;
            DataStore.updateAlert(alertId, { status: 'declined' });

            card.style.opacity = '0.5';
            const actionsEl = card.querySelector('.alert-card-actions');
            actionsEl.innerHTML = `<span style="color:var(--grey-600);font-size:var(--text-xs);">Declined</span>`;
            showToast('Alert declined', 'info');
        });
    });

    // ── Realtime ──
    const unsub = DataStore.on('alerts', (payload) => {
        if (payload.record && payload.record.donor_id === donor.id) {
            showToast('New donation alert received!', 'warning');
        }
    });

    // ── Stagger animations ──
    staggerIn(document.querySelectorAll('.alert-card'), 80, 'anim-scale-in');

    if (params.isAlertsRoute) {
        setTimeout(() => {
            const panel = document.getElementById('recent-alerts-panel');
            if (panel) panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 100);
    }

    return () => {
        unsub();
        if (activeMap) { activeMap.destroy(); activeMap = null; }
    };
}

// ── Alert Card with 3 Distinct Accept Button States ──
function renderAlertCard(a, eligibility) {
    const isUrgent = a.urgency === 'critical' || a.urgency === 'high';
    const timeAgo = getTimeAgo(a.created_at);

    let actionArea = '';

    if (eligibility.isEligible) {
        // STATE 1: Fully eligible — red clickable Accept Request button
        actionArea = `
            <div class="alert-card-actions">
                <button class="btn-accept-alert">Accept Request</button>
                <button class="btn-decline-alert">Decline</button>
            </div>`;
    } else if (eligibility.category === 'cooldown') {
        // STATE 2: 90-day cooldown — locked indicator with calendar and date
        actionArea = `
            <div class="alert-card-actions">
                <div class="cooldown-indicator">
                    <div class="cooldown-indicator-top">
                        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2">
                            <rect x="3" y="4" width="18" height="18" rx="2"/>
                            <path d="M16 2v4M8 2v4M3 10h18"/>
                        </svg>
                        <span>Eligible to donate in <strong>${eligibility.daysRemaining}</strong> days</span>
                    </div>
                    <div class="cooldown-indicator-date">Eligible from ${eligibility.eligibleDate}</div>
                </div>
                <button class="btn-decline-alert">Decline</button>
            </div>`;
    } else {
        // STATE 3: Other ineligibility — grey disabled button with reason
        actionArea = `
            <div class="alert-card-actions">
                <div class="ineligible-action-wrap">
                    <button class="btn-accept-alert btn-accept-disabled" disabled>Not Eligible</button>
                    <div class="ineligible-reason">${eligibility.reason}</div>
                </div>
                <button class="btn-decline-alert">Decline</button>
            </div>`;
    }

    return `
    <div class="alert-card ${isUrgent ? 'urgent' : 'normal'}" data-alert-id="${a.id}" style="opacity:0;">
        <div class="alert-card-top">
            <div>
                <div class="alert-card-title">${a.hospital_name || 'Hospital'} needs ${a.blood_group}</div>
                <div class="alert-card-desc">
                    ${a.units_required} unit${a.units_required > 1 ? 's' : ''} · ${a.blood_bank_name || 'Blood Bank'}
                    ${isUrgent ? ' · <span style="color:var(--red-primary);font-weight:600;">URGENT</span>' : ''}
                </div>
            </div>
            <span class="alert-card-time">${timeAgo}</span>
        </div>
        ${actionArea}
    </div>
    `;
}

function getTimeAgo(dateStr) {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    return `${Math.floor(hrs / 24)}d ago`;
}
