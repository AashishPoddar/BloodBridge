/* ============================================================
   BloodBridge — DonorMap (Default Dashboard Map)
   Shows donor's live location + nearby blood banks & hospitals.
   ============================================================ */

/* global L */

import DataStore from './data-store.js';
import { startWatching, stopWatching } from './geo-watcher.js';
import { donorIcon, bloodBankIcon, hospitalIcon } from './map-icons.js';

export default class DonorMap {
    constructor(containerId) {
        this.containerId = containerId;
        this.map = null;
        this.donorMarker = null;
        this.bbMarkers = [];
        this.hospMarkers = [];
        this.donorPos = null;
        this._onPosition = this._onPosition.bind(this);
        this._firstFix = true;
    }

    init() {
        const container = document.getElementById(this.containerId);
        if (!container) return;

        // Show loading overlay
        container.innerHTML = `
            <div class="map-loading" id="map-loading">
                <div class="map-loading-spinner"></div>
                <span>Getting your location…</span>
            </div>
            <div id="leaflet-map" style="width:100%;height:100%;"></div>`;

        this.map = L.map('leaflet-map', {
            zoomControl: false,
            attributionControl: false
        }).setView([12.97, 77.60], 13);

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            maxZoom: 19
        }).addTo(this.map);

        L.control.zoom({ position: 'bottomright' }).addTo(this.map);

        // Recenter button
        const recenterBtn = L.control({ position: 'topright' });
        recenterBtn.onAdd = () => {
            const div = L.DomUtil.create('div', 'map-recenter-btn');
            div.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18"><circle cx="12" cy="12" r="3"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/></svg>`;
            div.title = 'Recenter';
            div.onclick = (e) => {
                e.stopPropagation();
                if (this.donorPos) this.map.flyTo([this.donorPos.lat, this.donorPos.lng], 15, { duration: 1 });
            };
            return div;
        };
        recenterBtn.addTo(this.map);

        // Add blood bank & hospital markers
        this._addFacilityMarkers();

        // Start GPS
        startWatching(this._onPosition);
    }

    _removeLoading() {
        const loading = document.getElementById('map-loading');
        if (loading) {
            loading.style.opacity = '0';
            setTimeout(() => loading.remove(), 300);
        }
    }

    _addFacilityMarkers() {
        const bloodBanks = DataStore.getBloodBanks();
        const hospitals = DataStore.getHospitals();

        bloodBanks.forEach(bb => {
            if (!bb.lat || !bb.lng) return;
            const marker = L.marker([bb.lat, bb.lng], { icon: bloodBankIcon() }).addTo(this.map);
            marker.bbData = bb;
            marker.bindPopup(this._bbPopup(bb));
            this.bbMarkers.push(marker);
        });

        hospitals.forEach(h => {
            if (!h.lat || !h.lng) return;
            const marker = L.marker([h.lat, h.lng], { icon: hospitalIcon() }).addTo(this.map);
            marker.hospData = h;
            marker.bindPopup(this._hospPopup(h));
            this.hospMarkers.push(marker);
        });
    }

    _onPosition(pos, err) {
        if (err && !pos) {
            // GPS failed — remove loading and fit to existing markers
            this._removeLoading();
            if (this._firstFix) {
                this._firstFix = false;
                const allLatLngs = [];
                this.bbMarkers.forEach(m => allLatLngs.push(m.getLatLng()));
                this.hospMarkers.forEach(m => allLatLngs.push(m.getLatLng()));
                if (allLatLngs.length > 0) {
                    this.map.fitBounds(allLatLngs, { padding: [40, 40], maxZoom: 14 });
                }
            }
            return;
        }
        if (!pos || !this.map) return;
        this.donorPos = pos;

        if (this._firstFix) {
            this._firstFix = false;
            this._removeLoading();

            // Create donor marker
            this.donorMarker = L.marker([pos.lat, pos.lng], { icon: donorIcon(), zIndexOffset: 1000 }).addTo(this.map);

            // Fit bounds to all markers
            const allLatLngs = [[pos.lat, pos.lng]];
            this.bbMarkers.forEach(m => allLatLngs.push(m.getLatLng()));
            this.hospMarkers.forEach(m => allLatLngs.push(m.getLatLng()));
            if (allLatLngs.length > 1) {
                this.map.fitBounds(allLatLngs, { padding: [40, 40], maxZoom: 14 });
            } else {
                this.map.setView([pos.lat, pos.lng], 14);
            }
        } else {
            // Just move the existing marker
            if (this.donorMarker) this.donorMarker.setLatLng([pos.lat, pos.lng]);
        }

        // Update popup distances
        this._updateDistances();
    }

    _updateDistances() {
        if (!this.donorPos) return;

        this.bbMarkers.forEach(m => {
            const bb = m.bbData;
            m.setPopupContent(this._bbPopup(bb));
        });

        this.hospMarkers.forEach(m => {
            const h = m.hospData;
            m.setPopupContent(this._hospPopup(h));
        });
    }

    _bbPopup(bb) {
        const dist = this.donorPos
            ? DataStore.haversine(this.donorPos.lat, this.donorPos.lng, bb.lat, bb.lng).toFixed(1)
            : '—';
        return `<div class="map-popup">
            <div class="map-popup-title">${bb.name}</div>
            <div class="map-popup-row">${bb.address || 'Bengaluru'}</div>
            <div class="map-popup-row"><strong>${dist} km</strong> away · ${bb.operating_hours || '24/7'}</div>
            ${bb.contact ? `<a href="tel:${bb.contact}" class="map-popup-link">📞 ${bb.contact}</a>` : ''}
        </div>`;
    }

    _hospPopup(h) {
        const dist = this.donorPos
            ? DataStore.haversine(this.donorPos.lat, this.donorPos.lng, h.lat, h.lng).toFixed(1)
            : '—';
        return `<div class="map-popup">
            <div class="map-popup-title">${h.name}</div>
            <div class="map-popup-row">${h.address || 'Bengaluru'}</div>
            <div class="map-popup-row"><strong>${dist} km</strong> away</div>
        </div>`;
    }

    flyToBloodBank(lat, lng) {
        if (!this.map) return;
        this.map.flyTo([lat, lng], 16, { duration: 1 });
        const marker = this.bbMarkers.find(m => {
            const ll = m.getLatLng();
            return Math.abs(ll.lat - lat) < 0.0001 && Math.abs(ll.lng - lng) < 0.0001;
        });
        if (marker) setTimeout(() => marker.openPopup(), 1100);
    }

    destroy() {
        stopWatching(this._onPosition);
        if (this.map) {
            this.map.remove();
            this.map = null;
        }
        this.donorMarker = null;
        this.bbMarkers = [];
        this.hospMarkers = [];
    }
}
