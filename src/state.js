/**
 * MobiliiQ — State Aggregation & Snapshot Manager
 * Provides unified, authoritative state snapshots for REST and WebSockets.
 */

const { getRankedHotspots, getSmartActionQueue } = require('./congestion');
const { getFieldUnits, getCorridors, getTickCount } = require('./simulation');
const { getDispatchLogs } = require('./dispatch');

/**
 * Computes live summary statistics from application state
 */
function getSummaryStats() {
  const ranked = getRankedHotspots();
  const units = getFieldUnits();
  const logs = getDispatchLogs();

  const totalHotspots = ranked.length;
  const criticalHotspots = ranked.filter(h => h.severity === 'Critical').length;
  const highPriorityHotspots = ranked.filter(h => h.priorityScore >= 70).length;
  const availableUnits = units.filter(u => u.status === 'AVAILABLE' || u.status === 'PATROLLING').length;
  const activeDispatches = units.filter(u => u.status === 'ASSIGNED' || u.status === 'EN_ROUTE').length;

  return {
    totalHotspots,
    criticalHotspots,
    highPriorityHotspots,
    availableUnits,
    totalUnits: units.length,
    activeDispatches,
    totalDispatchesLogged: logs.length
  };
}

/**
 * Returns full authoritative snapshot of application state
 */
function getFullStateSnapshot() {
  const rankedHotspots = getRankedHotspots();
  const smartQueue = getSmartActionQueue(5);
  const corridors = getCorridors();
  const units = getFieldUnits();
  const dispatchLogs = getDispatchLogs();
  const summary = getSummaryStats();

  return {
    timestamp: Date.now(),
    isoTimestamp: new Date().toISOString(),
    simulated: true,
    notice: "All telemetry, vehicles, congestion metrics, and dispatches are simulated for demonstration purposes.",
    meta: {
      appName: "MobiliiQ — Traffic Congestion Intelligence Dashboard",
      version: "1.0.0",
      tagline: "See congestion. Predict priority. Act smarter.",
      priorityFormula: "priorityScore = round(congestionScore * 0.65 + recurrenceIndex * 0.35)",
      severityThresholds: {
        Low: "0–34",
        Moderate: "35–59",
        High: "60–79",
        Critical: "80–100"
      },
      trendThresholds: {
        Worsening: "Score increase > 2 points",
        Improving: "Score decrease > 2 points",
        Stable: "Score delta between -2 and +2"
      }
    },
    summary,
    hotspots: rankedHotspots,
    smartQueue,
    corridors,
    units,
    dispatchLogs,
    simulationTick: getTickCount()
  };
}

/**
 * Returns telemetry tick payload (streamlined for 1Hz WebSocket broadcast)
 */
function getTelemetryTickSnapshot() {
  const rankedHotspots = getRankedHotspots();
  const units = getFieldUnits();
  const summary = getSummaryStats();

  return {
    timestamp: Date.now(),
    isoTimestamp: new Date().toISOString(),
    simulated: true,
    summary,
    hotspots: rankedHotspots.map(h => ({
      id: h.id,
      junction_id: h.junction_id,
      name: h.name,
      corridor: h.corridor,
      corridorId: h.corridorId,
      division: h.division,
      precinct: h.precinct,
      congestionScore: h.congestionScore,
      previousScore: h.previousScore,
      priorityScore: h.priorityScore,
      severity: h.severity,
      trend: h.trend,
      avgSpeedKmh: h.avgSpeedKmh,
      freeFlowSpeedKmh: h.freeFlowSpeedKmh,
      densityPct: h.densityPct,
      delayMinutes: h.delayMinutes,
      deteriorationPct: h.deteriorationPct,
      dataConfidencePct: h.dataConfidencePct,
      isRecurring: h.isRecurring,
      recurringDays: h.recurringDays,
      mlForecast30m: h.mlForecast30m,
      recommendedAction: h.recommendedAction,
      evidencePoints: h.evidencePoints,
      reason: h.reason,
      peakHourLabel: h.peakHourLabel,
      history: h.history,
      hourlyProfile: h.hourlyProfile,
      lat: h.lat,
      lng: h.lng,
      lastUpdated: h.lastUpdated
    })),
    units: units.map(u => ({
      id: u.id,
      callsign: u.callsign,
      status: u.status,
      lat: u.lat,
      lng: u.lng,
      speedKmh: u.speedKmh,
      heading: u.heading,
      fuelPct: u.fuelPct,
      currentAssignment: u.currentAssignment,
      lastUpdate: u.lastUpdate
    })),
    simulationTick: getTickCount()
  };
}

module.exports = {
  getSummaryStats,
  getFullStateSnapshot,
  getTelemetryTickSnapshot
};
