/* ============================================================
   BloodBridge — Custom Map Marker Icons (Leaflet divIcons)
   ============================================================ */

/* global L */

// ── Donor: Pulsing green circle with radiating rings ──
export function donorIcon() {
    return L.divIcon({
        className: 'custom-marker',
        iconSize: [24, 24],
        iconAnchor: [12, 12],
        html: `
            <div class="donor-marker">
                <div class="donor-marker-dot"></div>
                <div class="donor-marker-ring ring-1"></div>
                <div class="donor-marker-ring ring-2"></div>
            </div>`
    });
}

// ── Blood Bank: Red teardrop pin with blood-drop icon ──
export function bloodBankIcon() {
    return L.divIcon({
        className: 'custom-marker',
        iconSize: [32, 40],
        iconAnchor: [16, 40],
        popupAnchor: [0, -40],
        html: `
            <div class="marker-pin bloodbank">
                <div class="marker-pin-inner">
                    <svg viewBox="0 0 24 24" fill="white" width="14" height="14">
                        <path d="M12 2C12 2 5 10 5 15a7 7 0 0014 0C19 10 12 2 12 2z"/>
                    </svg>
                </div>
            </div>`
    });
}

// ── Hospital: Teal teardrop pin with cross icon ──
export function hospitalIcon() {
    return L.divIcon({
        className: 'custom-marker',
        iconSize: [32, 40],
        iconAnchor: [16, 40],
        popupAnchor: [0, -40],
        html: `
            <div class="marker-pin hospital">
                <div class="marker-pin-inner">
                    <svg viewBox="0 0 24 24" fill="white" width="14" height="14">
                        <rect x="3" y="3" width="18" height="18" rx="2" fill="none" stroke="white" stroke-width="2"/>
                        <path d="M12 7v10M7 12h10" stroke="white" stroke-width="2"/>
                    </svg>
                </div>
            </div>`
    });
}

// ── Destination: Larger red teardrop with drop animation ──
export function destinationIcon() {
    return L.divIcon({
        className: 'custom-marker',
        iconSize: [44, 56],
        iconAnchor: [22, 56],
        popupAnchor: [0, -56],
        html: `
            <div class="marker-pin bloodbank destination-pin">
                <div class="marker-pin-inner">
                    <svg viewBox="0 0 24 24" fill="white" width="20" height="20">
                        <path d="M12 2C12 2 5 10 5 15a7 7 0 0014 0C19 10 12 2 12 2z"/>
                    </svg>
                </div>
            </div>`
    });
}
