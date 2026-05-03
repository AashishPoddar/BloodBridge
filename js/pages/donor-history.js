/* ============================================================
   BloodBridge — Donor Donation History
   Shows past blood donation records for the logged-in donor.
   ============================================================ */
import { renderSidebar, icons, showToast } from '../components.js';
import { staggerIn } from '../animations.js';
import DataStore from '../data-store.js';

const AVATAR_COLORS = ['#C0392B','#2980B9','#27AE60','#8E44AD','#D35400','#1A7A8A','#16A085','#2C3E50','#E74C3C','#F39C12'];

export function renderDonorHistory(app) {
    const donor = DataStore.getCurrentDonor();
    if (!donor) { window.location.hash = '#/donor'; return; }

    renderSidebar('donor', 'don-history');

    const initials = donor.full_name.split(' ').map(w => w[0]).join('');
    const donorIdx = DataStore.getDonors().findIndex(d => d.id === donor.id);
    const avatarColor = AVATAR_COLORS[donorIdx % AVATAR_COLORS.length];

    // Generate donation history from donor data
    const donationHistory = generateDonationHistory(donor);

    // Stats
    const totalDonations = donor.total_donations || 0;
    const totalML = totalDonations * 450;
    const livesSaved = totalDonations * 3;

    app.innerHTML = `
    <div class="tab-page" style="max-width:900px;">
        <div class="tab-page-header">
            <h1 class="tab-page-title">${icons.history} Donation History</h1>
            <span class="tab-page-subtitle">${donor.full_name} · ${donor.blood_group}</span>
        </div>

        <!-- Summary Cards -->
        <div class="donor-history-summary anim-slide-up">
            <div class="dh-stat-card">
                <div class="dh-stat-icon red">${icons.bloodDrop}</div>
                <div class="dh-stat-value">${totalDonations}</div>
                <div class="dh-stat-label">Total Donations</div>
            </div>
            <div class="dh-stat-card">
                <div class="dh-stat-icon green">${icons.heart}</div>
                <div class="dh-stat-value">${livesSaved}</div>
                <div class="dh-stat-label">Lives Saved</div>
            </div>
            <div class="dh-stat-card">
                <div class="dh-stat-icon teal">${icons.shield}</div>
                <div class="dh-stat-value">${totalML} mL</div>
                <div class="dh-stat-label">Total Blood Donated</div>
            </div>
        </div>

        <!-- Timeline -->
        <div class="donor-history-timeline anim-slide-up" style="animation-delay:100ms;">
            ${donationHistory.length > 0 ? donationHistory.map((d, i) => renderDonationCard(d, i)).join('') : `
                <div class="dh-empty">
                    <div class="dh-empty-icon">${icons.history}</div>
                    <h3>No Donation History</h3>
                    <p>Your donation records will appear here after your first donation.</p>
                </div>
            `}
        </div>
    </div>
    `;

    // Animate cards
    staggerIn(document.querySelectorAll('.dh-card'), 60, 'anim-scale-in');
}

function renderDonationCard(d, index) {
    const statusMap = {
        completed: { badge: 'badge-fulfilled', label: 'Completed', color: 'var(--green)' },
        pending: { badge: 'badge-pending', label: 'Scheduled', color: 'var(--amber)' },
    };
    const s = statusMap[d.status] || statusMap.completed;
    const date = new Date(d.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });

    return `
    <div class="dh-card" style="opacity:0;">
        <div class="dh-card-left" style="background:${s.color};"></div>
        <div class="dh-card-number">#${d.number}</div>
        <div class="dh-card-body">
            <div class="dh-card-top">
                <span class="dh-card-title">${d.blood_group} Donation</span>
                <span class="badge ${s.badge}" style="font-size:10px;">${s.label}</span>
            </div>
            <div class="dh-card-meta">
                <span>${d.volume} mL</span>
                <span style="color:var(--grey-400);">•</span>
                <span>${d.location}</span>
                <span style="color:var(--grey-400);">•</span>
                <span>${date}</span>
            </div>
            ${d.hemoglobin ? `<div class="dh-card-hb">Hb: ${d.hemoglobin} g/dL</div>` : ''}
        </div>
    </div>`;
}

function generateDonationHistory(donor) {
    const totalDonations = donor.total_donations || 0;
    if (totalDonations === 0) return [];

    const banks = DataStore.getBloodBanks();
    const bankNames = banks.map(b => b.name);
    const history = [];
    const now = new Date();

    for (let i = 0; i < totalDonations; i++) {
        // Space donations roughly 90-180 days apart going backwards
        const daysBack = i === 0
            ? (donor.last_donation_date
                ? Math.floor((now - new Date(donor.last_donation_date)) / 86400000)
                : 30)
            : history[i - 1].daysBack + 90 + Math.floor(Math.random() * 90);

        const donationDate = new Date(now.getTime() - daysBack * 86400000);

        history.push({
            number: totalDonations - i,
            blood_group: donor.blood_group,
            volume: 450,
            location: bankNames[i % bankNames.length] || 'Blood Bank',
            date: donationDate.toISOString(),
            status: 'completed',
            hemoglobin: (12.5 + Math.random() * 3).toFixed(1),
            daysBack: daysBack,
        });
    }

    return history;
}
