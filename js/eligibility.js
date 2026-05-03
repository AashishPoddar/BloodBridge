/* ============================================================
   BloodBridge — Donor Eligibility Engine
   Centralised utility to determine if a donor can accept a
   blood request. Used by the dashboard, alert cards, screening
   guard, and (conceptually) the backend PATCH endpoint.
   ============================================================ */

/**
 * Evaluate a donor profile against all eligibility rules.
 *
 * @param {Object} donor  Full donor profile object from DataStore
 * @returns {{ isEligible: boolean, reason: string|null, daysRemaining: number|null, eligibleDate: string|null, category: string }}
 *   category is one of 'eligible' | 'cooldown' | 'other'
 */
export function computeDonorEligibility(donor) {
    if (!donor) return { isEligible: false, reason: 'Donor profile not found.', daysRemaining: null, eligibleDate: null, category: 'other' };

    // 1 ── Availability ──
    if (donor.is_available === false) {
        return {
            isEligible: false,
            reason: 'You have marked yourself as unavailable for donations. Update your availability in Settings.',
            daysRemaining: null,
            eligibleDate: null,
            category: 'other'
        };
    }

    // 2 ── Age ──
    const age = Number(donor.age);
    if (age < 18) {
        return { isEligible: false, reason: 'Donors must be at least 18 years old.', daysRemaining: null, eligibleDate: null, category: 'other' };
    }
    if (age > 65) {
        return { isEligible: false, reason: 'Donors above 65 years are not eligible to donate.', daysRemaining: null, eligibleDate: null, category: 'other' };
    }

    // 3 ── Weight ──
    const weight = Number(donor.weight);
    if (weight < 50) {
        return { isEligible: false, reason: 'Donors must weigh at least 50 kg.', daysRemaining: null, eligibleDate: null, category: 'other' };
    }

    // 4 ── Hemoglobin ──
    const hb = Number(donor.hemoglobin);
    if (hb < 12.5) {
        return { isEligible: false, reason: 'Your hemoglobin level is below the required minimum of 12.5 g/dL.', daysRemaining: null, eligibleDate: null, category: 'other' };
    }

    // 5 ── 90-day cooldown ──
    if (donor.last_donation_date) {
        const lastDonation = new Date(donor.last_donation_date);
        const now = new Date();
        const diffMs = now.getTime() - lastDonation.getTime();
        const daysSince = Math.floor(diffMs / 86400000);

        if (daysSince < 90) {
            const remaining = 90 - daysSince;
            const eligDate = new Date(lastDonation.getTime() + 90 * 86400000);
            const eligDateStr = eligDate.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });

            return {
                isEligible: false,
                reason: `You donated blood ${daysSince} days ago. You can donate again after ${remaining} more days.`,
                daysRemaining: remaining,
                eligibleDate: eligDateStr,
                category: 'cooldown'
            };
        }
    }
    // If last_donation_date is null → never donated → passes automatically

    // ── All checks passed ──
    return { isEligible: true, reason: null, daysRemaining: null, eligibleDate: null, category: 'eligible' };
}
