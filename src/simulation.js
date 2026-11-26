/**
 * MobiliiQ — Simulated Field-Unit Movement Engine
 * Realistic kinematics and corridor navigation for Bengaluru arterial routes.
 * 
 * NOTE: All coordinates, vehicle telemetry, and movement are simulated.
 */

const { isValidBengaluruCoordinate } = require('./validation');

// 5 Representative Bengaluru Arterial Corridors
const CORRIDORS = [
  {
    id: "CORR-01",
    name: "MG Road Arterial Corridor",
    division: "Central",
    color: "#3B82F6",
    path: [
      [12.9755, 77.6065],
      [12.9740, 77.6030],
      [12.9725, 77.5985],
      [12.9716, 77.5946],
      [12.9708, 77.5905],
      [12.9695, 77.5855]
    ]
  },
  {
    id: "CORR-02",
    name: "Richmond Road & Residency Corridor",
    division: "Central",
    color: "#8B5CF6",
    path: [
      [12.9680, 77.6090],
      [12.9660, 77.6030],
      [12.9640, 77.5970],
      [12.9625, 77.5910]
    ]
  },
  {
    id: "CORR-03",
    name: "Outer Ring Road (Tech Corridor)",
    division: "South",
    color: "#F59E0B",
    path: [
      [12.9350, 77.6950],
      [12.9280, 77.6820],
      [12.9210, 77.6540],
      [12.9180, 77.6250],
      [12.9160, 77.6180],
      [12.9175, 77.6050]
    ]
  },
  {
    id: "CORR-04",
    name: "Hosur Road Expressway Link",
    division: "South",
    color: "#10B981",
    path: [
      [12.9420, 77.6020],
      [12.9340, 77.6120],
      [12.9250, 77.6210],
      [12.9150, 77.6320]
    ]
  },
  {
    id: "CORR-05",
    name: "Bellary Road (Airport Expressway)",
    division: "North",
    color: "#06B6D4",
    path: [
      [12.9980, 77.5910],
      [13.0180, 77.5880],
      [13.0350, 77.5890],
      [13.0550, 77.5930],
      [13.0780, 77.6010]
    ]
  },
  {
    id: "CORR-06",
    name: "Tumkur Road Industrial Corridor",
    division: "West",
    color: "#EC4899",
    path: [
      [13.0120, 77.5550],
      [13.0230, 77.5500],
      [13.0280, 77.5410],
      [13.0380, 77.5280]
    ]
  },
  {
    id: "CORR-07",
    name: "West Chord Road Corridor",
    division: "West",
    color: "#A855F7",
    path: [
      [12.9820, 77.5480],
      [12.9960, 77.5540],
      [13.0100, 77.5520]
    ]
  },
  {
    id: "CORR-08",
    name: "Whitefield Tech Radial Corridor",
    division: "East",
    color: "#F97316",
    path: [
      [12.9985, 77.6740],
      [12.9930, 77.7150],
      [12.9860, 77.7310],
      [12.9750, 77.7480]
    ]
  },
  {
    id: "CORR-09",
    name: "Kanakapura Road Radial Link",
    division: "South",
    color: "#14B8A6",
    path: [
      [12.9340, 77.5750],
      [12.9150, 77.5730],
      [12.8980, 77.5680]
    ]
  }
];

// 8 Simulated Field Units (Cruisers, Bikes, Medical Support)
const INITIAL_UNITS = [
  {
    id: "UNIT-01",
    callsign: "CRUISER-CENTRAL-01",
    officer: "Insp. K. Varma",
    badge: "B-104",
    type: "cruiser",
    corridorId: "CORR-01",
    corridor: "MG Road Arterial Corridor",
    segmentIndex: 1,
    segmentProgress: 0.3,
    direction: 1, // 1 forward, -1 backward
    lat: 12.9725,
    lng: 77.5985,
    speedKmh: 36,
    baseSpeed: 36,
    heading: 245,
    fuelPct: 84.5,
    status: "AVAILABLE",
    currentAssignment: null,
    lastUpdate: new Date().toISOString()
  },
  {
    id: "UNIT-02",
    callsign: "BIKE-RESIDENCY-01",
    officer: "Sub-Insp. R. Rao",
    badge: "B-209",
    type: "bike",
    corridorId: "CORR-02",
    corridor: "Richmond Road & Residency Corridor",
    segmentIndex: 0,
    segmentProgress: 0.5,
    direction: 1,
    lat: 12.9660,
    lng: 77.6030,
    speedKmh: 42,
    baseSpeed: 42,
    heading: 250,
    fuelPct: 78.2,
    status: "AVAILABLE",
    currentAssignment: null,
    lastUpdate: new Date().toISOString()
  },
  {
    id: "UNIT-03",
    callsign: "CRUISER-SOUTH-02",
    officer: "Insp. S. Patil",
    badge: "B-312",
    type: "cruiser",
    corridorId: "CORR-03",
    corridor: "Outer Ring Road (Tech Corridor)",
    segmentIndex: 2,
    segmentProgress: 0.4,
    direction: 1,
    lat: 12.9210,
    lng: 77.6540,
    speedKmh: 38,
    baseSpeed: 38,
    heading: 260,
    fuelPct: 69.8,
    status: "AVAILABLE",
    currentAssignment: null,
    lastUpdate: new Date().toISOString()
  },
  {
    id: "UNIT-04",
    callsign: "BIKE-HOSUR-02",
    officer: "Constable A. Gowda",
    badge: "B-405",
    type: "bike",
    corridorId: "CORR-04",
    corridor: "Hosur Road Expressway Link",
    segmentIndex: 1,
    segmentProgress: 0.2,
    direction: 1,
    lat: 12.9340,
    lng: 77.6120,
    speedKmh: 44,
    baseSpeed: 44,
    heading: 215,
    fuelPct: 88.0,
    status: "AVAILABLE",
    currentAssignment: null,
    lastUpdate: new Date().toISOString()
  },
  {
    id: "UNIT-05",
    callsign: "CRUISER-NORTH-01",
    officer: "Insp. H. Siddiqui",
    badge: "B-602",
    type: "cruiser",
    corridorId: "CORR-05",
    corridor: "Bellary Road (Airport Expressway)",
    segmentIndex: 1,
    segmentProgress: 0.3,
    direction: 1,
    lat: 13.0180,
    lng: 77.5880,
    speedKmh: 56,
    baseSpeed: 56,
    heading: 5,
    fuelPct: 92.4,
    status: "AVAILABLE",
    currentAssignment: null,
    lastUpdate: new Date().toISOString()
  },
  {
    id: "UNIT-06",
    callsign: "AMBULANCE-MED-01",
    officer: "Paramedic P. Joshi",
    badge: "MED-12",
    type: "ambulance",
    corridorId: "CORR-01",
    corridor: "MG Road Arterial Corridor",
    segmentIndex: 3,
    segmentProgress: 0.7,
    direction: -1,
    lat: 12.9708,
    lng: 77.5905,
    speedKmh: 48,
    baseSpeed: 48,
    heading: 65,
    fuelPct: 91.0,
    status: "AVAILABLE",
    currentAssignment: null,
    lastUpdate: new Date().toISOString()
  },
  {
    id: "UNIT-07",
    callsign: "CRUISER-EAST-01",
    officer: "Sub-Insp. D. Nair",
    badge: "B-501",
    type: "cruiser",
    corridorId: "CORR-02",
    corridor: "Richmond Road & Residency Corridor",
    segmentIndex: 2,
    segmentProgress: 0.6,
    direction: -1,
    lat: 12.9640,
    lng: 77.5970,
    speedKmh: 35,
    baseSpeed: 35,
    heading: 70,
    fuelPct: 74.3,
    status: "AVAILABLE",
    currentAssignment: null,
    lastUpdate: new Date().toISOString()
  },
  {
    id: "UNIT-08",
    callsign: "BIKE-ORR-03",
    officer: "Constable N. Kumar",
    badge: "B-419",
    type: "bike",
    corridorId: "CORR-03",
    corridor: "Outer Ring Road (Tech Corridor)",
    segmentIndex: 4,
    segmentProgress: 0.1,
    direction: -1,
    lat: 12.9160,
    lng: 77.6180,
    speedKmh: 45,
    baseSpeed: 45,
    heading: 80,
    fuelPct: 83.1,
    status: "AVAILABLE",
    currentAssignment: null,
    lastUpdate: new Date().toISOString()
  }
];

let fieldUnits = JSON.parse(JSON.stringify(INITIAL_UNITS));

/**
 * Calculates bearing in degrees between two lat/lng coordinates (0-360)
 */
function calculateBearing(lat1, lon1, lat2, lon2) {
  const toRad = Math.PI / 180;
  const toDeg = 180 / Math.PI;
  const phi1 = lat1 * toRad;
  const phi2 = lat2 * toRad;
  const deltaLambda = (lon2 - lon1) * toRad;

  const y = Math.sin(deltaLambda) * Math.cos(phi2);
  const x = Math.cos(phi1) * Math.sin(phi2) -
            Math.sin(phi1) * Math.cos(phi2) * Math.cos(deltaLambda);

  const bearing = Math.atan2(y, x) * toDeg;
  return (bearing + 360) % 360;
}

/**
 * Calculates Haversine distance in kilometers between two coordinates
 */
function calculateDistanceKm(lat1, lon1, lat2, lon2) {
  const R = 6371; // Earth's radius in km
  const toRad = Math.PI / 180;
  const dLat = (lat2 - lat1) * toRad;
  const dLon = (lon2 - lon1) * toRad;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * toRad) * Math.cos(lat2 * toRad) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * Advances unit kinematics by 1 tick along assigned corridor polylines
 */
let tickCount = 0;
function advanceUnitKinematics() {
  tickCount++;

  fieldUnits.forEach(u => {
    // If unit is assigned or en route, simulate movement toward assigned hotspot or faster patrol
    const corridor = CORRIDORS.find(c => c.id === u.corridorId) || CORRIDORS[0];
    const path = corridor.path;
    const maxSegment = path.length - 1;

    // Slight speed jitter
    const speedJitter = Math.sin(tickCount * 0.3 + u.id.charCodeAt(5)) * 2;
    u.speedKmh = Math.max(15, Math.round(u.baseSpeed + speedJitter));

    // Progress delta per second tick
    const progressDelta = (u.speedKmh / 3600) * 0.08;
    u.segmentProgress += progressDelta * u.direction;

    // Rebound or advance segment
    if (u.segmentProgress >= 1.0) {
      if (u.segmentIndex >= maxSegment - 1) {
        u.direction = -1;
        u.segmentProgress = 1.0;
      } else {
        u.segmentIndex++;
        u.segmentProgress = 0.0;
      }
    } else if (u.segmentProgress <= 0.0) {
      if (u.segmentIndex <= 0) {
        u.direction = 1;
        u.segmentProgress = 0.0;
      } else {
        u.segmentIndex--;
        u.segmentProgress = 1.0;
      }
    }

    // Interpolate coordinates on active segment
    const p1 = path[u.segmentIndex];
    const p2 = path[u.segmentIndex + 1];

    if (p1 && p2) {
      const nextLat = p1[0] + (p2[0] - p1[0]) * u.segmentProgress;
      const nextLng = p1[1] + (p2[1] - p1[1]) * u.segmentProgress;

      if (isValidBengaluruCoordinate(nextLat, nextLng)) {
        u.lat = parseFloat(nextLat.toFixed(6));
        u.lng = parseFloat(nextLng.toFixed(6));
      }

      if (u.direction === 1) {
        u.heading = Math.round(calculateBearing(p1[0], p1[1], p2[0], p2[1]));
      } else {
        u.heading = Math.round(calculateBearing(p2[0], p2[1], p1[0], p1[1]));
      }
    }

    // Slight fuel consumption
    if (tickCount % 10 === 0 && u.fuelPct > 15) {
      u.fuelPct = parseFloat((u.fuelPct - 0.01).toFixed(2));
    }

    u.lastUpdate = new Date().toISOString();
  });
}

function getFieldUnits() {
  return fieldUnits;
}

function getCorridors() {
  return CORRIDORS;
}

function getTickCount() {
  return tickCount;
}

module.exports = {
  CORRIDORS,
  INITIAL_UNITS,
  fieldUnits,
  calculateBearing,
  calculateDistanceKm,
  advanceUnitKinematics,
  getFieldUnits,
  getCorridors,
  getTickCount
};
