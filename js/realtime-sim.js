/* ============================================================
   BloodBridge — Realtime Simulation Engine (DISABLED)
   Only simulating nothing.
   ============================================================ */

export function startSimulation(intervalMs = 45000) {
    console.log('[BloodBridge] Realtime simulation disabled — all actions are manual only');
    return;
}

export function stopSimulation() {}

export default { startSimulation, stopSimulation };
