/* ============================================================
   BloodBridge — Geo Watcher (Singleton GPS Module)
   Shares a single watchPosition watcher across the entire app.
   ============================================================ */

let watchId = null;
let lastPosition = null;
const listeners = new Set();

const watchOptions = {
    enableHighAccuracy: true,
    maximumAge: 0,
    timeout: 10000
};

function onPosition(pos) {
    lastPosition = { lat: pos.coords.latitude, lng: pos.coords.longitude, accuracy: pos.coords.accuracy };
    listeners.forEach(cb => cb(lastPosition));
}

function onError(err) {
    console.warn('[GeoWatcher] Error:', err.message);
    listeners.forEach(cb => cb(null, err));
}

export function startWatching(callback) {
    listeners.add(callback);

    // If already watching, immediately fire with last known position
    if (watchId !== null) {
        if (lastPosition) callback(lastPosition);
        return;
    }

    // Start watching
    if ('geolocation' in navigator) {
        watchId = navigator.geolocation.watchPosition(onPosition, onError, watchOptions);
    } else {
        console.warn('[GeoWatcher] Geolocation not supported');
        callback(null, { message: 'Geolocation not supported' });
    }
}

export function stopWatching(callback) {
    listeners.delete(callback);

    // If no more listeners, stop watcher to save battery
    if (listeners.size === 0 && watchId !== null) {
        navigator.geolocation.clearWatch(watchId);
        watchId = null;
    }
}

export function getLastPosition() {
    return lastPosition;
}
