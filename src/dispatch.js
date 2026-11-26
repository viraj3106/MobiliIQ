/**
 * MobiliiQ — Nearest-Unit Dispatch Workflow Engine
 * Finds closest available simulated patrol unit and creates dispatch assignment.
 * 
 * NOTE: All dispatch actions, unit assignments, and ETA values are simulated.
 */

const { calculateDistanceKm } = require('./simulation');

const MAX_LOG_HISTORY = 25;
let dispatchLogs = [];
let dispatchCounter = 100;

/**
 * Finds the nearest available unit to given coordinates
 */
function findNearestAvailableUnit(targetLat, targetLng, fieldUnits) {
  const availableUnits = fieldUnits.filter(
    u => u.status === 'AVAILABLE' || u.status === 'PATROLLING' || !u.currentAssignment
  );

  if (availableUnits.length === 0) {
    return null;
  }

  let nearest = null;
  let minDistance = Infinity;

  availableUnits.forEach(unit => {
    const dist = calculateDistanceKm(unit.lat, unit.lng, targetLat, targetLng);
    if (dist < minDistance) {
      minDistance = dist;
      nearest = { unit, distanceKm: dist };
    }
  });

  return nearest;
}

/**
 * Dispatches the nearest unit to a hotspot
 */
function dispatchUnitToHotspot(hotspot, fieldUnits) {
  if (!hotspot) {
    return {
      success: false,
      statusCode: 404,
      error: "Not Found",
      message: "Target hotspot or junction identifier not found"
    };
  }

  const result = findNearestAvailableUnit(hotspot.lat, hotspot.lng, fieldUnits);

  if (!result) {
    return {
      success: false,
      statusCode: 409,
      error: "Conflict",
      message: "No field units currently available. All units are assigned or en route."
    };
  }

  const { unit, distanceKm } = result;
  dispatchCounter++;

  // Calculate simulated ETA in minutes assuming ~32 km/h city response speed
  const etaMinutes = Math.max(2, Math.round((distanceKm / 32) * 60));

  const dispatchId = `DSP-${dispatchCounter}`;
  const now = new Date().toISOString();

  // Update unit status
  unit.status = "ASSIGNED";
  unit.currentAssignment = {
    dispatchId,
    hotspotId: hotspot.id,
    hotspotName: hotspot.name,
    corridor: hotspot.corridor,
    distanceKm: parseFloat(distanceKm.toFixed(2)),
    etaMinutes,
    dispatchedAt: now
  };

  // Create dispatch log entry
  const logEntry = {
    id: dispatchId,
    timestamp: now,
    hotspotId: hotspot.id,
    hotspotName: hotspot.name,
    corridor: hotspot.corridor,
    unitId: unit.id,
    unitCallsign: unit.callsign,
    unitType: unit.type,
    officer: unit.officer,
    distanceKm: parseFloat(distanceKm.toFixed(2)),
    etaMinutes,
    status: "EN_ROUTE",
    simulated: true
  };

  dispatchLogs.unshift(logEntry);
  if (dispatchLogs.length > MAX_LOG_HISTORY) {
    dispatchLogs.pop();
  }

  return {
    success: true,
    statusCode: 200,
    dispatch: logEntry,
    unit: {
      id: unit.id,
      callsign: unit.callsign,
      type: unit.type,
      status: unit.status,
      lat: unit.lat,
      lng: unit.lng,
      currentAssignment: unit.currentAssignment
    }
  };
}

/**
 * Resets or clears a unit assignment (for demo testing)
 */
function releaseUnit(unitId, fieldUnits) {
  const unit = fieldUnits.find(u => u.id === unitId);
  if (unit) {
    unit.status = "AVAILABLE";
    unit.currentAssignment = null;
    return true;
  }
  return false;
}

/**
 * Returns copy of recent dispatch logs
 */
function getDispatchLogs() {
  return dispatchLogs;
}

/**
 * Clears logs (for testing)
 */
function resetDispatchLogs() {
  dispatchLogs = [];
  dispatchCounter = 100;
}

module.exports = {
  findNearestAvailableUnit,
  dispatchUnitToHotspot,
  releaseUnit,
  getDispatchLogs,
  resetDispatchLogs
};
