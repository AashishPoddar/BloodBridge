/* ============================================================
   BloodBridge — RouteMap (Navigation Mode Map)
   Shows turn-by-turn route from donor to destination blood bank.
   ============================================================ */

/* global L */

import DataStore from './data-store.js';
import { startWatching, stopWatching } from './geo-watcher.js';
import { donorIcon, destinationIcon } from './map-icons.js';

export default class RouteMap {
    constructor(containerId, destination) {
        this.containerId = containerId;
        this.dest = destination;
        this.map = null;
        this.donorMarker = null;
        this.destMarker = null;
        this.routingControl = null;
        this.navBarEl = null;
        this.donorPos = null;
        this._onPosition = this._onPosition.bind(this);
        this._firstFix = true;
    }

    init() {
        const container = document.getElementById(this.containerId);
        if (!container) return;

        // Inject nav info bar before map container
        this.navBarEl = document.createElement('div');
        this.navBarEl.className = 'nav-info-bar anim-slide-up';
        this.navBarEl.innerHTML = `
            <div class="nav-info-dest">
                <div class="nav-info-name">${this.dest.name}</div>
                <div class="nav-info-addr">${this.dest.address || 'Bengaluru, Karnataka'}</div>
            </div>
            <div class="nav-info-stat">
                <div class="nav-info-value" id="nav-distance">—</div>
                <div class="nav-info-label">Distance</div>
            </div>
            <div class="nav-info-stat">
                <div class="nav-info-value" id="nav-eta">—</div>
                <div class="nav-info-label">ETA</div>
            </div>`;
        container.parentNode.insertBefore(this.navBarEl, container);

        // Init map
        container.innerHTML = `<div id="leaflet-map" style="width:100%;height:100%;"></div>`;

        this.map = L.map('leaflet-map', {
            zoomControl: false,
            attributionControl: false
        }).setView([this.dest.lat, this.dest.lng], 14);

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            maxZoom: 19
        }).addTo(this.map);

        L.control.zoom({ position: 'bottomright' }).addTo(this.map);

        // Destination marker
        this.destMarker = L.marker([this.dest.lat, this.dest.lng], { icon: destinationIcon() }).addTo(this.map);
        this.destMarker.bindPopup(`
            <div class="map-popup">
                <div class="map-popup-title">${this.dest.name}</div>
                <div class="map-popup-row">${this.dest.address || 'Bengaluru'}</div>
                <div class="map-popup-row">${this.dest.operating_hours || '24/7 Service'}</div>
                ${this.dest.contact ? `<a href="tel:${this.dest.contact}" class="map-popup-link map-popup-phone">📞 ${this.dest.contact}</a>` : ''}
            </div>`).openPopup();

        // Start GPS
        startWatching(this._onPosition);
    }

    _onPosition(pos, err) {
        if (!pos || !this.map) return;
        this.donorPos = pos;

        if (this._firstFix) {
            this._firstFix = false;

            // Create donor marker
            this.donorMarker = L.marker([pos.lat, pos.lng], { icon: donorIcon(), zIndexOffset: 1000 }).addTo(this.map);

            // Init routing
            this._initRouting(pos);

            // Fit both points
            this.map.fitBounds([
                [pos.lat, pos.lng],
                [this.dest.lat, this.dest.lng]
            ], { padding: [60, 60] });
        } else {
            // Update donor position
            if (this.donorMarker) this.donorMarker.setLatLng([pos.lat, pos.lng]);

            // Update route start waypoint
            if (this.routingControl) {
                this.routingControl.spliceWaypoints(0, 1, L.latLng(pos.lat, pos.lng));
            }

            // Gentle follow
            this.map.panTo([pos.lat, pos.lng], { animate: true, duration: 0.5 });

            // Quick haversine distance update
            const dist = DataStore.haversine(pos.lat, pos.lng, this.dest.lat, this.dest.lng);
            const distEl = document.getElementById('nav-distance');
            if (distEl) distEl.textContent = dist.toFixed(1) + ' km';
        }
    }

    _initRouting(pos) {
        try {
            this.routingControl = L.Routing.control({
                waypoints: [
                    L.latLng(pos.lat, pos.lng),
                    L.latLng(this.dest.lat, this.dest.lng)
                ],
                router: L.Routing.osrmv1({
                    serviceUrl: 'https://router.project-osrm.org/route/v1',
                    profile: 'driving'
                }),
                lineOptions: {
                    styles: [
                        { color: 'white', opacity: 0.8, weight: 8 },
                        { color: '#1A7A8A', opacity: 0.85, weight: 5 }
                    ],
                    addWaypoints: false
                },
                show: false,
                addWaypoints: false,
                draggableWaypoints: false,
                fitSelectedRoutes: false,
                createMarker: () => null
            }).addTo(this.map);

            this.routingControl.on('routesfound', (e) => {
                const route = e.routes[0];
                if (!route) return;
                const distKm = (route.summary.totalDistance / 1000).toFixed(1);
                const etaMins = Math.round(route.summary.totalTime / 60);

                const distEl = document.getElementById('nav-distance');
                const etaEl = document.getElementById('nav-eta');
                if (distEl) distEl.textContent = distKm + ' km';
                if (etaEl) etaEl.textContent = etaMins + ' min';
            });
        } catch (err) {
            console.warn('[RouteMap] Routing init error:', err);
        }
    }

    destroy() {
        stopWatching(this._onPosition);
        if (this.routingControl && this.map) {
            try { this.map.removeControl(this.routingControl); } catch (e) {}
        }
        if (this.navBarEl) {
            this.navBarEl.remove();
            this.navBarEl = null;
        }
        if (this.map) {
            this.map.remove();
            this.map = null;
        }
        this.donorMarker = null;
        this.destMarker = null;
        this.routingControl = null;
    }
}
